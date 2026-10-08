<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * - Kolom pembatalan pemenang (D-03): alasan, waktu, admin, updated_at.
 * - Index gabungan untuk query eligibility (D-08 / O-05).
 */
class PemenangBatalDanIndex extends Migration
{
    private const INDEXES = [
        'pemenang'     => [
            'idx_pemenang_hadiah_batal'  => '(`hadiah_id`, `dibatalkan`)',
            'idx_pemenang_peserta_batal' => '(`peserta_id`, `dibatalkan`)',
            'idx_pemenang_acara_batal'   => '(`acara_id`, `dibatalkan`)',
        ],
        'pra_pemenang' => [
            'idx_pra_hadiah_ronde' => '(`hadiah_id`, `ronde_id`)',
        ],
        'peserta'      => [
            'idx_peserta_acara_aktif' => '(`acara_id`, `aktif`)',
        ],
    ];

    public function up(): void
    {
        $this->db->resetDataCache();

        $fields = [
            'alasan_batal'  => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true, 'after' => 'dibatalkan'],
            'dibatalkan_at' => ['type' => 'DATETIME', 'null' => true, 'after' => 'alasan_batal'],
            'dibatalkan_by' => ['type' => 'INT', 'constraint' => 11, 'null' => true, 'after' => 'dibatalkan_at'],
            'updated_at'    => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null],
        ];

        foreach ($fields as $name => $def) {
            if (! $this->db->fieldExists($name, 'pemenang')) {
                $this->forge->addColumn('pemenang', [$name => $def]);
            }
        }

        foreach (self::INDEXES as $table => $indexes) {
            foreach ($indexes as $name => $cols) {
                if (! $this->indexExists($table, $name)) {
                    $this->db->query("ALTER TABLE `" . $this->db->prefixTable($table) . "` ADD INDEX `{$name}` {$cols}");
                }
            }
        }
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        foreach (self::INDEXES as $table => $indexes) {
            foreach (array_keys($indexes) as $name) {
                if ($this->indexExists($table, $name)) {
                    $this->db->query("ALTER TABLE `" . $this->db->prefixTable($table) . "` DROP INDEX `{$name}`");
                }
            }
        }

        foreach (['alasan_batal', 'dibatalkan_at', 'dibatalkan_by', 'updated_at'] as $name) {
            if ($this->db->fieldExists($name, 'pemenang')) {
                $this->forge->dropColumn('pemenang', $name);
            }
        }
    }

    private function indexExists(string $table, string $index): bool
    {
        return $this->db->query(
            'SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ? LIMIT 1',
            [$this->db->prefixTable($table), $index],
        )->getRow() !== null;
    }
}
