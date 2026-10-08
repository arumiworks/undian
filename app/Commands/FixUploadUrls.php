<?php

namespace App\Commands;

use App\Services\UploadService;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;
use Throwable;

/**
 * Mengubah URL gambar/upload absolut lama (mis. `http://localhost/undian/public/uploads/...`)
 * menjadi path relatif `uploads/...` (B-24), sehingga gambar tetap tampil di host mana pun.
 *
 * Migrasi `UrlUploadRelatif` sudah menjalankan hal yang sama sekali; perintah ini
 * untuk data yang di-restore dari backup lama setelah migrasi.
 *
 * Contoh:
 *   php spark undian:fix-urls --dry-run
 *   php spark undian:fix-urls
 */
class FixUploadUrls extends BaseCommand
{
    protected $group       = 'Undian';
    protected $name        = 'undian:fix-urls';
    protected $description = 'Ubah URL gambar/upload absolut di database menjadi path relatif (uploads/...).';
    protected $usage       = 'undian:fix-urls [options]';
    protected $options     = [
        '--dry-run' => 'Hanya tampilkan jumlah baris yang akan diubah, tanpa mengubah data',
    ];

    public function run(array $params)
    {
        $dryRun = array_key_exists('dry-run', $params) || CLI::getOption('dry-run') !== null;

        CLI::write('Mode : ' . ($dryRun ? 'dry-run (tanpa perubahan)' : 'update'));
        CLI::newLine();

        try {
            $hasil = UploadService::relatifkanDatabase(Database::connect(), $dryRun);
        } catch (Throwable $e) {
            CLI::error($e->getMessage());

            return EXIT_ERROR;
        }

        $total = 0;

        foreach ($hasil as $kolom => $jumlah) {
            if ($jumlah === null) {
                CLI::write("Lewati {$kolom}: tabel/kolom tidak ada", 'light_gray');

                continue;
            }

            CLI::write(str_pad($kolom, 32) . $jumlah . ' baris');
            $total += $jumlah;
        }

        CLI::newLine();
        CLI::write(($dryRun ? 'Akan diubah: ' : 'Diubah: ') . $total . ' baris', 'green');

        return EXIT_SUCCESS;
    }
}
