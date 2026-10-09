<?php

use App\Services\LoginThrottle;
use CodeIgniter\Config\Services;
use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\Security\Exceptions\SecurityException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\Mock\MockCache;

/**
 * Tahap 6: CSRF global, logout POST, throttle login, header keamanan.
 * Tidak butuh database — semua jalur yang diuji berhenti sebelum query.
 *
 * @internal
 */
final class KeamananTest extends CIUnitTestCase
{
    use FeatureTestTrait;

    private const TOKEN = '0123456789abcdef0123456789abcdef';

    protected function setUp(): void
    {
        parent::setUp();
        Services::injectMock('cache', new MockCache());
        // LoginThrottle bersama memegang cache saat dibuat; buat ulang agar memakai mock ini.
        Services::resetSingle('loginThrottle');
        // Security membaca token dari sesi saat dibuat; buat ulang per test.
        Services::resetSingle('security');
    }

    public function testPostTanpaTokenDitolak403(): void
    {
        $this->expectException(SecurityException::class);
        $this->expectExceptionCode(403);

        $this->withSession([])->post('login', ['username' => 'admin', 'password' => 'rahasia123']);
    }

    public function testAjaxTanpaTokenDitolak403Json(): void
    {
        // Masih login, token salah/tidak ada → 403 JSON (bukan exception/HTML)
        $result = $this->withSession(['isLoggedIn' => true])
            ->withHeaders(['X-Requested-With' => 'XMLHttpRequest'])
            ->post('peserta/bulk-delete', ['ids' => [1]]);

        $result->assertStatus(403);
        $json = json_decode($result->getJSON(), true);
        $this->assertFalse($json['success']);
        $this->assertFalse($json['sesiHabis']);
        $this->assertStringContainsString('Muat ulang', $json['message']);
    }

    public function testAjaxSetelahSesiHabisMenerima401Json(): void
    {
        // Sesi benar-benar habis: token CSRF di sesi ikut hilang → gagal di filter csrf, tetap 401 sesiHabis
        $result = $this->withSession([])
            ->withHeaders(['X-Requested-With' => 'XMLHttpRequest', 'X-CSRF-TOKEN' => self::TOKEN])
            ->post('peserta/bulk-delete', ['ids' => [1]]);

        $this->assertSesiHabisJson($result);
    }

    public function testAjaxGetTanpaLoginMenerima401JsonBukanRedirect(): void
    {
        foreach ([['X-Requested-With' => 'XMLHttpRequest'], ['Accept' => 'application/json']] as $header) {
            $result = $this->withSession([])->withHeaders($header)->get('api/stats');
            $this->assertSesiHabisJson($result);
            $this->assertFalse($result->isRedirect());
        }

        // Halaman biasa tetap diarahkan ke login
        $this->withSession([])->withHeaders([])->get('api/stats')->assertRedirectTo(site_url('login'));
    }

    public function testAjaxSetelahTimeoutMenerima401Json(): void
    {
        $config                 = config('Undian');
        $config->sessionTimeout = 60;

        try {
            $result = $this->withSession(['isLoggedIn' => true, 'last_activity' => time() - 100])
                ->withHeaders(['X-Requested-With' => 'XMLHttpRequest'])
                ->get('api/stats');
        } finally {
            $config->sessionTimeout = 1800;
        }

        $this->assertSesiHabisJson($result);
    }

    private function assertSesiHabisJson($result): void
    {
        $result->assertStatus(401);
        $this->assertStringContainsString('no-store', $result->response()->getHeaderLine('Cache-Control'));
        $json = json_decode($result->getJSON(), true);
        $this->assertFalse($json['success']);
        $this->assertTrue($json['sesiHabis']);
        $this->assertSame(site_url('login'), $json['login']);
        $this->assertStringContainsString('Sesi telah berakhir', $json['message']);
    }

    public function testTokenSalahDitolak(): void
    {
        $this->expectException(SecurityException::class);

        $this->withSession(['csrf_test_name' => self::TOKEN])
            ->withHeaders(['X-CSRF-TOKEN' => str_repeat('f', 32)])
            ->post('login', ['username' => 'admin', 'password' => 'rahasia123']);
    }

    public function testTokenLewatHeaderDiterimaDanThrottleMenolak(): void
    {
        $throttle = new LoginThrottle();

        for ($i = 0; $i < LoginThrottle::MAKS_GAGAL; $i++) {
            $throttle->catatGagal('0.0.0.0');
        }

        $result = $this->withSession(['csrf_test_name' => self::TOKEN])
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
            ->post('login', ['username' => 'admin', 'password' => 'rahasia123']);

        $result->assertRedirect();
        $result->assertSessionHas('error');
        $this->assertStringContainsString('Terlalu banyak percobaan', (string) session('error'));
    }

    public function testTokenLewatBodyDiterima(): void
    {
        $throttle = new LoginThrottle();

        for ($i = 0; $i < LoginThrottle::MAKS_GAGAL; $i++) {
            $throttle->catatGagal('0.0.0.0');
        }

        $result = $this->withSession(['csrf_test_name' => self::TOKEN])
            ->post('login', ['username' => 'admin', 'password' => 'rahasia123', 'csrf_test_name' => self::TOKEN]);

        $result->assertRedirect();
        $result->assertSessionHas('error');
    }

    public function testLogoutLewatGetTidakAda(): void
    {
        $this->expectException(PageNotFoundException::class);

        $this->withSession(['isLoggedIn' => true])->get('logout');
    }

    public function testLogoutPostTanpaTokenDitolak(): void
    {
        $this->expectException(SecurityException::class);

        $this->withSession(['isLoggedIn' => true])->post('logout');
    }

    public function testHalamanLoginMemuatTokenDanHeaderKeamanan(): void
    {
        $result = $this->withSession([])->get('login');

        $result->assertOK();
        $result->assertSee('name="csrf-hash"');
        $result->assertSee('assets/js/csrf.js');
        $result->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $result->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function testTimeoutSesiDiambilDariConfig(): void
    {
        // B-27: 100 detik tidak aktif lolos dengan default 1800, tapi lewat batas 60
        $config                 = config('Undian');
        $config->sessionTimeout = 60;

        try {
            $result = $this->withSession(['isLoggedIn' => true, 'last_activity' => time() - 100])->get('dashboard');
        } finally {
            $config->sessionTimeout = 1800;
        }

        $result->assertRedirectTo(site_url('login'));
        $result->assertSessionHas('error', 'Sesi telah berakhir, silakan login kembali');
    }
}
