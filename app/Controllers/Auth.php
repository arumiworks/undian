<?php

namespace App\Controllers;

use App\Models\AdminModel;
use App\Models\AuditLogModel;

class Auth extends BaseController
{
    protected $adminModel;
    protected $auditModel;
    
    public function __construct()
    {
        $this->adminModel = new AdminModel();
        $this->auditModel = new AuditLogModel();
    }
    
    public function login()
    {
        // Jika sudah login, redirect ke dashboard
        if (session()->get('isLoggedIn')) {
            return redirect()->to('/dashboard');
        }
        
        return view('auth/login');
    }
    
    public function prosesLogin()
    {
        $validation = \Config\Services::validation();
        
        $rules = [
            'username' => 'required|min_length[3]',
            'password' => 'required|min_length[6]'
        ];
        
        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }
        
        $username = $this->request->getPost('username');
        $password = $this->request->getPost('password');
        
        // Cari admin
        $admin = $this->adminModel->where('username', $username)->first();
        
        if (!$admin) {
            // Log failed attempt
            $this->auditModel->insert([
                'admin_id' => null,
                'aksi' => 'LOGIN_GAGAL',
                'detail' => json_encode([
                    'username' => $username,
                    'ip_address' => $this->request->getIPAddress(),
                    'user_agent' => $this->request->getUserAgent()->getAgentString(),
                    'alasan' => 'Username tidak ditemukan'
                ])
            ]);
            
            return redirect()->back()->with('error', 'Username atau password salah');
        }
        
        // Verify password
        if (!password_verify($password, $admin['password_hash'])) {
            // Log failed attempt
            $this->auditModel->insert([
                'admin_id' => $admin['id'],
                'aksi' => 'LOGIN_GAGAL',
                'detail' => json_encode([
                    'username' => $username,
                    'ip_address' => $this->request->getIPAddress(),
                    'user_agent' => $this->request->getUserAgent()->getAgentString(),
                    'alasan' => 'Password salah'
                ])
            ]);
            
            return redirect()->back()->with('error', 'Username atau password salah');
        }
        
        // Set session
        $sessionData = [
            'admin_id' => $admin['id'],
            'username' => $admin['username'],
            'nama' => $admin['nama'],
            'email' => $admin['email'],
            'isLoggedIn' => true,
            'last_activity' => time()
        ];
        
        session()->set($sessionData);
        
        // Update last login
        $this->adminModel->update($admin['id'], [
            'updated_at' => date('Y-m-d H:i:s')
        ]);
        
        // Log successful login
        $this->auditModel->insert([
            'admin_id' => $admin['id'],
            'aksi' => 'LOGIN_BERHASIL',
            'detail' => json_encode([
                'ip_address' => $this->request->getIPAddress(),
                'user_agent' => $this->request->getUserAgent()->getAgentString()
            ])
        ]);
        
        // Redirect to intended URL or dashboard
        $redirectUrl = session()->get('redirect_url') ?? '/dashboard';
        session()->remove('redirect_url');
        
        return redirect()->to($redirectUrl)->with('success', 'Selamat datang, ' . $admin['nama']);
    }
    
    public function logout()
    {
        // Log logout
        if (session()->get('isLoggedIn')) {
            $this->auditModel->insert([
                'admin_id' => session()->get('admin_id'),
                'aksi' => 'LOGOUT',
                'detail' => json_encode([
                    'ip_address' => $this->request->getIPAddress()
                ])
            ]);
        }
        
        // Destroy session
        session()->destroy();
        
        return redirect()->to('/login')->with('success', 'Anda telah berhasil logout');
    }
}