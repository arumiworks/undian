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
        if (! $session->get('isLoggedIn')) {
            // Simpan URL yang ingin diakses untuk redirect setelah login —
            // hanya halaman biasa (GET non-AJAX); URL POST/AJAX tidak bisa dibuka ulang.
            if ($request->is('get') && ! $request->isAJAX()) {
                $session->set('redirect_url', current_url());
            }

            // AJAX: 401 JSON, bukan redirect 302 berisi HTML login (lihat ResponsAjax)
            if (ResponsAjax::diminta($request)) {
                return ResponsAjax::sesiHabis('Sesi telah berakhir, silakan masuk kembali.');
            }

            return redirect()->to('/masuk')->with('error', 'Silakan masuk terlebih dahulu');
        }

        // Cek batas waktu tidak aktif (Config\Undian::$sessionTimeout, default 30 menit)
        $timeout      = (int) config('Undian')->sessionTimeout;
        $lastActivity = $session->get('last_activity');
        if ($timeout > 0 && $lastActivity && (time() - $lastActivity > $timeout)) {
            $session->destroy();

            if (ResponsAjax::diminta($request)) {
                return ResponsAjax::sesiHabis('Sesi telah berakhir, silakan masuk kembali.');
            }

            return redirect()->to('/masuk')->with('error', 'Sesi telah berakhir, silakan masuk kembali');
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
