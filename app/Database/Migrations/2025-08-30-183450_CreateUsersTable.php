<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreatePresetsTemplates extends Migration
{
    public function up()
    {
        // --- 1) brands
        $this->forge->addField([
            'id'          => ['type' => 'INT',   'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'code'        => ['type' => 'VARCHAR', 'constraint' => 60, 'null' => false],
            'name'        => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => false],
            'description' => ['type' => 'TEXT', 'null' => true],
            'created_at'  => ['type' => 'TIMESTAMP', 'null' => false, 'default' => 'CURRENT_TIMESTAMP'],
            'updated_at'  => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addUniqueKey('code');
        $this->forge->createTable('brands', true);

        // --- 2) presets
        $this->forge->addField([
            'id'           => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'name'         => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => false],
            'slug'         => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => true],
            'brand_id'     => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'null' => true],
            'cols'         => ['type' => 'TINYINT', 'constraint' => 3, 'unsigned' => true, 'default' => 3],
            'total_hadiah' => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'config'       => ['type' => 'LONGTEXT', 'null' => false],
            'thumbnail_url'=> ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'preview_url'  => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'author_id'    => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'version'      => ['type' => 'INT', 'constraint' => 11, 'default' => 1],
            'is_public'    => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'created_at'   => ['type' => 'TIMESTAMP', 'null' => false, 'default' => 'CURRENT_TIMESTAMP'],
            'updated_at'   => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addKey('brand_id');
        $this->forge->addKey('author_id');
        $this->forge->createTable('presets', true);

        // add foreign keys for presets (brands & admin)
        // note: admin table assumed exists, adjust name/column if different
        $this->forge->addForeignKey('brand_id', 'brands', 'id', 'SET NULL', 'CASCADE');
        // If you have `admin` table name different, change it accordingly. Many installs use `admin`.
        // Add foreign key to author_id if `admin` table exists:
        if ($this->db->tableExists('admin')) {
            $this->forge->addForeignKey('author_id', 'admin', 'id', 'SET NULL', 'CASCADE');
        }

        // --- 3) preset_assets (optional support assets)
        $this->forge->addField([
            'id'         => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'preset_id'  => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'null' => false],
            'type'       => ['type' => 'VARCHAR', 'constraint' => 50, 'null' => false],
            'url'        => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => false],
            'meta'       => ['type' => 'JSON', 'null' => true],
            'created_at' => ['type' => 'TIMESTAMP', 'null' => false, 'default' => 'CURRENT_TIMESTAMP'],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->createTable('preset_assets', true);
        $this->forge->addForeignKey('preset_id', 'presets', 'id', 'CASCADE', 'CASCADE');

        // --- 4) preset_usage (log when preset applied)
        $this->forge->addField([
            'id'               => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'preset_id'        => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'null' => false],
            'ronde_id'         => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'hadiah_id'        => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'applied_by'       => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'config_snapshot'  => ['type' => 'LONGTEXT', 'null' => false],
            'notes'            => ['type' => 'TEXT', 'null' => true],
            'created_at'       => ['type' => 'TIMESTAMP', 'null' => false, 'default' => 'CURRENT_TIMESTAMP'],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->createTable('preset_usage', true);
        $this->forge->addForeignKey('preset_id', 'presets', 'id', 'CASCADE', 'CASCADE');
        if ($this->db->tableExists('ronde')) {
            $this->forge->addForeignKey('ronde_id', 'ronde', 'id', 'SET NULL', 'CASCADE');
        }
        if ($this->db->tableExists('hadiah')) {
            $this->forge->addForeignKey('hadiah_id', 'hadiah', 'id', 'SET NULL', 'CASCADE');
        }
        if ($this->db->tableExists('admin')) {
            $this->forge->addForeignKey('applied_by', 'admin', 'id', 'SET NULL', 'CASCADE');
        }

        // --- 5) hadiah_templates (preset hadiah / template reusable)
        $this->forge->addField([
            'id'             => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'name'           => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => false],
            'slug'           => ['type' => 'VARCHAR', 'constraint' => 191, 'null' => true],
            'brand_id'       => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'null' => true],
            'image_url'      => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'bg_image_url'   => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true],
            'jumlah_default' => ['type' => 'INT', 'constraint' => 11, 'null' => true],
            'description'    => ['type' => 'TEXT', 'null' => true],
            'meta'           => ['type' => 'JSON', 'null' => true],
            'created_at'     => ['type' => 'TIMESTAMP', 'null' => false, 'default' => 'CURRENT_TIMESTAMP'],
            'updated_at'     => ['type' => 'TIMESTAMP', 'null' => true, 'default' => null],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addKey('brand_id');
        $this->forge->createTable('hadiah_templates', true);
        $this->forge->addForeignKey('brand_id', 'brands', 'id', 'SET NULL', 'CASCADE');

        // --- 6) alter table hadiah: add preset_id and template_id
        // Add columns (nullable)
        $fields = [
            'preset_id'   => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'null' => true, 'after' => 'bg_image_url'],
            'template_id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'null' => true, 'after' => 'preset_id'],
        ];
        // Use addColumn; if columns already exist, this will error — make sure migration run only once.
        $this->forge->addColumn('hadiah', $fields);

        // Add indexes & FKs
        $this->db->simpleQuery('ALTER TABLE `hadiah` ADD KEY `idx_hadiah_preset` (`preset_id`)');
        $this->db->simpleQuery('ALTER TABLE `hadiah` ADD KEY `idx_hadiah_template` (`template_id`)');

        // Add FK - wrap in try/catch since FK may fail if referenced tables missing
        try {
            $this->forge->addForeignKey('preset_id', 'presets', 'id', 'SET NULL', 'CASCADE');
            $this->forge->addForeignKey('template_id', 'hadiah_templates', 'id', 'SET NULL', 'CASCADE');
        } catch (\Throwable $e) {
            // If FK fails (e.g., MySQL engine not supporting FK), we ignore but log to error log.
            log_message('error', 'FK add failed in CreatePresetsTemplates migration: ' . $e->getMessage());
        }

        // --- Optional: add CHECK json_valid for config & preset_usage.config_snapshot & preset_assets.meta & hadiah_templates.meta
        // Note: some MySQL/MariaDB versions don't enforce CHECK; it's a no-op in older versions.
        $dbDriver = $this->db->DBDriver;
        if ($dbDriver === 'MySQLi' || $dbDriver === 'Postgre') {
            // add check (attempt) - ignore errors
            try {
                $this->db->simpleQuery("ALTER TABLE `presets` ADD CONSTRAINT check_json_config CHECK (json_valid(config))");
                $this->db->simpleQuery("ALTER TABLE `preset_usage` ADD CONSTRAINT check_json_snapshot CHECK (json_valid(config_snapshot))");
                $this->db->simpleQuery("ALTER TABLE `preset_assets` ADD CONSTRAINT check_json_meta CHECK (json_valid(meta))");
                $this->db->simpleQuery("ALTER TABLE `hadiah_templates` ADD CONSTRAINT check_json_meta_ht CHECK (json_valid(meta))");
            } catch (\Throwable $e) {
                // ignore if not supported
            }
        }
    }

    public function down()
    {
        // reverse order: drop FKs / columns then tables
        // remove FKs from hadiah if possible
        try {
            if ($this->db->tableExists('hadiah')) {
                // remove foreign keys - unknown constraint names, try safe approach using raw queries
                // Many MySQL installs auto name constraints, so this may fail silently
                $this->db->simpleQuery('ALTER TABLE `hadiah` DROP FOREIGN KEY `fk_hadiah_preset`');
                $this->db->simpleQuery('ALTER TABLE `hadiah` DROP FOREIGN KEY `fk_hadiah_template`');
            }
        } catch (\Throwable $e) {
            // ignore
        }

        // drop columns from hadiah
        try {
            $this->forge->dropColumn('hadiah', ['preset_id', 'template_id']);
        } catch (\Throwable $e) {
            // ignore if columns don't exist
        }

        // drop created tables (reverse order)
        $this->forge->dropTable('hadiah_templates', true);
        $this->forge->dropTable('preset_usage', true);
        $this->forge->dropTable('preset_assets', true);
        $this->forge->dropTable('presets', true);
        $this->forge->dropTable('brands', true);
    }
}
