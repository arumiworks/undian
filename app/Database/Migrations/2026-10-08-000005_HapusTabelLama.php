<?php

namespace App\Database\Migrations;

use App\Database\InfoSkema;
use CodeIgniter\Database\Migration;
use RuntimeException;

/**
 * D-02 / K-12: hapus tabel & view peninggalan server lama yang tidak dipakai
 * kode sama sekali (dicek dengan grep di app/, public/, tests/):
 * `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`,
 * view `v_winner_statistics`. Ikut dihapus trigger `before_pemenang_insert`
 * (D-01; `animation_data` sudah diisi `UndianService`), yang ber-DEFINER
 * `root@localhost` sehingga INSERT pemenang gagal bila user itu tidak ada.
 *
 * Instal baru tidak pernah membuat objek ini (lihat migrasi 000001) → no-op.
 *
 * Keputusan K-12 = "dihapus setelah backup":
 * - `deploy/laragon/update.bat` menjalankan `php spark undian:backup`
 *   (mysqldump seluruh database, termasuk tabel & view ini) SEBELUM
 *   `php spark migrate --all`, dan berhenti bila backup gagal.
 * - Bila mysqldump tidak ada, `undian:backup` hanya mengekspor tabel aplikasi
 *   ke JSON (tanpa tabel lama ini). Karena itu migrasi ini menyimpan sendiri
 *   isi tabel lama yang tidak kosong ke `writable/backups/d02-tabel-lama-*.json`
 *   sebelum menghapusnya; gagal menulis → migrasi dibatalkan.
 *
 * `down()` tidak membuat ulang objek ini: tidak ada kode yang memakainya, dan
 * strukturnya tetap terdokumentasi di `docs/schema-baseline.sql` (datanya di
 * backup).
 */
class HapusTabelLama extends Migration
{
    use InfoSkema;

    public const TABEL_LAMA = ['animation_presets', 'background_presets', 'sound_effects', 'undian_presets'];
    public const VIEW_LAMA  = 'v_winner_statistics';
    public const TRIGGER    = 'before_pemenang_insert';

    public function up(): void
    {
        $this->db->resetDataCache();

        $this->backupIsi();

        // View dulu (merujuk pemenang/hadiah/ronde). Dump lama membuat tabel
        // pengganti bernama sama sebelum CREATE VIEW — bila CREATE VIEW gagal
        // saat import, yang tertinggal berupa tabel biasa.
        $this->hapus(self::VIEW_LAMA);

        foreach (self::TABEL_LAMA as $tabel) {
            $this->hapus($tabel);
        }

        $this->db->query('DROP TRIGGER IF EXISTS ' . $this->db->escapeIdentifiers(self::TRIGGER));

        $this->db->resetDataCache();
    }

    public function down(): void
    {
        // Sengaja kosong — lihat docblock kelas.
    }

    private function hapus(string $nama): void
    {
        $jenis = $this->jenisTabel($nama);

        if ($jenis === null) {
            return;
        }

        $this->db->query(($jenis === 'VIEW' ? 'DROP VIEW IF EXISTS ' : 'DROP TABLE IF EXISTS ') . $this->tabel($nama));
    }

    /**
     * Simpan isi tabel lama (yang ada & tidak kosong) ke writable/backups.
     */
    private function backupIsi(): void
    {
        $isi = [];

        foreach (self::TABEL_LAMA as $tabel) {
            if ($this->jenisTabel($tabel) !== 'BASE TABLE') {
                continue;
            }
            $rows = $this->db->table($tabel)->get()->getResultArray();
            if ($rows !== []) {
                $isi[$tabel] = $rows;
            }
        }

        if ($isi === []) {
            return;
        }

        $dir = WRITEPATH . 'backups';
        if (! is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }

        $file = $dir . DIRECTORY_SEPARATOR . 'd02-tabel-lama-' . date('Ymd-His') . '.json';
        $json = json_encode(
            ['dibuat' => date('c'), 'database' => $this->db->getDatabase(), 'tabel' => $isi],
            JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE,
        );

        if ($json === false || @file_put_contents($file, $json) === false) {
            throw new RuntimeException('D-02: gagal menyimpan backup tabel lama ke ' . $file . ' — tabel tidak dihapus.');
        }

        log_message('notice', 'D-02: isi tabel lama ({tabel}) disimpan ke {file} sebelum dihapus.', [
            'tabel' => implode(', ', array_keys($isi)),
            'file'  => clean_path($file),
        ]);
    }
}
