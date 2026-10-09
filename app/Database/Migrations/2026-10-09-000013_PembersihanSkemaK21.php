<?php

namespace App\Database\Migrations;

use App\Database\InfoSkema;
use CodeIgniter\Database\Migration;
use RuntimeException;

/**
 * Pembersihan skema setelah UAT (disetujui pengguna 2026-10-09):
 *
 * 1. K-21: hapus kolom `peserta.external_code` (sejak R-02 tidak diisi, ditampilkan,
 *    dicari, atau diekspor). Nilai lama yang tidak kosong disimpan dulu ke
 *    `writable/backups/k21-external-code-*.json` (selain backup mysqldump yang
 *    dijalankan `update.bat` sebelum migrasi); gagal menulis → migrasi dibatalkan.
 * 2. FK `pemenang.dibatalkan_by` → `admin.id` ON DELETE SET NULL (pola sama dengan
 *    `verified_by`, D-04). Nilai yang tidak menunjuk admin yang ada → NULL.
 * 3. FK `pra_pemenang.ronde_id` → `ronde.id` ON DELETE CASCADE. Bukan SET NULL:
 *    `ronde_id` NULL berarti pra-pemenang berlaku di **semua** ronde
 *    (`UndianService::praPemenangBerlaku()`), jadi menghapus ronde tidak boleh
 *    mengubahnya menjadi pra-pemenang semua ronde. CASCADE = perilaku `Ronde::hapus`
 *    selama ini (menghapus pra-pemenangnya). Baris yatim (ronde sudah tidak ada) ikut
 *    dihapus — sebelumnya pun tidak pernah berlaku — dan disalin ke berkas backup yang sama.
 *
 * Idempoten: aman untuk instal baru maupun DB hasil upgrade. `down()` membuang FK dan
 * membuat ulang kolom `external_code` (kosong; isinya ada di berkas backup).
 */
class PembersihanSkemaK21 extends Migration
{
    use InfoSkema;

    public const FK_BATAL = 'fk_pemenang_dibatalkan_by';
    public const FK_PRA   = 'fk_pra_pemenang_ronde';

    public function up(): void
    {
        $this->db->resetDataCache();

        $peserta  = $this->tabel('peserta');
        $pemenang = $this->tabel('pemenang');
        $pra      = $this->tabel('pra_pemenang');
        $admin    = $this->tabel('admin');
        $ronde    = $this->tabel('ronde');

        // --- backup dulu: external_code lama + pra-pemenang yatim -----------
        $backup = [];
        if ($this->db->fieldExists('external_code', 'peserta')) {
            $rows = $this->db->query(
                "SELECT `id`, `acara_id`, `nama`, `kupon_undian`, `external_code` FROM {$peserta}
                 WHERE `external_code` IS NOT NULL AND `external_code` <> '' ORDER BY `id`",
            )->getResultArray();
            if ($rows !== []) {
                $backup['peserta_external_code'] = $rows;
            }
        }
        if (! $this->foreignKeyExists('pra_pemenang', self::FK_PRA)) {
            $yatim = $this->db->query(
                "SELECT p.* FROM {$pra} p LEFT JOIN {$ronde} r ON r.`id` = p.`ronde_id`
                 WHERE p.`ronde_id` IS NOT NULL AND r.`id` IS NULL ORDER BY p.`id`",
            )->getResultArray();
            if ($yatim !== []) {
                $backup['pra_pemenang_tanpa_ronde'] = $yatim;
            }
        }
        $this->simpanBackup($backup);

        // --- 1. K-21: hapus peserta.external_code --------------------------
        if ($this->db->fieldExists('external_code', 'peserta')) {
            if ($this->indexExists('peserta', 'external_code')) {
                $this->db->query("ALTER TABLE {$peserta} DROP INDEX `external_code`");
            }
            $this->db->query("ALTER TABLE {$peserta} DROP COLUMN `external_code`");
        }

        // --- 2. FK pemenang.dibatalkan_by → admin ---------------------------
        if ($this->db->fieldExists('dibatalkan_by', 'pemenang') && ! $this->foreignKeyExists('pemenang', self::FK_BATAL)) {
            $this->db->query(
                "UPDATE {$pemenang} p LEFT JOIN {$admin} a ON a.`id` = p.`dibatalkan_by`
                 SET p.`dibatalkan_by` = NULL WHERE p.`dibatalkan_by` IS NOT NULL AND a.`id` IS NULL",
            );
            if (! $this->indexExists('pemenang', 'idx_pemenang_dibatalkan_by')) {
                $this->db->query("ALTER TABLE {$pemenang} ADD INDEX `idx_pemenang_dibatalkan_by` (`dibatalkan_by`)");
            }
            $this->db->query("ALTER TABLE {$pemenang} ADD CONSTRAINT `" . self::FK_BATAL . "` FOREIGN KEY (`dibatalkan_by`) REFERENCES {$admin} (`id`) ON DELETE SET NULL");
        }

        // --- 3. FK pra_pemenang.ronde_id → ronde (CASCADE) ------------------
        if (! $this->foreignKeyExists('pra_pemenang', self::FK_PRA)) {
            if (isset($backup['pra_pemenang_tanpa_ronde'])) {
                $ids = array_map('intval', array_column($backup['pra_pemenang_tanpa_ronde'], 'id'));

                foreach (array_chunk($ids, 1000) as $potong) {
                    $this->db->query("DELETE FROM {$pra} WHERE `id` IN (" . implode(',', $potong) . ')');
                }
            }
            // index (hadiah_id, ronde_id) dari migrasi 000003 tidak diawali ronde_id → butuh index sendiri
            if (! $this->indexExists('pra_pemenang', 'idx_pra_ronde')) {
                $this->db->query("ALTER TABLE {$pra} ADD INDEX `idx_pra_ronde` (`ronde_id`)");
            }
            $this->db->query("ALTER TABLE {$pra} ADD CONSTRAINT `" . self::FK_PRA . "` FOREIGN KEY (`ronde_id`) REFERENCES {$ronde} (`id`) ON DELETE CASCADE");
        }

        $this->db->resetDataCache();
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        foreach ([['pra_pemenang', self::FK_PRA, 'idx_pra_ronde'], ['pemenang', self::FK_BATAL, 'idx_pemenang_dibatalkan_by']] as [$tabel, $fk, $idx]) {
            if ($this->foreignKeyExists($tabel, $fk)) {
                $this->db->query('ALTER TABLE ' . $this->tabel($tabel) . " DROP FOREIGN KEY `{$fk}`");
            }
            if ($this->indexExists($tabel, $idx)) {
                $this->db->query('ALTER TABLE ' . $this->tabel($tabel) . " DROP INDEX `{$idx}`");
            }
        }

        if (! $this->db->fieldExists('external_code', 'peserta')) {
            $this->forge->addColumn('peserta', [
                'external_code' => ['type' => 'VARCHAR', 'constraint' => 64, 'null' => true, 'after' => 'kupon_undian'],
            ]);
        }

        $this->db->resetDataCache();
    }

    /**
     * @param array<string, list<array<string, mixed>>> $isi
     */
    private function simpanBackup(array $isi): void
    {
        if ($isi === []) {
            return;
        }

        $dir = WRITEPATH . 'backups';
        if (! is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }

        $file = $dir . DIRECTORY_SEPARATOR . 'k21-external-code-' . date('Ymd-His') . '.json';
        $json = json_encode(
            ['dibuat' => date('c'), 'database' => $this->db->getDatabase(), 'data' => $isi],
            JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE,
        );

        if ($json === false || @file_put_contents($file, $json) === false) {
            throw new RuntimeException('K-21: gagal menyimpan backup ke ' . $file . ' — skema tidak diubah.');
        }

        log_message('notice', 'K-21: {jenis} disimpan ke {file} sebelum pembersihan skema.', [
            'jenis' => implode(', ', array_keys($isi)),
            'file'  => clean_path($file),
        ]);
    }
}
