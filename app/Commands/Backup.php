<?php

namespace App\Commands;

use App\Services\ResetService;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;

/**
 * Backup database ke writable/backups.
 *
 *   php spark undian:backup
 *
 * Memakai mysqldump (ada di Terminal Laragon) → file .sql lengkap.
 * Bila mysqldump tidak ditemukan, data diekspor ke JSON (tanpa tabel admin).
 */
class Backup extends BaseCommand
{
    protected $group       = 'Undian';
    protected $name        = 'undian:backup';
    protected $description = 'Backup database (mysqldump .sql, atau JSON bila mysqldump tidak ada).';
    protected $usage       = 'undian:backup';

    public function run(array $params)
    {
        $dir = WRITEPATH . 'backups';
        if (! is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $cfg  = config('Database')->{config('Database')->defaultGroup};
        $file = $dir . DIRECTORY_SEPARATOR . 'db-' . $cfg['database'] . '-' . date('Ymd-His') . '.sql';

        $finder = DIRECTORY_SEPARATOR === '\\' ? 'where mysqldump 2>NUL' : 'command -v mysqldump 2>/dev/null';
        $bin    = trim((string) shell_exec($finder));

        if ($bin !== '') {
            $bin = strtok($bin, "\r\n");
            $cmd = sprintf(
                '%s --host=%s --port=%d --user=%s %s --single-transaction --routines --default-character-set=utf8mb4 --result-file=%s %s',
                escapeshellarg($bin),
                escapeshellarg((string) $cfg['hostname']),
                (int) ($cfg['port'] ?? 3306),
                escapeshellarg((string) $cfg['username']),
                (string) $cfg['password'] !== '' ? '--password=' . escapeshellarg((string) $cfg['password']) : '',
                escapeshellarg($file),
                escapeshellarg((string) $cfg['database']),
            );
            exec($cmd . ' 2>&1', $out, $code);
            if ($code === 0 && is_file($file) && filesize($file) > 0) {
                CLI::write('Backup SQL: ' . clean_path($file) . ' (' . number_format(filesize($file) / 1024, 1) . ' KB)', 'green');

                return EXIT_SUCCESS;
            }
            CLI::write('mysqldump gagal: ' . implode(' ', $out), 'yellow');
        }

        $json = (new ResetService())->backup('semua');
        CLI::write('mysqldump tidak tersedia, data diekspor ke JSON: ' . clean_path($json), 'yellow');

        return EXIT_SUCCESS;
    }
}
