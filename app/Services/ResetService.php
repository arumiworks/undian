<?php

namespace App\Services;

use CodeIgniter\Database\BaseBuilder;
use CodeIgniter\Database\BaseConnection;
use Config\Database;
use DirectoryIterator;
use InvalidArgumentException;

/**
 * Reset data undian, dipakai oleh `php spark undian:reset`.
 *
 * Cakupan (scope):
 *  - hasil : pemenang + lock undian + riwayat pemakaian preset
 *            (peserta/hadiah/ronde tetap; undian bisa diulang dari awal)
 *  - data  : hasil + pra-pemenang, peserta, hadiah, ronde
 *            (acara, admin, preset, template, brand tetap)
 *  - semua : seluruh tabel kecuali admin; acara dikosongkan lalu dibuat
 *            ulang "Acara Utama"
 *
 * `hasil` dan `data` bisa dibatasi ke satu acara.
 */
class ResetService
{
    public const SCOPES = ['hasil', 'data', 'semua'];

    /**
     * Urutan hapus: anak dulu baru induk.
     */
    private const TABLES = [
        'hasil' => ['pemenang', 'undian_lock', 'undian_siaran', 'preset_usage'],
        'data'  => ['pemenang', 'undian_lock', 'undian_siaran', 'preset_usage', 'pra_pemenang', 'peserta', 'hadiah', 'ronde'],
        'semua' => [
            'pemenang', 'undian_lock', 'undian_siaran', 'preset_usage', 'pra_pemenang', 'peserta', 'hadiah', 'ronde',
            'acara', 'preset_assets', 'presets', 'hadiah_templates', 'brands', 'audit_log',
        ],
    ];

    /**
     * Folder upload yang dikosongkan bila diminta (scope semua): semua folder profil
     * UploadService (termasuk `latar` & `kotak`) + `hadiah_bg` (berkas lama, profilnya
     * sudah diganti `latar`) + `sounds`.
     */
    public const UPLOAD_DIRS = ['hadiah', 'hadiah_bg', 'latar', 'kotak', 'judul', 'avatars', 'template_hadiah', 'template_hadiah_bg', 'sounds'];

    private BaseConnection $db;

    public function __construct(?BaseConnection $db = null)
    {
        $this->db = $db ?? Database::connect();
    }

    /**
     * Jumlah baris yang akan terhapus per tabel.
     *
     * @return array<string, int>
     */
    public function preview(string $scope, ?int $acaraId = null): array
    {
        $this->assertScope($scope, $acaraId);

        $counts = [];

        foreach (self::TABLES[$scope] as $table) {
            if (! $this->db->tableExists($table)) {
                continue;
            }
            $builder = $this->db->table($table);
            if ($acaraId !== null) {
                $this->scopeToAcara($builder, $table, $acaraId);
            }
            $counts[$table] = $builder->countAllResults();
        }

        return $counts;
    }

    /**
     * Simpan salinan JSON tabel yang akan dihapus ke writable/backups.
     *
     * @return string path file backup
     */
    public function backup(string $scope, ?int $acaraId = null): string
    {
        $this->assertScope($scope, $acaraId);

        $dir = WRITEPATH . 'backups';
        if (! is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $data = [
            'dibuat' => date('c'),
            'scope'  => $scope,
            'acara'  => $acaraId,
            'tabel'  => [],
        ];

        foreach (self::TABLES[$scope] as $table) {
            if (! $this->db->tableExists($table)) {
                continue;
            }
            $builder = $this->db->table($table);
            if ($acaraId !== null) {
                $this->scopeToAcara($builder, $table, $acaraId);
            }
            $data['tabel'][$table] = $builder->get()->getResultArray();
        }

        $file = $dir . DIRECTORY_SEPARATOR . 'reset-' . $scope . ($acaraId ? '-acara' . $acaraId : '') . '-' . date('Ymd-His') . '.json';
        file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));

        return $file;
    }

    /**
     * Jalankan reset.
     *
     * @return array<string, int> baris terhapus per tabel
     */
    public function run(string $scope, ?int $acaraId = null): array
    {
        $this->assertScope($scope, $acaraId);

        $counts = $this->preview($scope, $acaraId);

        if ($acaraId === null) {
            // TRUNCATE tidak bisa di dalam transaksi & butuh FK check mati.
            $this->db->disableForeignKeyChecks();

            try {
                foreach (array_keys($counts) as $table) {
                    $this->db->table($table)->truncate();
                }
            } finally {
                $this->db->enableForeignKeyChecks();
            }

            if ($scope === 'semua') {
                $this->createDefaultAcara();
            }

            return $counts;
        }

        $this->db->transException(true)->transStart();

        foreach (array_keys($counts) as $table) {
            $builder = $this->db->table($table);
            $this->scopeToAcara($builder, $table, $acaraId);
            $builder->delete();
        }

        $this->db->transComplete();

        return $counts;
    }

    /**
     * Hapus file upload (kecuali index.html & gambar default).
     */
    public function clearUploads(): int
    {
        $deleted = 0;

        foreach (self::UPLOAD_DIRS as $sub) {
            $dir = FCPATH . 'uploads' . DIRECTORY_SEPARATOR . $sub;
            if (! is_dir($dir)) {
                continue;
            }

            foreach (new DirectoryIterator($dir) as $file) {
                if ($file->isDot() || ! $file->isFile()) {
                    continue;
                }
                if (in_array($file->getFilename(), ['index.html', 'default.png', '.gitkeep'], true)) {
                    continue;
                }
                if (@unlink($file->getPathname())) {
                    $deleted++;
                }
            }
        }

        return $deleted;
    }

    private function assertScope(string $scope, ?int $acaraId): void
    {
        if (! in_array($scope, self::SCOPES, true)) {
            throw new InvalidArgumentException('Scope tidak dikenal: ' . $scope . ' (pilih: ' . implode(', ', self::SCOPES) . ')');
        }
        if ($scope === 'semua' && $acaraId !== null) {
            throw new InvalidArgumentException('Scope "semua" tidak bisa dibatasi per acara. Gunakan scope "data".');
        }
    }

    /**
     * @param BaseBuilder $builder
     */
    private function scopeToAcara($builder, string $table, int $acaraId): void
    {
        switch ($table) {
            case 'undian_lock':
            case 'undian_siaran':
                $builder->where('acara_id', $acaraId);
                break;

            case 'preset_usage':
                $builder->whereIn('hadiah_id', static fn ($q) => $q->select('id')->from('hadiah')->where('acara_id', $acaraId));
                break;

            default:
                $builder->where('acara_id', $acaraId);
        }
    }

    private function createDefaultAcara(): void
    {
        $this->db->table('acara')->insert([
            'nama'            => 'Acara Utama',
            'layar_jenis'     => 'monitor',
            'layar_rasio'     => '16:9',
            'layar_rasio_w'   => 16,
            'layar_rasio_h'   => 9,
            'layar_lebar_px'  => 1920,
            'layar_tinggi_px' => 1080,
            'status'          => 'aktif',
        ]);
    }
}
