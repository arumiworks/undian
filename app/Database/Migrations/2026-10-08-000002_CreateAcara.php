<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;
use CodeIgniter\Database\RawSql;

/**
 * Multi-acara: setiap acara (mis. "Gathering Semarang") punya tempat,
 * spesifikasi layar/videotron, dan datanya sendiri (peserta, hadiah,
 * ronde, pra-pemenang, pemenang).
 *
 * - Tabel `acara` + `undian_lock` (lock undian per acara, menggantikan
 *   `draw_lock` global).
 * - Kolom `acara_id` di tabel data. Data lama otomatis masuk ke
 *   "Acara Utama" yang dibuat di sini.
 * - Kupon unik per acara (bukan lagi global).
 *
 * Idempoten: aman untuk database baru maupun database lama hasil import.
 */
class CreateAcara extends Migration
{
    /**
     * Tabel data yang dipisah per acara.
     */
    public const SCOPED_TABLES = ['peserta', 'hadiah', 'ronde', 'pra_pemenang', 'pemenang'];

    public function up(): void
    {
        $this->db->resetDataCache();

        if (! $this->db->tableExists('acara')) {
            $this->forge->addField([
                'id'              => ['type' => 'INT', 'constraint' => 11, 'auto_increment' => true],
                'nama'            => ['type' => 'VARCHAR', 'constraint' => 191],
                'kota'            => ['type' => 'VARCHAR', 'constraint' => 100, 'null' => true],
                'tempat'          => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => true, 'comment' => 'Nama venue/gedung'],
                'alamat'          => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
                'tanggal_mulai'   => ['type' => 'DATE', 'null' => true],
                'tanggal_selesai' => ['type' => 'DATE', 'null' => true],
                'layar_jenis'     => ['type' => 'VARCHAR', 'constraint' => 30, 'default' => 'monitor', 'comment' => 'monitor|proyektor|videotron|led_tv'],
                'layar_rasio'     => ['type' => 'VARCHAR', 'constraint' => 20, 'default' => '16:9', 'comment' => 'Preset rasio atau custom'],
                'layar_rasio_w'   => ['type' => 'DECIMAL', 'constraint' => '8,3', 'default' => 16],
                'layar_rasio_h'   => ['type' => 'DECIMAL', 'constraint' => '8,3', 'default' => 9],
                'layar_lebar_px'  => ['type' => 'INT', 'constraint' => 11, 'null' => true],
                'layar_tinggi_px' => ['type' => 'INT', 'constraint' => 11, 'null' => true],
                'layar_lebar_m'   => ['type' => 'DECIMAL', 'constraint' => '6,2', 'null' => true],
                'layar_tinggi_m'  => ['type' => 'DECIMAL', 'constraint' => '6,2', 'null' => true],
                'pixel_pitch_mm'  => ['type' => 'DECIMAL', 'constraint' => '5,2', 'null' => true],
                'safe_area_pct'   => ['type' => 'TINYINT', 'constraint' => 3, 'unsigned' => true, 'default' => 4, 'comment' => 'Margin aman tepi layar (%)'],
                'layar_catatan'   => ['type' => 'TEXT', 'null' => true],
                'preset_id'       => ['type' => 'INT', 'constraint' => 11, 'null' => true],
                'status'          => ['type' => 'ENUM', 'constraint' => ['draft', 'aktif', 'selesai'], 'default' => 'aktif'],
                'created_at'      => ['type' => 'TIMESTAMP', 'null' => false, 'default' => new RawSql('CURRENT_TIMESTAMP')],
                'updated_at'      => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null],
            ]);
            $this->forge->addPrimaryKey('id');
            $this->forge->addKey('status', false, false, 'idx_acara_status');
            $this->forge->addForeignKey('preset_id', 'presets', 'id', '', 'SET NULL', 'fk_acara_preset');
            $this->forge->createTable('acara', true, ['ENGINE' => 'InnoDB', 'DEFAULT CHARSET' => 'utf8mb4', 'COLLATE' => 'utf8mb4_general_ci']);
        }

        $defaultId = $this->ensureDefaultAcara();

        foreach (self::SCOPED_TABLES as $table) {
            if (! $this->db->fieldExists('acara_id', $table)) {
                $this->forge->addColumn($table, [
                    'acara_id' => ['type' => 'INT', 'constraint' => 11, 'null' => true, 'after' => 'id'],
                ]);
            }

            $this->db->table($table)->where('acara_id', null)->update(['acara_id' => $defaultId]);

            if (! $this->indexExists($table, "idx_{$table}_acara")) {
                $this->db->query('ALTER TABLE `' . $this->db->prefixTable($table) . "` ADD INDEX `idx_{$table}_acara` (`acara_id`)");
            }

            if (! $this->foreignKeyExists($table, "fk_{$table}_acara")) {
                $this->db->query('ALTER TABLE `' . $this->db->prefixTable($table) . "` ADD CONSTRAINT `fk_{$table}_acara` FOREIGN KEY (`acara_id`) REFERENCES `" . $this->db->prefixTable('acara') . '` (`id`) ON DELETE CASCADE');
            }
        }

        // Kupon unik per acara
        if ($this->indexExists('peserta', 'unique_kupon')) {
            $this->db->query('ALTER TABLE `' . $this->db->prefixTable('peserta') . '` DROP INDEX `unique_kupon`');
        }
        if (! $this->indexExists('peserta', 'uq_peserta_acara_kupon')) {
            $this->db->query('ALTER TABLE `' . $this->db->prefixTable('peserta') . '` ADD UNIQUE INDEX `uq_peserta_acara_kupon` (`acara_id`, `kupon_undian`)');
        }

        // Lock undian per acara
        if (! $this->db->tableExists('undian_lock')) {
            $this->forge->addField([
                'acara_id'  => ['type' => 'INT', 'constraint' => 11],
                'locked_by' => ['type' => 'INT', 'constraint' => 11, 'null' => true],
                'token'     => ['type' => 'VARCHAR', 'constraint' => 64, 'null' => true],
                'locked_at' => ['type' => 'DATETIME', 'null' => true],
            ]);
            $this->forge->addPrimaryKey('acara_id');
            $this->forge->addForeignKey('acara_id', 'acara', 'id', '', 'CASCADE', 'fk_undian_lock_acara');
            $this->forge->addForeignKey('locked_by', 'admin', 'id', '', 'SET NULL', 'fk_undian_lock_admin');
            $this->forge->createTable('undian_lock', true, ['ENGINE' => 'InnoDB', 'DEFAULT CHARSET' => 'utf8mb4', 'COLLATE' => 'utf8mb4_general_ci']);
        }

        // Lock global lama tidak dipakai lagi
        $this->forge->dropTable('draw_lock', true);
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        $this->forge->dropTable('undian_lock', true);

        if ($this->indexExists('peserta', 'uq_peserta_acara_kupon')) {
            $this->db->query('ALTER TABLE `' . $this->db->prefixTable('peserta') . '` DROP INDEX `uq_peserta_acara_kupon`');
        }

        foreach (self::SCOPED_TABLES as $table) {
            if ($this->foreignKeyExists($table, "fk_{$table}_acara")) {
                $this->db->query('ALTER TABLE `' . $this->db->prefixTable($table) . "` DROP FOREIGN KEY `fk_{$table}_acara`");
            }
            if ($this->db->fieldExists('acara_id', $table)) {
                $this->forge->dropColumn($table, 'acara_id');
            }
        }

        $this->forge->dropTable('acara', true);
    }

    private function ensureDefaultAcara(): int
    {
        $row = $this->db->table('acara')->select('id')->orderBy('id', 'ASC')->get(1)->getRowArray();
        if ($row) {
            return (int) $row['id'];
        }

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

        return (int) $this->db->insertID();
    }

    private function indexExists(string $table, string $index): bool
    {
        return $this->db->query(
            'SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ? LIMIT 1',
            [$this->db->prefixTable($table), $index],
        )->getRow() !== null;
    }

    private function foreignKeyExists(string $table, string $name): bool
    {
        return $this->db->query(
            "SELECT 1 FROM information_schema.table_constraints WHERE table_schema = DATABASE() AND table_name = ? AND constraint_name = ? AND constraint_type = 'FOREIGN KEY' LIMIT 1",
            [$this->db->prefixTable($table), $name],
        )->getRow() !== null;
    }
}
