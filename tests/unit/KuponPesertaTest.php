<?php

use App\Models\PesertaModel;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * Generator kupon tanpa query (O-03).
 *
 * @internal
 */
final class KuponPesertaTest extends CIUnitTestCase
{
    public function testKuponUnikMencatatDanMenghindariYangTerpakai(): void
    {
        $terpakai = ['RCK-AAAAA' => true];

        $kupon = PesertaModel::kuponUnik($terpakai, ['RCK-AAAAA', 'RCK-BBBBB']);

        $this->assertSame('RCK-BBBBB', $kupon);
        $this->assertArrayHasKey('RCK-BBBBB', $terpakai);
    }

    public function testRibuanKuponTidakKembar(): void
    {
        $terpakai = [];

        for ($i = 0; $i < 5000; $i++) {
            $this->assertMatchesRegularExpression('/^RCK-[0-9A-Z]{5}$/', PesertaModel::kuponUnik($terpakai));
        }

        $this->assertCount(5000, $terpakai);
    }

    public function testKandidatHabisMemakaiKuponPanjang(): void
    {
        $kandidat = array_fill(0, 100, 'RCK-AAAAA');
        $terpakai = ['RCK-AAAAA' => true];

        // 100 percobaan semuanya terpakai → kupon panjang
        $kupon = PesertaModel::kuponUnik($terpakai, $kandidat);

        $this->assertMatchesRegularExpression('/^RCK-[0-9A-F]{12}$/', $kupon);
        $this->assertLessThanOrEqual(20, strlen($kupon));
    }
}
