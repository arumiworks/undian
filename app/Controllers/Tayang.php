<?php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Services\SiaranService;
use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

/**
 * Layar publik read-only (layar kedua) — dibuka TANPA login.
 *
 * URL memakai token acak 128-bit per acara (`acara.token_layar`), bukan id.
 * Token salah/dicabut → 404. Hanya GET, tidak mengubah data, tidak memakai
 * sesi (CSRF dikecualikan untuk `tayang/*` di Config\Filters).
 *
 * Pembaruan lewat polling `GET /tayang/{token}/status` (±1 dtk) dengan ETag:
 * klien mengirim `If-None-Match` → 304 tanpa isi bila tidak ada perubahan.
 * SSE sengaja tidak dipakai: `php spark serve` hanya melayani satu request
 * sekaligus dan PHP-FPM/FastCGI Laragon menahan satu worker per koneksi SSE,
 * sehingga beberapa layar publik bisa menghabiskan worker yang dibutuhkan
 * layar operator.
 */
class Tayang extends BaseController
{
    /**
     * Jeda polling layar publik (ms).
     */
    public const INTERVAL = 1000;

    private SiaranService $siaran;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->siaran = service('siaran');
    }

    public function index(string $token)
    {
        $acara = $this->siaran->acaraDariToken($token);
        if (! $acara) {
            throw PageNotFoundException::forPageNotFound();
        }

        [$isi, $etag] = $this->isiStatus($acara);

        $this->response->removeHeader('Cache-Control')->setHeader('Cache-Control', 'no-store')
            ->setHeader('Referrer-Policy', 'no-referrer')
            ->setHeader('X-Robots-Tag', 'noindex, nofollow');

        return view('tayang/layar', [
            'acara'    => $acara,
            'stage'    => AcaraModel::stageSpec($acara),
            'awal'     => $isi,
            'etag'     => $etag,
            'token'    => $token,
            'interval' => self::INTERVAL,
        ]);
    }

    public function status(string $token)
    {
        // Respons bawaan CI: "no-store, max-age=0, no-cache" — cukup no-store (juga untuk 304)
        $this->response->removeHeader('Cache-Control')->setHeader('Cache-Control', 'no-store')
            ->setHeader('X-Robots-Tag', 'noindex, nofollow');

        $acara = $this->siaran->acaraDariToken($token);
        if (! $acara) {
            return $this->response->setStatusCode(404)->setJSON(['error' => 'Layar publik tidak ditemukan atau sudah dinonaktifkan.']);
        }

        [$isi, $etag] = $this->isiStatus($acara);
        $this->response->setHeader('ETag', $etag);

        $diminta = array_map('trim', explode(',', $this->request->getHeaderLine('If-None-Match')));
        if (in_array($etag, $diminta, true)) {
            return $this->response->setStatusCode(304)->setBody('');
        }

        return $this->response->setContentType('application/json')->setBody($isi);
    }

    /**
     * @param array<string, mixed> $acara
     *
     * @return array{0: string, 1: string} JSON + ETag
     */
    private function isiStatus(array $acara): array
    {
        $payload = $this->siaran->payload($acara);
        if ($payload['hadiah'] !== null && $payload['hadiah']['gambar'] !== null) {
            $payload['hadiah']['gambar'] = self::tanpaHost($payload['hadiah']['gambar']);
        }
        if (($payload['latar'] ?? null) !== null) {
            $payload['latar'] = self::tanpaHost($payload['latar']);
        }

        $isi = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        return [$isi, '"' . substr(hash('sha256', $isi), 0, 24) . '"'];
    }

    /**
     * URL aplikasi → path dari akar situs (`/uploads/...`) agar layar publik
     * tetap memuat gambar walau dibuka lewat host lain (mis. IP LAN laptop
     * operator, bukan `undian.test` di baseURL).
     */
    public static function tanpaHost(string $url): string
    {
        $basis = rtrim(base_url(), '/');
        if (! str_starts_with($url, $basis . '/')) {
            return $url;
        }

        return rtrim((string) parse_url($basis, PHP_URL_PATH), '/') . substr($url, strlen($basis));
    }
}
