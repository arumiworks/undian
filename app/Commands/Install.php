<?php

namespace App\Commands;

use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;
use Throwable;

/**
 * Instalasi / update database sekali jalan.
 *
 *   php spark undian:install
 *   php spark undian:install --admin admin --password "Rahasia123" --demo
 *
 * Langkah: cek ekstensi PHP → buat database bila belum ada → migrasi semua
 * tabel → buat admin pertama (peran `superadmin`) bila belum ada → (opsional) data contoh.
 * Aman dijalankan berulang kali (mis. setelah git pull) — hanya migrasi baru
 * yang dijalankan.
 */
class Install extends BaseCommand
{
    private const EXTENSIONS = ['intl', 'mbstring', 'gd', 'mysqli', 'fileinfo', 'zip', 'json'];

    protected $group       = 'Undian';
    protected $name        = 'undian:install';
    protected $description = 'Buat database, migrasi semua tabel, dan buat admin pertama.';
    protected $usage       = 'undian:install [options]';
    protected $options     = [
        '--admin'    => 'Username admin pertama (default: admin)',
        '--password' => 'Password admin pertama (bila kosong akan ditanyakan)',
        '--demo'     => 'Isi data contoh (peserta, hadiah, ronde) ke acara pertama',
    ];

    public function run(array $params)
    {
        CLI::write('== Instalasi Sistem Undian ==', 'yellow');

        // 1. Ekstensi PHP
        $missing = array_filter(self::EXTENSIONS, static fn ($ext) => ! extension_loaded($ext));
        if ($missing !== []) {
            CLI::error('Ekstensi PHP belum aktif: ' . implode(', ', $missing));
            CLI::write('Laragon: Menu → PHP → Extensions, centang ekstensi di atas lalu ulangi.');

            return EXIT_ERROR;
        }
        CLI::write('[1/5] Ekstensi PHP OK (PHP ' . PHP_VERSION . ')', 'green');

        if (! is_file(ROOTPATH . '.env')) {
            CLI::write('      Peringatan: file .env tidak ada, memakai default app/Config. Jalankan: copy env .env', 'yellow');
        }

        // 2. Database
        $config = config('Database')->{config('Database')->defaultGroup};
        $dbName = $config['database'];

        try {
            $this->ensureDatabase($config);
        } catch (Throwable $e) {
            CLI::error('Tidak bisa terhubung ke MySQL: ' . $e->getMessage());
            CLI::write('Pastikan MySQL di Laragon sudah Start dan setting database.default.* di .env benar.');

            return EXIT_ERROR;
        }
        CLI::write("[2/5] Database '{$dbName}' siap", 'green');

        // 3. Migrasi
        $runner = service('migrations');
        $runner->setNamespace(null);
        if (! $runner->latest()) {
            CLI::error('Migrasi gagal.');

            return EXIT_ERROR;
        }
        CLI::write('[3/5] Migrasi selesai', 'green');

        // 4. Admin
        $db = Database::connect();
        if ($db->table('admin')->countAllResults() === 0) {
            CLI::write('[4/5] Belum ada admin, membuat admin pertama...', 'yellow');
            $args = [(string) ($params['admin'] ?? CLI::getOption('admin') ?? 'admin')];
            $pass = $params['password'] ?? CLI::getOption('password');
            if (is_string($pass) && $pass !== '') {
                $args['password'] = $pass;
            }
            if ($this->call('admin:password', $args) !== EXIT_SUCCESS) {
                return EXIT_ERROR;
            }
        } else {
            CLI::write('[4/5] Admin sudah ada (reset password: php spark admin:password <username>)', 'green');
        }

        // 5. Demo
        if (CLI::getOption('demo') !== null || array_key_exists('demo', $params)) {
            $this->call('db:seed', ['DemoSeeder']);
            CLI::write('[5/5] Data contoh ditambahkan', 'green');
        } else {
            CLI::write('[5/5] Tanpa data contoh (tambah --demo bila perlu)', 'light_gray');
        }

        foreach (['cache', 'logs', 'session', 'uploads', 'debugbar'] as $dir) {
            if (! is_writable(WRITEPATH . $dir)) {
                CLI::write('Peringatan: folder writable/' . $dir . ' tidak bisa ditulis.', 'yellow');
            }
        }

        CLI::newLine();
        CLI::write('Selesai. Buka ' . CLI::color(base_url('masuk'), 'green') . ' di browser.');

        return EXIT_SUCCESS;
    }

    /**
     * Buat database bila belum ada (koneksi tanpa memilih database).
     *
     * @param array<string, mixed> $config
     */
    private function ensureDatabase(array $config): void
    {
        $name               = $config['database'];
        $config['database'] = '';
        $server             = Database::connect($config, false);
        $server->initialize();

        $exists = $server->query('SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?', [$name])->getRow();
        if (! $exists) {
            $charset = preg_replace('/[^a-z0-9_]/i', '', $config['charset'] ?? 'utf8mb4');
            $collate = preg_replace('/[^a-z0-9_]/i', '', $config['DBCollat'] ?? 'utf8mb4_general_ci');
            $server->query('CREATE DATABASE ' . $server->escapeIdentifiers($name) . " CHARACTER SET {$charset} COLLATE {$collate}");
            CLI::write("      Database '{$name}' dibuat", 'yellow');
        }
        $server->close();
    }
}
