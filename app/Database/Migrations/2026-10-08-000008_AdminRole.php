<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * D-06: kolom `admin.role` VARCHAR(20) NOT NULL DEFAULT 'admin'.
 * Nilai sah: `superadmin` | `admin` (`AdminModel::ROLES`).
 *
 * Saat kolom baru ditambahkan, SEMUA admin yang sudah ada menjadi
 * `superadmin` — sebelum ini semua akun berhak penuh, jadi tidak ada yang
 * kehilangan akses. Admin baru dari `php spark admin:password` menjadi
 * `superadmin` bila belum ada admin sama sekali (termasuk lewat
 * `undian:install`), selain itu `admin` (atau sesuai `--role`).
 *
 * Idempoten: kolom yang sudah ada tidak diubah (admin baru tidak ikut
 * dinaikkan saat migrasi dijalankan ulang).
 */
class AdminRole extends Migration
{
    public function up(): void
    {
        $this->db->resetDataCache();

        if ($this->db->fieldExists('role', 'admin')) {
            return;
        }

        $this->forge->addColumn('admin', [
            'role' => ['type' => 'VARCHAR', 'constraint' => 20, 'null' => false, 'default' => 'admin', 'after' => 'email'],
        ]);

        $this->db->table('admin')->update(['role' => 'superadmin']);

        $this->db->resetDataCache();
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        if ($this->db->fieldExists('role', 'admin')) {
            $this->forge->dropColumn('admin', 'role');
        }
    }
}
