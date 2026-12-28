<?php

use CodeIgniter\Config\Services;
use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\Mock\MockCache;
use CodeIgniter\Test\TestResponse;
use Tests\Support\ButuhMysql;

/**
 * Layar publik read-only (`/tayang/{token}`): token per acara, akses tanpa
 * login, status siaran mengikuti start → stop → buka → batal, pemenang tidak
 * pernah tampil sebelum tersimpan & dibuka, isolasi antar acara, ETag/304.
 *
 * @internal
 */
final class LayarPublikTest extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;
    use FeatureTestTrait;

    private const CSRF = '0123456789abcdef0123456789abcdef';

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    private int $admin;
    private int $acara;
    private int $acaraLain;
    private int $hadiah;
    private int $ronde;

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::injectMock('cache', new MockCache());
        Services::resetSingle('security');
        Services::resetSingle('siaran');
        Services::resetSingle('undian');

        $this->db->table('admin')->insert([
            'username' => 'operator', 'password_hash' => password_hash('rahasia123', PASSWORD_DEFAULT), 'nama' => 'Operator',
        ]);
        $this->admin = (int) $this->db->insertID();
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->update(['nama' => 'Gala Dinner Semarang', 'kota' => 'Semarang'], ['id' => $this->acara]);
        $this->db->table('acara')->insert(['nama' => 'Acara Surabaya', 'layar_rasio' => '32:9', 'layar_rasio_w' => 32, 'layar_rasio_h' => 9]);
        $this->acaraLain = (int) $this->db->insertID();

        for ($i = 1; $i <= 5; $i++) {
            $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => "Peserta {$i}", 'kupon_undian' => "K-{$i}", 'aktif' => 1]);
        }
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'Sepeda Listrik', 'jumlah_default' => 2, 'gambar_url' => 'uploads/hadiah/sepeda.jpg']);
        $this->hadiah = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Sesi Malam', 'status' => 'open']);
        $this->ronde = (int) $this->db->insertID();
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        session()->destroy();
    }

    // --- Bantuan -------------------------------------------------------------

    private function sebagaiAdmin(bool $lanjut = false, ?int $acaraId = null): self
    {
        return $this->withSession($lanjut ? $_SESSION : [
            'isLoggedIn' => true, 'admin_id' => $this->admin, 'nama' => 'Operator', 'last_activity' => time(),
            'acara_id'   => $acaraId ?? $this->acara, 'csrf_test_name' => self::CSRF,
        ])->withHeaders(['X-CSRF-TOKEN' => self::CSRF, 'X-Requested-With' => 'XMLHttpRequest']);
    }

    private function aktifkan(int $acaraId): string
    {
        $this->sebagaiAdmin(false, $acaraId)->post("acara/layar-publik/{$acaraId}")->assertRedirect();

        return (string) $this->db->table('acara')->select('token_layar')->where('id', $acaraId)->get()->getRow()->token_layar;
    }

    /**
     * Permintaan publik: tanpa sesi login, tanpa header admin. Sesi operator
     * (token undian) dipulihkan sesudahnya, seperti browser lain di LAN.
     */
    private function publik(string $uri, array $headers = []): TestResponse
    {
        $operator = $_SESSION ?? [];

        try {
            return $this->withSession([])->withHeaders($headers)->get($uri);
        } finally {
            $_SESSION = $operator;
        }
    }

    private function siaran(string $token): array
    {
        $result = $this->publik("tayang/{$token}/status");
        $result->assertOK();

        return json_decode($result->getJSON(), true);
    }

    private function json(TestResponse $result): array
    {
        $result->assertOK();

        return json_decode($result->getJSON(), true);
    }

    private function assertHalaman404(string $uri): void
    {
        try {
            $result = $this->publik($uri);
        } catch (PageNotFoundException) {
            $this->addToAssertionCount(1);

            return;
        }

        $result->assertStatus(404);
    }

    // --- Token & akses ---------------------------------------------------------

    public function testTokenSalahAtauBelumAktif404(): void
    {
        $this->assertNull($this->db->table('acara')->where('id', $this->acara)->get()->getRow()->token_layar, 'nonaktif secara bawaan');

        $acak = bin2hex(random_bytes(16));
        $this->assertHalaman404("tayang/{$acak}");
        $this->assertHalaman404('tayang/bukan-token');
        $this->assertHalaman404((string) $this->acara); // id berurutan bukan URL publik
        $this->publik("tayang/{$acak}/status")->assertStatus(404);
    }

    public function testAksesTanpaLoginDanStatusMenunggu(): void
    {
        $token = $this->aktifkan($this->acara);
        $this->assertMatchesRegularExpression('/^[0-9a-f]{32}$/', $token);
        $this->assertSame('LAYAR_PUBLIK_AKTIF', $this->db->table('audit_log')->orderBy('id', 'DESC')->get(1)->getRow()->aksi);

        $halaman = $this->publik("tayang/{$token}");
        $halaman->assertOK();
        $halaman->assertSee('Gala Dinner Semarang');
        $halaman->assertSee('tayang.js');
        $halaman->assertDontSee('scene3d.js'); // berdiri sendiri, tidak bergantung pada layar operator
        $halaman->assertDontSee('csrf'); // tidak ada token CSRF/sesi di layar publik
        $this->assertSame('SAMEORIGIN', $halaman->response()->getHeaderLine('X-Frame-Options'), 'filter secureheaders tetap jalan');
        $this->assertStringNotContainsString('http://', (string) preg_replace('/<script>window\.TAYANG.*?<\/script>/s', '', $halaman->getBody()), 'aset dari akar situs, bukan host baseURL');

        $status = $this->publik("tayang/{$token}/status");
        $status->assertOK();
        $status->assertHeader('Cache-Control', 'no-store');
        $this->assertSame('nosniff', $status->response()->getHeaderLine('X-Content-Type-Options'));
        $this->assertSame([], $status->response()->getCookies(), 'tanpa sesi/cookie');

        $s = json_decode($status->getJSON(), true);
        $this->assertSame('menunggu', $s['status']);
        $this->assertSame('Gala Dinner Semarang', $s['acara']['nama']);
        $this->assertNull($s['hadiah']);
        $this->assertSame([], $s['pemenang']);

        // ETag → 304 tanpa isi
        $etag = $status->response()->getHeaderLine('ETag');
        $this->assertNotSame('', $etag);
        $sama = $this->publik("tayang/{$token}/status", ['If-None-Match' => $etag]);
        $sama->assertStatus(304);
        $this->assertSame('', trim((string) $sama->getBody()));
    }

    public function testRuteKendaliButuhLogin(): void
    {
        $result = $this->withSession(['csrf_test_name' => self::CSRF])->withHeaders(['X-CSRF-TOKEN' => self::CSRF])
            ->post("acara/layar-publik/{$this->acara}");
        $result->assertRedirectTo(site_url('masuk'));
        $this->assertNull($this->db->table('acara')->where('id', $this->acara)->get()->getRow()->token_layar);
    }

    public function testBuatUlangTokenMembuatTokenLama404LaluCabut(): void
    {
        $lama = $this->aktifkan($this->acara);
        $baru = $this->aktifkan($this->acara);

        $this->assertNotSame($lama, $baru);
        $this->assertHalaman404("tayang/{$lama}");
        $this->publik("tayang/{$lama}/status")->assertStatus(404);
        $this->publik("tayang/{$baru}")->assertOK();
        $this->assertSame('LAYAR_PUBLIK_TOKEN_ULANG', $this->db->table('audit_log')->orderBy('id', 'DESC')->get(1)->getRow()->aksi);

        $this->sebagaiAdmin()->post("acara/layar-publik/{$this->acara}/cabut")->assertRedirect();
        $this->assertNull($this->db->table('acara')->where('id', $this->acara)->get()->getRow()->token_layar);
        $this->assertHalaman404("tayang/{$baru}");
    }

    // --- Alur siaran -------------------------------------------------------------

    public function testAlurSiapMengundiPemenangSatuPerSatu(): void
    {
        $token = $this->aktifkan($this->acara);

        // Layar operator dibuka → hadiah berikutnya tampil
        $this->assertTrue($this->json($this->sebagaiAdmin()->post('undian/tayang', ['aksi' => 'siap', 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]))['success']);
        $s = $this->siaran($token);
        $this->assertSame('siap', $s['status']);
        $this->assertSame('Sepeda Listrik', $s['hadiah']['nama']);
        $this->assertSame('/uploads/hadiah/sepeda.jpg', $s['hadiah']['gambar'], 'gambar lewat upload_url(), tanpa host');
        $this->assertSame('Sesi Malam', $s['ronde']['nama']);
        $this->assertSame(2, $s['slot']);
        $putaranSiap = $s['putaran'];

        // Start → mengundi: sampel nama, belum ada pemenang
        $start = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde, 'tampilan' => json_encode(['scene' => ['showPrizeImage' => false], 'layout' => ['autoGrid' => false, 'gridCols' => 2], 'sound' => ['volume' => 50]])]));
        $this->assertTrue($start['success'], $start['message'] ?? '');
        $s = $this->siaran($token);
        $this->assertSame('mengundi', $s['status']);
        $this->assertGreaterThan($putaranSiap, $s['putaran'], 'putaran baru');
        $this->assertEqualsCanonicalizing($start['candidates'], $s['sampel']);
        $this->assertSame([], $s['pemenang']);
        $this->assertSame(0, $s['total']);
        // Opsi tampilan ringkas yang dinormalkan server (+ override operator), tanpa suara/tema
        $this->assertSame(['font', 'kolom', 'rasioKotak', 'gambar', 'efek', 'redup'], array_keys($s['tampilan']));
        $this->assertFalse($s['tampilan']['gambar'], 'override tampilan operator ikut');
        $this->assertSame(2, $s['tampilan']['kolom']);

        // Siap dari tab lain tidak menimpa putaran yang sedang mengundi
        $this->assertFalse($this->json($this->sebagaiAdmin(true)->post('undian/tayang', ['aksi' => 'siap', 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]))['success']);

        // Stop mode=one → tersimpan, tapi layar publik baru menerima yang sudah dibuka operator
        $stop = $this->json($this->sebagaiAdmin(true)->post('undian/stop', ['token' => $start['token'], 'mode' => 'one']));
        $this->assertTrue($stop['success'], $stop['message'] ?? '');
        $s = $this->siaran($token);
        $this->assertSame('pemenang', $s['status']);
        $this->assertSame(2, $s['total']);
        $this->assertSame(0, $s['dibuka']);
        $this->assertSame([], $s['pemenang']);
        $this->assertNotSame([], $s['sampel'], 'kartu yang belum dibuka tetap berputar');

        foreach ($stop['winners'] as $w) {
            $this->assertStringNotContainsString('"' . $w['kupon'] . '"', json_encode($s), 'pemenang yang belum dibuka tidak bocor');
        }

        $this->assertTrue($this->json($this->sebagaiAdmin()->post('undian/tayang', ['aksi' => 'buka', 'dibuka' => 1]))['success']);
        $s = $this->siaran($token);
        $this->assertCount(1, $s['pemenang']);
        $this->assertSame($stop['winners'][0]['display'], $s['pemenang'][0]['display']);
        $this->assertSame('', $s['pemenang'][0]['sub'], 'layar operator tanpa teks kedua (R-07) → siaran juga tidak');
        $this->assertSame(1, $s['pemenang'][0]['slot']);

        // Progres tidak mundur & dibatasi jumlah pemenang
        $this->assertFalse($this->json($this->sebagaiAdmin()->post('undian/tayang', ['aksi' => 'buka', 'dibuka' => 1]))['success']);
        $this->assertTrue($this->json($this->sebagaiAdmin()->post('undian/tayang', ['aksi' => 'buka', 'dibuka' => 99]))['success']);
        $s = $this->siaran($token);
        $this->assertSame(2, $s['dibuka']);
        $this->assertSame(array_column($stop['winners'], 'display'), array_column($s['pemenang'], 'display'));
        $this->assertSame([], $s['sampel']);
        $this->assertSame(0, $s['sisa']);
    }

    public function testStopModeSemuaLangsungTampil(): void
    {
        $token = $this->aktifkan($this->acara);

        $start = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]));
        $stop  = $this->json($this->sebagaiAdmin(true)->post('undian/stop', ['token' => $start['token'], 'mode' => 'all']));
        $this->assertTrue($stop['success'], $stop['message'] ?? '');

        $s = $this->siaran($token);
        $this->assertSame('pemenang', $s['status']);
        $this->assertSame(2, $s['dibuka']);
        $this->assertSame(array_column($stop['winners'], 'display'), array_column($s['pemenang'], 'display'));
    }

    public function testBatalDanLepasKunciPaksa(): void
    {
        $token = $this->aktifkan($this->acara);

        $start = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]));
        $this->assertTrue($this->json($this->sebagaiAdmin(true)->post('undian/release-lock', ['token' => $start['token']]))['success']);
        $s = $this->siaran($token);
        $this->assertSame('batal', $s['status']);
        $this->assertSame([], $s['pemenang']);
        $this->assertSame([], $s['sampel']);
        $this->assertStringContainsString('dibatalkan', $s['pesan']);
        $this->assertSame(0, $this->db->table('pemenang')->countAllResults());

        // Lepas paksa dari halaman persiapan
        $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]));
        $this->assertSame('mengundi', $this->siaran($token)['status']);
        $this->sebagaiAdmin()->post('undian/release-lock', ['force' => 1]);
        $this->assertSame('batal', $this->siaran($token)['status']);

        // Layar operator tertutup & kunci kedaluwarsa → tidak berputar selamanya
        $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]));
        $this->db->table('undian_siaran')->where('acara_id', $this->acara)->update(['updated_at' => date('Y-m-d H:i:s', time() - 3600)]);
        $s = $this->siaran($token);
        $this->assertSame('menunggu', $s['status']);
        $this->assertSame([], $s['sampel']);
    }

    public function testIsolasiAntarAcara(): void
    {
        $tokenA = $this->aktifkan($this->acara);
        $tokenB = $this->aktifkan($this->acaraLain);
        $this->assertNotSame($tokenA, $tokenB);

        $start = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]));
        $this->json($this->sebagaiAdmin(true)->post('undian/stop', ['token' => $start['token'], 'mode' => 'all']));

        $this->assertSame('pemenang', $this->siaran($tokenA)['status']);
        $b = $this->siaran($tokenB);
        $this->assertSame('menunggu', $b['status']);
        $this->assertSame('Acara Surabaya', $b['acara']['nama']);
        $this->assertStringNotContainsString('Sepeda', json_encode($b));
        $this->assertStringNotContainsString('Peserta', json_encode($b));

        // Hadiah acara lain tidak bisa disiarkan dari acara aktif ini
        $this->assertFalse($this->json($this->sebagaiAdmin(false, $this->acaraLain)->post('undian/tayang', ['aksi' => 'siap', 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]))['success']);
        $this->assertSame('menunggu', $this->siaran($tokenB)['status']);

        // Reset hasil acara A membersihkan siarannya
        service('resetData')->run('hasil', $this->acara);
        $this->assertSame('menunggu', $this->siaran($tokenA)['status']);
    }
}
