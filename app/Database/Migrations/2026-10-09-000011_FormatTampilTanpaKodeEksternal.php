<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * R-02: format tampil `external` (kode eksternal peserta) dihapus. Preset yang
 * tersimpan dengan `typography.displayFormat = external` diubah ke `nama` agar
 * pilihan di halaman Persiapan/Preset tidak kosong. Hanya data — kolom
 * `peserta.external_code` sengaja dibiarkan (K-21).
 *
 * Idempoten: preset yang tidak memakai `external` tidak disentuh. Config tetap
 * diperlakukan aman tanpa migrasi ini (`PresetModel::rapikanConfig()` dan
 * `UndianService::tokenTampilan()` memetakan `external` → `nama`).
 */
class FormatTampilTanpaKodeEksternal extends Migration
{
    public function up(): void
    {
        $this->db->resetDataCache();
        if (! $this->db->tableExists('presets')) {
            return;
        }

        $rows = $this->db->table('presets')
            ->select('id, config')
            ->like('config', 'external')
            ->get()
            ->getResultArray();

        foreach ($rows as $row) {
            $config = json_decode((string) $row['config'], true);
            if (! is_array($config) || ($config['typography']['displayFormat'] ?? null) !== 'external') {
                continue;
            }

            $config['typography']['displayFormat'] = 'nama';
            $this->db->table('presets')
                ->where('id', (int) $row['id'])
                ->update(['config' => json_encode($config, JSON_UNESCAPED_UNICODE)]);
        }
    }

    public function down(): void
    {
        // Tidak dikembalikan: `nama` adalah tampilan yang sama untuk preset lama.
    }
}
