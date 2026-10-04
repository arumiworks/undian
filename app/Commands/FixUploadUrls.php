<?php

namespace App\Commands;

use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;

/**
 * Mengganti prefix URL lama (mis. dari XAMPP) pada kolom gambar/upload
 * dengan baseURL baru, agar gambar tetap tampil setelah pindah server.
 *
 * Contoh:
 *   php spark undian:fix-urls --dry-run
 *   php spark undian:fix-urls --from http://localhost/undian/public/ --to http://undian.test/
 */
class FixUploadUrls extends BaseCommand
{
    protected $group       = 'Undian';
    protected $name        = 'undian:fix-urls';
    protected $description = 'Ganti prefix URL lama pada kolom gambar/upload di database dengan baseURL baru.';
    protected $usage       = 'undian:fix-urls [options]';
    protected $options     = [
        '--from'    => 'Prefix URL lama (default: http://localhost/undian/public/)',
        '--to'      => 'Prefix URL baru (default: baseURL aplikasi saat ini)',
        '--dry-run' => 'Hanya tampilkan jumlah baris yang akan diubah, tanpa mengubah data',
    ];

    /**
     * Tabel => kolom yang menyimpan URL upload.
     */
    private const COLUMNS = [
        'hadiah'           => ['gambar_url', 'bg_image_url'],
        'hadiah_templates' => ['image_url', 'bg_image_url'],
        'peserta'          => ['avatar_url'],
        'preset_assets'    => ['url'],
    ];

    public function run(array $params)
    {
        $from   = rtrim($params['from'] ?? CLI::getOption('from') ?? 'http://localhost/undian/public/', '/') . '/';
        $to     = rtrim($params['to'] ?? CLI::getOption('to') ?? base_url(), '/') . '/';
        $dryRun = array_key_exists('dry-run', $params) || CLI::getOption('dry-run') !== null;

        if ($from === $to) {
            CLI::error('Prefix lama dan baru sama, tidak ada yang perlu diubah.');

            return EXIT_ERROR;
        }

        CLI::write('Dari : ' . CLI::color($from, 'yellow'));
        CLI::write('Ke   : ' . CLI::color($to, 'green'));
        CLI::write('Mode : ' . ($dryRun ? 'dry-run (tanpa perubahan)' : 'update'));
        CLI::newLine();

        $db    = Database::connect();
        $like  = $db->escapeLikeString($from) . '%';
        $total = 0;

        $db->transStart();

        foreach (self::COLUMNS as $table => $columns) {
            if (! $db->tableExists($table)) {
                CLI::write("Lewati {$table}: tabel tidak ada", 'light_gray');

                continue;
            }

            foreach ($columns as $column) {
                if (! $db->fieldExists($column, $table)) {
                    CLI::write("Lewati {$table}.{$column}: kolom tidak ada", 'light_gray');

                    continue;
                }

                $t = $db->protectIdentifiers($table, true);
                $c = $db->protectIdentifiers($column);

                $count = (int) $db->query(
                    "SELECT COUNT(*) AS jumlah FROM {$t} WHERE {$c} LIKE ? ESCAPE '{$db->likeEscapeChar}'",
                    [$like],
                )->getRow()->jumlah;

                if ($count > 0 && ! $dryRun) {
                    $db->query(
                        "UPDATE {$t} SET {$c} = CONCAT(?, SUBSTRING({$c}, ?)) WHERE {$c} LIKE ? ESCAPE '{$db->likeEscapeChar}'",
                        [$to, strlen($from) + 1, $like],
                    );
                }

                CLI::write(str_pad("{$table}.{$column}", 32) . $count . ' baris');
                $total += $count;
            }
        }

        $db->transComplete();

        if ($db->transStatus() === false) {
            CLI::error('Gagal memperbarui data, semua perubahan dibatalkan.');

            return EXIT_ERROR;
        }

        CLI::newLine();
        CLI::write(($dryRun ? 'Akan diubah: ' : 'Diubah: ') . $total . ' baris', 'green');

        return EXIT_SUCCESS;
    }
}
