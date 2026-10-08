<?php

namespace App\Database\Migrations;

use App\Services\UploadService;
use CodeIgniter\Database\Migration;

/**
 * B-24: URL unggahan absolut (`http://host/.../uploads/...`) di DB diubah
 * menjadi path relatif (`uploads/...`). View menampilkannya lewat `upload_url()`.
 * Idempoten — baris yang sudah relatif tidak disentuh.
 */
class UrlUploadRelatif extends Migration
{
    public function up(): void
    {
        $this->db->resetDataCache();

        UploadService::relatifkanDatabase($this->db);
    }

    public function down(): void
    {
        // Tidak dikembalikan: path relatif tetap terbaca oleh upload_url().
    }
}
