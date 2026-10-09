<?php

/*
 * Unggahan di test tidak lewat HTTP sungguhan: is_uploaded_file()/move_uploaded_file()
 * di namespace UploadedFile ditimpa agar berkas sementara buatan GD dianggap unggahan.
 */

namespace CodeIgniter\HTTP\Files {
    function is_uploaded_file(string $filename): bool
    {
        return is_file($filename);
    }

    function move_uploaded_file(string $from, string $to): bool
    {
        return rename($from, $to);
    }
}

namespace {
    use App\Controllers\Tayang;
    use App\Database\Migrations\AcaraLatarLayar;
    use App\Services\UploadService;
    use CodeIgniter\Config\Services;
    use CodeIgniter\Test\CIUnitTestCase;
    use CodeIgniter\Test\DatabaseTestTrait;
    use CodeIgniter\Test\FeatureTestTrait;
    use CodeIgniter\Test\Mock\MockCache;
    use CodeIgniter\Test\TestResponse;
    use Config\Database;
    use Tests\Support\ButuhMysql;

    /**
     * Latar layar undian (Batch R, R-20/R-21): kolom `acara.bg_layar_url` (migrasi idempoten),
     * unggah latar acara & hadiah lewat UploadService profil `latar` dengan validasi rasio,
     * urutan latar hadiah → acara (K-19) di data layar operator & layar publik, isolasi acara.
     *
     * @internal
     */
    final class LatarLayarTest extends CIUnitTestCase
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
        private string $root;

        /**
         * @var list<string>
         */
        private array $sementara = [];

        protected function setUp(): void
        {
            $this->butuhMysql();

            parent::setUp();

            $this->root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'undian_latar_' . bin2hex(random_bytes(4));
            mkdir($this->root, 0777, true);

            Services::injectMock('cache', new MockCache());
            Services::injectMock('upload', new UploadService($this->root));
            Services::resetSingle('security');
            Services::resetSingle('siaran');
            Services::resetSingle('undian');

            $this->db->table('admin')->insert([
                'username' => 'operator', 'password_hash' => password_hash('rahasia123', PASSWORD_DEFAULT), 'nama' => 'Operator',
            ]);
            $this->admin = (int) $this->db->insertID();

            // Id acak: acara_aktif() menyimpan cache statis per proses (lihat CLAUDE.md)
            $this->acara = random_int(100000, 999999);
            $this->db->table('acara')->insert([
                'id'            => $this->acara, 'nama' => 'Gala Videotron', 'kota' => 'Semarang', 'layar_rasio' => '16:9',
                'layar_rasio_w' => 16, 'layar_rasio_h' => 9, 'layar_lebar_px' => 640, 'layar_tinggi_px' => 360, 'status' => 'aktif',
            ]);
            $this->acaraLain = $this->acara + 1;
            $this->db->table('acara')->insert([
                'id'           => $this->acaraLain, 'nama' => 'Acara Lain', 'layar_rasio' => '3:1', 'layar_rasio_w' => 3, 'layar_rasio_h' => 1,
                'bg_layar_url' => 'uploads/latar/lain.jpg',
            ]);

            for ($i = 1; $i <= 3; $i++) {
                $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => "Peserta {$i}", 'kupon_undian' => "K-{$i}", 'aktif' => 1]);
            }
            $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'Sepeda Listrik', 'jumlah_default' => 1, 'urutan_display' => 1]);
            $this->hadiah = (int) $this->db->insertID();
            $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Sesi Malam', 'status' => 'open']);
            $this->ronde = (int) $this->db->insertID();
        }

        protected function tearDown(): void
        {
            parent::tearDown();
            session()->destroy();
            $_FILES = [];
            service('superglobals')->setFilesArray([]);

            foreach ($this->sementara as $f) {
                @unlink($f);
            }

            foreach (glob($this->root . '/*/*') ?: [] as $f) {
                @unlink($f);
            }

            foreach (glob($this->root . '/*') ?: [] as $d) {
                @rmdir($d);
            }
            @rmdir($this->root);
        }

        // --- Bantuan -----------------------------------------------------------

        private function sebagaiAdmin(bool $ajax = false): self
        {
            return $this->withSession([
                'isLoggedIn' => true, 'admin_id' => $this->admin, 'nama' => 'Operator', 'last_activity' => time(),
                'acara_id'   => $this->acara, 'csrf_test_name' => self::CSRF,
            ])->withHeaders(['X-CSRF-TOKEN' => self::CSRF] + ($ajax ? ['X-Requested-With' => 'XMLHttpRequest'] : []));
        }

        /**
         * Gambar JPEG w×h buatan GD sebagai "unggahan" di $_FILES[$field].
         */
        private function unggah(string $field, int $w, int $h): void
        {
            $path = tempnam(sys_get_temp_dir(), 'latar');
            $img  = imagecreatetruecolor($w, $h);
            imagefill($img, 0, 0, (int) imagecolorallocate($img, 20, 40, 120));
            imagejpeg($img, $path, 80);
            imagedestroy($img);
            $this->sementara[] = $path;

            $_FILES = [$field => ['name' => 'latar.jpg', 'type' => 'image/jpeg', 'tmp_name' => $path, 'error' => UPLOAD_ERR_OK, 'size' => filesize($path)]];
            service('superglobals')->setFilesArray($_FILES);
        }

        /**
         * @return array<string, mixed>
         */
        private function formAcara(array $ubah = []): array
        {
            return $ubah + [
                'nama'        => 'Gala Videotron', 'kota' => 'Semarang', 'status' => 'aktif', 'layar_jenis' => 'videotron',
                'layar_rasio' => '16:9', 'layar_lebar_px' => 640, 'layar_tinggi_px' => 360, 'safe_area_pct' => 4,
            ];
        }

        private function kolomAcara(int $id, string $kolom): mixed
        {
            return $this->db->table('acara')->select($kolom)->where('id', $id)->get()->getRowArray()[$kolom] ?? null;
        }

        /**
         * window.UNDIAN dari halaman layar operator.
         *
         * @return array<string, mixed>
         */
        private function cfgLayar(TestResponse $result): array
        {
            $result->assertOK();
            $this->assertSame(1, preg_match('/window\.UNDIAN = (\{.*?\});<\/script>/s', $result->getBody(), $m));

            return json_decode($m[1], true);
        }

        // --- Skema -------------------------------------------------------------

        public function testMigrasiIdempoten(): void
        {
            $this->assertTrue($this->db->fieldExists('bg_layar_url', 'acara'));

            $migrasi = new AcaraLatarLayar(Database::forge($this->DBGroup));
            $migrasi->up();
            $migrasi->up();
            $this->db->resetDataCache();
            $this->assertTrue($this->db->fieldExists('bg_layar_url', 'acara'));
            $this->assertSame('uploads/latar/lain.jpg', $this->kolomAcara($this->acaraLain, 'bg_layar_url'), 'data lama tetap');

            $migrasi->down();
            $migrasi->down();
            $this->db->resetDataCache();
            $this->assertFalse($this->db->fieldExists('bg_layar_url', 'acara'));

            $migrasi->up();
            $this->db->resetDataCache();
            $this->assertTrue($this->db->fieldExists('bg_layar_url', 'acara'));
        }

        public function testRelatifkanDatabaseMencakupLatarAcara(): void
        {
            $this->assertContains('bg_layar_url', UploadService::KOLOM_DB['acara']);

            $this->db->table('acara')->update(['bg_layar_url' => 'http://192.168.1.5/undian/public/uploads/latar/abc.jpg'], ['id' => $this->acara]);
            $hasil = UploadService::relatifkanDatabase($this->db);

            $this->assertSame(1, $hasil['acara.bg_layar_url']);
            $this->assertSame('uploads/latar/abc.jpg', $this->kolomAcara($this->acara, 'bg_layar_url'));
            $this->assertSame('uploads/latar/lain.jpg', $this->kolomAcara($this->acaraLain, 'bg_layar_url'));
        }

        // --- Unggah latar acara ------------------------------------------------

        public function testUnggahLatarAcaraRasioCocokTersimpanRelatif(): void
        {
            $this->unggah('latar', 640, 360);
            $result = $this->sebagaiAdmin()->post("acara/update/{$this->acara}", $this->formAcara());

            $result->assertRedirectTo(site_url('acara'));
            $result->assertSessionHas('success');
            $result->assertSessionMissing('warning');

            $path = (string) $this->kolomAcara($this->acara, 'bg_layar_url');
            $this->assertMatchesRegularExpression('#^uploads/latar/[0-9a-f]{32}\.jpg$#', $path);
            $this->assertFileExists($this->root . '/latar/' . basename($path));
            $this->assertSame([640, 360], array_slice(getimagesize($this->root . '/latar/' . basename($path)), 0, 2), 'tidak diperkecil');
        }

        public function testUnggahLatarRasioSalahDitolakDenganSaranUkuran(): void
        {
            $this->unggah('latar', 400, 400);
            $result = $this->sebagaiAdmin()->post("acara/update/{$this->acara}", $this->formAcara(['nama' => 'Nama Baru']));

            $result->assertRedirect();
            $errors = $_SESSION['errors'] ?? [];
            $this->assertSame('Gambar 400×400 (1:1) tidak cocok untuk layar 16:9. Gunakan 640×360 px atau lebih besar.', $errors['latar'] ?? null);
            $this->assertNull($this->kolomAcara($this->acara, 'bg_layar_url'));
            $this->assertSame('Gala Videotron', $this->kolomAcara($this->acara, 'nama'), 'acara tidak ikut tersimpan');
            $this->assertSame([], glob($this->root . '/latar/*') ?: []);
        }

        public function testUnggahLatarKecilDiterimaDenganPeringatan(): void
        {
            $this->unggah('latar', 320, 180);
            $result = $this->sebagaiAdmin()->post("acara/update/{$this->acara}", $this->formAcara());

            $result->assertSessionHas('success');
            $result->assertSessionHas('warning', 'Latar 320×180 px lebih kecil dari minimal 640×360 px untuk layar 16:9 — gambar akan tampak buram.');
            $this->assertNotNull($this->kolomAcara($this->acara, 'bg_layar_url'));
        }

        public function testAcaraBaruDivalidasiTerhadapRasioDiForm(): void
        {
            // Rasio form 3:1 tanpa resolusi → saran dari tabel rasio (minimal 3240×1080)
            $this->unggah('latar', 640, 360);
            $this->sebagaiAdmin()->post('acara/simpan', $this->formAcara(['nama' => 'Videotron Lebar', 'layar_rasio' => '3:1', 'layar_lebar_px' => '', 'layar_tinggi_px' => '']))->assertRedirect();

            $this->assertStringContainsString('Gunakan 3240×1080 px atau lebih besar (disarankan 6480×2160 px).', $_SESSION['errors']['latar'] ?? '');
            $this->assertSame(0, $this->db->table('acara')->where('nama', 'Videotron Lebar')->countAllResults());
        }

        public function testGantiRasioSetelahLatarMemperingatkanDanHapusLatar(): void
        {
            $this->unggah('latar', 640, 360);
            $this->sebagaiAdmin()->post("acara/update/{$this->acara}", $this->formAcara())->assertSessionHas('success');
            $path   = (string) $this->kolomAcara($this->acara, 'bg_layar_url');
            $_FILES = [];
            service('superglobals')->setFilesArray([]);

            // Rasio acara diubah → latar lama tidak cocok lagi: tersimpan + peringatan
            $result = $this->sebagaiAdmin()->post("acara/update/{$this->acara}", $this->formAcara(['layar_rasio' => '3:1', 'layar_lebar_px' => '', 'layar_tinggi_px' => '']));
            $result->assertSessionHas('success');
            $this->assertStringStartsWith('Latar layar tidak cocok dengan rasio baru. Gambar 640×360 (16:9) tidak cocok untuk layar 3:1.', (string) ($_SESSION['warning'] ?? ''));
            $this->assertSame($path, $this->kolomAcara($this->acara, 'bg_layar_url'));

            // Halaman edit & daftar acara menampilkan peringatan
            $this->sebagaiAdmin()->get("acara/edit/{$this->acara}")->assertSee('Latar tidak cocok dengan rasio layar sekarang');
            $this->sebagaiAdmin()->get('acara')->assertSee('Latar tidak cocok');

            // Hapus latar → kolom null & berkas dibuang
            $this->sebagaiAdmin()->post("acara/update/{$this->acara}", $this->formAcara(['hapus_latar' => '1']))->assertSessionHas('success');
            $this->assertNull($this->kolomAcara($this->acara, 'bg_layar_url'));
            $this->assertFileDoesNotExist($this->root . '/latar/' . basename($path));
        }

        public function testFormAcaraMenampilkanUkuranDisarankan(): void
        {
            $result = $this->sebagaiAdmin()->get("acara/edit/{$this->acara}");
            $result->assertOK();
            $result->assertSee('enctype="multipart/form-data"', null);
            $result->assertSee('640×360 px');
            $result->assertSee('Area aman');
        }

        // --- Latar per hadiah --------------------------------------------------

        public function testLatarHadiahDivalidasiTerhadapAcaraAktif(): void
        {
            $this->unggah('background', 360, 640);
            $json = json_decode($this->sebagaiAdmin(true)->post("hadiah/upload-bg/{$this->hadiah}")->getJSON(), true);
            $this->assertFalse($json['success']);
            $this->assertStringContainsString('tidak cocok untuk layar 16:9', $json['message']);

            $this->unggah('background', 320, 180);
            $json = json_decode($this->sebagaiAdmin(true)->post("hadiah/upload-bg/{$this->hadiah}")->getJSON(), true);
            $this->assertTrue($json['success']);
            $this->assertStringContainsString('lebih kecil dari minimal 640×360', (string) $json['peringatan']);

            $bg = (string) $this->db->table('hadiah')->select('bg_image_url')->where('id', $this->hadiah)->get()->getRow()->bg_image_url;
            $this->assertMatchesRegularExpression('#^uploads/latar/[0-9a-f]{32}\.jpg$#', $bg);
        }

        public function testTambahHadiahDenganLatar(): void
        {
            $this->unggah('background', 1280, 720);
            $result = $this->sebagaiAdmin()->post('hadiah/simpan', ['nama' => 'Motor Listrik', 'jumlah_default' => 1, 'urutan_display' => 2]);
            $result->assertRedirectTo(site_url('hadiah'));
            $result->assertSessionMissing('warning');

            $row = $this->db->table('hadiah')->where('nama', 'Motor Listrik')->get()->getRowArray();
            $this->assertSame($this->acara, (int) $row['acara_id']);
            $this->assertStringStartsWith('uploads/latar/', (string) $row['bg_image_url']);
        }

        // --- Data layar (K-19) -------------------------------------------------

        public function testUrutanLatarHadiahLaluAcaraDiLayarOperator(): void
        {
            // Catatan: acara_aktif() di-cache per proses, jadi latar acara diisi sebelum request pertama
            $uri = "undian/layar/{$this->hadiah}/{$this->ronde}";
            $this->db->table('acara')->update(['bg_layar_url' => 'uploads/latar/acara.jpg'], ['id' => $this->acara]);
            $this->assertSame(base_url('uploads/latar/acara.jpg'), $this->cfgLayar($this->sebagaiAdmin()->get($uri))['latar']);

            $this->db->table('hadiah')->update(['bg_image_url' => 'uploads/latar/hadiah.jpg'], ['id' => $this->hadiah]);
            $this->assertSame(base_url('uploads/latar/hadiah.jpg'), $this->cfgLayar($this->sebagaiAdmin()->get($uri))['latar']);
        }

        public function testIsolasiAcaraLatarAcaraLainTidakDipakai(): void
        {
            // Acara lain punya latar; acara aktif tidak → layar & form tidak memakai latar acara lain
            $cfg = $this->cfgLayar($this->sebagaiAdmin()->get("undian/layar/{$this->hadiah}/{$this->ronde}"));
            $this->assertNull($cfg['latar'], 'tanpa latar → gradien bawaan');

            // Hadiah acara lain tidak bisa diberi latar dari sesi acara ini
            $this->db->table('hadiah')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Hadiah Lain', 'jumlah_default' => 1, 'urutan_display' => 1]);
            $lain = (int) $this->db->insertID();
            $this->unggah('background', 640, 360);
            $json = json_decode($this->sebagaiAdmin(true)->post("hadiah/upload-bg/{$lain}")->getJSON(), true);
            $this->assertFalse($json['success']);
            $this->assertNull($this->db->table('hadiah')->select('bg_image_url')->where('id', $lain)->get()->getRow()->bg_image_url);
        }

        public function testPayloadLayarPublikMemuatLatar(): void
        {
            $siaran = service('siaran');
            $token  = $siaran->buatToken($this->acara);
            $status = function () use ($token): array {
                $r = $this->withSession([])->get("tayang/{$token}/status");
                $r->assertOK();

                return json_decode($r->response()->getBody(), true);
            };

            $s = $status();
            $this->assertArrayHasKey('latar', $s);
            $this->assertNull($s['latar']);
            $this->assertSame(30, $s['tampilan']['redup'], 'scene.bgDim bawaan');

            // Menunggu → latar acara
            $this->db->table('acara')->update(['bg_layar_url' => 'uploads/latar/acara.jpg'], ['id' => $this->acara]);
            $this->assertSame(Tayang::tanpaHost(base_url('uploads/latar/acara.jpg')), $status()['latar']);

            // Hadiah dengan latar sendiri disiapkan → latar hadiah menimpa
            $this->db->table('hadiah')->update(['bg_image_url' => 'uploads/latar/hadiah.jpg'], ['id' => $this->hadiah]);
            $undian = service('undian');
            $this->assertTrue($undian->siarkanSiap($this->acara, $this->hadiah, $this->ronde, null, ['scene' => ['bgDim' => 55]]));
            $s = $status();
            $this->assertSame('siap', $s['status']);
            $this->assertSame(Tayang::tanpaHost(base_url('uploads/latar/hadiah.jpg')), $s['latar']);
            $this->assertSame(55, $s['tampilan']['redup']);

            // Acara lain (token lain) tidak ikut
            $tokenLain = $siaran->buatToken($this->acaraLain);
            $lain      = json_decode($this->withSession([])->get("tayang/{$tokenLain}/status")->response()->getBody(), true);
            $this->assertSame(Tayang::tanpaHost(base_url('uploads/latar/lain.jpg')), $lain['latar']);
            $this->assertSame('menunggu', $lain['status']);
        }
    }
}
