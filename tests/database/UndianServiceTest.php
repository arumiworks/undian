<?php

use App\Services\ResetService;
use App\Services\UndianService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * Test integrasi alur undian. Membutuhkan MySQL/MariaDB untuk grup
 * database `tests`, mis.:
 *
 *   database.tests.hostname=127.0.0.1 database.tests.database=undian_test
 *   database.tests.username=root database.tests.DBDriver=MySQLi
 *   database.tests.DBPrefix=t_ vendor/bin/phpunit tests/database
 *
 * Dilewati otomatis bila grup `tests` bukan MySQLi (default CI: SQLite).
 *
 * @internal
 */
final class UndianServiceTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    private int $acaraA;
    private int $acaraB;
    private int $hadiahA;
    private int $rondeA;
    private UndianService $service;

    protected function setUp(): void
    {
        if (config('Database')->tests['DBDriver'] !== 'MySQLi') {
            $this->markTestSkipped('Butuh MySQL untuk grup database tests.');
        }

        parent::setUp();

        $this->db->table('admin')->insert(['username' => 'admin', 'password_hash' => 'x']);

        $this->acaraA = (int) $this->db->table('acara')->select('id')->get()->getRow()->id; // Acara Utama dari migrasi
        $this->db->table('acara')->insert(['nama' => 'Acara B', 'kota' => 'Surabaya', 'layar_rasio' => '32:9', 'layar_rasio_w' => 32, 'layar_rasio_h' => 9]);
        $this->acaraB = (int) $this->db->insertID();

        foreach ([$this->acaraA, $this->acaraB] as $acara) {
            for ($i = 1; $i <= 6; $i++) {
                $this->db->table('peserta')->insert(['acara_id' => $acara, 'nama' => "P{$acara}-{$i}", 'kupon_undian' => "K{$i}", 'aktif' => 1]);
            }
        }

        $this->db->table('hadiah')->insert(['acara_id' => $this->acaraA, 'nama' => 'TV', 'jumlah_default' => 3]);
        $this->hadiahA = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acaraA, 'nama' => 'R1', 'status' => 'open']);
        $this->rondeA = (int) $this->db->insertID();

        $this->service = new UndianService($this->db);
    }

    private function undi(int $hadiahId, int $acaraId): array
    {
        $start = $this->service->start($acaraId, $hadiahId, $this->rondeA, null, 1);
        $this->assertTrue($start['success'], $start['message'] ?? '');

        return $this->service->draw($start['token'], 1, 'all');
    }

    private function pemenangAktif(int $hadiahId): array
    {
        return array_map('intval', array_column(
            $this->db->table('pemenang')->where('hadiah_id', $hadiahId)->where('dibatalkan', 0)->get()->getResultArray(),
            'peserta_id',
        ));
    }

    public function testUndianSesuaiKuotaDanHanyaPesertaAcaraSendiri(): void
    {
        $hasil = $this->undi($this->hadiahA, $this->acaraA);

        $this->assertTrue($hasil['success']);
        $this->assertCount(3, $hasil['winners']);

        $ids = $this->pemenangAktif($this->hadiahA);
        $this->assertCount(3, array_unique($ids));
        $acaraPeserta = $this->db->table('peserta')->select('acara_id')->whereIn('id', $ids)->get()->getResultArray();
        $this->assertSame([$this->acaraA], array_values(array_unique(array_map('intval', array_column($acaraPeserta, 'acara_id')))));
        $this->assertSame(0, $this->db->table('pemenang')->where('acara_id !=', $this->acaraA)->countAllResults());
    }

    public function testKuotaPenuhDitolakLaluUndiUlangSetelahBatal(): void
    {
        $this->undi($this->hadiahA, $this->acaraA);

        $tolak = $this->service->start($this->acaraA, $this->hadiahA, $this->rondeA, null, 1);
        $this->assertFalse($tolak['success']);
        $this->assertStringContainsString('Kuota', $tolak['message']);

        // Satu pemenang tidak hadir → dibatalkan → 1 slot diundi ulang
        $batal = $this->db->table('pemenang')->where('hadiah_id', $this->hadiahA)->get(1)->getRowArray();
        $this->db->table('pemenang')->where('id', $batal['id'])->update(['dibatalkan' => 1, 'alasan_batal' => 'tidak hadir']);
        $lama = $this->pemenangAktif($this->hadiahA);

        $ulang = $this->undi($this->hadiahA, $this->acaraA);
        $this->assertCount(1, $ulang['winners']);
        $this->assertSame(4, $ulang['winners'][0]['urutan']);

        $baru = $this->pemenangAktif($this->hadiahA);
        $this->assertCount(3, $baru);
        $this->assertCount(3, array_unique($baru));
        $this->assertSame([], array_diff($lama, $baru));
    }

    public function testLockPerAcara(): void
    {
        $this->assertTrue($this->service->acquireLock($this->acaraA, 1, 'token-a1'));
        $this->assertFalse($this->service->acquireLock($this->acaraA, 1, 'token-a2'), 'acara yang sama terkunci');
        $this->assertTrue($this->service->acquireLock($this->acaraB, 1, 'token-b1'), 'acara lain tetap bisa mengundi');
        $this->assertTrue($this->service->acquireLock($this->acaraA, 1, 'token-a1'), 'pemilik boleh memperbarui lock');

        $this->service->releaseLock($this->acaraA, 'token-salah');
        $this->assertFalse($this->service->acquireLock($this->acaraA, 1, 'token-a2'), 'release dengan token lain tidak berlaku');

        $this->service->releaseLock($this->acaraA, 'token-a1');
        $this->assertTrue($this->service->acquireLock($this->acaraA, 1, 'token-a2'));

        $start = $this->service->start($this->acaraA, $this->hadiahA, $this->rondeA, null, 1);
        $this->assertFalse($start['success']);
        $this->assertTrue($start['locked']);
    }

    public function testHadiahAcaraLainDitolak(): void
    {
        $res = $this->service->start($this->acaraB, $this->hadiahA, $this->rondeA, null, 1);
        $this->assertFalse($res['success']);
    }

    public function testPraPemenangMengikutiAturanHadiah(): void
    {
        $pesertaX = (int) $this->db->table('peserta')->where('acara_id', $this->acaraA)->get(1)->getRow()->id;

        // X sudah menang hadiah lain → tidak boleh jadi pra-pemenang TV (bolehMenangLebihDariSatu = 0)
        $this->db->table('hadiah')->insert(['acara_id' => $this->acaraA, 'nama' => 'Voucher', 'jumlah_default' => 1]);
        $voucher = (int) $this->db->insertID();
        $this->db->table('pemenang')->insert(['acara_id' => $this->acaraA, 'peserta_id' => $pesertaX, 'hadiah_id' => $voucher, 'ronde_id' => $this->rondeA]);
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acaraA, 'peserta_id' => $pesertaX, 'hadiah_id' => $this->hadiahA, 'ronde_id' => $this->rondeA]);

        $hadiah = $this->service->hadiah($this->hadiahA, $this->acaraA);
        $this->assertSame([], $this->service->praPemenangBerlaku($hadiah, $this->rondeA));

        // Pra-pemenang yang berlaku selalu masuk daftar pemenang
        $pesertaY = $pesertaX + 1;
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acaraA, 'peserta_id' => $pesertaY, 'hadiah_id' => $this->hadiahA, 'ronde_id' => $this->rondeA]);
        $hasil = $this->undi($this->hadiahA, $this->acaraA);
        $this->assertSame(1, $hasil['summary']['pra_pemenang']);
        $this->assertContains($pesertaY, $this->pemenangAktif($this->hadiahA));
        $this->assertNotContains($pesertaX, $this->pemenangAktif($this->hadiahA));
    }

    public function testResetHasilPerAcara(): void
    {
        $this->undi($this->hadiahA, $this->acaraA);
        $reset = new ResetService($this->db);

        $this->assertSame(3, $reset->preview('hasil', $this->acaraA)['pemenang']);
        $this->assertSame(0, $reset->preview('hasil', $this->acaraB)['pemenang']);

        $reset->run('hasil', $this->acaraA);
        $this->assertSame(0, $this->db->table('pemenang')->countAllResults());
        $this->assertSame(12, $this->db->table('peserta')->countAllResults());

        $reset->run('data', $this->acaraB);
        $this->assertSame(6, $this->db->table('peserta')->countAllResults());
    }
}
