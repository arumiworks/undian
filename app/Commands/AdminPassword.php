<?php

namespace App\Commands;

use App\Models\AdminModel;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;

/**
 * Atur / reset password admin. Akun dibuat bila belum ada.
 *
 *   php spark admin:password                  # tanya username & password
 *   php spark admin:password admin
 *   php spark admin:password admin --password "RahasiaBaru123"
 *   php spark admin:password operator --role admin
 *   php spark admin:password --list
 *
 * Peran (D-06): akun pertama yang dibuat = `superadmin`, akun berikutnya =
 * `admin`, kecuali `--role` diberikan. `--role` pada akun yang sudah ada
 * mengubah perannya.
 */
class AdminPassword extends BaseCommand
{
    public const MIN_LENGTH = 8;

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
        '--role'     => 'Peran: superadmin | admin (default akun baru: superadmin bila belum ada admin, selain itu admin)',
        '--list'     => 'Tampilkan daftar admin',
    ];

    public function run(array $params)
    {
        $db = Database::connect();

        if (! $db->tableExists('admin')) {
            CLI::error('Tabel admin belum ada. Jalankan dulu: php spark migrate --all');

            return EXIT_ERROR;
        }

        // Kolom role ada setelah migrasi 000008 (D-06)
        $adaRole = $db->fieldExists('role', 'admin');

        if (CLI::getOption('list') !== null || array_key_exists('list', $params)) {
            $rows = $db->table('admin')->select('id, username, nama, email' . ($adaRole ? ', role' : '') . ', updated_at')->orderBy('id')->get()->getResultArray();
            $rows === [] ? CLI::write('Belum ada admin.', 'yellow') : CLI::table($rows, ['ID', 'Username', 'Nama', 'Email', ...($adaRole ? ['Peran'] : []), 'Diubah']);

            return EXIT_SUCCESS;
        }

        $role = $params['role'] ?? CLI::getOption('role');
        if ($role !== null && ! in_array($role, AdminModel::ROLES, true)) {
            CLI::error('Peran tidak dikenal. Pilih: ' . implode(' | ', AdminModel::ROLES));

            return EXIT_USER_INPUT;
        }
        if ($role !== null && ! $adaRole) {
            CLI::error('Kolom admin.role belum ada. Jalankan dulu: php spark migrate --all');

            return EXIT_ERROR;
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
            $set = ['password_hash' => $hash, 'updated_at' => $now];
            if ($role !== null) {
                $set['role'] = $role;
            }
            $db->table('admin')->where('id', $admin['id'])->update($set);
            $aksi = 'ADMIN_PASSWORD_RESET';
            CLI::write("Password admin '{$username}' diperbarui" . ($role !== null ? " (peran: {$role})" : '') . '.', 'green');
        } else {
            $data = [
                'username'      => $username,
                'password_hash' => $hash,
                'nama'          => (string) ($params['nama'] ?? CLI::getOption('nama') ?? 'Administrator'),
                'email'         => $params['email'] ?? CLI::getOption('email'),
                'created_at'    => $now,
            ];
            if ($adaRole) {
                // Admin pertama = superadmin (dipakai juga oleh undian:install)
                $role ??= $db->table('admin')->countAllResults() === 0 ? AdminModel::ROLE_SUPERADMIN : AdminModel::ROLE_ADMIN;
                $data['role'] = $role;
            }
            $db->table('admin')->insert($data);
            $admin = ['id' => $db->insertID()];
            $aksi  = 'ADMIN_DIBUAT';
            CLI::write("Admin '{$username}' dibuat" . ($role !== null ? " (peran: {$role})" : '') . '.', 'green');
        }

        if ($db->tableExists('audit_log')) {
            $db->table('audit_log')->insert([
                'admin_id' => $admin['id'],
                'aksi'     => $aksi,
                'detail'   => json_encode(['via' => 'spark admin:password', 'username' => $username] + ($role !== null ? ['role' => $role] : [])),
            ]);
        }

        return EXIT_SUCCESS;
    }
}
