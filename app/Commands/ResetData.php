<?php

namespace App\Commands;

use App\Services\ResetService;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;
use InvalidArgumentException;

/**
 * Reset data undian.
 *
 *   php spark undian:reset                       # hapus hasil undian semua acara
 *   php spark undian:reset --scope data --acara 2
 *   php spark undian:reset --scope semua --uploads
 *   php spark undian:reset --fresh               # hapus SEMUA tabel lalu migrasi ulang
 */
class ResetData extends BaseCommand
{
    protected $group       = 'Undian';
    protected $name        = 'undian:reset';
    protected $description = 'Reset data undian (hasil, data acara, atau semua) dengan backup JSON otomatis.';
    protected $usage       = 'undian:reset [options]';
    protected $options     = [
        '--scope'     => 'hasil (default) | data | semua',
        '--acara'     => 'ID acara (untuk scope hasil/data). Kosong = semua acara',
        '--uploads'   => 'Ikut hapus file upload (hanya scope semua / --fresh)',
        '--fresh'     => 'Hapus SEMUA tabel termasuk admin, lalu jalankan migrasi ulang',
        '--no-backup' => 'Jangan buat backup JSON di writable/backups',
        '--force'     => 'Tanpa konfirmasi (untuk skrip)',
    ];

    public function run(array $params)
    {
        $force    = CLI::getOption('force') !== null     || array_key_exists('force', $params);
        $uploads  = CLI::getOption('uploads') !== null   || array_key_exists('uploads', $params);
        $noBackup = CLI::getOption('no-backup') !== null || array_key_exists('no-backup', $params);

        if (CLI::getOption('fresh') !== null || array_key_exists('fresh', $params)) {
            return $this->fresh($force, $uploads);
        }

        $scope   = (string) ($params['scope'] ?? CLI::getOption('scope') ?? 'hasil');
        $acara   = $params['acara'] ?? CLI::getOption('acara');
        $acaraId = ($acara === null || $acara === true || $acara === '') ? null : (int) $acara;

        $service = new ResetService();

        try {
            $preview = $service->preview($scope, $acaraId);
        } catch (InvalidArgumentException $e) {
            CLI::error($e->getMessage());

            return EXIT_USER_INPUT;
        }

        if ($acaraId !== null) {
            $row = Database::connect()->table('acara')->where('id', $acaraId)->get()->getRowArray();
            if (! $row) {
                CLI::error("Acara #{$acaraId} tidak ditemukan.");

                return EXIT_USER_INPUT;
            }
            CLI::write('Acara : ' . CLI::color($row['nama'] . ($row['kota'] ? ' — ' . $row['kota'] : ''), 'yellow'));
        } else {
            CLI::write('Acara : ' . CLI::color('SEMUA ACARA', 'yellow'));
        }
        CLI::write('Scope : ' . CLI::color($scope, 'yellow'));
        CLI::newLine();

        $rows = [];

        foreach ($preview as $table => $count) {
            $rows[] = [$table, $count];
        }
        CLI::table($rows, ['Tabel', 'Baris dihapus']);

        if (! $force && ! $this->confirm()) {
            CLI::write('Dibatalkan.', 'light_gray');

            return EXIT_SUCCESS;
        }

        if (! $noBackup) {
            $file = $service->backup($scope, $acaraId);
            CLI::write('Backup: ' . clean_path($file), 'green');
        }

        $service->run($scope, $acaraId);
        CLI::write('Reset selesai.', 'green');

        if ($uploads) {
            if ($scope !== 'semua') {
                CLI::write('--uploads diabaikan: hanya berlaku untuk scope semua.', 'yellow');
            } else {
                CLI::write('File upload dihapus: ' . $service->clearUploads(), 'green');
            }
        }

        return EXIT_SUCCESS;
    }

    private function fresh(bool $force, bool $uploads): int
    {
        $db = Database::connect();
        CLI::write('Mode --fresh: SEMUA tabel di database ' . CLI::color($db->getDatabase(), 'yellow') . ' akan dihapus, termasuk akun admin.', 'red');

        if (! $force && ! $this->confirm()) {
            CLI::write('Dibatalkan.', 'light_gray');

            return EXIT_SUCCESS;
        }

        $db->disableForeignKeyChecks();

        foreach ($db->query("SHOW FULL TABLES WHERE Table_type = 'VIEW'")->getResultArray() as $view) {
            $db->query('DROP VIEW IF EXISTS ' . $db->escapeIdentifiers((string) array_values($view)[0]));
        }

        foreach ($db->listTables(true) as $table) {
            $db->query('DROP TABLE IF EXISTS ' . $db->escapeIdentifiers($table));
        }

        $db->enableForeignKeyChecks();
        $db->resetDataCache();

        CLI::write('Semua tabel dihapus. Menjalankan migrasi...', 'yellow');
        service('migrations')->setNamespace(null)->latest();
        CLI::write('Migrasi selesai.', 'green');

        if ($uploads) {
            CLI::write('File upload dihapus: ' . (new ResetService($db))->clearUploads(), 'green');
        }

        CLI::newLine();
        CLI::write('Buat akun admin: php spark admin:password admin', 'yellow');

        return EXIT_SUCCESS;
    }

    private function confirm(): bool
    {
        CLI::newLine();
        $answer = CLI::prompt(CLI::color('Ketik RESET untuk melanjutkan', 'red'));

        return $answer === 'RESET';
    }
}
