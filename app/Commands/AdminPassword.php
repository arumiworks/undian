<?php

namespace App\Commands;

use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;

/**
 * Atur / reset password admin. Akun dibuat bila belum ada.
 *
 *   php spark admin:password                  # tanya username & password
 *   php spark admin:password admin
 *   php spark admin:password admin --password "RahasiaBaru123"
 *   php spark admin:password --list
 */
class AdminPassword extends BaseCommand
{
    protected $group       = 'Undian';
    protected $name        = 'admin:password';
    protected $description = 'Atur atau reset password admin (membuat akun bila belum ada).';
    protected $usage       = 'admin:password [username] [options]';
    protected $arguments   = [
        'username' => 'Username admin (default: admin)',
    ];
    protected $options = [
        '--password' => 'Password baru (min. 8 karakter). Bila kosong akan ditanyakan',
        '--nama'     => 'Nama tampilan (hanya saat membuat akun baru)',
        '--email'    => 'Email (hanya saat membuat akun baru)',
        '--list'     => 'Tampilkan daftar admin',
    ];

    public const MIN_LENGTH = 8;

    public function run(array $params)
    {
        $db = Database::connect();

        if (! $db->tableExists('admin')) {
            CLI::error('Tabel admin belum ada. Jalankan dulu: php spark migrate --all');

            return EXIT_ERROR;
        }

        if (CLI::getOption('list') !== null || array_key_exists('list', $params)) {
            $rows = $db->table('admin')->select('id, username, nama, email, updated_at')->orderBy('id')->get()->getResultArray();
            $rows === [] ? CLI::write('Belum ada admin.', 'yellow') : CLI::table($rows, ['ID', 'Username', 'Nama', 'Email', 'Diubah']);

            return EXIT_SUCCESS;
        }

        $username = trim((string) ($params[0] ?? ''));
        if ($username === '') {
            $username = trim(CLI::prompt('Username', 'admin'));
        }
        if (strlen($username) < 3) {
            CLI::error('Username minimal 3 karakter.');

            return EXIT_USER_INPUT;
        }

        $password = $params['password'] ?? CLI::getOption('password');
        if (! is_string($password) || $password === '') {
            $password = CLI::prompt('Password baru (min. ' . self::MIN_LENGTH . ' karakter)');
            $ulang    = CLI::prompt('Ulangi password');
            if ($password !== $ulang) {
                CLI::error('Password tidak sama.');

                return EXIT_USER_INPUT;
            }
        }
        if (strlen($password) < self::MIN_LENGTH) {
            CLI::error('Password minimal ' . self::MIN_LENGTH . ' karakter.');

            return EXIT_USER_INPUT;
        }

        $hash  = password_hash($password, PASSWORD_DEFAULT);
        $admin = $db->table('admin')->where('username', $username)->get()->getRowArray();
        $now   = date('Y-m-d H:i:s');

        if ($admin) {
            $db->table('admin')->where('id', $admin['id'])->update(['password_hash' => $hash, 'updated_at' => $now]);
            $aksi = 'ADMIN_PASSWORD_RESET';
            CLI::write("Password admin '{$username}' diperbarui.", 'green');
        } else {
            $db->table('admin')->insert([
                'username'      => $username,
                'password_hash' => $hash,
                'nama'          => (string) ($params['nama'] ?? CLI::getOption('nama') ?? 'Administrator'),
                'email'         => $params['email'] ?? CLI::getOption('email'),
                'created_at'    => $now,
            ]);
            $admin = ['id' => $db->insertID()];
            $aksi  = 'ADMIN_DIBUAT';
            CLI::write("Admin '{$username}' dibuat.", 'green');
        }

        if ($db->tableExists('audit_log')) {
            $db->table('audit_log')->insert([
                'admin_id' => $admin['id'],
                'aksi'     => $aksi,
                'detail'   => json_encode(['via' => 'spark admin:password', 'username' => $username]),
            ]);
        }

        return EXIT_SUCCESS;
    }
}
