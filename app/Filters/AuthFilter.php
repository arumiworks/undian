<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $session = session();
        
        // Cek apakah user sudah login
        if (!$session->get('isLoggedIn')) {
            // Simpan URL yang ingin diakses untuk redirect setelah login —
            // hanya halaman biasa (GET non-AJAX); URL POST/AJAX tidak bisa dibuka ulang.
            if ($request->is('get') && ! $request->isAJAX()) {
                $session->set('redirect_url', current_url());
            }
            
            return redirect()->to('/login')->with('error', 'Silakan login terlebih dahulu');
        }
        
        // Cek session timeout (30 menit)
        $lastActivity = $session->get('last_activity');
        if ($lastActivity && (time() - $lastActivity > 1800)) {
            $session->destroy();
            return redirect()->to('/login')->with('error', 'Sesi telah berakhir, silakan login kembali');
        }
        
        // Update last activity
        $session->set('last_activity', time());

        // Semua data admin bekerja di dalam satu acara aktif
        helper('acara');
        pastikan_acara_aktif();
    }
    
    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        // Nothing to do here
    }
}