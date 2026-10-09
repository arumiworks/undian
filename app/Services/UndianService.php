<?php

namespace App\Services;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Models\PresetModel;
use CodeIgniter\Database\BaseBuilder;
use CodeIgniter\Database\BaseConnection;
use Config\Database;
use RuntimeException;
use Throwable;

/**
 * Logika inti undian.
 *
 * - Data selalu dalam satu acara (acara milik hadiah).
 * - Lock undian per acara: beberapa acara bisa mengundi bersamaan, tapi di
 *   dalam satu acara hanya satu undian berjalan (mencegah peserta yang sama
 *   menang dua hadiah sekaligus dan undian ganda untuk hadiah yang sama).
 * - Jumlah pemenang = sisa kuota (jumlah hadiah − pemenang aktif), jadi
 *   pemenang yang dibatalkan (mis. tidak hadir) otomatis bisa diundi ulang.
 * - Pengacakan: partial Fisher–Yates dengan random_int (CSPRNG).
 * - Setiap perubahan keadaan disiarkan ke layar publik (`SiaranService`);
 *   pemenang baru disiarkan setelah transaksi draw() tersimpan.
 * - Gladi (R-19): gladi() memakai pilihPemenang() yang sama dengan draw(),
 *   tetapi tidak menyimpan, tidak mengunci, dan tidak menyiarkan apa pun.
 */
class UndianService
{
    /**
     * Lock dianggap kedaluwarsa setelah N detik tanpa aktivitas.
     */
    public const LOCK_TTL = 600;

    /**
     * Jumlah maksimum nama acak yang dikirim ke layar untuk animasi.
     */
    public const ANIMATION_SAMPLE = 150;

    private const SESSION_KEY = 'undian_session';

    private BaseConnection $db;
    private AuditLogModel $audit;
    private PresetModel $presetModel;
    private SiaranService $siaran;

    public function __construct(?BaseConnection $db = null)
    {
        $this->db          = $db ?? Database::connect();
        $this->audit       = model(AuditLogModel::class);
        $this->presetModel = model(PresetModel::class);
        $this->siaran      = new SiaranService($this->db);
    }

    // ---------------------------------------------------------------------
    // Data dasar
    // ---------------------------------------------------------------------

    /**
     * Hadiah beserta sisa kuota, dibatasi ke acara tertentu.
     *
     * @return array<string, mixed>|null
     */
    public function hadiah(int $hadiahId, ?int $acaraId): ?array
    {
        $builder = $this->db->table('hadiah')->where('id', $hadiahId);
        if ($acaraId !== null) {
            $builder->where('acara_id', $acaraId);
        }
        $hadiah = $builder->get()->getRowArray();
        if (! $hadiah) {
            return null;
        }

        $hadiah['jumlah_pemenang'] = $this->jumlahPemenangAktif($hadiahId);
        $hadiah['sisa_kuota']      = max(0, (int) $hadiah['jumlah_default'] - $hadiah['jumlah_pemenang']);

        return $hadiah;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function ronde(int $rondeId, int $acaraId): ?array
    {
        return $this->db->table('ronde')->where('id', $rondeId)->where('acara_id', $acaraId)->get()->getRowArray();
    }

    public function jumlahPemenangAktif(int $hadiahId): int
    {
        return $this->db->table('pemenang')->where('hadiah_id', $hadiahId)->where('dibatalkan', 0)->countAllResults();
    }

    /**
     * Preset yang dipakai: pilihan eksplisit → preset hadiah → preset acara
     * → preset default → konfigurasi bawaan.
     *
     * @return array{id: int|null, name: string, config: array<string, mixed>}
     */
    public function resolvePreset(?int $presetId, array $hadiah, ?array $acara): array
    {
        $candidates = [$presetId, $hadiah['preset_id'] ?? null, $acara['preset_id'] ?? null];

        foreach ($candidates as $id) {
            if ($id && ($preset = $this->presetModel->getWithAssets((int) $id))) {
                return ['id' => (int) $preset['id'], 'name' => $preset['name'], 'config' => $preset['config']];
            }
        }

        $default = $this->presetModel->where('is_default', 1)->first();
        if ($default && ($preset = $this->presetModel->getWithAssets((int) $default['id']))) {
            return ['id' => (int) $preset['id'], 'name' => $preset['name'], 'config' => $preset['config']];
        }

        return ['id' => null, 'name' => 'Default', 'config' => $this->presetModel->getDefaultConfig()];
    }

    // ---------------------------------------------------------------------
    // Eligibility
    // ---------------------------------------------------------------------

    /**
     * Query peserta yang boleh menang hadiah ini (belum dieksekusi).
     */
    public function eligibleQuery(array $hadiah): BaseBuilder
    {
        $p  = $this->db->prefixTable('pemenang');
        $pe = $this->db->protectIdentifiers('peserta', true);

        $builder = $this->db->table('peserta')
            ->where('peserta.acara_id', (int) $hadiah['acara_id'])
            ->where('peserta.aktif', 1);

        if (empty($hadiah['bolehMenangLebihDariSatu'])) {
            // Belum pernah menang hadiah apa pun di acara ini
            $builder->where("NOT EXISTS (SELECT 1 FROM {$p} w WHERE w.peserta_id = {$pe}.id AND w.dibatalkan = 0)", null, false);
        }

        if (empty($hadiah['bolehMenangLagiSamaPrize'])) {
            // Belum pernah menang hadiah yang sama
            $builder->where("NOT EXISTS (SELECT 1 FROM {$p} w WHERE w.peserta_id = {$pe}.id AND w.dibatalkan = 0 AND w.hadiah_id = " . (int) $hadiah['id'] . ')', null, false);
        }

        return $builder;
    }

    public function countEligible(array $hadiah): int
    {
        return $this->eligibleQuery($hadiah)->countAllResults();
    }

    /**
     * Pra-pemenang yang masih berlaku untuk hadiah + ronde ini (K-02, B-04):
     * peserta aktif, belum menang hadiah ini, dan mematuhi aturan hadiah.
     *
     * @return list<int> peserta_id sesuai urutan input
     */
    public function praPemenangBerlaku(array $hadiah, int $rondeId): array
    {
        $ids = array_map('intval', array_column(
            $this->eligibleQuery($hadiah)
                ->select('peserta.id')
                ->join('pra_pemenang pp', 'pp.peserta_id = peserta.id')
                ->where('pp.hadiah_id', (int) $hadiah['id'])
                ->groupStart()->where('pp.ronde_id', $rondeId)->orWhere('pp.ronde_id', null)->groupEnd()
                ->orderBy('pp.id', 'ASC')
                ->get()->getResultArray(),
            'id',
        ));

        return array_values(array_unique($ids));
    }

    public function countPraPemenang(array $hadiah, int $rondeId): int
    {
        return count($this->praPemenangBerlaku($hadiah, $rondeId));
    }

    /**
     * Ambil k elemen acak tanpa pengulangan (partial Fisher–Yates, O(k)).
     *
     * @template T
     *
     * @param list<T> $items
     *
     * @return list<T>
     */
    public static function ambilAcak(array $items, int $k): array
    {
        $items = array_values($items);
        $n     = count($items);
        $k     = min($k, $n);

        for ($i = 0; $i < $k; $i++) {
            $j                       = random_int($i, $n - 1);
            [$items[$i], $items[$j]] = [$items[$j], $items[$i]];
        }

        return array_slice($items, 0, $k);
    }

    /**
     * Teks yang tampil di kotak pemenang. Format lama `external` (kode
     * eksternal, dihapus di R-02) diperlakukan sebagai `nama`.
     */
    public static function tokenTampilan(array $peserta, string $format): string
    {
        $kupon = $peserta['kupon_undian'] ?: 'TMP-' . str_pad((string) $peserta['id'], 5, '0', STR_PAD_LEFT);

        return match ($format) {
            'id'                   => str_pad((string) $peserta['id'], 6, '0', STR_PAD_LEFT),
            'kupon', 'kuponUndian' => $kupon,
            'both'                 => $peserta['nama'] . ' (' . $kupon . ')',
            default                => $peserta['nama'],
        };
    }

    /**
     * Sampel nama acak untuk animasi "berputar" (bukan penentu pemenang).
     *
     * @return list<string>
     */
    public function sampelAnimasi(array $hadiah, string $format, int $limit = self::ANIMATION_SAMPLE): array
    {
        $rows = $this->eligibleQuery($hadiah)
            ->select('peserta.id, peserta.nama, peserta.kupon_undian')
            ->orderBy('RAND()', '', false)
            ->limit($limit)
            ->get()->getResultArray();

        return array_map(static fn ($r) => self::tokenTampilan($r, $format), $rows);
    }

    /**
     * Pilih pemenang untuk `$slot` kuota — READ-ONLY (tidak menulis apa pun),
     * dipakai bersama oleh draw() (lalu disimpan) dan gladi() (tidak disimpan):
     *  1. pra-pemenang yang masih berlaku untuk hadiah + ronde (urutan input);
     *  2. sisanya acak dari peserta eligible (partial Fisher–Yates, CSPRNG);
     *  3. urutan tampil diacak agar pra-pemenang tidak selalu di depan.
     *
     * @return array{ids: list<int>, pra: list<int>, acak: list<int>}
     */
    public function pilihPemenang(array $hadiah, int $rondeId, int $slot): array
    {
        $slot   = max(0, $slot);
        $pra    = array_slice($this->praPemenangBerlaku($hadiah, $rondeId), 0, $slot);
        $preSet = array_flip($pra);

        $sisa   = $slot - count($pra);
        $acakan = [];
        if ($sisa > 0) {
            $pool   = array_map('intval', array_column($this->eligibleQuery($hadiah)->select('peserta.id')->get()->getResultArray(), 'id'));
            $pool   = array_values(array_filter($pool, static fn ($id) => ! isset($preSet[$id])));
            $acakan = self::ambilAcak($pool, $sisa);
        }

        return [
            'ids'  => self::ambilAcak(array_merge($pra, $acakan), count($pra) + count($acakan)),
            'pra'  => $pra,
            'acak' => $acakan,
        ];
    }

    /**
     * @param list<int> $ids
     *
     * @return array<int, array<string, mixed>> baris peserta per id
     */
    private function pesertaPerId(array $ids): array
    {
        $peserta = [];
        if ($ids === []) {
            return $peserta;
        }

        foreach ($this->db->table('peserta')->whereIn('id', $ids)->get()->getResultArray() as $row) {
            $peserta[(int) $row['id']] = $row;
        }

        return $peserta;
    }

    // ---------------------------------------------------------------------
    // Lock per acara
    // ---------------------------------------------------------------------

    public function acquireLock(int $acaraId, ?int $adminId, string $token): bool
    {
        $this->db->query('INSERT IGNORE INTO ' . $this->db->prefixTable('undian_lock') . ' (acara_id) VALUES (?)', [$acaraId]);

        $this->db->query(
            'UPDATE ' . $this->db->prefixTable('undian_lock') . ' SET token = ?, locked_by = ?, locked_at = NOW()
             WHERE acara_id = ? AND (token IS NULL OR token = ? OR locked_at < NOW() - INTERVAL ' . self::LOCK_TTL . ' SECOND)',
            [$token, $adminId, $acaraId, $token],
        );

        if ($this->db->affectedRows() > 0) {
            return true;
        }

        $row = $this->db->table('undian_lock')->select('token')->where('acara_id', $acaraId)->get()->getRowArray();

        return ($row['token'] ?? null) === $token;
    }

    public function releaseLock(int $acaraId, ?string $token = null): void
    {
        $builder = $this->db->table('undian_lock')->where('acara_id', $acaraId);
        if ($token !== null) {
            $builder->where('token', $token);
        }
        $builder->update(['token' => null, 'locked_by' => null, 'locked_at' => null]);
    }

    /**
     * @return array{locked: bool, locked_by?: int|null, locked_by_nama?: string|null, locked_at?: string, is_mine?: bool}
     */
    public function lockStatus(int $acaraId, ?string $myToken = null): array
    {
        $row = $this->db->table('undian_lock l')
            ->select('l.*, admin.nama AS admin_nama')
            ->join('admin', 'admin.id = l.locked_by', 'left')
            ->where('l.acara_id', $acaraId)
            ->get()->getRowArray();

        if (! $row || ! $row['token'] || strtotime((string) $row['locked_at']) < time() - self::LOCK_TTL) {
            return ['locked' => false];
        }

        return [
            'locked'         => true,
            'locked_by'      => $row['locked_by'] ? (int) $row['locked_by'] : null,
            'locked_by_nama' => $row['admin_nama'],
            'locked_at'      => $row['locked_at'],
            'is_mine'        => $myToken !== null && hash_equals((string) $row['token'], $myToken),
        ];
    }

    // ---------------------------------------------------------------------
    // Alur undian
    // ---------------------------------------------------------------------

    /**
     * Mulai undian: validasi, ambil lock acara, simpan sesi.
     *
     * @param array<string, mixed>|null $tampilan override tampilan sekali pakai dari layar operator
     *                                            (hanya untuk siaran layar publik)
     *
     * @return array<string, mixed>
     */
    public function start(int $acaraId, int $hadiahId, int $rondeId, ?int $presetId, ?int $adminId, ?array $tampilan = null): array
    {
        $hadiah = $this->hadiah($hadiahId, $acaraId);
        $ronde  = $this->ronde($rondeId, $acaraId);
        if (! $hadiah || ! $ronde) {
            return ['success' => false, 'message' => 'Hadiah atau ronde tidak ditemukan di acara ini.'];
        }
        if ($ronde['status'] === 'closed') {
            return ['success' => false, 'message' => 'Ronde "' . $ronde['nama'] . '" sudah ditutup.'];
        }
        if ($hadiah['sisa_kuota'] <= 0) {
            return ['success' => false, 'message' => 'Kuota hadiah "' . $hadiah['nama'] . '" sudah penuh. Batalkan pemenang yang tidak hadir untuk undi ulang.'];
        }

        $eligible = $this->countEligible($hadiah);
        if ($eligible === 0) {
            return ['success' => false, 'message' => 'Tidak ada peserta yang memenuhi syarat untuk hadiah ini.'];
        }

        $token = bin2hex(random_bytes(16));
        if (! $this->acquireLock($acaraId, $adminId, $token)) {
            $status = $this->lockStatus($acaraId);

            return [
                'success' => false,
                'locked'  => true,
                'message' => 'Undian lain sedang berjalan di acara ini' . (! empty($status['locked_by_nama']) ? ' oleh ' . $status['locked_by_nama'] : '') . '. Tunggu selesai atau lepas kunci.',
            ];
        }

        $acara  = model(AcaraModel::class)->find($acaraId);
        $preset = $this->resolvePreset($presetId, $hadiah, $acara);
        // Override tampilan dari layar operator (format teks di kotak) ikut dipakai
        $config = $tampilan !== null ? PresetModel::rapikanConfig($tampilan, $preset['config']) : $preset['config'];
        $format = (string) ($config['typography']['displayFormat'] ?? 'nama');

        session()->set(self::SESSION_KEY, [
            'token'      => $token,
            'acara_id'   => $acaraId,
            'hadiah_id'  => $hadiahId,
            'ronde_id'   => $rondeId,
            'preset_id'  => $preset['id'],
            'format'     => $format,
            'started_at' => time(),
        ]);

        $this->log($adminId, 'UNDIAN_MULAI', [
            'acara_id'  => $acaraId,
            'hadiah_id' => $hadiahId,
            'ronde_id'  => $rondeId,
            'preset'    => $preset['name'],
            'slot'      => $hadiah['sisa_kuota'],
            'eligible'  => $eligible,
        ]);

        $sampel = $this->sampelAnimasi($hadiah, $format);
        $this->siarkan(fn () => $this->siaran->mengundi($acaraId, $hadiah, $ronde, (int) $hadiah['sisa_kuota'], $sampel, $config));

        return [
            'success'    => true,
            'token'      => $token,
            'slots'      => $hadiah['sisa_kuota'],
            'eligible'   => $eligible,
            'candidates' => $sampel,
        ];
    }

    /**
     * Tentukan & simpan pemenang untuk sesi yang sedang berjalan.
     *
     * @return array<string, mixed>
     */
    public function draw(?string $token, ?int $adminId, string $mode = 'all'): array
    {
        $sesi = session(self::SESSION_KEY);
        if (! $sesi || ! $token || ! hash_equals((string) $sesi['token'], $token)) {
            return ['success' => false, 'message' => 'Sesi undian tidak valid atau sudah selesai. Mulai ulang undian.'];
        }

        $acaraId = (int) $sesi['acara_id'];
        if (! $this->acquireLock($acaraId, $adminId, $token)) {
            session()->remove(self::SESSION_KEY);

            return ['success' => false, 'message' => 'Kunci undian sudah diambil sesi lain.'];
        }

        try {
            $this->db->transException(true)->transStart();

            // Kunci baris hadiah agar kuota dihitung ulang secara konsisten
            $hadiah = $this->db->query(
                'SELECT * FROM ' . $this->db->prefixTable('hadiah') . ' WHERE id = ? AND acara_id = ? FOR UPDATE',
                [(int) $sesi['hadiah_id'], $acaraId],
            )->getRowArray();
            if (! $hadiah) {
                throw new RuntimeException('Hadiah tidak ditemukan.');
            }

            $sudah = $this->jumlahPemenangAktif((int) $hadiah['id']);
            $slot  = max(0, (int) $hadiah['jumlah_default'] - $sudah);
            // Nomor urut lanjut dari nomor terbesar (termasuk yang dibatalkan)
            // agar pemenang pengganti tidak memakai nomor yang sudah ada.
            $urutTerakhir = (int) ($this->db->table('pemenang')->selectMax('urutan_ke', 'maks')
                ->where('hadiah_id', (int) $hadiah['id'])->get()->getRow()->maks ?? 0);
            if ($slot === 0) {
                throw new RuntimeException('Kuota hadiah sudah penuh.');
            }

            // Pra-pemenang + acak (logika yang sama dengan gladi(), R-19)
            $pilihan     = $this->pilihPemenang($hadiah, (int) $sesi['ronde_id'], $slot);
            $pemenangIds = $pilihan['ids'];
            $pra         = $pilihan['pra'];
            $acakan      = $pilihan['acak'];
            $preSet      = array_flip($pra);
            if ($pemenangIds === []) {
                throw new RuntimeException('Tidak ada peserta yang memenuhi syarat.');
            }

            $peserta = $this->pesertaPerId($pemenangIds);

            $now     = date('Y-m-d H:i:s');
            $winners = [];
            $rows    = [];

            foreach ($pemenangIds as $i => $pid) {
                $p       = $peserta[$pid];
                $display = self::tokenTampilan($p, (string) $sesi['format']);
                $rows[]  = [
                    'acara_id'       => $acaraId,
                    'peserta_id'     => $pid,
                    'hadiah_id'      => (int) $hadiah['id'],
                    'ronde_id'       => (int) $sesi['ronde_id'],
                    'is_preselected' => isset($preSet[$pid]) ? 1 : 0,
                    'display_token'  => mb_substr($display, 0, 128),
                    'urutan_ke'      => $urutTerakhir + $i + 1,
                    'display_order'  => $i + 1,
                    'dibatalkan'     => 0,
                    'animation_data' => json_encode(['slot' => $i + 1, 'mode' => $mode]),
                    'created_at'     => $now,
                    'revealed_at'    => $now,
                ];
                $winners[] = [
                    'slot'    => $i + 1,
                    'urutan'  => $urutTerakhir + $i + 1,
                    'display' => $display,
                    'nama'    => $p['nama'],
                    'kupon'   => $p['kupon_undian'],
                ];
            }
            $this->db->table('pemenang')->insertBatch($rows);

            if ($sesi['preset_id']) {
                $this->db->table('preset_usage')->insert([
                    'preset_id'       => (int) $sesi['preset_id'],
                    'ronde_id'        => (int) $sesi['ronde_id'],
                    'hadiah_id'       => (int) $hadiah['id'],
                    'applied_by'      => $adminId,
                    'config_snapshot' => json_encode(['mode' => $mode]),
                    'notes'           => 'Mode: ' . $mode . ', pemenang: ' . count($winners),
                    'created_at'      => $now,
                ]);
            }

            $this->log($adminId, 'UNDIAN_EKSEKUSI', [
                'acara_id'     => $acaraId,
                'hadiah_id'    => (int) $hadiah['id'],
                'ronde_id'     => (int) $sesi['ronde_id'],
                'mode'         => $mode,
                'pemenang'     => array_column($rows, 'peserta_id'),
                'pra_pemenang' => count($pra),
                'acak'         => count($acakan),
            ]);

            $this->db->transComplete();
        } catch (Throwable $e) {
            $this->db->transRollback();
            $this->releaseLock($acaraId, $token);
            session()->remove(self::SESSION_KEY);
            log_message('error', 'Undian gagal: ' . $e->getMessage());
            $this->siarkan(fn () => $this->siaran->batal($acaraId, 'Putaran dihentikan — belum ada pemenang'));

            return ['success' => false, 'message' => 'Undian gagal: ' . $e->getMessage()];
        }

        $this->releaseLock($acaraId, $token);
        session()->remove(self::SESSION_KEY);

        // Setelah commit: baru sekarang pemenang boleh tampil di layar publik
        $this->siarkan(fn () => $this->siaran->pemenang($acaraId, array_map(static fn (array $w) => [
            'slot'    => $w['slot'],
            'urutan'  => $w['urutan'],
            'display' => $w['display'],
            'sub'     => self::subTampilan($w, (string) $sesi['format']),
        ], $winners), $mode, $slot - count($winners)));

        return [
            'success' => true,
            'mode'    => $mode,
            'winners' => $winners,
            'summary' => [
                'total'        => count($winners),
                'pra_pemenang' => count($pra),
                'acak'         => count($acakan),
                'sisa_kuota'   => $slot - count($winners),
            ],
        ];
    }

    /**
     * Gladi / preview undian (R-19): pemenang dipilih dengan logika yang sama
     * dengan draw() (pilihPemenang) tetapi TIDAK disimpan — tanpa transaksi
     * tulis, tanpa lock, tanpa sesi token, tanpa siaran layar publik; kuota,
     * pemenang, pra-pemenang & preset_usage tidak berubah. Slot = jumlah hadiah
     * (bukan sisa kuota) agar gladi tetap bisa walau kuota sudah penuh.
     * Audit `UNDIAN_GLADI` tanpa daftar nama agar tidak disangka hasil resmi.
     *
     * @param array<string, mixed>|null $tampilan override tampilan sekali pakai (format teks)
     *
     * @return array<string, mixed>
     */
    public function gladi(int $acaraId, int $hadiahId, int $rondeId, ?int $presetId, ?int $adminId, ?array $tampilan = null): array
    {
        $hadiah = $this->hadiah($hadiahId, $acaraId);
        $ronde  = $this->ronde($rondeId, $acaraId);
        if (! $hadiah || ! $ronde) {
            return ['success' => false, 'message' => 'Hadiah atau ronde tidak ditemukan di acara ini.'];
        }

        $eligible = $this->countEligible($hadiah);
        if ($eligible === 0) {
            return ['success' => false, 'message' => 'Tidak ada peserta yang memenuhi syarat untuk hadiah ini.'];
        }

        $preset = $this->resolvePreset($presetId, $hadiah, model(AcaraModel::class)->find($acaraId));
        $config = $tampilan !== null ? PresetModel::rapikanConfig($tampilan, $preset['config']) : $preset['config'];
        $format = (string) ($config['typography']['displayFormat'] ?? 'nama');
        $slot   = max(1, (int) $hadiah['jumlah_default']);

        $pilihan = $this->pilihPemenang($hadiah, $rondeId, $slot);
        $peserta = $this->pesertaPerId($pilihan['ids']);
        $winners = [];

        foreach ($pilihan['ids'] as $i => $pid) {
            $winners[] = ['slot' => $i + 1, 'display' => self::tokenTampilan($peserta[$pid], $format)];
        }

        $this->log($adminId, 'UNDIAN_GLADI', [
            'acara_id'  => $acaraId,
            'hadiah_id' => $hadiahId,
            'ronde_id'  => $rondeId,
            'preset'    => $preset['name'],
            'slot'      => $slot,
            'jumlah'    => count($winners),
        ]);

        return [
            'success'    => true,
            'gladi'      => true,
            'slots'      => $slot,
            'eligible'   => $eligible,
            'candidates' => $this->sampelAnimasi($hadiah, $format),
            'winners'    => $winners,
            'summary'    => [
                'total'        => count($winners),
                'pra_pemenang' => count($pilihan['pra']),
                'acak'         => count($pilihan['acak']),
                'sisa_kuota'   => (int) $hadiah['sisa_kuota'], // tidak berubah
            ],
        ];
    }

    /**
     * Batalkan sesi berjalan tanpa menyimpan pemenang.
     */
    public function cancel(?string $token, ?int $adminId): void
    {
        $sesi = session(self::SESSION_KEY);
        if ($sesi && $token && hash_equals((string) $sesi['token'], $token)) {
            $this->releaseLock((int) $sesi['acara_id'], $token);
            $this->log($adminId, 'UNDIAN_BATAL', ['acara_id' => $sesi['acara_id'], 'hadiah_id' => $sesi['hadiah_id']]);
            $this->siarkan(fn () => $this->siaran->batal((int) $sesi['acara_id']));
        }
        session()->remove(self::SESSION_KEY);
    }

    /**
     * Lepas paksa kunci acara (browser operator tertutup saat undian).
     */
    public function lepasKunciPaksa(int $acaraId): void
    {
        $this->releaseLock($acaraId);
        $this->siarkan(fn () => $this->siaran->batal($acaraId, 'Undian dihentikan operator'));
    }

    // ---------------------------------------------------------------------
    // Siaran layar publik
    // ---------------------------------------------------------------------

    /**
     * Layar operator dibuka untuk hadiah + ronde ini → layar publik
     * menampilkan hadiah berikutnya (tidak menimpa putaran yang sedang mengundi).
     *
     * @param array<string, mixed>|null $tampilan override tampilan sekali pakai
     */
    public function siarkanSiap(int $acaraId, int $hadiahId, int $rondeId, ?int $presetId, ?array $tampilan): bool
    {
        $hadiah = $this->hadiah($hadiahId, $acaraId);
        $ronde  = $this->ronde($rondeId, $acaraId);
        if (! $hadiah || ! $ronde) {
            return false;
        }

        $preset = $this->resolvePreset($presetId, $hadiah, model(AcaraModel::class)->find($acaraId));
        $config = $tampilan !== null ? PresetModel::rapikanConfig($tampilan, $preset['config']) : $preset['config'];

        return $this->siaran->siap($acaraId, $hadiah, $ronde, $config);
    }

    /**
     * Progres "buka satu per satu" dari layar operator.
     */
    public function siarkanBuka(int $acaraId, int $dibuka): bool
    {
        return $this->siaran->buka($acaraId, $dibuka);
    }

    /**
     * Teks kecil di bawah nama pemenang untuk siaran layar publik. Layar operator
     * tidak lagi menampilkan teks kedua (R-07: satu baris sesuai format tampil),
     * jadi siaran juga tidak (aturan domain 10) — selalu kosong.
     *
     * @param array{display: string, nama: string, kupon: string|null} $winner
     */
    public static function subTampilan(array $winner, string $format): string
    {
        return '';
    }

    /**
     * Siaran hanya pelengkap: kegagalannya dicatat, tidak menggagalkan undian.
     */
    private function siarkan(callable $fn): void
    {
        try {
            $fn();
        } catch (Throwable $e) {
            log_message('error', 'Siaran layar publik gagal: ' . $e->getMessage());
        }
    }

    private function log(?int $adminId, string $aksi, array $detail): void
    {
        $this->audit->insert(['admin_id' => $adminId, 'aksi' => $aksi, 'detail' => json_encode($detail)]);
    }
}
