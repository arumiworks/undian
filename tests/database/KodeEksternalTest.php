<?php

use App\Database\Migrations\FormatTampilTanpaKodeEksternal;
use App\Services\ImportPesertaService;
use CodeIgniter\Config\Services;
use CodeIgniter\HTTP\DownloadResponse;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use Config\Database;
use Tests\Support\ButuhMysql;

/**
 * Batch R, R-02: kode eksternal peserta tidak lagi tampil di export pemenang
 * & pra-pemenang (diganti kupon undian), tidak dipakai format tampil, dan
 * preset lama `displayFormat = external` dimigrasi ke `nama` (migrasi
 * 000011, idempoten). Kolom DB `peserta.external_code` tetap ada (K-21).
 *
 * @internal
 */
final class KodeEksternalTest extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    private int $acara;
    private int $hadiah;
    private string $dir;

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::resetSingle('security');

        $this->db->table('admin')->insert(['username' => 'admin', 'password_hash' => 'x', 'nama' => 'Operator']);
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'TV', 'jumlah_default' => 3]);
        $this->hadiah = (int) $this->db->insertID();

        // Peserta lama yang masih punya kode eksternal di DB
        $this->db->table('peserta')->insert([
            'acara_id' => $this->acara, 'nama' => 'Andi Lama', 'kontak' => '0811', 'kupon_undian' => 'KPN-1', 'external_code' => 'EXTLAMA1', 'aktif' => 1,
        ]);
        $peserta = (int) $this->db->insertID();
        $this->db->table('pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $peserta, 'hadiah_id' => $this->hadiah, 'display_token' => 'TOK-1']);
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $peserta, 'hadiah_id' => $this->hadiah]);

        session()->set('acara_id', $this->acara);
        $this->dir = sys_get_temp_dir() . '/undian_test_' . bin2hex(random_bytes(4));
        mkdir($this->dir);
    }

    protected function tearDown(): void
    {
        parent::tearDown();

        if (isset($this->dir) && is_dir($this->dir)) {
            array_map('unlink', glob($this->dir . '/*') ?: []);
            rmdir($this->dir);
        }
        session()->remove('acara_id');
    }

    /**
     * Baris sheet pertama berkas unduhan.
     *
     * @return list<list<mixed>>
     */
    private function unduh(string $uri): array
    {
        $result = $this->withSession(['isLoggedIn' => true, 'admin_id' => 1, 'nama' => 'Operator', 'role' => 'superadmin', 'last_activity' => time(), 'acara_id' => $this->acara])
            ->get($uri);
        $result->assertStatus(200);

        $response = $result->response();
        $this->assertInstanceOf(DownloadResponse::class, $response);
        ob_start();
        $response->sendBody();
        $path = $this->dir . '/php' . bin2hex(random_bytes(3));
        file_put_contents($path, (string) ob_get_clean());

        return (new ImportPesertaService())->baca($path);
    }

    /**
     * @param list<list<mixed>> $rows
     */
    private function teks(array $rows): string
    {
        return implode('|', array_map(static fn (array $r): string => implode('|', array_map('strval', $r)), $rows));
    }

    public function testExportPemenangTanpaKodeEksternal(): void
    {
        foreach (['pemenang/export-csv', 'pemenang/export-excel'] as $uri) {
            $isi = $this->teks($this->unduh($uri));

            $this->assertStringContainsString('Andi Lama', $isi, $uri);
            $this->assertStringContainsString('Kupon Undian', $isi, $uri);
            $this->assertStringContainsString('KPN-1', $isi, $uri);
            $this->assertStringNotContainsStringIgnoringCase('external', $isi, $uri);
            $this->assertStringNotContainsString('EXTLAMA1', $isi, $uri);
        }
    }

    public function testExportPraPemenangTanpaKodeEksternal(): void
    {
        $isi = $this->teks($this->unduh('pra-pemenang/export-excel'));

        $this->assertStringContainsString('Andi Lama', $isi);
        $this->assertStringContainsString('KPN-1', $isi);
        $this->assertStringNotContainsStringIgnoringCase('external', $isi);
        $this->assertStringNotContainsString('EXTLAMA1', $isi);
    }

    public function testDataKartuHasilMemakaiKupon(): void
    {
        $this->db->table('peserta')->where('nama', 'Andi Lama')->update(['kupon_undian' => null]);

        $json = json_decode($this->withSession(['isLoggedIn' => true, 'admin_id' => 1, 'last_activity' => time(), 'acara_id' => $this->acara])
            ->get('pemenang/hasil/' . $this->hadiah)->getJSON(), true);

        $this->assertSame('', $json['pemenang'][0]['kupon'], 'tidak lagi jatuh ke kode eksternal');
    }

    public function testSampelAnimasiFormatLamaExternalMenampilkanNama(): void
    {
        $hadiah = service('undian')->hadiah($this->hadiah, $this->acara);
        $this->db->table('peserta')->insert(['acara_id' => $this->acara, 'nama' => 'Budi Baru', 'kupon_undian' => 'KPN-2', 'aktif' => 1]);

        $this->assertSame(['Budi Baru'], service('undian')->sampelAnimasi($hadiah, 'external'));
    }

    public function testMigrasiPresetExternalMenjadiNama(): void
    {
        $config = ['typography' => ['displayFormat' => 'external', 'slotFont' => 'Inter'], 'scene' => ['theme' => 'gold']];
        $this->db->table('presets')->insert(['name' => 'Lama', 'slug' => 'lama', 'config' => json_encode($config)]);
        $lama = (int) $this->db->insertID();
        $this->db->table('presets')->insert(['name' => 'Kupon', 'slug' => 'kupon', 'config' => json_encode(['typography' => ['displayFormat' => 'kupon']])]);
        $kupon = (int) $this->db->insertID();
        $this->db->table('presets')->insert(['name' => 'Rusak', 'slug' => 'rusak', 'config' => '{"external": true}']);

        $migrasi = new FormatTampilTanpaKodeEksternal(Database::forge($this->DBGroup));
        $migrasi->up();
        $migrasi->up(); // idempoten

        $baca = fn (int $id): array => json_decode((string) $this->db->table('presets')->where('id', $id)->get()->getRow()->config, true);

        $this->assertSame('nama', $baca($lama)['typography']['displayFormat']);
        $this->assertSame('Inter', $baca($lama)['typography']['slotFont'], 'kunci lain tidak berubah');
        $this->assertSame('gold', $baca($lama)['scene']['theme']);
        $this->assertSame('kupon', $baca($kupon)['typography']['displayFormat']);
        $this->assertSame('{"external": true}', $this->db->table('presets')->where('name', 'Rusak')->get()->getRow()->config);
        $this->assertTrue($this->db->fieldExists('external_code', 'peserta'), 'kolom DB disimpan dulu (K-21)');
    }
}
