<?php

namespace App\Database\Migrations;

use App\Database\InfoSkema;
use CodeIgniter\Database\Migration;

/**
 * Gambar judul hadiah di layar undian.
 *
 * - `hadiah.judul_gambar_url`: path relatif (`uploads/judul/...`). Bila terisi, layar
 *   undian menampilkan gambar ini menggantikan teks nama hadiah sepenuhnya; gaya
 *   teks judul (font, warna, ukuran) diatur di preset tampilan.
 *
 * Kolom ikut `UploadService::KOLOM_DB`. Idempoten: aman dijalankan ulang.
 */
class HadiahJudulGambar extends Migration
{
    use InfoSkema;

    public function up(): void
    {
        $this->db->resetDataCache();

        if ($this->tipeKolom('hadiah', 'judul_gambar_url') === null) {
            $this->forge->addColumn('hadiah', [
                'judul_gambar_url' => ['type' => 'VARCHAR', 'constraint' => 1024, 'null' => true, 'after' => 'bg_image_url'],
            ]);
        }
    }

    public function down(): void
    {
        $this->db->resetDataCache();

        if ($this->tipeKolom('hadiah', 'judul_gambar_url') !== null) {
            $this->forge->dropColumn('hadiah', 'judul_gambar_url');
        }
    }
}
