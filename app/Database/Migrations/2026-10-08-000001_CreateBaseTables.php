<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;
use CodeIgniter\Database\RawSql;

/**
 * Skema dasar Sistem Undian (mengikuti docs/schema-baseline.sql).
 *
 * Semua tabel dibuat dengan IF NOT EXISTS, jadi aman dijalankan pada
 * database lama hasil import dump: tabel yang sudah ada dilewati, data
 * tidak disentuh. Perubahan skema berikutnya ada di migrasi terpisah.
 *
 * Tabel lama yang tidak dipakai kode (animation_presets, background_presets,
 * sound_effects, undian_presets, view v_winner_statistics) sengaja tidak
 * dibuat (keputusan K-12); di DB hasil upgrade dihapus migrasi 000005.
 * verified_by (D-04), unique pra_pemenang (D-05), admin.role (D-06): 000006–000008.
 */
class CreateBaseTables extends Migration
{
    private const TABLE_ATTR = ['ENGINE' => 'InnoDB', 'DEFAULT CHARSET' => 'utf8mb4', 'COLLATE' => 'utf8mb4_general_ci'];

    public function up(): void
    {
        $this->createAdmin();
        $this->createBrands();
        $this->createPresets();
        $this->createPresetAssets();
        $this->createHadiahTemplates();
        $this->createRonde();
        $this->createPeserta();
        $this->createHadiah();
        $this->createPemenang();
        $this->createPraPemenang();
        $this->createPresetUsage();
        $this->createAuditLog();
    }

    public function down(): void
    {
        $this->db->disableForeignKeyChecks();

        foreach ([
            'audit_log', 'preset_usage', 'pra_pemenang', 'pemenang', 'hadiah', 'peserta', 'ronde',
            'hadiah_templates', 'preset_assets', 'presets', 'brands', 'admin',
        ] as $table) {
            $this->forge->dropTable($table, true);
        }

        $this->db->enableForeignKeyChecks();
    }

    private function id(): array
    {
        return ['type' => 'INT', 'constraint' => 11, 'auto_increment' => true];
    }

    private function createdAt(): array
    {
        return ['type' => 'TIMESTAMP', 'null' => false, 'default' => new RawSql('CURRENT_TIMESTAMP')];
    }

    private function updatedAt(): array
    {
        return ['type' => 'TIMESTAMP', 'null' => true, 'default' => null];
    }

    private function createAdmin(): void
    {
        $this->forge->addField([
            'id'            => $this->id(),
            'username'      => ['type' => 'VARCHAR', 'constraint' => 100],
            'password_hash' => ['type' => 'VARCHAR', 'constraint' => 255],
            'nama'          => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => true],
            'email'         => ['type' => 'VARCHAR', 'constraint' => 150, 'null' => true],
            'created_at'    => $this->createdAt(),
            'updated_at'    => $this->updatedAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('username', 'username');
        $this->forge->createTable('admin', true, self::TABLE_ATTR);
    }

    private function createBrands(): void
    {
        $this->forge->addField([
            'id'          => $this->id(),
            'code'        => ['type' => 'VARCHAR', 'constraint' => 60],
            'name'        => ['type' => 'VARCHAR', 'constraint' => 191],
            'description' => ['type' => 'TEXT', 'null' => true],
            'created_at'  => $this->createdAt(),
            'updated_at'  => $this->updatedAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('code', 'code');
        $this->forge->createTable('brands', true, self::TABLE_ATTR);
    }

    private function createPresets(): void
    {
        $this->forge->addField([
            'id'                 => $this->id(),
            'name'               => ['type' => 'VARCHAR', 'constraint' => 191],
            'slug'               => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => true],
            'brand_id'           => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'cols'               => ['type' => 'TINYINT', 'constraint' => 3, 'unsigned' => true, 'default' => 3],
            'total_hadiah'       => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'config'             => ['type' => 'LONGTEXT'],
            'thumbnail_url'      => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'preview_url'        => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'author_id'          => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'version'            => ['type' => 'INT', 'constraint' => 11, 'default' => 1],
            'is_public'          => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'created_at'         => $this->createdAt(),
            'updated_at'         => $this->updatedAt(),
            'animation_config'   => ['type' => 'JSON', 'null' => true],
            'sound_config'       => ['type' => 'JSON', 'null' => true],
            'keyboard_shortcuts' => ['type' => 'JSON', 'null' => true],
            'ui_config'          => ['type' => 'JSON', 'null' => true],
            'is_default'         => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addKey('brand_id', false, false, 'idx_presets_brand');
        $this->forge->addKey('author_id', false, false, 'idx_presets_author');
        $this->forge->addForeignKey('brand_id', 'brands', 'id', '', 'SET NULL', 'fk_presets_brand');
        $this->forge->addForeignKey('author_id', 'admin', 'id', '', 'SET NULL', 'fk_presets_author');
        $this->forge->createTable('presets', true, self::TABLE_ATTR);
    }

    private function createPresetAssets(): void
    {
        $this->forge->addField([
            'id'         => $this->id(),
            'preset_id'  => ['type' => 'INT', 'constraint' => 11],
            'type'       => ['type' => 'VARCHAR', 'constraint' => 50],
            'url'        => ['type' => 'VARCHAR', 'constraint' => 1024],
            'meta'       => ['type' => 'JSON', 'null' => true],
            'created_at' => $this->createdAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('preset_id', 'presets', 'id', '', 'CASCADE', 'fk_preset_assets_preset');
        $this->forge->createTable('preset_assets', true, self::TABLE_ATTR);
    }

    private function createHadiahTemplates(): void
    {
        $this->forge->addField([
            'id'             => $this->id(),
            'name'           => ['type' => 'VARCHAR', 'constraint' => 191],
            'slug'           => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => true],
            'brand_id'       => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'image_url'      => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'bg_image_url'   => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'jumlah_default' => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'description'    => ['type' => 'TEXT', 'null' => true],
            'meta'           => ['type' => 'JSON', 'null' => true],
            'created_at'     => $this->createdAt(),
            'updated_at'     => $this->updatedAt(),
            'category'       => ['type' => 'VARCHAR', 'constraint' => 100, 'null' => true, 'default' => 'general'],
            'tags'           => ['type' => 'VARCHAR', 'constraint' => 500, 'null' => true],
            'is_active'      => ['type' => 'TINYINT', 'constraint' => 1, 'null' => true, 'default' => 1],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addKey('category', false, false, 'idx_category');
        $this->forge->addKey('is_active', false, false, 'idx_active');
        $this->forge->createTable('hadiah_templates', true, self::TABLE_ATTR);
    }

    private function createRonde(): void
    {
        $this->forge->addField([
            'id'         => $this->id(),
            'nama'       => ['type' => 'VARCHAR', 'constraint' => 191],
            'started_at' => ['type' => 'DATETIME', 'null' => true],
            'ended_at'   => ['type' => 'DATETIME', 'null' => true],
            'urutan'     => ['type' => 'INT', 'constraint' => 11, 'default' => 0],
            'status'     => ['type' => 'ENUM', 'constraint' => ['draft', 'open', 'closed'], 'default' => 'draft'],
            'created_at' => $this->createdAt(),
            'updated_at' => $this->updatedAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->createTable('ronde', true, self::TABLE_ATTR);
    }

    private function createPeserta(): void
    {
        $this->forge->addField([
            'id'            => $this->id(),
            'nama'          => ['type' => 'VARCHAR', 'constraint' => 191],
            'kontak'        => ['type' => 'VARCHAR', 'constraint' => 150, 'null' => true],
            'external_code' => ['type' => 'VARCHAR', 'constraint' => 64, 'null' => true],
            'kupon_undian'  => ['type' => 'VARCHAR', 'constraint' => 50, 'null' => true],
            'avatar_url'    => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
            'meta'          => ['type' => 'JSON', 'null' => true],
            'aktif'         => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 1],
            'created_at'    => $this->createdAt(),
            'updated_at'    => $this->updatedAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addUniqueKey('kupon_undian', 'unique_kupon');
        $this->forge->addKey('external_code', false, false, 'external_code');
        $this->forge->addKey('aktif', false, false, 'aktif');
        $this->forge->createTable('peserta', true, self::TABLE_ATTR);
    }

    private function createHadiah(): void
    {
        $this->forge->addField([
            'id'                       => $this->id(),
            'nama'                     => ['type' => 'VARCHAR', 'constraint' => 191],
            'deskripsi'                => ['type' => 'TEXT', 'null' => true],
            'gambar_url'               => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
            'bg_image_url'             => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
            'template_id'              => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'preset_id'                => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'jumlah_default'           => ['type' => 'INT', 'constraint' => 11, 'default' => 1],
            'bolehMenangLebihDariSatu' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'bolehMenangLagiSamaPrize' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'urutan_display'           => ['type' => 'INT', 'constraint' => 11, 'default' => 0],
            'created_at'               => $this->createdAt(),
            'updated_at'               => $this->updatedAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addKey('preset_id', false, false, 'idx_hadiah_preset');
        $this->forge->addKey('template_id', false, false, 'idx_hadiah_template');
        $this->forge->addForeignKey('preset_id', 'presets', 'id', '', 'SET NULL', 'fk_hadiah_preset');
        $this->forge->addForeignKey('template_id', 'hadiah_templates', 'id', '', 'SET NULL', 'fk_hadiah_template');
        $this->forge->createTable('hadiah', true, self::TABLE_ATTR);
    }

    private function createPemenang(): void
    {
        $this->forge->addField([
            'id'             => $this->id(),
            'peserta_id'     => ['type' => 'INT', 'constraint' => 11],
            'hadiah_id'      => ['type' => 'INT', 'constraint' => 11],
            'ronde_id'       => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'is_preselected' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'display_token'  => ['type' => 'VARCHAR', 'constraint' => 128, 'null' => true],
            'urutan_ke'      => ['type' => 'INT', 'constraint' => 11, 'default' => 1],
            'dibatalkan'     => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'verified_at'    => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null],
            'verified_by'    => ['type' => 'VARCHAR', 'constraint' => 50, 'null' => true],
            'created_at'     => $this->createdAt(),
            'animation_data' => ['type' => 'JSON', 'null' => true],
            'revealed_at'    => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null],
            'display_order'  => ['type' => 'INT', 'constraint' => 11, 'default' => 1],
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addKey('peserta_id', false, false, 'fk_pemenang_peserta');
        $this->forge->addKey('hadiah_id', false, false, 'idx_pemenang_hadiah');
        $this->forge->addKey('ronde_id', false, false, 'idx_pemenang_ronde');
        $this->forge->addKey('dibatalkan', false, false, 'idx_dibatalkan');
        $this->forge->addKey('is_preselected', false, false, 'idx_is_preselected');
        $this->forge->addKey('display_order', false, false, 'idx_display_order');
        $this->forge->addForeignKey('hadiah_id', 'hadiah', 'id', '', 'CASCADE', 'fk_pemenang_hadiah');
        $this->forge->addForeignKey('peserta_id', 'peserta', 'id', '', 'CASCADE', 'fk_pemenang_peserta');
        $this->forge->createTable('pemenang', true, self::TABLE_ATTR);
    }

    private function createPraPemenang(): void
    {
        $this->forge->addField([
            'id'         => $this->id(),
            'peserta_id' => ['type' => 'INT', 'constraint' => 11],
            'hadiah_id'  => ['type' => 'INT', 'constraint' => 11],
            'ronde_id'   => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'catatan'    => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
            'created_at' => $this->createdAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addKey('peserta_id', false, false, 'fk_pra_peserta');
        $this->forge->addKey('hadiah_id', false, false, 'idx_pra_hadiah');
        $this->forge->addForeignKey('hadiah_id', 'hadiah', 'id', '', 'CASCADE', 'fk_pra_hadiah');
        $this->forge->addForeignKey('peserta_id', 'peserta', 'id', '', 'CASCADE', 'fk_pra_peserta');
        $this->forge->createTable('pra_pemenang', true, self::TABLE_ATTR);
    }

    private function createPresetUsage(): void
    {
        $this->forge->addField([
            'id'              => $this->id(),
            'preset_id'       => ['type' => 'INT', 'constraint' => 11],
            'ronde_id'        => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'hadiah_id'       => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'applied_by'      => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'config_snapshot' => ['type' => 'LONGTEXT'],
            'notes'           => ['type' => 'TEXT', 'null' => true],
            'created_at'      => $this->createdAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('preset_id', 'presets', 'id', '', 'CASCADE', 'fk_preset_usage_preset');
        $this->forge->addForeignKey('ronde_id', 'ronde', 'id', '', 'SET NULL', 'fk_preset_usage_ronde');
        $this->forge->addForeignKey('hadiah_id', 'hadiah', 'id', '', 'SET NULL', 'fk_preset_usage_hadiah');
        $this->forge->addForeignKey('applied_by', 'admin', 'id', '', 'SET NULL', 'fk_preset_usage_admin');
        $this->forge->createTable('preset_usage', true, self::TABLE_ATTR);
    }

    private function createAuditLog(): void
    {
        $this->forge->addField([
            'id'         => $this->id(),
            'admin_id'   => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'aksi'       => ['type' => 'VARCHAR', 'constraint' => 100],
            'detail'     => ['type' => 'JSON', 'null' => true],
            'created_at' => $this->createdAt(),
        ]);
        $this->forge->addPrimaryKey('id');
        $this->forge->addForeignKey('admin_id', 'admin', 'id', '', 'SET NULL', 'fk_audit_admin');
        $this->forge->createTable('audit_log', true, self::TABLE_ATTR);
    }
}
