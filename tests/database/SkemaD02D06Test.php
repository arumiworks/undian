<?php

use App\Database\Migrations\AdminRole;
use App\Database\Migrations\HapusTabelLama;
use App\Database\Migrations\PemenangVerifiedByDanFkRonde;
use App\Database\Migrations\PraPemenangUnik;
use App\Models\PraPemenangModel;
use App\Services\ResetService;
use CodeIgniter\Config\Services;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Database\Migration;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\Mock\MockCache;
use CodeIgniter\Test\StreamFilterTrait;
use Config\Database;
use Tests\Support\ButuhMysql;

/**
 * Skema D-02, D-04, D-05, D-06 (migrasi 000005–000008): migrasi idempoten,
 * upgrade DB "lama" (tabel/view/trigger tak terpakai, verified_by varchar,
 * ronde yatim, pra-pemenang kembar), FK ronde/admin tidak mengganggu hapus
 * acara & reset, duplikat pra-pemenang ditolak rapi, role admin di sesi.
 *
 * @internal
 */
final class SkemaD02D06Test extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;
    use FeatureTestTrait;
    use StreamFilterTrait;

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

    /**
     * @var list<string> berkas backup D-02 yang sudah ada sebelum test
     */
    private array $backupAwal = [];

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::injectMock('cache', new MockCache());
        Services::resetSingle('loginThrottle');
        Services::resetSingle('security');

        $this->backupAwal = glob(WRITEPATH . 'backups/d02-tabel-lama-*.json') ?: [];

        $this->db->table('admin')->insert([
            'username' => 'pemilik', 'password_hash' => password_hash('rahasia123', PASSWORD_DEFAULT), 'nama' => 'Pemilik',
        ]);
        $this->admin = (int) $this->db->insertID();
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->insert(['nama' => 'Acara Lain', 'layar_rasio' => '16:9', 'layar_rasio_w' => 16, 'layar_rasio_h' => 9]);
        $this->acaraLain = (int) $this->db->insertID();
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 10]);
        $this->hadiah = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Sesi 1', 'status' => 'open']);
        $this->ronde = (int) $this->db->insertID();
    }

    protected function tearDown(): void
    {
        // View/tabel/trigger "lama" buatan test tidak ikut dihapus oleh down() migrasi
        $this->db->query('DROP TRIGGER IF EXISTS `before_pemenang_insert`');
        $this->db->query('DROP VIEW IF EXISTS `v_winner_statistics`');

        foreach (HapusTabelLama::TABEL_LAMA as $tabel) {
            $this->db->query("DROP TABLE IF EXISTS `{$tabel}`");
        }

        foreach (array_diff(glob(WRITEPATH . 'backups/d02-tabel-lama-*.json') ?: [], $this->backupAwal) as $file) {
            @unlink($file);
        }

        parent::tearDown();
        session()->destroy();
    }

    /**
     * @param class-string<Migration> $kelas
     */
    private function migrasi(string $kelas): Migration
    {
        return new $kelas(Database::forge($this->DBGroup));
    }

    private function peserta(string $nama, ?int $acara = null): int
    {
        $this->db->table('peserta')->insert(['acara_id' => $acara ?? $this->acara, 'nama' => $nama, 'aktif' => 1]);

        return (int) $this->db->insertID();
    }

    private function pemenang(int $peserta, ?int $ronde, array $lain = []): int
    {
        $this->db->table('pemenang')->insert($lain + [
            'acara_id' => $this->acara, 'peserta_id' => $peserta, 'hadiah_id' => $this->hadiah,
            'ronde_id' => $ronde, 'display_token' => bin2hex(random_bytes(4)), 'dibatalkan' => 0,
        ]);

        return (int) $this->db->insertID();
    }

    private function nilai(string $sql): ?string
    {
        $row = $this->db->query($sql)->getRowArray();

        return $row === null ? null : (string) array_values($row)[0];
    }

    private function adaIndex(string $tabel, string $index): bool
    {
        return $this->db->query(
            'SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ?',
            [$tabel, $index],
        )->getRow() !== null;
    }

    private function aturanHapusFk(string $nama): ?string
    {
        return $this->nilai("SELECT delete_rule FROM information_schema.referential_constraints WHERE constraint_schema = DATABASE() AND constraint_name = '{$nama}'");
    }

    private function sesiAdmin(): array
    {
        return [
            'isLoggedIn' => true, 'admin_id' => $this->admin, 'nama' => 'Pemilik', 'last_activity' => time(),
            'acara_id'   => $this->acara, 'csrf_test_name' => self::TOKEN,
        ];
    }

    private function sebagaiAdmin(): self
    {
        return $this->withSession($this->sesiAdmin())
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN, 'X-Requested-With' => 'XMLHttpRequest']);
    }

    // --- Skema & migrasi -----------------------------------------------------

    public function testSkemaInstalBaru(): void
    {
        $this->assertSame('int', $this->nilai("SELECT data_type FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'pemenang' AND column_name = 'verified_by'"));
        $this->assertSame('SET NULL', $this->aturanHapusFk('fk_pemenang_ronde'));
        $this->assertSame('SET NULL', $this->aturanHapusFk('fk_pemenang_verified_by'));
        $this->assertTrue($this->adaIndex('pra_pemenang', PraPemenangUnik::INDEX));
        $this->assertTrue($this->db->fieldExists('role', 'admin'));
        $this->assertSame('admin', $this->db->table('admin')->where('id', $this->admin)->get()->getRow()->role, 'default kolom role');
    }

    public function testMigrasiIdempotenDijalankanDuaKali(): void
    {
        $this->db->table('admin')->insert(['username' => 'operator', 'password_hash' => 'x']);

        foreach ([HapusTabelLama::class, PemenangVerifiedByDanFkRonde::class, PraPemenangUnik::class, AdminRole::class] as $kelas) {
            $this->migrasi($kelas)->up();
            $this->migrasi($kelas)->up();
        }

        $this->db->resetDataCache();
        $this->assertSame('SET NULL', $this->aturanHapusFk('fk_pemenang_ronde'));
        $this->assertSame('1', $this->nilai("SELECT COUNT(*) FROM information_schema.table_constraints WHERE constraint_schema = DATABASE() AND constraint_name = 'fk_pemenang_verified_by'"));
        $this->assertTrue($this->adaIndex('pra_pemenang', PraPemenangUnik::INDEX));
        // Kolom role sudah ada → admin yang dibuat setelahnya tidak ikut dinaikkan
        $this->assertSame('admin', $this->db->table('admin')->where('username', 'operator')->get()->getRow()->role);
    }

    public function testUpgradeDariSkemaLama(): void
    {
        // Kembalikan ke bentuk skema server lama (docs/schema-baseline.sql)
        foreach ([AdminRole::class, PraPemenangUnik::class, PemenangVerifiedByDanFkRonde::class] as $kelas) {
            $this->migrasi($kelas)->down();
        }
        $this->db->resetDataCache();
        $this->assertSame('varchar', $this->nilai("SELECT data_type FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'pemenang' AND column_name = 'verified_by'"));

        $this->db->query('CREATE TABLE `animation_presets` (`id` INT PRIMARY KEY, `name` VARCHAR(191) NOT NULL) ENGINE=InnoDB');
        $this->db->query("INSERT INTO `animation_presets` VALUES (1, 'spin')");
        $this->db->query('CREATE TABLE `sound_effects` (`id` INT PRIMARY KEY) ENGINE=InnoDB');
        $this->db->query('CREATE TABLE `undian_presets` (`id` INT PRIMARY KEY) ENGINE=InnoDB');
        $this->db->query('CREATE TABLE `background_presets` (`id` INT PRIMARY KEY) ENGINE=InnoDB');
        $this->db->query('CREATE VIEW `v_winner_statistics` AS SELECT h.nama AS hadiah_nama, COUNT(p.id) AS total FROM hadiah h LEFT JOIN pemenang p ON p.hadiah_id = h.id GROUP BY h.id, h.nama');
        $this->db->query("CREATE TRIGGER `before_pemenang_insert` BEFORE INSERT ON `pemenang` FOR EACH ROW SET NEW.animation_data = IFNULL(NEW.animation_data, '{}')");

        $this->db->table('admin')->insert(['username' => 'operator', 'password_hash' => 'x']);
        $operator = (int) $this->db->insertID();
        $this->db->table('ronde')->insert(['acara_id' => $this->acara, 'nama' => 'Dihapus']);
        $rondeHilang = (int) $this->db->insertID();
        $this->db->table('ronde')->where('id', $rondeHilang)->delete(); // belum ada FK → yatim

        $a = $this->peserta('A');
        $b = $this->peserta('B');
        $c = $this->peserta('C');

        $pAdmin  = $this->pemenang($a, $this->ronde, ['verified_by' => (string) $this->admin]);
        $pTeks   = $this->pemenang($b, $this->ronde, ['verified_by' => 'admin']);
        $pKosong = $this->pemenang($c, $this->ronde, ['verified_by' => '']);
        $pTakAda = $this->pemenang($a, null, ['verified_by' => '9999']);
        $pYatim  = $this->pemenang($b, $rondeHilang, ['verified_by' => (string) $operator]);
        $jumlah  = $this->db->table('pemenang')->countAllResults();

        // Pra-pemenang kembar: A ×3 (ronde sama), B ×2 (ronde NULL), C ×1
        foreach ([[$a, $this->ronde], [$a, $this->ronde], [$a, $this->ronde], [$b, null], [$b, null], [$c, $this->ronde]] as [$peserta, $ronde]) {
            $this->db->table('pra_pemenang')->insert([
                'acara_id' => $this->acara, 'peserta_id' => $peserta, 'hadiah_id' => $this->hadiah, 'ronde_id' => $ronde,
            ]);
        }
        $idPraPertama = (int) $this->db->table('pra_pemenang')->selectMin('id')->get()->getRow()->id;

        // Jalankan migrasi seperti `php spark migrate --all` di DB hasil upgrade
        foreach ([HapusTabelLama::class, PemenangVerifiedByDanFkRonde::class, PraPemenangUnik::class, AdminRole::class] as $kelas) {
            $this->migrasi($kelas)->up();
        }
        $this->db->resetDataCache();

        // D-02: tabel/view/trigger lama hilang, isi tabel tidak kosong dibackup
        foreach ([...HapusTabelLama::TABEL_LAMA, HapusTabelLama::VIEW_LAMA] as $nama) {
            $this->assertFalse($this->db->tableExists($nama, false), "{$nama} harus dihapus");
        }
        $this->assertNull($this->nilai("SELECT trigger_name FROM information_schema.triggers WHERE trigger_schema = DATABASE() AND trigger_name = 'before_pemenang_insert'"));
        $backup = array_values(array_diff(glob(WRITEPATH . 'backups/d02-tabel-lama-*.json') ?: [], $this->backupAwal));
        $this->assertCount(1, $backup);
        $isi = json_decode((string) file_get_contents($backup[0]), true);
        $this->assertSame(['animation_presets'], array_keys($isi['tabel']), 'hanya tabel yang berisi data');
        $this->assertSame('spin', $isi['tabel']['animation_presets'][0]['name']);

        // D-04: verified_by INT berisi admin.id; sisanya NULL. Ronde yatim → NULL, pemenang tetap
        $this->assertSame($jumlah, $this->db->table('pemenang')->countAllResults(), 'tidak ada pemenang yang dihapus');
        $verified = array_column($this->db->table('pemenang')->select('id, verified_by, ronde_id')->get()->getResultArray(), null, 'id');
        $this->assertSame($this->admin, (int) $verified[$pAdmin]['verified_by']);
        $this->assertNull($verified[$pTeks]['verified_by']);
        $this->assertNull($verified[$pKosong]['verified_by']);
        $this->assertNull($verified[$pTakAda]['verified_by']);
        $this->assertSame($operator, (int) $verified[$pYatim]['verified_by']);
        $this->assertNull($verified[$pYatim]['ronde_id']);
        $this->assertSame($this->ronde, (int) $verified[$pAdmin]['ronde_id']);
        $this->assertSame('SET NULL', $this->aturanHapusFk('fk_pemenang_ronde'));

        // D-05: duplikat dibuang (id terkecil tersisa), termasuk yang ber-ronde NULL
        $this->assertSame(3, $this->db->table('pra_pemenang')->countAllResults());
        $this->assertSame(1, $this->db->table('pra_pemenang')->where('peserta_id', $a)->countAllResults());
        $this->assertSame($idPraPertama, (int) $this->db->table('pra_pemenang')->where('peserta_id', $a)->get()->getRow()->id);
        $this->assertSame(1, $this->db->table('pra_pemenang')->where('peserta_id', $b)->where('ronde_id', null)->countAllResults());

        // D-06: semua admin yang sudah ada menjadi superadmin
        $this->assertSame(['superadmin', 'superadmin'], array_column($this->db->table('admin')->orderBy('id')->get()->getResultArray(), 'role'));
    }

    // --- D-04: FK tidak mengganggu hapus ronde / acara / reset ----------------

    public function testHapusRondeDanAcaraDenganPemenang(): void
    {
        $batal = $this->pemenang($this->peserta('A'), $this->ronde, ['dibatalkan' => 1, 'verified_by' => $this->admin]);

        // Ronde tanpa pemenang aktif boleh dihapus (Ronde::hapus); pemenang batal tetap ada
        $this->db->table('ronde')->where('id', $this->ronde)->update(['status' => 'closed']);
        $hasil = $this->sebagaiAdmin()->delete('ronde/hapus/' . $this->ronde);
        $this->assertTrue(json_decode($hasil->getJSON(), true)['success']);
        $row = $this->db->table('pemenang')->where('id', $batal)->get()->getRowArray();
        $this->assertNotNull($row);
        $this->assertNull($row['ronde_id']);

        // Admin dihapus → verified_by NULL
        $this->db->table('admin')->insert(['username' => 'sementara', 'password_hash' => 'x']);
        $sementara = (int) $this->db->insertID();
        $this->db->table('pemenang')->where('id', $batal)->update(['verified_by' => $sementara]);
        $this->db->table('admin')->where('id', $sementara)->delete();
        $this->assertNull($this->db->table('pemenang')->where('id', $batal)->get()->getRow()->verified_by);

        // Reset data per acara (pemenang → ... → ronde) & hapus acara (CASCADE) tetap jalan
        $this->db->table('ronde')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Sesi Lain']);
        $rondeLain = (int) $this->db->insertID();
        $this->db->table('hadiah')->insert(['acara_id' => $this->acaraLain, 'nama' => 'Kulkas']);
        $hadiahLain = (int) $this->db->insertID();
        $this->db->table('pemenang')->insert([
            'acara_id' => $this->acaraLain, 'peserta_id' => $this->peserta('L', $this->acaraLain), 'hadiah_id' => $hadiahLain,
            'ronde_id' => $rondeLain, 'verified_by' => $this->admin,
        ]);

        $this->pemenang($this->peserta('B'), null);
        (new ResetService($this->db))->run('data', $this->acara);
        $this->assertSame(0, $this->db->table('pemenang')->where('acara_id', $this->acara)->countAllResults());

        $this->db->table('acara')->where('id', $this->acaraLain)->delete();
        $this->assertSame(0, $this->db->table('pemenang')->countAllResults());
        $this->assertSame(0, $this->db->table('ronde')->where('acara_id', $this->acaraLain)->countAllResults());

        // Reset global (TRUNCATE, FK check mati)
        (new ResetService($this->db))->run('semua');
        $this->assertSame(1, $this->db->table('acara')->countAllResults());
    }

    public function testVerifikasiMenyimpanAdminIdInt(): void
    {
        $id = $this->pemenang($this->peserta('A'), $this->ronde);

        $hasil = $this->sebagaiAdmin()->post('pemenang/bulk-action', ['ids' => [$id], 'action' => 'verifikasi']);
        $this->assertTrue(json_decode($hasil->getJSON(), true)['success']);

        $row = $this->db->table('pemenang')->where('id', $id)->get()->getRowArray();
        $this->assertNotNull($row['verified_at']);
        $this->assertSame($this->admin, (int) $row['verified_by']);

        $this->expectException(DatabaseException::class); // FK: admin harus ada
        $this->db->table('pemenang')->where('id', $id)->update(['verified_by' => 99999]);
    }

    // --- D-05: pra-pemenang unik ---------------------------------------------

    public function testPraPemenangDuplikatDitolakRapi(): void
    {
        $a    = $this->peserta('A');
        $data = ['peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde, 'catatan' => 'x'];

        $pertama = $this->sebagaiAdmin()->post('pra-pemenang/simpan', $data);
        $pertama->assertRedirectTo(site_url('pra-pemenang'));
        $pertama->assertSessionHas('success');

        $kedua = $this->sebagaiAdmin()->post('pra-pemenang/simpan', $data);
        $kedua->assertRedirect();
        $kedua->assertSessionHas('warning', 'Pra-pemenang sudah ada untuk kombinasi ini');
        $this->assertSame(1, $this->db->table('pra_pemenang')->countAllResults());

        // Unique index menolak insert langsung (kode 1062)
        try {
            $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]);
            $this->fail('unique uq_pra_peserta_hadiah_ronde tidak aktif');
        } catch (DatabaseException $e) {
            $this->assertSame(PraPemenangModel::KODE_DUPLIKAT, $e->getCode());
        }

        // Permintaan bersamaan (lolos pengecekan, ditolak index) → null, bukan galat
        $balapan = new class () extends PraPemenangModel {
            public function sudahAda(int $pesertaId, int $hadiahId, ?int $rondeId): bool
            {
                return false;
            }
        };
        $this->assertNull($balapan->tambah($data));

        // ronde NULL: index membolehkan banyak NULL, aplikasi tetap menolak
        $model = model(PraPemenangModel::class);
        $this->assertIsInt($model->tambah(['peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => null]));
        $this->assertNull($model->tambah(['peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => null]));
        $this->assertSame(2, $this->db->table('pra_pemenang')->countAllResults());
    }

    public function testBatchAddMelewatiDuplikatDanPesertaTidakValid(): void
    {
        $a    = $this->peserta('A');
        $b    = $this->peserta('B');
        $lain = $this->peserta('Acara lain', $this->acaraLain);
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $a, 'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde]);

        $hasil = $this->sebagaiAdmin()->post('pra-pemenang/batch-add', [
            'hadiah_id' => $this->hadiah, 'ronde_id' => $this->ronde, 'peserta_ids' => [$a, $b, $b, $lain],
        ]);
        $json = json_decode($hasil->getJSON(), true);

        $this->assertTrue($json['success']);
        $this->assertSame(1, $json['added']);
        $this->assertSame(1, $json['skipped']);
        $this->assertSame(1, $json['invalid']);
        $this->assertSame([], $json['errors']);
        $this->assertStringContainsString('1 dilewati (sudah ada)', $json['message']);
        $this->assertSame(2, $this->db->table('pra_pemenang')->countAllResults());
        $this->assertSame(0, $this->db->table('pra_pemenang')->where('peserta_id', $lain)->countAllResults());
    }

    // --- D-06: role admin ----------------------------------------------------

    public function testRoleDisimpanDiSesiSetelahLogin(): void
    {
        $this->db->table('admin')->where('id', $this->admin)->update(['role' => 'superadmin']);

        $hasil = $this->withSession(['csrf_test_name' => self::TOKEN])
            ->withHeaders(['X-CSRF-TOKEN' => self::TOKEN])
            ->post('login', ['username' => 'pemilik', 'password' => 'rahasia123']);

        $hasil->assertSessionHas('isLoggedIn', true);
        $hasil->assertSessionHas('role', 'superadmin');
    }

    public function testAdminPasswordMengisiRole(): void
    {
        $this->db->table('admin')->where('id >', 0)->delete();

        command('admin:password pertama --password Rahasia12345');
        command('admin:password kedua --password Rahasia12345');
        command('admin:password ketiga --password Rahasia12345 --role superadmin');
        command('admin:password kedua --password Rahasia12345 --role superadmin');
        command('admin:password keempat --password Rahasia12345 --role raja');

        $role = array_column($this->db->table('admin')->orderBy('id')->get()->getResultArray(), 'role', 'username');
        $this->assertSame(['pertama' => 'superadmin', 'kedua' => 'superadmin', 'ketiga' => 'superadmin'], $role);
        $this->assertStringContainsString('Peran tidak dikenal', $this->getStreamFilterBuffer());
    }
}
