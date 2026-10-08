<?php

use App\Services\LoginThrottle;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\Mock\MockCache;

/**
 * @internal
 */
final class LoginThrottleTest extends CIUnitTestCase
{
    public function testTerkunciSetelahBatasGagal(): void
    {
        $throttle = new LoginThrottle(new MockCache());

        for ($i = 1; $i < LoginThrottle::MAKS_GAGAL; $i++) {
            $this->assertSame($i, $throttle->catatGagal('10.0.0.1'));
            $this->assertSame(0, $throttle->sisaKunci('10.0.0.1'));
        }

        $throttle->catatGagal('10.0.0.1');
        $sisa = $throttle->sisaKunci('10.0.0.1');
        $this->assertGreaterThan(0, $sisa);
        $this->assertLessThanOrEqual(LoginThrottle::JENDELA, $sisa);

        // IP lain tidak ikut terkunci
        $this->assertSame(0, $throttle->sisaKunci('10.0.0.2'));
    }

    public function testResetMembukaKunci(): void
    {
        $throttle = new LoginThrottle(new MockCache());

        for ($i = 0; $i < LoginThrottle::MAKS_GAGAL; $i++) {
            $throttle->catatGagal('::1');
        }
        $this->assertGreaterThan(0, $throttle->sisaKunci('::1'));

        $throttle->reset('::1');
        $this->assertSame(0, $throttle->sisaKunci('::1'));
    }

    public function testJendelaKedaluwarsa(): void
    {
        $cache    = new MockCache();
        $throttle = new LoginThrottle($cache);
        $throttle->catatGagal('127.0.0.1');

        // Simulasikan percobaan pertama sudah lewat dari jendela
        $cache->save('login_gagal_' . sha1('127.0.0.1'), ['gagal' => 99, 'mulai' => time() - LoginThrottle::JENDELA - 1], 3600);

        $this->assertSame(0, $throttle->sisaKunci('127.0.0.1'));
        $this->assertSame(1, $throttle->catatGagal('127.0.0.1'));
    }
}
