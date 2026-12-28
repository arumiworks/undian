<?php

use App\Models\AcaraModel;
use CodeIgniter\Config\Services;
use CodeIgniter\HTTP\DownloadResponse;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\Mock\MockCache;
use CodeIgniter\Test\TestResponse;
use Tests\Support\ButuhMysql;

/**
 * Tahap 8: feature test lewat HTTP (route → filter auth/csrf → controller → DB)
 * untuk login, CRUD peserta/hadiah/ronde, dan alur undian
 * persiapan → start → stop → batal → undi ulang → export.
 *
 * @internal
 */
final class AlurAdminTest extends CIUnitTestCase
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

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::injectMock('cache', new MockCache());
        Services::resetSingle('loginThrottle');
        Services::resetSingle('security');

        $this->db->table('admin')->insert([
            'username' => 'operator', 'password_hash' => password_hash('rahasia123', PASSWORD_DEFAULT), 'nama' => 'Operator',
        ]);
        $this->admin = (int) $this->db->insertID();
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->insert(['nama' => 'Acara Lain', 'layar_rasio' => '16:9', 'layar_rasio_w' => 16, 'layar_rasio_h' => 9]);
        $this->acaraLain = (int) $this->db->insertID();
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        session()->destroy();
    }

    private function sesiAdmin(): array
    {
        return [
            'isLoggedIn' => true, 'admin_id' => $this->admin, 'nama' => 'Operator', 'last_activity' => time(),
            'acara_id'   => $this->acara, 'csrf_test_name' => self::TOKEN,
        ];
    }

    /**
     * Request sebagai admin yang sudah login; sesi dari request sebelumnya dibawa
     * (seperti browser) bila $lanjut = true.
     */
    private function sebagaiAdmin(bool $lanjut = false): self
    {
        return $this->withSession($lanjut ? $_SESSION : $this->sesiAdmin())
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN, 'X-Requested-With' => 'XMLHttpRequest']);
    }

    private function json(TestResponse $result): array
    {
        $result->assertOK();

        return json_decode($result->getJSON(), true);
    }

    private function baris(string $tabel, int $id): ?array
    {
        return $this->db->table($tabel)->where('id', $id)->get()->getRowArray();
    }

    private function auditTerakhir(): string
    {
        return (string) $this->db->table('audit_log')->orderBy('id', 'DESC')->limit(1)->get()->getRow()->aksi;
    }

    // --- Login ---------------------------------------------------------------

    public function testLoginGagalLaluBerhasil(): void
    {
        $salah = $this->withSession(['csrf_test_name' => self::TOKEN])
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
            ->post('masuk', ['username' => 'operator', 'password' => 'bukanpassword']);

        $salah->assertRedirect();
        $salah->assertSessionHas('error', 'Nama pengguna atau kata sandi salah');
        $this->assertNotTrue(session('isLoggedIn'));
        $this->assertSame('LOGIN_GAGAL', $this->auditTerakhir());

        $benar = $this->withSession(['csrf_test_name' => self::TOKEN, 'redirect_url' => site_url('hadiah')])
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
            ->post('masuk', ['username' => 'operator', 'password' => 'rahasia123']);

        $benar->assertRedirectTo(site_url('hadiah'));
        $benar->assertSessionHas('isLoggedIn', true);
        $this->assertSame($this->admin, (int) session('admin_id'));
        $this->assertNotSame(self::TOKEN, session('csrf_test_name'), 'token CSRF diganti setelah login');
        $this->assertSame('LOGIN_BERHASIL', $this->auditTerakhir());

        // Sesi hasil login bisa membuka dashboard; acara aktif dipilih otomatis
        $this->withSession($_SESSION)->get('beranda')->assertOK();
        $this->assertSame((int) model(AcaraModel::class)->pilihanDefault()['id'], (int) session('acara_id'));
    }

    public function testHalamanAdminTanpaLoginDiarahkanKeLogin(): void
    {
        $result = $this->withSession([])->get('peserta');

        $result->assertRedirectTo(site_url('masuk'));
        $result->assertSessionHas('redirect_url', site_url('peserta'));
    }

    public function testSemuaHalamanAdminTerbuka(): void
    {
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 1]);
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Ronde 1', 'status' => 'open']);

        foreach ([
            'beranda', 'acara', 'acara/tambah', 'peserta', 'peserta/tambah', 'hadiah', 'hadiah/tambah',
            'ronde', 'ronde/tambah', 'pra-pemenang', 'pra-pemenang/tambah', 'pemenang', 'undian',
            'merek', 'merek/tambah', 'templat-hadiah', 'templat-hadiah/tambah', 'api/stats',
        ] as $halaman) {
            $result = $this->withSession($this->sesiAdmin())->get($halaman);
            $this->assertSame(200, $result->response()->getStatusCode(), $halaman);
        }
    }

    // --- CRUD peserta --------------------------------------------------------

    public function testCrudPeserta(): void
    {
        // Validasi: nama terlalu pendek → kembali dengan errors, tidak tersimpan
        $gagal = $this->sebagaiAdmin()->post('peserta/simpan', ['nama' => 'Bo']);
        $gagal->assertRedirect();
        $gagal->assertSessionHas('errors');
        $this->assertSame(0, $this->db->table('peserta')->countAllResults());

        $this->sebagaiAdmin()->post('peserta/simpan', ['nama' => 'Budi Santoso', 'kontak' => '0812', 'kupon_undian' => 'RCK-00001'])
            ->assertRedirectTo(site_url('peserta'));
        $peserta = $this->db->table('peserta')->where('kupon_undian', 'RCK-00001')->get()->getRowArray();
        $this->assertSame('Budi Santoso', $peserta['nama']);
        $this->assertSame($this->acara, (int) $peserta['acara_id']);
        $id = (int) $peserta['id'];

        // Kupon kembar ditolak
        $this->sebagaiAdmin()->post('peserta/simpan', ['nama' => 'Budi Lain', 'kupon_undian' => 'RCK-00001'])->assertRedirect();
        $this->assertSame(1, $this->db->table('peserta')->countAllResults());

        $this->withSession($this->sesiAdmin())->get("peserta/edit/{$id}")->assertSee('Budi Santoso');

        $this->sebagaiAdmin()->post("peserta/update/{$id}", ['nama' => 'Budi Updated', 'kontak' => '0899'])
            ->assertRedirectTo(site_url('peserta'));
        $this->assertSame('Budi Updated', $this->baris('peserta', $id)['nama']);
        $this->assertSame('EDIT_PESERTA', $this->auditTerakhir());

        $toggle = $this->json($this->sebagaiAdmin()->post("peserta/toggle-aktif/{$id}"));
        $this->assertTrue($toggle['success']);
        $this->assertSame(0, (int) $this->baris('peserta', $id)['aktif']);

        $hapus = $this->json($this->sebagaiAdmin()->delete("peserta/hapus/{$id}"));
        $this->assertTrue($hapus['success']);
        $this->assertNull($this->baris('peserta', $id));
    }

    public function testPesertaAcaraLainTidakBisaDiubah(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Milik Acara Lain', 'aktif' => 1]);
        $id = (int) $this->db->insertID();

        $this->withSession($this->sesiAdmin())->get("peserta/edit/{$id}")
            ->assertSessionHas('error', 'Peserta tidak ditemukan');
        $this->sebagaiAdmin()->post("peserta/update/{$id}", ['nama' => 'Diambil Alih']);
        $hapus = $this->json($this->sebagaiAdmin()->delete("peserta/hapus/{$id}"));

        $this->assertFalse($hapus['success']);
        $this->assertSame('Milik Acara Lain', $this->baris('peserta', $id)['nama']);
    }

    // --- CRUD hadiah ---------------------------------------------------------

    public function testCrudHadiah(): void
    {
        $this->sebagaiAdmin()->post('hadiah/simpan', ['nama' => 'Kulkas', 'jumlah_default' => 0, 'urutan_display' => 1])
            ->assertSessionHas('errors');
        $this->assertSame(0, $this->db->table('hadiah')->countAllResults());

        $this->sebagaiAdmin()->post('hadiah/simpan', [
            'nama' => 'Kulkas 2 Pintu', 'deskripsi' => 'Hadiah utama', 'jumlah_default' => 2, 'urutan_display' => 1, 'template_id' => '',
        ])->assertRedirectTo(site_url('hadiah'));
        $hadiah = $this->db->table('hadiah')->get()->getRowArray();
        $this->assertSame($this->acara, (int) $hadiah['acara_id']);
        $this->assertNull($hadiah['template_id']);
        $id = (int) $hadiah['id'];

        $this->withSession($this->sesiAdmin())->get("hadiah/edit/{$id}")->assertSee('Kulkas 2 Pintu');

        $this->sebagaiAdmin()->post("hadiah/update/{$id}", ['nama' => 'Kulkas 3 Pintu', 'jumlah_default' => 3, 'urutan_display' => 2])
            ->assertRedirectTo(site_url('hadiah'));
        $this->assertSame(3, (int) $this->baris('hadiah', $id)['jumlah_default']);

        // Hadiah yang sudah punya pemenang tidak bisa dihapus
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Pemenang', 'aktif' => 1]);
        $this->db->table('pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => (int) $this->db->insertID(), 'hadiah_id' => $id, 'dibatalkan' => 0]);
        $pemenang = (int) $this->db->insertID();

        $this->assertFalse($this->json($this->sebagaiAdmin()->delete("hadiah/hapus/{$id}"))['success']);
        $this->assertNotNull($this->baris('hadiah', $id));

        $this->db->table('pemenang')->where('id', $pemenang)->update(['dibatalkan' => 1]);
        $this->assertTrue($this->json($this->sebagaiAdmin()->delete("hadiah/hapus/{$id}"))['success']);
        $this->assertNull($this->baris('hadiah', $id));
    }

    // --- CRUD ronde ----------------------------------------------------------

    public function testCrudRonde(): void
    {
        $this->sebagaiAdmin()->post('ronde/simpan', ['nama' => 'Ronde Pagi', 'urutan' => 1, 'status' => 'tidak-ada'])
            ->assertSessionHas('errors');

        $this->sebagaiAdmin()->post('ronde/simpan', ['nama' => 'Ronde Pagi', 'urutan' => 1, 'status' => 'draft'])
            ->assertRedirectTo(site_url('ronde'));
        $ronde = $this->db->table('ronde')->get()->getRowArray();
        $this->assertSame($this->acara, (int) $ronde['acara_id']);
        $id = (int) $ronde['id'];

        $this->sebagaiAdmin()->post("ronde/update/{$id}", ['nama' => 'Ronde Siang', 'urutan' => 2])
            ->assertRedirectTo(site_url('ronde'));
        $this->assertSame('Ronde Siang', $this->baris('ronde', $id)['nama']);

        // Halaman ronde mengirim JSON (fetch) untuk ubah status
        $buka = $this->json($this->sebagaiAdmin()->withBodyFormat('json')->post("ronde/ubah-status/{$id}", ['status' => 'open']));
        $this->assertTrue($buka['success'], $buka['message'] ?? '');
        $this->assertSame('open', $this->baris('ronde', $id)['status']);
        $this->assertNotNull($this->baris('ronde', $id)['started_at']);

        // Ronde yang masih dibuka tidak boleh dihapus
        $this->assertFalse($this->json($this->sebagaiAdmin()->delete("ronde/hapus/{$id}"))['success']);

        $tutup = $this->json($this->sebagaiAdmin()->withBodyFormat('json')->post("ronde/ubah-status/{$id}", ['status' => 'closed']));
        $this->assertTrue($tutup['success'], $tutup['message'] ?? '');
        $this->assertTrue($this->json($this->sebagaiAdmin()->delete("ronde/hapus/{$id}"))['success']);
        $this->assertNull($this->baris('ronde', $id));
    }

    // --- Alur undian ---------------------------------------------------------

    public function testAlurUndianStartStopBatalUndiUlangExport(): void
    {
        for ($i = 1; $i <= 6; $i++) {
            $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => "Peserta {$i}", 'kupon_undian' => "K-{$i}", 'aktif' => 1]);
            // Peserta acara lain tidak boleh ikut terundi
            $this->db->table('peserta')->insert(['acara_id' => $this->acaraLain, 'nama' => "Luar {$i}", 'aktif' => 1]);
        }
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'Sepeda', 'jumlah_default' => 2]);
        $hadiah = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Ronde 1', 'status' => 'open']);
        $ronde = (int) $this->db->insertID();

        // Persiapan & layar
        $this->withSession($this->sesiAdmin())->get('undian')->assertSee('Sepeda');
        $info = $this->json($this->withSession($this->sesiAdmin())->get('undian/info', ['hadiah_id' => $hadiah, 'ronde_id' => $ronde]));
        $this->assertSame(['success' => true, 'sisa_kuota' => 2, 'eligible' => 6, 'praPemenang' => 0], $info);
        $this->withSession($this->sesiAdmin())->get("undian/layar/{$hadiah}/{$ronde}")->assertOK();

        // Start → token + sampel nama (hanya acara aktif)
        $start = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $hadiah, 'ronde_id' => $ronde]));
        $this->assertTrue($start['success'], $start['message'] ?? '');
        $this->assertSame(2, $start['slots']);
        $this->assertStringNotContainsString('Luar', json_encode($start['candidates']));

        // Stop dengan token salah ditolak, kunci tetap dipegang sesi ini
        $salah = $this->json($this->sebagaiAdmin(true)->post('undian/stop', ['token' => str_repeat('0', 32)]));
        $this->assertFalse($salah['success']);
        $this->assertSame(0, $this->db->table('pemenang')->countAllResults());

        $stop = $this->json($this->sebagaiAdmin(true)->post('undian/stop', ['token' => $start['token'], 'mode' => 'all']));
        $this->assertTrue($stop['success'], $stop['message'] ?? '');
        $this->assertCount(2, $stop['winners']);
        $pemenang = $this->db->table('pemenang')->where('hadiah_id', $hadiah)->get()->getResultArray();
        $this->assertCount(2, $pemenang);
        $this->assertSame([$this->acara], array_values(array_unique(array_map('intval', array_column($pemenang, 'acara_id')))));
        $this->assertFalse($this->json($this->sebagaiAdmin(true)->get('undian/status'))['locked']);

        // Kuota penuh → start ditolak
        $penuh = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $hadiah, 'ronde_id' => $ronde]));
        $this->assertFalse($penuh['success']);
        $this->assertStringContainsString('Kuota', $penuh['message']);

        // Batalkan satu pemenang (tidak hadir) → undi ulang satu slot
        $batal = (int) $pemenang[0]['id'];
        $this->assertTrue($this->json($this->sebagaiAdmin()->post("pemenang/batalkan/{$batal}", ['alasan' => 'Tidak hadir']))['success']);
        $dibatalkan = $this->baris('pemenang', $batal);
        $this->assertSame(1, (int) $dibatalkan['dibatalkan']);
        $this->assertSame('Tidak hadir', $dibatalkan['alasan_batal']);
        $this->assertSame($this->admin, (int) $dibatalkan['dibatalkan_by']);

        $ulang = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $hadiah, 'ronde_id' => $ronde]));
        $this->assertTrue($ulang['success'], $ulang['message'] ?? '');
        $this->assertSame(1, $ulang['slots']);
        $stop2 = $this->json($this->sebagaiAdmin(true)->post('undian/stop', ['token' => $ulang['token'], 'mode' => 'one']));
        $this->assertTrue($stop2['success'], $stop2['message'] ?? '');
        $this->assertCount(1, $stop2['winners']);

        $aktif = $this->db->table('pemenang')->where('hadiah_id', $hadiah)->where('dibatalkan', 0)->get()->getResultArray();
        $this->assertCount(2, $aktif);
        $this->assertCount(2, array_unique(array_column($aktif, 'peserta_id')), 'pemenang aktif tidak terundi dua kali');

        // Daftar & export pemenang
        $this->withSession($this->sesiAdmin())->get('pemenang')->assertSee('Sepeda');
        $export = $this->withSession($this->sesiAdmin())->get('pemenang/export-excel');
        $this->assertInstanceOf(DownloadResponse::class, $export->response());
        $audit = $this->db->table('audit_log')->where('aksi', 'EXPORT_PEMENANG_EXCEL')->get()->getRow();
        $this->assertSame(2, json_decode($audit->detail, true)['total_records'], 'export hanya pemenang aktif');
    }

    public function testUndianDikunciPerAcara(): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Satu-satunya', 'aktif' => 1]);
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'Voucher', 'jumlah_default' => 1]);
        $hadiah = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Ronde 1', 'status' => 'open']);
        $ronde = (int) $this->db->insertID();

        $start = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $hadiah, 'ronde_id' => $ronde]));
        $this->assertTrue($start['success'], $start['message'] ?? '');

        // Operator lain (sesi baru) di acara yang sama tertahan kunci
        $lain = $this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $hadiah, 'ronde_id' => $ronde]));
        $this->assertFalse($lain['success']);
        $this->assertTrue($lain['locked']);

        // Lepas paksa → bisa mulai lagi
        $this->assertTrue($this->json($this->sebagaiAdmin()->post('undian/release-lock', ['force' => 1]))['success']);
        $this->assertSame('UNDIAN_LEPAS_KUNCI', $this->auditTerakhir());
        $this->assertTrue($this->json($this->sebagaiAdmin()->post('undian/start', ['hadiah_id' => $hadiah, 'ronde_id' => $ronde]))['success']);
    }
}
