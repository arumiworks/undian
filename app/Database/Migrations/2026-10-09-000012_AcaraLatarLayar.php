<?php

namespace App\Database\Migrations;

use App\Database\InfoSkema;
use CodeIgniter\Database\Migration;

/**
 * Latar layar undian per acara (Batch R, R-20 / K-19).
 *
 * - `acara.bg_layar_url`: path relatif gambar latar (`uploads/latar/...`), mengikuti
 *   ukuran/rasio videotron acara. Ditimpa latar per hadiah (`hadiah.bg_image_url`)
 *   bila ada; tanpa keduanya layar memakai gradien bawaan.
 *
 * Kolom ikut `UploadService::KOLOM_DB` sehingga URL absolut lama ikut
 * dirapikan oleh `relatifkanDatabase()` / `php spark undian:fix-urls`.
 *
 * Idempoten: aman dijalankan ulang di database baru maupun lama.
 */
class AcaraLatarLayar extends Migration
{
    use InfoSkema;

    public function up(): void
    {
        $this->db->resetDataCache();

        if ($this->tipeKolom('acara', 'bg_layar_url') === null) {
            $this->forge->addColumn('acara', [
                'bg_layar_url' => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true, 'after' => 'safe_area_pct'],
            ]);
        }
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        if ($this->tipeKolom('acara', 'bg_layar_url') !== null) {
            $this->forge->dropColumn('acara', 'bg_layar_url');
        }
    }
}
