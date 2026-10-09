<?php

use App\Services\UndianService;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * @internal
 */
final class AcakPemenangTest extends CIUnitTestCase
{
    public function testAmbilAcakTanpaDuplikatDanJumlahTepat(): void
    {
        $pool = range(1, 500);

        for ($i = 0; $i < 50; $i++) {
            $hasil = UndianService::ambilAcak($pool, 37);
            $this->assertCount(37, $hasil);
            $this->assertCount(37, array_unique($hasil));
            $this->assertSame([], array_diff($hasil, $pool));
        }
    }

    public function testAmbilAcakLebihBanyakDariPool(): void
    {
        $hasil = UndianService::ambilAcak([10, 20, 30], 5);
        sort($hasil);
        $this->assertSame([10, 20, 30], $hasil);
        $this->assertSame([], UndianService::ambilAcak([], 3));
    }

    public function testAmbilAcakMenerimaKeyTidakBerurutan(): void
    {
        // Regresi B-02: array_filter menyisakan key bolong
        $pool  = array_filter(range(0, 20), static fn ($n) => $n % 3 === 0);
        $hasil = UndianService::ambilAcak($pool, 4);
        $this->assertCount(4, $hasil);
        $this->assertNotContains(null, $hasil);
    }

    public function testDistribusiKiraKiraMerata(): void
    {
        $hit = array_fill(1, 10, 0);

        for ($i = 0; $i < 20000; $i++) {
            $hit[UndianService::ambilAcak(range(1, 10), 1)[0]]++;
        }

        foreach ($hit as $n) {
            $this->assertGreaterThan(1700, $n);
            $this->assertLessThan(2300, $n);
        }
    }

    public function testTokenTampilan(): void
    {
        $p = ['id' => 7, 'nama' => 'Budi', 'kupon_undian' => 'K-1'];
        $this->assertSame('Budi', UndianService::tokenTampilan($p, 'nama'));
        $this->assertSame('K-1', UndianService::tokenTampilan($p, 'kupon'));
        $this->assertSame('Budi (K-1)', UndianService::tokenTampilan($p, 'both'));
        $this->assertSame('Budi', UndianService::tokenTampilan($p, 'external'), 'format lama external = nama (R-02)');
        $this->assertSame('000007', UndianService::tokenTampilan($p, 'id'));
    }
}
