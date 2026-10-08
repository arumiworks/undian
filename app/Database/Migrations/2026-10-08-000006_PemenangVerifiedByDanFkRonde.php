<?php

namespace App\Database\Migrations;

use App\Database\InfoSkema;
use CodeIgniter\Database\Migration;

/**
 * D-04:
 * - `pemenang.verified_by` VARCHAR(50) → INT NULL berisi `admin.id`, dengan
 *   FK `fk_pemenang_verified_by` → `admin.id` ON DELETE SET NULL (sama seperti
 *   `audit_log.admin_id`, `presets.author_id`). Nilai lama yang tidak numerik
 *   atau tidak menunjuk admin yang ada → NULL (`verified_at` tetap).
 * - FK `fk_pemenang_ronde` `pemenang.ronde_id` → `ronde.id` ON DELETE SET NULL.
 *   Bukan RESTRICT: hapus acara men-CASCADE ronde & pemenang sekaligus dalam
 *   urutan yang tidak dijamin, dan `Ronde::hapus` boleh menghapus ronde yang
 *   hanya punya pemenang *dibatalkan* — riwayat pemenang tetap ada, rondenya
 *   kosong (semua query memakai LEFT JOIN ke ronde). Bukan CASCADE: hasil
 *   undian tidak boleh hilang karena ronde dihapus. `ResetService` sudah
 *   menghapus `pemenang` sebelum `ronde` (atau TRUNCATE dengan FK check mati).
 *   `ronde_id` yatim (ronde sudah tidak ada) → NULL; pemenang tidak dihapus.
 *
 * Idempoten: aman untuk instal baru (000001) maupun DB hasil upgrade.
 */
class PemenangVerifiedByDanFkRonde extends Migration
{
    use InfoSkema;

    public function up(): void
    {
        $this->db->resetDataCache();

        $pemenang = $this->tabel('pemenang');
        $admin    = $this->tabel('admin');
        $ronde    = $this->tabel('ronde');

        // --- verified_by → INT ---------------------------------------------
        if ($this->tipeKolom('pemenang', 'verified_by') !== 'int') {
            $this->db->query("UPDATE {$pemenang} SET `verified_by` = NULL WHERE `verified_by` IS NOT NULL AND `verified_by` NOT REGEXP '^[0-9]{1,9}$'");
            $this->db->query("ALTER TABLE {$pemenang} MODIFY `verified_by` INT(11) NULL DEFAULT NULL");
        }

        if (! $this->foreignKeyExists('pemenang', 'fk_pemenang_verified_by')) {
            $this->db->query(
                "UPDATE {$pemenang} p LEFT JOIN {$admin} a ON a.`id` = p.`verified_by`
                 SET p.`verified_by` = NULL WHERE p.`verified_by` IS NOT NULL AND a.`id` IS NULL",
            );

            if (! $this->indexExists('pemenang', 'idx_pemenang_verified_by')) {
                $this->db->query("ALTER TABLE {$pemenang} ADD INDEX `idx_pemenang_verified_by` (`verified_by`)");
            }
            $this->db->query("ALTER TABLE {$pemenang} ADD CONSTRAINT `fk_pemenang_verified_by` FOREIGN KEY (`verified_by`) REFERENCES {$admin} (`id`) ON DELETE SET NULL");
        }

        // --- FK ronde_id ---------------------------------------------------
        if (! $this->foreignKeyExists('pemenang', 'fk_pemenang_ronde')) {
            $this->db->query(
                "UPDATE {$pemenang} p LEFT JOIN {$ronde} r ON r.`id` = p.`ronde_id`
                 SET p.`ronde_id` = NULL WHERE p.`ronde_id` IS NOT NULL AND r.`id` IS NULL",
            );

            if (! $this->indexExists('pemenang', 'idx_pemenang_ronde')) {
                $this->db->query("ALTER TABLE {$pemenang} ADD INDEX `idx_pemenang_ronde` (`ronde_id`)");
            }
            $this->db->query("ALTER TABLE {$pemenang} ADD CONSTRAINT `fk_pemenang_ronde` FOREIGN KEY (`ronde_id`) REFERENCES {$ronde} (`id`) ON DELETE SET NULL");
        }

        $this->db->resetDataCache();
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        $pemenang = $this->tabel('pemenang');

        foreach (['fk_pemenang_ronde', 'fk_pemenang_verified_by'] as $fk) {
            if ($this->foreignKeyExists('pemenang', $fk)) {
                $this->db->query("ALTER TABLE {$pemenang} DROP FOREIGN KEY `{$fk}`");
            }
        }

        if ($this->indexExists('pemenang', 'idx_pemenang_verified_by')) {
            $this->db->query("ALTER TABLE {$pemenang} DROP INDEX `idx_pemenang_verified_by`");
        }

        if ($this->tipeKolom('pemenang', 'verified_by') === 'int') {
            $this->db->query("ALTER TABLE {$pemenang} MODIFY `verified_by` VARCHAR(50) NULL DEFAULT NULL");
        }

        $this->db->resetDataCache();
    }
}
