<?php

use App\Services\SiaranService;
use App\Services\UndianService;
use CodeIgniter\Config\Services;
use CodeIgniter\Security\Exceptions\SecurityException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\TestResponse;
use Tests\Support\ButuhMysql;

/**
 * Gladi / preview undian (Batch R, R-19): pemenang dipilih dengan logika yang
 * sama dengan undian sungguhan (UndianService::pilihPemenang) tetapi TIDAK
 * disimpan — tabel pemenang, preset_usage, pra_pemenang, kuota, kunci undian
 * & siaran layar publik tidak berubah.
 *
 * @internal
 */
final class GladiUndianTest extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;
    use FeatureTestTrait;

    private const TOKEN = '0123456789abcdef0123456789abcdef';

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    private int $admin;
    private int $acara;
    private int $acaraLain;
    private int $hadiah;
    private int $ronde;
    private UndianService $service;

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        // Hash CSRF ditahan service security bersama (lihat AlurAdminTest)
        Services::resetSingle('security');

        $this->db->table('admin')->insert(['username' => 'operator', 'password_hash' => 'x', 'nama' => 'Operator']);
        $this->admin = (int) $this->db->insertID();
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->insert(['nama' => 'Acara Lain', 'layar_rasio' => '16:9', 'layar_rasio_w' => 16, 'layar_rasio_h' => 9]);
        $this->acaraLain = (int) $this->db->insertID();

        for ($i = 1; $i <= 8; $i++) {
            $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => "Peserta {$i}", 'kupon_undian' => "K-{$i}", 'aktif' => 1]);
            $this->db->table('peserta')->insert(['acara_id' => $this->acaraLain, 'nama' => "Luar {$i}", 'aktif' => 1]);
        }
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'Sepeda', 'jumlah_default' => 3]);
        $this->hadiah = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Ronde 1', 'status' => 'open']);
        $this->ronde = (int) $this->db->insertID();

        $this->service = new UndianService($this->db);
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        session()->destroy();
    }

    /**
     * Keadaan yang tidak boleh diubah gladi.
     *
     * @return array<string, mixed>
     */
    private function jejak(): array
    {
        $baris = fn (string $tabel) => $this->db->table($tabel)->get()->getResultArray();

        return [
            'pemenang'      => $baris('pemenang'),
            'preset_usage'  => $baris('preset_usage'),
            'pra_pemenang'  => $baris('pra_pemenang'),
            'undian_lock'   => $baris('undian_lock'),
            'undian_siaran' => $baris('undian_siaran'),
            'hadiah'        => $baris('hadiah'),
            'sisa_kuota'    => $this->service->hadiah($this->hadiah, $this->acara)['sisa_kuota'],
            'sesi'          => session('undian_session'),
        ];
    }

    private function auditTerakhir(): array
    {
        return $this->db->table('audit_log')->orderBy('id', 'DESC')->limit(1)->get()->getRowArray();
    }

    /**
     * @return list<string>
     */
    private function namaPeserta(int $acaraId): array
    {
        return array_column($this->db->table('peserta')->where('acara_id', $acaraId)->get()->getResultArray(), 'nama');
    }

    // --- Service --------------------------------------------------------------

    public function testGladiTidakMenyimpanApaPun(): void
    {
        // Layar publik aktif & sedang menampilkan hadiah ini → gladi tidak boleh menyiarkan apa pun
        $siaran = new SiaranService($this->db);
        $siaran->buatToken($this->acara);
        $this->assertTrue($this->service->siarkanSiap($this->acara, $this->hadiah, $this->ronde, null, null));
        $sebelum      = $this->jejak();
        $auditSebelum = $this->db->table('audit_log')->countAllResults();

        $hasil = $this->service->gladi($this->acara, $this->hadiah, $this->ronde, null, $this->admin);

        $this->assertTrue($hasil['success'], $hasil['message'] ?? '');
        $this->assertTrue($hasil['gladi']);
        $this->assertSame($sebelum, $this->jejak(), 'gladi tidak menulis pemenang/preset_usage/pra_pemenang/lock/siaran/kuota/sesi');

        // Hasil sah: sebanyak kuota hadiah, unik, hanya peserta acara ini
        $this->assertSame(3, $hasil['slots']);
        $this->assertCount(3, $hasil['winners']);
        $tampil = array_column($hasil['winners'], 'display');
        $this->assertCount(3, array_unique($tampil));
        $this->assertSame([], array_diff($tampil, $this->namaPeserta($this->acara)));
        $this->assertSame([1, 2, 3], array_column($hasil['winners'], 'slot'));
        $this->assertSame(3, $hasil['summary']['sisa_kuota'], 'sisa kuota dilaporkan apa adanya (tidak berkurang)');
        $this->assertNotEmpty($hasil['candidates']);
        $this->assertStringNotContainsString('Luar', json_encode($hasil['candidates']));
        $this->assertArrayNotHasKey('token', $hasil, 'gladi tanpa token/kunci');

        // Hanya satu baris audit UNDIAN_GLADI, tanpa daftar nama pemenang
        $this->assertSame($auditSebelum + 1, $this->db->table('audit_log')->countAllResults());
        $audit = $this->auditTerakhir();
        $this->assertSame('UNDIAN_GLADI', $audit['aksi']);
        $this->assertSame($this->admin, (int) $audit['admin_id']);
        $detail = json_decode($audit['detail'], true);
        $this->assertSame(3, $detail['jumlah']);
        $this->assertArrayNotHasKey('pemenang', $detail);
        $this->assertStringNotContainsString('Peserta', $audit['detail']);
    }

    public function testGladiTetapBisaSaatKuotaPenuhDanMengikutiAturanEligible(): void
    {
        $start = $this->service->start($this->acara, $this->hadiah, $this->ronde, null, $this->admin);
        $this->assertTrue($start['success'], $start['message'] ?? '');
        $resmi = $this->service->draw($start['token'], $this->admin, 'all');
        $this->assertTrue($resmi['success']);
        $this->assertSame(0, $this->service->hadiah($this->hadiah, $this->acara)['sisa_kuota']);
        $sebelum = $this->jejak();

        $hasil = $this->service->gladi($this->acara, $this->hadiah, $this->ronde, null, $this->admin);

        $this->assertTrue($hasil['success'], $hasil['message'] ?? '');
        $this->assertCount(3, $hasil['winners'], 'slot gladi = jumlah hadiah, bukan sisa kuota');
        $this->assertSame([], array_intersect(array_column($hasil['winners'], 'display'), array_column($resmi['winners'], 'display')), 'pemenang resmi tidak terpilih lagi (aturan hadiah)');
        $this->assertSame($sebelum, $this->jejak());
    }

    public function testGladiMemakaiPraPemenangTanpaMengubahnya(): void
    {
        $pra = (int) $this->db->table('peserta')->where('nama', 'Peserta 5')->get()->getRow()->id;
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $pra, 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]);
        $sebelum = $this->jejak();

        for ($i = 0; $i < 3; $i++) {
            $hasil = $this->service->gladi($this->acara, $this->hadiah, $this->ronde, null, $this->admin);
            $this->assertContains('Peserta 5', array_column($hasil['winners'], 'display'));
            $this->assertSame(1, $hasil['summary']['pra_pemenang']);
            $this->assertSame(2, $hasil['summary']['acak']);
        }
        $this->assertSame($sebelum, $this->jejak());
    }

    public function testGladiTidakTerhalangDanTidakMengubahKunci(): void
    {
        $this->assertTrue($this->service->acquireLock($this->acara, $this->admin, 'kunci-operator-lain'));
        $sebelum = $this->jejak();

        $hasil = $this->service->gladi($this->acara, $this->hadiah, $this->ronde, null, $this->admin);

        $this->assertTrue($hasil['success'], $hasil['message'] ?? '');
        $this->assertSame($sebelum, $this->jejak());
        $this->assertFalse($this->service->acquireLock($this->acara, $this->admin, 'token-baru'), 'kunci operator lain tetap dipegang');
    }

    public function testFormatTampilMengikutiOverrideTampilan(): void
    {
        $hasil = $this->service->gladi($this->acara, $this->hadiah, $this->ronde, null, $this->admin, ['typography' => ['displayFormat' => 'kupon']]);

        foreach ($hasil['winners'] as $w) {
            $this->assertMatchesRegularExpression('/^K-\d$/', $w['display']);
        }
    }

    public function testGladiDitolakUntukHadiahAcaraLainAtauTanpaPesertaEligible(): void
    {
        $this->db->table('hadiah')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Milik lain', 'jumlah_default' => 1]);
        $lain = (int) $this->db->insertID();
        $this->assertFalse($this->service->gladi($this->acara, $lain, $this->ronde, null, $this->admin)['success']);

        $this->db->table('peserta')->where('acara_id', $this->acara)->update(['aktif' => 0]);
        $hasil = $this->service->gladi($this->acara, $this->hadiah, $this->ronde, null, $this->admin);
        $this->assertFalse($hasil['success']);
        $this->assertStringContainsString('memenuhi syarat', $hasil['message']);
    }

    public function testPilihPemenangDipakaiDrawDanGladi(): void
    {
        $service = new class ($this->db) extends UndianService {
            /**
             * @var list<int> slot tiap panggilan
             */
            public array $panggilan = [];

            public function pilihPemenang(array $hadiah, int $rondeId, int $slot): array
            {
                $this->panggilan[] = $slot;

                return parent::pilihPemenang($hadiah, $rondeId, $slot);
            }
        };

        $service->gladi($this->acara, $this->hadiah, $this->ronde, null, $this->admin);
        $this->assertSame([3], $service->panggilan);

        // Undian resmi untuk 1 slot (2 sudah menang) — logika pilihan yang sama
        $this->db->table('hadiah')->where('id', $this->hadiah)->update(['jumlah_default' => 1]);
        $start = $service->start($this->acara, $this->hadiah, $this->ronde, null, $this->admin);
        $this->assertTrue($start['success'], $start['message'] ?? '');
        $draw = $service->draw($start['token'], $this->admin, 'one');
        $this->assertTrue($draw['success'], $draw['message'] ?? '');
        $this->assertSame([3, 1], $service->panggilan);
        $this->assertSame(1, $this->db->table('pemenang')->countAllResults());
    }

    public function testPilihPemenangReadOnlyDanSesuaiSlot(): void
    {
        $hadiah  = $this->service->hadiah($this->hadiah, $this->acara);
        $sebelum = $this->jejak();

        $pilih = $this->service->pilihPemenang($hadiah, $this->ronde, 5);
        $this->assertCount(5, $pilih['ids']);
        $this->assertCount(5, array_unique($pilih['ids']));
        $this->assertSame([], $pilih['pra']);
        $this->assertSame(5, count($pilih['acak']));
        $this->assertCount(8, $this->service->pilihPemenang($hadiah, $this->ronde, 50)['ids'], 'tidak lebih dari peserta eligible');
        $this->assertSame([], $this->service->pilihPemenang($hadiah, $this->ronde, 0)['ids']);
        $this->assertSame($sebelum, $this->jejak());
    }

    // --- HTTP -----------------------------------------------------------------

    private function sesiAdmin(): array
    {
        return [
            'isLoggedIn' => true, 'admin_id' => $this->admin, 'nama' => 'Operator', 'last_activity' => time(),
            'acara_id'   => $this->acara, 'csrf_test_name' => self::TOKEN,
        ];
    }

    private function json(TestResponse $result): array
    {
        $result->assertOK();

        return json_decode($result->getJSON(), true);
    }

    public function testRouteGladiLewatHttpTidakMenyimpan(): void
    {
        $sebelum = $this->jejak();

        $hasil = $this->json($this->withSession($this->sesiAdmin())
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN, 'X-Requested-With' => 'XMLHttpRequest'])
            ->post('undian/gladi', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde, 'tampilan' => json_encode(['typography' => ['displayFormat' => 'both']])]));

        $this->assertTrue($hasil['success'], $hasil['message'] ?? '');
        $this->assertCount(3, $hasil['winners']);
        $this->assertMatchesRegularExpression('/^Peserta \d \(K-\d\)$/', $hasil['winners'][0]['display']);
        $this->assertSame('UNDIAN_GLADI', $this->auditTerakhir()['aksi']);
        $sebelum['sesi'] = null;
        $this->assertSame($sebelum, array_replace($this->jejak(), ['sesi' => null]));
        $this->assertNull($_SESSION['undian_session'] ?? null, 'gladi tidak membuat sesi undian');
    }

    public function testRouteGladiButuhLogin(): void
    {
        $result = $this->withSession(['csrf_test_name' => self::TOKEN])
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
            ->post('undian/gladi', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]);

        $result->assertRedirectTo(site_url('login'));
        $this->assertSame(0, $this->db->table('audit_log')->where('aksi', 'UNDIAN_GLADI')->countAllResults());
    }

    public function testRouteGladiButuhCsrf(): void
    {
        try {
            $this->withSession($this->sesiAdmin())->post('undian/gladi', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]);
            $this->fail('POST gladi tanpa token CSRF harus ditolak');
        } catch (SecurityException) {
            $this->assertSame(0, $this->db->table('audit_log')->where('aksi', 'UNDIAN_GLADI')->countAllResults());
        }
    }

    public function testLayarGladiMenampilkanBadgeDanLabelOperator(): void
    {
        $gladi = $this->withSession($this->sesiAdmin())->get("undian/layar/{$this->hadiah}/{$this->ronde}?gladi=1");
        $gladi->assertOK();
        $this->assertStringContainsString('<div class="gladi-badge" id="gladiBadge">Gladi</div>', $gladi->getBody());
        $gladi->assertSee('GLADI — hasil tidak disimpan', 'div');
        $this->assertStringContainsString('"gladi":true', $gladi->getBody());

        $biasa = $this->withSession($this->sesiAdmin())->get("undian/layar/{$this->hadiah}/{$this->ronde}");
        $biasa->assertOK();
        $this->assertStringNotContainsString('gladi-badge', $biasa->getBody());
        $this->assertStringContainsString('"gladi":false', $biasa->getBody());

        // Pratinjau tidak pernah gladi
        $pratinjau = $this->withSession($this->sesiAdmin())->get("undian/layar/{$this->hadiah}/{$this->ronde}?gladi=1&preview=1");
        $this->assertStringNotContainsString('gladi-badge', $pratinjau->getBody());
    }

    public function testPersiapanPunyaTombolGladi(): void
    {
        $this->assertStringContainsString('id="btnGladi"', $this->withSession($this->sesiAdmin())->get('undian')->getBody());
    }
}
