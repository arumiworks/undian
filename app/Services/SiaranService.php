<?php

namespace App\Services;

use App\Models\AcaraModel;
use CodeIgniter\Database\BaseConnection;
use Config\Database;

/**
 * Siaran undian untuk layar publik read-only (`/tayang/{token}`).
 *
 * Satu baris `undian_siaran` per acara menyimpan keadaan terakhir yang boleh
 * dilihat publik. Diperbarui oleh `UndianService` (start, draw setelah commit,
 * cancel) dan oleh layar operator (siap, progres buka satu per satu).
 *
 * Aturan domain #1: pemenang hanya masuk ke siaran setelah transaksi `draw()`
 * tersimpan, dan payload publik hanya memuat pemenang yang sudah dibuka di
 * layar operator. Selain itu hanya data yang memang tampil di layar operator:
 * nama acara, hadiah (nama, gambar), ronde, sampel nama animasi, tampilan.
 *
 * Status: menunggu → siap (layar operator dibuka untuk hadiah X) → mengundi
 *         → pemenang (dibuka 0..total) | batal.
 */
class SiaranService
{
    public const STATUS = ['menunggu', 'siap', 'mengundi', 'pemenang', 'batal'];

    /**
     * Font lokal yang boleh dipakai layar publik (public/assets/fonts/fonts.css).
     */
    private const FONT = ['Montserrat', 'Inter', 'Orbitron', 'Bebas Neue'];

    private BaseConnection $db;

    public function __construct(?BaseConnection $db = null)
    {
        $this->db = $db ?? Database::connect();
    }

    // ---------------------------------------------------------------------
    // Token URL layar publik
    // ---------------------------------------------------------------------

    public static function tokenSah(string $token): bool
    {
        return (bool) preg_match('/^[0-9a-f]{32}$/', $token);
    }

    /**
     * Acara pemilik token, atau null bila token tidak sah/dicabut.
     *
     * @return array<string, mixed>|null
     */
    public function acaraDariToken(string $token): ?array
    {
        if (! self::tokenSah($token)) {
            return null;
        }

        $acara = $this->db->table('acara')
            ->select('id, nama, kota, tempat, token_layar, layar_rasio_w, layar_rasio_h, safe_area_pct, layar_jenis, layar_lebar_px, layar_tinggi_px, bg_layar_url')
            ->where('token_layar', $token)
            ->get()->getRowArray();

        return $acara && hash_equals((string) $acara['token_layar'], $token) ? $acara : null;
    }

    /**
     * Buat (atau ganti) token acara; token lama langsung tidak berlaku.
     */
    public function buatToken(int $acaraId): string
    {
        $token = bin2hex(random_bytes(16));
        $this->db->table('acara')->where('id', $acaraId)->update(['token_layar' => $token]);

        return $token;
    }

    public function cabutToken(int $acaraId): void
    {
        $this->db->table('acara')->where('id', $acaraId)->update(['token_layar' => null]);
    }

    // ---------------------------------------------------------------------
    // Perbarui siaran
    // ---------------------------------------------------------------------

    /**
     * Layar operator dibuka untuk hadiah ini (belum mengundi). Tidak menimpa
     * putaran yang sedang mengundi.
     *
     * @param array<string, mixed> $hadiah   baris hadiah + sisa_kuota (UndianService::hadiah)
     * @param array<string, mixed> $ronde
     * @param array<string, mixed> $tampilan config preset
     */
    public function siap(int $acaraId, array $hadiah, array $ronde, array $tampilan): bool
    {
        $baris = $this->baris($acaraId);
        if ($baris && $baris['status'] === 'mengundi' && ! $this->kedaluwarsa($baris)) {
            return false;
        }

        $this->simpan($acaraId, 'siap', ((int) ($baris['putaran'] ?? 0)) + 1, [
            'hadiah'   => self::infoHadiah($hadiah),
            'ronde'    => ['nama' => (string) $ronde['nama']],
            'slot'     => max(0, (int) $hadiah['sisa_kuota']),
            'tampilan' => self::configTampilan($tampilan),
        ]);

        return true;
    }

    /**
     * Undian dimulai: putaran baru + sampel nama animasi (sama dengan yang
     * dikirim ke layar operator). Belum ada pemenang.
     *
     * @param list<string> $sampel
     */
    public function mengundi(int $acaraId, array $hadiah, array $ronde, int $slot, array $sampel, array $tampilan): void
    {
        $baris = $this->baris($acaraId);

        $this->simpan($acaraId, 'mengundi', ((int) ($baris['putaran'] ?? 0)) + 1, [
            'hadiah'   => self::infoHadiah($hadiah),
            'ronde'    => ['nama' => (string) $ronde['nama']],
            'slot'     => $slot,
            'sampel'   => array_values(array_map('strval', $sampel)),
            'tampilan' => self::configTampilan($tampilan),
        ]);
    }

    /**
     * Pemenang sudah tersimpan (dipanggil setelah transaksi draw() commit).
     * mode=all → semua langsung dibuka; mode=one → dibuka bertahap lewat buka().
     *
     * @param list<array{slot:int, urutan:int, display:string, sub:string}> $pemenang
     */
    public function pemenang(int $acaraId, array $pemenang, string $mode, int $sisaKuota): void
    {
        $baris = $this->baris($acaraId);
        $data  = $baris ? $this->data($baris) : [];

        $data['pemenang'] = $pemenang;
        $data['dibuka']   = $mode === 'one' ? 0 : count($pemenang);
        $data['sisa']     = $sisaKuota;
        $data['slot']     = max((int) ($data['slot'] ?? 0), count($pemenang));

        $this->simpan($acaraId, 'pemenang', (int) ($baris['putaran'] ?? 1), $data);
    }

    /**
     * Progres buka satu per satu dari layar operator (hanya bertambah).
     */
    public function buka(int $acaraId, int $dibuka): bool
    {
        $baris = $this->baris($acaraId);
        if (! $baris || $baris['status'] !== 'pemenang') {
            return false;
        }

        $data   = $this->data($baris);
        $total  = count($data['pemenang'] ?? []);
        $dibuka = min($total, max(0, $dibuka));
        if ($dibuka <= (int) ($data['dibuka'] ?? 0)) {
            return false;
        }

        $data['dibuka'] = $dibuka;
        $this->simpan($acaraId, 'pemenang', (int) $baris['putaran'], $data);

        return true;
    }

    /**
     * Putaran dibatalkan / kunci dilepas sebelum pemenang ditentukan.
     * Hanya mengubah siaran yang sedang `mengundi`.
     */
    public function batal(int $acaraId, string $pesan = 'Putaran dibatalkan — belum ada pemenang'): void
    {
        $baris = $this->baris($acaraId);
        if (! $baris || $baris['status'] !== 'mengundi') {
            return;
        }

        $data = $this->data($baris);
        unset($data['sampel']);
        $data['pesan'] = $pesan;

        $this->simpan($acaraId, 'batal', (int) $baris['putaran'], $data);
    }

    // ---------------------------------------------------------------------
    // Baca (layar publik)
    // ---------------------------------------------------------------------

    /**
     * Payload JSON layar publik. Kecil & deterministik (dipakai untuk ETag).
     *
     * @param array<string, mixed> $acara baris acara (acaraDariToken)
     *
     * @return array<string, mixed>
     */
    public function payload(array $acara): array
    {
        $baris  = $this->baris((int) $acara['id']);
        $data   = $baris ? $this->data($baris) : [];
        $status = $baris['status'] ?? 'menunggu';

        // Operator menutup layar saat mengundi & kunci kedaluwarsa → tidak "berputar" selamanya
        if ($status === 'mengundi' && $this->kedaluwarsa($baris)) {
            $status = 'menunggu';
        }
        if (! in_array($status, self::STATUS, true)) {
            $status = 'menunggu';
        }

        $pemenang = $status === 'pemenang' ? array_values($data['pemenang'] ?? []) : [];
        $total    = count($pemenang);
        $dibuka   = min($total, (int) ($data['dibuka'] ?? 0));
        $putar    = $status === 'mengundi' || ($status === 'pemenang' && $dibuka < $total);
        $hadiah   = $status === 'menunggu' ? null : ($data['hadiah'] ?? null);

        return [
            'status'  => $status,
            'putaran' => (int) ($baris['putaran'] ?? 0),
            'acara'   => [
                'nama'   => (string) $acara['nama'],
                'kota'   => (string) ($acara['kota'] ?? ''),
                'tempat' => (string) ($acara['tempat'] ?? ''),
            ],
            'hadiah' => $hadiah ? [
                'nama'   => (string) ($hadiah['nama'] ?? ''),
                'gambar' => ! empty($hadiah['gambar']) ? upload_url($hadiah['gambar']) : null,
                'jumlah' => (int) ($hadiah['jumlah'] ?? 0),
            ] : null,
            'ronde'    => $hadiah && isset($data['ronde']['nama']) ? ['nama' => (string) $data['ronde']['nama']] : null,
            'slot'     => $hadiah ? (int) ($data['slot'] ?? 0) : 0,
            'sampel'   => $putar ? array_values($data['sampel'] ?? []) : [],
            'pemenang' => array_slice($pemenang, 0, $dibuka), // yang belum dibuka operator tidak dikirim
            'total'    => $total,
            'dibuka'   => $dibuka,
            'sisa'     => isset($data['sisa']) ? (int) $data['sisa'] : null,
            'pesan'    => $status === 'batal' ? (string) ($data['pesan'] ?? '') : null,
            'tampilan' => $data['tampilan'] ?? self::configTampilan([]),
            // Latar layar (K-19): latar hadiah yang sedang tampil → latar acara → null (gradien bawaan)
            'latar' => upload_url(AcaraModel::latarLayar($hadiah ? ['bg_image_url' => $hadiah['latar'] ?? null] : null, $acara)) ?: null,
        ];
    }

    // ---------------------------------------------------------------------
    // Bantuan
    // ---------------------------------------------------------------------

    /**
     * Opsi tampilan ringkas untuk layar publik, dinormalkan di server dari
     * config preset (+ override operator). Layar publik tidak membaca config
     * preset langsung, jadi perubahan format preset cukup disesuaikan di sini.
     *
     * @param array<string, mixed> $config
     *
     * @return array{font: string, kolom: int, rasioKotak: float, gambar: bool, efek: string, redup: int}
     */
    public static function configTampilan(array $config): array
    {
        $ambil = static fn (string $grup, string $kunci, mixed $bawaan): mixed => is_array($config[$grup] ?? null) && array_key_exists($kunci, $config[$grup])
            ? $config[$grup][$kunci] : $bawaan;
        $bool = static fn (mixed $v): bool => ! in_array($v, [false, 0, '0', 'false'], true);

        // gridCols 0 = otomatis; preset lama: autoGrid true juga berarti otomatis
        $font  = $ambil('typography', 'slotFont', 'Montserrat');
        $efek  = $ambil('animation', 'particleEffect', 'both');
        $kolom = $bool($ambil('layout', 'autoGrid', false)) ? 0 : (int) $ambil('layout', 'gridCols', 0);

        return [
            'font'       => in_array($font, self::FONT, true) ? $font : 'Montserrat',
            'kolom'      => max(0, min(12, $kolom)),
            'rasioKotak' => round(max(1.0, min(6.0, (float) $ambil('layout', 'boxAspect', 3.2) ?: 3.2)), 2),
            'gambar'     => $bool($ambil('scene', 'showPrizeImage', true)),
            // Layar publik 2D hanya punya confetti & kembang api: efek 3D baru (koin, air mancur, mega) → keduanya
            'efek'  => in_array($efek, ['both', 'confetti', 'fireworks', 'none'], true) ? $efek : 'both',
            'redup' => max(0, min(80, (int) round((float) $ambil('scene', 'bgDim', 30)))), // penggelap latar, % (R-20)
        ];
    }

    /**
     * @param array<string, mixed> $hadiah
     *
     * @return array{nama: string, gambar: string|null, latar: string|null, jumlah: int}
     */
    private static function infoHadiah(array $hadiah): array
    {
        return [
            'nama'   => (string) $hadiah['nama'],
            'gambar' => ! empty($hadiah['gambar_url']) ? (string) $hadiah['gambar_url'] : null, // path relatif; URL lewat upload_url() saat dibaca
            'latar'  => ! empty($hadiah['bg_image_url']) ? (string) $hadiah['bg_image_url'] : null,
            'jumlah' => (int) ($hadiah['jumlah_default'] ?? 0),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function baris(int $acaraId): ?array
    {
        return $this->db->table('undian_siaran')->where('acara_id', $acaraId)->get()->getRowArray();
    }

    /**
     * @param array<string, mixed> $baris
     *
     * @return array<string, mixed>
     */
    private function data(array $baris): array
    {
        $data = json_decode((string) ($baris['data'] ?? ''), true);

        return is_array($data) ? $data : [];
    }

    /**
     * @param array<string, mixed>|null $baris
     */
    private function kedaluwarsa(?array $baris): bool
    {
        return $baris !== null && strtotime((string) $baris['updated_at']) < time() - UndianService::LOCK_TTL;
    }

    /**
     * @param array<string, mixed> $data
     */
    private function simpan(int $acaraId, string $status, int $putaran, array $data): void
    {
        $nilai = [
            'status'     => $status,
            'putaran'    => $putaran,
            'data'       => json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'updated_at' => date('Y-m-d H:i:s'),
        ];

        $tabel = $this->db->prefixTable('undian_siaran');
        $this->db->query(
            "INSERT INTO {$tabel} (acara_id, status, putaran, data, updated_at) VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE status = VALUES(status), putaran = VALUES(putaran), data = VALUES(data), updated_at = VALUES(updated_at)",
            [$acaraId, $nilai['status'], $nilai['putaran'], $nilai['data'], $nilai['updated_at']],
        );
    }
}
