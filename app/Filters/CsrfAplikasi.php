<?php

namespace App\Filters;

use CodeIgniter\Filters\CSRF;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\Security\Exceptions\SecurityException;

/**
 * Filter CSRF bawaan + jawaban JSON untuk AJAX yang gagal verifikasi.
 *
 * Filter `csrf` berjalan sebelum `auth`, jadi permintaan AJAX setelah sesi benar-benar
 * habis (token di sesi sudah hilang) gagal di sini, bukan di AuthFilter. Untuk AJAX:
 *  - belum/tidak lagi login → 401 `sesiHabis` (halaman mengarahkan ke login);
 *  - masih login, token salah → 403 JSON (mis. halaman lama setelah login ulang di tab lain).
 * Form biasa tetap perilaku bawaan (exception 403, atau redirect balik di production).
 */
class CsrfAplikasi extends CSRF
{
    public function before(RequestInterface $request, $arguments = null)
    {
        try {
            return parent::before($request, $arguments);
        } catch (SecurityException $e) {
            if (! ResponsAjax::diminta($request)) {
                throw $e;
            }

            return session('isLoggedIn')
                ? ResponsAjax::json(403, 'Token keamanan tidak berlaku lagi. Muat ulang halaman (F5) lalu ulangi.')
                : ResponsAjax::sesiHabis('Sesi telah berakhir, silakan login kembali.');
        }
    }
}
