<?php

use CodeIgniter\Config\Services;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\Mock\MockCache;
use CodeIgniter\Test\TestResponse;
use Tests\Support\ButuhMysql;

/**
 * Modul Preset tampilan: CRUD, default tunggal, duplikat, pratinjau, pilihan
 * preset di form hadiah, dan "Simpan sebagai preset" dari Persiapan Undian.
 *
 * @internal
 */
final class PresetTest extends CIUnitTestCase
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

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::injectMock('cache', new MockCache());
        Services::resetSingle('security');

        $this->db->table('admin')->insert([
            'username' => 'operator', 'password_hash' => password_hash('rahasia123', PASSWORD_DEFAULT), 'nama' => 'Operator',
        ]);
        $this->admin = (int) $this->db->insertID();
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        session()->destroy();
    }

    private function sebagaiAdmin(): self
    {
        return $this->withSession([
            'isLoggedIn' => true, 'admin_id' => $this->admin, 'nama' => 'Operator', 'last_activity' => time(),
            'acara_id'   => $this->acara, 'csrf_test_name' => self::TOKEN,
        ])->withHeaders(['X-CSRF-TOKEN' => self::TOKEN, 'X-Requested-With' => 'XMLHttpRequest']);
    }

    private function json(TestResponse $result): array
    {
        $result->assertOK();

        return json_decode($result->getJSON(), true);
    }

    private function preset(string $nama): array
    {
        $row = $this->db->table('presets')->where('name', $nama)->get()->getRowArray();
        $this->assertNotNull($row, "preset {$nama} ada");
        $row['config'] = json_decode($row['config'], true);

        return $row;
    }

    private function simpan(string $nama, array $config, bool $default = false): TestResponse
    {
        return $this->sebagaiAdmin()->post('preset/simpan', array_filter([
            'name' => $nama, 'config' => json_encode($config), 'is_default' => $default ? '1' : null,
        ]));
    }

    public function testTambahEditDanDefaultTunggal(): void
    {
        $this->sebagaiAdmin()->get('preset')->assertOK();
        $this->sebagaiAdmin()->get('preset/tambah')->assertOK();

        $this->simpan('', [])->assertSessionHas('errors');
        $this->simpan('Gala Emas', ['scene' => ['theme' => 'gold', 'rays' => false], 'jahat' => ['x' => 1]], true)
            ->assertRedirectTo(site_url('preset'));

        $gala = $this->preset('Gala Emas');
        $this->assertSame('gold', $gala['config']['scene']['theme']);
        $this->assertFalse($gala['config']['scene']['rays']);
        $this->assertArrayNotHasKey('jahat', $gala['config']);
        $this->assertSame('modern', $gala['config']['styling']['theme'], 'kunci lain dari config bawaan');
        $this->assertSame(1, (int) $gala['is_default']);
        $this->assertSame($this->admin, (int) $gala['author_id']);

        // Nama kembar ditolak
        $this->simpan('Gala Emas', ['scene' => ['theme' => 'neon']])->assertSessionHas('errors');
        $this->assertSame(1, $this->db->table('presets')->where('name', 'Gala Emas')->countAllResults());

        // Preset default kedua → yang pertama dilepas
        $this->simpan('Samudra', ['scene' => ['theme' => 'ocean']], true)->assertRedirect();
        $this->assertSame(0, (int) $this->preset('Gala Emas')['is_default']);
        $this->assertSame(1, $this->db->table('presets')->where('is_default', 1)->countAllResults());

        // Edit: config lama dipertahankan di luar kunci UI, versi naik
        $this->sebagaiAdmin()->get("preset/edit/{$gala['id']}")->assertSee('Gala Emas');
        $this->sebagaiAdmin()->post("preset/update/{$gala['id']}", [
            'name' => 'Gala Emas Videotron', 'config' => json_encode(['layout' => ['autoGrid' => false, 'gridCols' => 5]]),
        ])->assertRedirectTo(site_url('preset'));

        $baru = $this->preset('Gala Emas Videotron');
        $this->assertSame('gold', $baru['config']['scene']['theme']);
        $this->assertSame(5, $baru['config']['layout']['gridCols']);
        $this->assertSame((int) $gala['version'] + 1, (int) $baru['version']);
        $this->assertSame('EDIT_PRESET', $this->db->table('audit_log')->orderBy('id', 'DESC')->get(1)->getRow()->aksi);

        // Tombol default: jadikan lalu lepas
        $this->sebagaiAdmin()->post("preset/default/{$gala['id']}")->assertRedirectTo(site_url('preset'));
        $this->assertSame(1, (int) $this->preset('Gala Emas Videotron')['is_default']);
        $this->assertSame(0, (int) $this->preset('Samudra')['is_default']);
        $this->sebagaiAdmin()->post("preset/default/{$gala['id']}")->assertRedirect();
        $this->assertSame(0, $this->db->table('presets')->where('is_default', 1)->countAllResults());

        // Default dipakai layar bila hadiah/acara tidak memilih
        $this->sebagaiAdmin()->post("preset/default/{$gala['id']}");
        $resolved = service('undian')->resolvePreset(null, ['preset_id' => null], ['preset_id' => null]);
        $this->assertSame('Gala Emas Videotron', $resolved['name']);

        $index = $this->sebagaiAdmin()->get('preset');
        $index->assertSee('Gala Emas Videotron');
        $index->assertSee('Samudra');
    }

    public function testDuplikatHapusDanPratinjau(): void
    {
        $this->simpan('Neon', ['scene' => ['theme' => 'neon']], true);
        $neon = $this->preset('Neon');

        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 1, 'preset_id' => $neon['id']]);
        $hadiah = (int) $this->db->insertID();

        $dup     = $this->sebagaiAdmin()->post("preset/duplikat/{$neon['id']}");
        $salinan = $this->preset('Salinan Neon');
        $dup->assertRedirectTo(site_url("preset/edit/{$salinan['id']}"));
        $this->assertSame('neon', $salinan['config']['scene']['theme']);
        $this->assertSame(0, (int) $salinan['is_default']);

        // Pratinjau: layar mode preview dengan hadiah contoh + override
        $pratinjau = $this->sebagaiAdmin()->get('preset/pratinjau?preset=' . $neon['id'] . '&tampilan=' . urlencode(json_encode(['scene' => ['theme' => 'ocean']])));
        $pratinjau->assertOK();
        $pratinjau->assertSee('Contoh Hadiah');
        $pratinjau->assertSee('"preview":true', null, false);
        $pratinjau->assertSee('"theme":"ocean"', null, false);
        $this->sebagaiAdmin()->get('preset/pratinjau')->assertOK();

        // Hapus: hadiah kembali otomatis
        $this->assertTrue($this->json($this->sebagaiAdmin()->delete("preset/hapus/{$neon['id']}"))['success']);
        $this->assertSame(0, $this->db->table('presets')->where('id', $neon['id'])->countAllResults());
        $this->assertNull($this->db->table('hadiah')->where('id', $hadiah)->get()->getRow()->preset_id);
        $this->assertFalse($this->json($this->sebagaiAdmin()->delete("preset/hapus/{$neon['id']}"))['success']);
    }

    public function testPresetDiFormHadiah(): void
    {
        $this->simpan('Korporat', ['scene' => ['theme' => 'corporate']]);
        $preset = (int) $this->preset('Korporat')['id'];

        $this->sebagaiAdmin()->get('hadiah/tambah')->assertSee('Korporat');
        $this->sebagaiAdmin()->post('hadiah/simpan', ['nama' => 'Kulkas', 'jumlah_default' => 1, 'urutan_display' => 1, 'preset_id' => 999999])
            ->assertSessionHas('errors');
        $this->sebagaiAdmin()->post('hadiah/simpan', ['nama' => 'Kulkas', 'jumlah_default' => 1, 'urutan_display' => 1, 'preset_id' => $preset])
            ->assertRedirect();

        $hadiah = $this->db->table('hadiah')->where('nama', 'Kulkas')->get()->getRowArray();
        $this->assertSame($preset, (int) $hadiah['preset_id']);
        $this->sebagaiAdmin()->get("hadiah/edit/{$hadiah['id']}")->assertSee('Korporat');

        // Kosongkan pilihan → ikut preset acara/default
        $this->sebagaiAdmin()->post("hadiah/update/{$hadiah['id']}", ['nama' => 'Kulkas', 'jumlah_default' => 1, 'urutan_display' => 1, 'preset_id' => ''])
            ->assertRedirect();
        $this->assertNull($this->db->table('hadiah')->where('id', $hadiah['id'])->get()->getRow()->preset_id);
    }

    public function testSimpanSebagaiPresetDariPersiapan(): void
    {
        $this->simpan('Dasar Merah', ['scene' => ['theme' => 'festive'], 'layout' => ['autoGrid' => false, 'gridCols' => 6]]);
        $dasar = $this->preset('Dasar Merah');

        $res = $this->json($this->sebagaiAdmin()->post('undian/save-preset', [
            'name' => 'Dari Persiapan', 'preset_id' => $dasar['id'], 'config' => json_encode(['typography' => ['displayFormat' => 'both'], 'scene' => ['theme' => 'x']]),
        ]));
        $this->assertTrue($res['success']);

        $baru = $this->preset('Dari Persiapan');
        $this->assertSame('festive', $baru['config']['scene']['theme'], 'nilai tidak sah → tetap dari preset dasar');
        $this->assertSame(6, $baru['config']['layout']['gridCols']);
        $this->assertSame('both', $baru['config']['typography']['displayFormat']);

        $kembar = $this->json($this->sebagaiAdmin()->post('undian/save-preset', ['name' => 'Dari Persiapan', 'config' => '{}']));
        $this->assertFalse($kembar['success']);
    }
}
