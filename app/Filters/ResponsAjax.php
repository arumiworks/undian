<?php

namespace App\Filters;

use CodeIgniter\HTTP\IncomingRequest;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Jawaban filter untuk permintaan AJAX/JSON: JSON dengan kode status yang jelas,
 * bukan redirect 302 ke /login (yang membuat `fetch()` menerima HTML halaman login
 * dan halaman hanya bisa menampilkan galat generik).
 *
 * Bentuk jawaban: `{success: false, message, sesiHabis, login}`. `public/assets/js/csrf.js`
 * (panel admin) dan `layar.js` (layar undian) mengenali `sesiHabis` lalu mengarahkan ke login.
 */
final class ResponsAjax
{
    /**
     * Permintaan dari `fetch()`/XHR: header `X-Requested-With` (ditambahkan csrf.js ke semua
     * fetch se-origin) atau `Accept` yang meminta JSON.
     */
    public static function diminta(RequestInterface $request): bool
    {
        if (! $request instanceof IncomingRequest) {
            return false;
        }

        return $request->isAJAX() || str_contains(strtolower($request->getHeaderLine('Accept')), 'application/json');
    }

    public static function sesiHabis(string $pesan): ResponseInterface
    {
        return self::json(401, $pesan, true);
    }

    public static function json(int $status, string $pesan, bool $sesiHabis = false): ResponseInterface
    {
        return service('response')
            ->setStatusCode($status)
            ->setHeader('Cache-Control', 'no-store')
            ->setJSON([
                'success'   => false,
                'message'   => $pesan,
                'sesiHabis' => $sesiHabis,
                'login'     => site_url('login'),
            ]);
    }
}
