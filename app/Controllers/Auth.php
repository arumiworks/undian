<?php

namespace App\Controllers;

use App\Models\AdminModel;
use App\Models\AuditLogModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use Psr\Log\LoggerInterface;

class Auth extends BaseController
{
    /**
     * Hash bcrypt acak (bukan password siapa pun) untuk menyamakan waktu respons.
     */
    private const HASH_PALSU = '$2y$10$ULXy7/2pLvFY61KCyBRcnu7WyTKrQBidUN9AkmWdccBbTL7CZqAIm';

    protected $adminModel;
    protected $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->adminModel = model(AdminModel::class);
        $this->auditModel = model(AuditLogModel::class);
    }

    public function login()
    {
        // Jika sudah login, redirect ke dashboard
        if (session()->get('isLoggedIn')) {
            return redirect()->to('/beranda');
        }

        return view('auth/login');
    }

    public function prosesLogin()
    {
        $throttle = service('loginThrottle');
        $ip       = $this->request->getIPAddress();

        if (($sisa = $throttle->sisaKunci($ip)) > 0) {
            return redirect()->back()->withInput()->with('error', 'Terlalu banyak percobaan masuk gagal. Coba lagi dalam ' . (int) ceil($sisa / 60) . ' menit.');
        }

        $validation = Services::validation();

        $rules = [
            'username' => 'required|min_length[3]',
            'password' => 'required|min_length[6]',
        ];

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $username = $this->request->getPost('username');
        $password = $this->request->getPost('password');

        // Cari admin
        $admin = $this->adminModel->where('username', $username)->first();

        if (! $admin) {
            // Samakan waktu respons dengan cabang "password salah" agar
            // keberadaan username tidak bisa ditebak dari lamanya proses.
            password_verify($password, self::HASH_PALSU);
            $throttle->catatGagal($ip);

            // Log failed attempt
            $this->auditModel->insert([
                'admin_id' => null,
                'aksi'     => 'LOGIN_GAGAL',
                'detail'   => json_encode([
                    'username'   => $username,
                    'ip_address' => $this->request->getIPAddress(),
                    'user_agent' => $this->request->getUserAgent()->getAgentString(),
                    'alasan'     => 'Username tidak ditemukan',
                ]),
            ]);

            return redirect()->back()->with('error', 'Nama pengguna atau kata sandi salah');
        }

        // Verify password
        if (! password_verify($password, $admin['password_hash'])) {
            $throttle->catatGagal($ip);

            // Log failed attempt
            $this->auditModel->insert([
                'admin_id' => $admin['id'],
                'aksi'     => 'LOGIN_GAGAL',
                'detail'   => json_encode([
                    'username'   => $username,
                    'ip_address' => $this->request->getIPAddress(),
                    'user_agent' => $this->request->getUserAgent()->getAgentString(),
                    'alasan'     => 'Password salah',
                ]),
            ]);

            return redirect()->back()->with('error', 'Nama pengguna atau kata sandi salah');
        }

        $throttle->reset($ip);

        // ID sesi baru setelah login (cegah session fixation, S-04);
        // redirect_url ikut terbawa karena data sesi tidak dihapus.
        session()->regenerate(true);
        service('security')->generateHash();

        // Set session
        $sessionData = [
            'admin_id'      => $admin['id'],
            'username'      => $admin['username'],
            'nama'          => $admin['nama'],
            'email'         => $admin['email'],
            'role'          => $admin['role'] ?? AdminModel::ROLE_ADMIN, // D-06
            'isLoggedIn'    => true,
            'last_activity' => time(),
        ];

        session()->set($sessionData);

        // Update last login
        $this->adminModel->update($admin['id'], [
            'updated_at' => date('Y-m-d H:i:s'),
        ]);

        // Log successful login
        $this->auditModel->insert([
            'admin_id' => $admin['id'],
            'aksi'     => 'LOGIN_BERHASIL',
            'detail'   => json_encode([
                'ip_address' => $this->request->getIPAddress(),
                'user_agent' => $this->request->getUserAgent()->getAgentString(),
            ]),
        ]);

        // Redirect to intended URL or dashboard
        $redirectUrl = session()->get('redirect_url') ?? '/beranda';
        session()->remove('redirect_url');

        return redirect()->to($redirectUrl)->with('success', 'Selamat datang, ' . $admin['nama']);
    }

    /**
     * Logout hanya lewat POST + token CSRF (S-09) agar tidak bisa dipicu
     * dari tautan/gambar di halaman lain.
     */
    public function logout()
    {
        // Log logout
        if (session()->get('isLoggedIn')) {
            $this->auditModel->insert([
                'admin_id' => session()->get('admin_id'),
                'aksi'     => 'LOGOUT',
                'detail'   => json_encode([
                    'ip_address' => $this->request->getIPAddress(),
                ]),
            ]);
        }

        // Destroy session
        session()->destroy();

        return redirect()->to('/masuk')->with('success', 'Anda telah keluar');
    }
}
