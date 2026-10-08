<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * Layar publik read-only (layar kedua):
 *
 * - `acara.token_layar`: token acak 128-bit (hex) untuk URL `/tayang/{token}`.
 *   NULL = layar publik nonaktif. Dibuat/diganti/dicabut dari halaman
 *   Persiapan Undian (POST + CSRF), tidak pernah id berurutan.
 * - `undian_siaran`: keadaan undian terakhir per acara yang boleh dilihat
 *   publik (menunggu/siap/mengundi/pemenang/batal) + data tampilnya (JSON).
 *   Pemenang baru masuk ke sini setelah transaksi `draw()` tersimpan.
 *
 * Idempoten: aman dijalankan ulang di database baru maupun lama.
 */
class LayarPublik extends Migration
{
    public function up(): void
    {
        $this->db->resetDataCache();

        if (! $this->db->fieldExists('token_layar', 'acara')) {
            $this->forge->addColumn('acara', [
                'token_layar' => ['type' => 'CHAR', 'constraint' => 32, 'null' => true, 'after' => 'preset_id'],
            ]);
        }

        if (! $this->indexExists('acara', 'uq_acara_token_layar')) {
            $this->db->query('ALTER TABLE `' . $this->db->prefixTable('acara') . '` ADD UNIQUE INDEX `uq_acara_token_layar` (`token_layar`)');
        }

        if (! $this->db->tableExists('undian_siaran')) {
            $this->forge->addField([
                'acara_id'   => ['type' => 'INT', 'constraint' => 11],
                'status'     => ['type' => 'VARCHAR', 'constraint' => 20, 'default' => 'menunggu'],
                'putaran'    => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'default' => 0],
                'data'       => ['type' => 'MEDIUMTEXT', 'null' => true],
                'updated_at' => ['type' => 'DATETIME', 'null' => true],
            ]);
            $this->forge->addPrimaryKey('acara_id');
            $this->forge->addForeignKey('acara_id', 'acara', 'id', '', 'CASCADE', 'fk_undian_siaran_acara');
            $this->forge->createTable('undian_siaran', true, ['ENGINE' => 'InnoDB', 'DEFAULT CHARSET' => 'utf8mb4', 'COLLATE' => 'utf8mb4_general_ci']);
        }
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        $this->forge->dropTable('undian_siaran', true);

        if ($this->indexExists('acara', 'uq_acara_token_layar')) {
            $this->db->query('ALTER TABLE `' . $this->db->prefixTable('acara') . '` DROP INDEX `uq_acara_token_layar`');
        }
        if ($this->db->fieldExists('token_layar', 'acara')) {
            $this->forge->dropColumn('acara', 'token_layar');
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
