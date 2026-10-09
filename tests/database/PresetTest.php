<?php

use App\Services\UploadService;
use CodeIgniter\Config\Services;
use CodeIgniter\HTTP\Files\UploadedFile;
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

    /**
     * @var list<string> isi public/uploads/kotak sebelum test
     */
    private array $kotakAwal = [];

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
        service('superglobals')->setFilesArray([]);

        // Berkas uploads/kotak/ buatan test
        foreach (glob(FCPATH . 'uploads/kotak/*') ?: [] as $berkas) {
            if (! in_array($berkas, $this->kotakAwal, true)) {
                @unlink($berkas);
            }
        }
    }

    /**
     * UploadService tiruan: move_uploaded_file() tidak jalan di CLI, jadi berkas
     * disalin ke public/uploads/kotak/ dengan nama acak (validasi tetap asli).
     */
    private function tiruanUpload(): void
    {
        $this->kotakAwal = glob(FCPATH . 'uploads/kotak/*') ?: [];
        Services::injectMock('upload', new class () extends UploadService {
            public function simpan(UploadedFile $file, string $profil, ?int $lebarTarget = null): string
            {
                $folder = self::PROFIL[$profil]['folder'];
                $dir    = FCPATH . 'uploads' . DIRECTORY_SEPARATOR . $folder . DIRECTORY_SEPARATOR;
                if (! is_dir($dir)) {
                    mkdir($dir, 0755, true);
                }
                $nama = bin2hex(random_bytes(16)) . '.png';
                copy($file->getTempName(), $dir . $nama);

                return 'uploads/' . $folder . '/' . $nama;
            }
        });
    }

    /**
     * Siapkan berkas unggahan 'gambar' (service superglobals) berisi PNG w×h (atau berkas teks bila $bukanGambar).
     */
    private function berkasUnggah(int $w = 1200, int $h = 280, bool $bukanGambar = false): void
    {
        $tmp = tempnam(sys_get_temp_dir(), 'kotak');
        if ($bukanGambar) {
            file_put_contents($tmp, 'bukan gambar');
        } else {
            $img = imagecreatetruecolor($w, $h);
            imagefill($img, 0, 0, imagecolorallocate($img, 250, 240, 200));
            imagepng($img, $tmp);
        }
        service('superglobals')->setFilesArray(['gambar' => ['name' => 'kotak.png', 'type' => 'image/png', 'tmp_name' => $tmp, 'error' => UPLOAD_ERR_OK, 'size' => filesize($tmp)]]);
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
        $this->simpan('Gala Emas', ['box' => ['bgColor' => '#fde68a'], 'scene' => ['theme' => 'gold', 'rays' => false], 'jahat' => ['x' => 1]], true)
            ->assertRedirectTo(site_url('preset'));

        $gala = $this->preset('Gala Emas');
        $this->assertSame('#fde68a', $gala['config']['box']['bgColor']);
        $this->assertArrayNotHasKey('theme', $gala['config']['scene'], 'tema warna dihapus (R-13)');
        $this->assertFalse($gala['config']['scene']['rays']);
        $this->assertArrayNotHasKey('jahat', $gala['config']);
        $this->assertSame(90, $gala['config']['styling']['boxOpacity'], 'kunci lain dari config bawaan');
        $this->assertArrayNotHasKey('theme', $gala['config']['styling'], 'sisa tema lama dibuang (R-24)');
        $this->assertSame(1, (int) $gala['is_default']);
        $this->assertSame($this->admin, (int) $gala['author_id']);

        // Nama kembar ditolak
        $this->simpan('Gala Emas', ['box' => ['bgColor' => '#000000']])->assertSessionHas('errors');
        $this->assertSame(1, $this->db->table('presets')->where('name', 'Gala Emas')->countAllResults());

        // Preset default kedua → yang pertama dilepas
        $this->simpan('Samudra', ['box' => ['bgColor' => '#ccfbf1']], true)->assertRedirect();
        $this->assertSame(0, (int) $this->preset('Gala Emas')['is_default']);
        $this->assertSame(1, $this->db->table('presets')->where('is_default', 1)->countAllResults());

        // Edit: config lama dipertahankan di luar kunci UI, versi naik
        $this->sebagaiAdmin()->get("preset/edit/{$gala['id']}")->assertSee('Gala Emas');
        $this->sebagaiAdmin()->post("preset/update/{$gala['id']}", [
            'name' => 'Gala Emas Videotron', 'config' => json_encode(['layout' => ['gridCols' => 5]]),
        ])->assertRedirectTo(site_url('preset'));

        $baru = $this->preset('Gala Emas Videotron');
        $this->assertSame('#fde68a', $baru['config']['box']['bgColor']);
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
        $this->simpan('Neon', ['box' => ['winnerColor' => '#c026d3']], true);
        $neon = $this->preset('Neon');

        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 1, 'preset_id' => $neon['id']]);
        $hadiah = (int) $this->db->insertID();

        $dup     = $this->sebagaiAdmin()->post("preset/duplikat/{$neon['id']}");
        $salinan = $this->preset('Salinan Neon');
        $dup->assertRedirectTo(site_url("preset/edit/{$salinan['id']}"));
        $this->assertSame('#c026d3', $salinan['config']['box']['winnerColor']);
        $this->assertSame(0, (int) $salinan['is_default']);

        // Pratinjau: layar mode preview dengan hadiah contoh + override
        $pratinjau = $this->sebagaiAdmin()->get('preset/pratinjau?preset=' . $neon['id'] . '&tampilan=' . urlencode(json_encode(['box' => ['bgColor' => '#0e7490'], 'scene' => ['theme' => 'ocean']])));
        $pratinjau->assertOK();
        $pratinjau->assertSee('Contoh Hadiah');
        $pratinjau->assertSee('"preview":true', null, false);
        $pratinjau->assertSee('"bgColor":"#0e7490"', null, false);
        $pratinjau->assertDontSee('"theme":"ocean"', null, false);
        $pratinjau->assertDontSee('prize-count', null, false);
        $pratinjau->assertDontSee('stageStatus', null, false);
        $this->sebagaiAdmin()->get('preset/pratinjau')->assertOK();

        // Hapus: hadiah kembali otomatis
        $this->assertTrue($this->json($this->sebagaiAdmin()->delete("preset/hapus/{$neon['id']}"))['success']);
        $this->assertSame(0, $this->db->table('presets')->where('id', $neon['id'])->countAllResults());
        $this->assertNull($this->db->table('hadiah')->where('id', $hadiah)->get()->getRow()->preset_id);
        $this->assertFalse($this->json($this->sebagaiAdmin()->delete("preset/hapus/{$neon['id']}"))['success']);
    }

    public function testPresetDiFormHadiah(): void
    {
        $this->simpan('Korporat', ['box' => ['bgColor' => '#e0f2fe']]);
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
        $this->simpan('Dasar Merah', ['box' => ['bgColor' => '#fee2e2'], 'layout' => ['gridCols' => 6]]);
        $dasar = $this->preset('Dasar Merah');

        $res = $this->json($this->sebagaiAdmin()->post('undian/save-preset', [
            'name' => 'Dari Persiapan', 'preset_id' => $dasar['id'], 'config' => json_encode(['typography' => ['displayFormat' => 'both'], 'box' => ['bgColor' => 'merah']]),
        ]));
        $this->assertTrue($res['success']);

        $baru = $this->preset('Dari Persiapan');
        $this->assertSame('#fee2e2', $baru['config']['box']['bgColor'], 'nilai tidak sah → tetap dari preset dasar');
        $this->assertSame(6, $baru['config']['layout']['gridCols']);
        $this->assertSame('both', $baru['config']['typography']['displayFormat']);

        $kembar = $this->json($this->sebagaiAdmin()->post('undian/save-preset', ['name' => 'Dari Persiapan', 'config' => '{}']));
        $this->assertFalse($kembar['success']);
    }

    public function testUnggahGambarKotakDariFormPreset(): void
    {
        $this->tiruanUpload();

        // Halaman form memuat kontrol unggah gambar kotak
        $this->sebagaiAdmin()->get('preset/tambah')->assertSee('preset/upload-kotak', null, false);

        // Tanpa berkas / bukan gambar → ditolak (aturan UploadService profil `kotak`)
        service('superglobals')->setFilesArray([]);
        $this->assertFalse($this->json($this->sebagaiAdmin()->post('preset/upload-kotak'))['success']);
        $this->berkasUnggah(bukanGambar: true);
        $tolak = $this->json($this->sebagaiAdmin()->post('preset/upload-kotak'));
        $this->assertFalse($tolak['success']);
        $this->assertStringContainsString('Gambar kotak', $tolak['message']);

        // Gambar sah → path relatif uploads/kotak/… + URL pratinjau
        $this->berkasUnggah();
        $res = $this->json($this->sebagaiAdmin()->post('preset/upload-kotak'));
        $this->assertTrue($res['success'], $res['message'] ?? '');
        $this->assertMatchesRegularExpression('#^uploads/kotak/[0-9a-f]{32}\\.png$#', $res['path']);
        $this->assertFileExists(FCPATH . $res['path']);
        $this->assertSame(base_url($res['path']), $res['url']);
        $this->assertSame('UNGGAH_GAMBAR_KOTAK', $this->db->table('audit_log')->orderBy('id', 'DESC')->get(1)->getRow()->aksi);
        $pertama = $res['path'];

        // Disimpan di config preset (disaring rapikanConfig: hanya uploads/kotak/ yang ada)
        $this->simpan('Kotak Gambar', ['box' => ['bgType' => 'gambar', 'bgImage' => $pertama]])->assertRedirectTo(site_url('preset'));
        $preset = $this->preset('Kotak Gambar');
        $this->assertSame('gambar', $preset['config']['box']['bgType']);
        $this->assertSame($pertama, $preset['config']['box']['bgImage']);
        $this->simpan('Kotak Luar', ['box' => ['bgType' => 'gambar', 'bgImage' => 'uploads/hadiah/x.png']]);
        $this->assertSame('', $this->preset('Kotak Luar')['config']['box']['bgImage']);

        // Daftar preset & pratinjau menampilkan gambar lewat upload_url()
        $this->sebagaiAdmin()->get('preset')->assertSee(base_url($pertama), null, false);
        $this->sebagaiAdmin()->get('preset/pratinjau?preset=' . $preset['id'])->assertSee(basename($pertama), null, false);

        // Ganti gambar → berkas lama dihapus (tidak dipakai preset lain)
        $this->berkasUnggah(800, 400);
        $kedua = $this->json($this->sebagaiAdmin()->post('preset/upload-kotak'))['path'];
        $this->sebagaiAdmin()->post("preset/update/{$preset['id']}", [
            'name' => 'Kotak Gambar', 'config' => json_encode(['box' => ['bgType' => 'gambar', 'bgImage' => $kedua]]),
        ])->assertRedirectTo(site_url('preset'));
        $this->assertSame($kedua, $this->preset('Kotak Gambar')['config']['box']['bgImage']);
        $this->assertFileDoesNotExist(FCPATH . $pertama);
        $this->assertFileExists(FCPATH . $kedua);

        // Duplikat memakai berkas yang sama → baru dihapus setelah preset terakhir dihapus
        $this->sebagaiAdmin()->post("preset/duplikat/{$preset['id']}");
        $salinan = $this->preset('Salinan Kotak Gambar');
        $this->assertTrue($this->json($this->sebagaiAdmin()->delete("preset/hapus/{$preset['id']}"))['success']);
        $this->assertFileExists(FCPATH . $kedua, 'masih dipakai salinan');
        $this->assertTrue($this->json($this->sebagaiAdmin()->delete("preset/hapus/{$salinan['id']}"))['success']);
        $this->assertFileDoesNotExist(FCPATH . $kedua);
    }
}
