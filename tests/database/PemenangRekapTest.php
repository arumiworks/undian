<?php

use App\Services\RekapHasilService;
use CodeIgniter\Config\Services;
use CodeIgniter\HTTP\DownloadResponse;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use Tests\Support\ButuhMysql;

/**
 * Backlog: export PDF pemenang (dompdf) & data kartu hasil PNG per hadiah —
 * hanya pemenang aktif acara aktif, filter export berlaku, kontak disamarkan.
 * Butuh MySQL/MariaDB — lihat UndianServiceTest.
 *
 * @internal
 */
final class PemenangRekapTest extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    private int $acara;
    private int $acaraLain;
    private int $tv;
    private int $kulkas;
    private int $hadiahLain;

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::resetSingle('security');
        // PDF tanpa kompresi agar teks (UTF-16BE) bisa dicari di isi berkas
        Services::injectMock('rekapHasil', new RekapHasilService(false));

        $this->db->table('admin')->insert(['username' => 'admin', 'password_hash' => 'x', 'nama' => 'Operator']);
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->where('id', $this->acara)->update([
            'nama' => 'Gebyar Rekap', 'tempat' => 'Balai Kota', 'kota' => 'Solo', 'tanggal_mulai' => '2026-10-08', 'tanggal_selesai' => '2026-10-09',
        ]);
        $this->db->table('acara')->insert(['nama' => 'Acara Lain', 'layar_rasio' => '16:9', 'layar_rasio_w' => 16, 'layar_rasio_h' => 9]);
        $this->acaraLain = (int) $this->db->insertID();

        $this->tv         = $this->hadiah($this->acara, 'Televisi', 2);
        $this->kulkas     = $this->hadiah($this->acara, 'Kulkas', 1);
        $this->hadiahLain = $this->hadiah($this->acaraLain, 'Sepeda', 1);

        $this->menang($this->acara, $this->tv, 'Andiwinata', '081234567890', 'KPN-0001');
        $this->menang($this->acara, $this->tv, 'Batalwati', '081200000000', 'KPN-0002', true);
        $this->menang($this->acara, $this->kulkas, 'Kulkasiana', 'kulkas@contoh.com', 'KPN-0003');
        $this->menang($this->acaraLain, $this->hadiahLain, 'Lainsinta', '089999999999', 'KPN-0004');
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        Services::resetSingle('rekapHasil');
        session()->destroy();
    }

    private function hadiah(int $acara, string $nama, int $urutan): int
    {
        $this->db->table('hadiah')->insert(['acara_id' => $acara, 'nama' => $nama, 'jumlah_default' => 5, 'urutan_display' => $urutan]);

        return (int) $this->db->insertID();
    }

    private function menang(int $acara, int $hadiah, string $nama, string $kontak, string $kupon, bool $batal = false): void
    {
        $this->db->table('peserta')->insert(['acara_id' => $acara, 'nama' => $nama, 'kontak' => $kontak, 'kupon_undian' => $kupon, 'aktif' => 1]);
        $this->db->table('pemenang')->insert([
            'acara_id'      => $acara, 'peserta_id' => (int) $this->db->insertID(), 'hadiah_id' => $hadiah,
            'display_token' => bin2hex(random_bytes(4)), 'dibatalkan' => $batal ? 1 : 0,
        ]);
    }

    private function sesi(): array
    {
        return ['isLoggedIn' => true, 'admin_id' => 1, 'nama' => 'Operator', 'last_activity' => time(), 'acara_id' => $this->acara];
    }

    /**
     * @return array{0: string, 1: string} [Content-Type, isi PDF]
     */
    private function pdf(string $query = ''): array
    {
        $result = $this->withSession($this->sesi())->get('pemenang/export-pdf' . $query);
        $result->assertStatus(200); // isi DownloadResponse baru ada saat sendBody()

        $response = $result->response();
        $this->assertInstanceOf(DownloadResponse::class, $response);
        $response->buildHeaders();

        ob_start();
        $response->sendBody();

        return [$response->getHeaderLine('Content-Type'), (string) ob_get_clean()];
    }

    private static function teks(string $teks): string
    {
        return mb_convert_encoding($teks, 'UTF-16BE', 'UTF-8');
    }

    public function testExportPdfHanyaPemenangAktifAcaraAktif(): void
    {
        [$tipe, $isi] = $this->pdf();

        $this->assertStringStartsWith('application/pdf', $tipe);
        $this->assertStringStartsWith('%PDF', $isi);
        $this->assertStringContainsString(self::teks('Gebyar Rekap'), $isi, 'kop: nama acara aktif');
        $this->assertStringContainsString(self::teks('Andiwinata'), $isi);
        $this->assertStringContainsString(self::teks('Kulkasiana'), $isi);
        $this->assertStringContainsString(self::teks('KPN-0001'), $isi);
        $this->assertStringNotContainsString(self::teks('Batalwati'), $isi, 'pemenang dibatalkan tidak dicantumkan');
        $this->assertStringNotContainsString(self::teks('Lainsinta'), $isi, 'pemenang acara lain tidak dicantumkan');

        // Kontak disamarkan secara default
        $this->assertStringContainsString(self::teks('0812****890'), $isi);
        $this->assertStringNotContainsString(self::teks('081234567890'), $isi);

        // Urutan hadiah: Kulkas (urutan 1) sebelum Televisi (urutan 2)
        $this->assertLessThan(strpos($isi, self::teks('Andiwinata')), strpos($isi, self::teks('Kulkasiana')));

        $audit = $this->db->table('audit_log')->where('aksi', 'EXPORT_PEMENANG_PDF')->get()->getRow();
        $this->assertSame(2, json_decode($audit->detail, true)['total_records']);
    }

    public function testExportPdfFilterHadiahDanKontakLengkap(): void
    {
        [, $isi] = $this->pdf('?hadiah=' . $this->kulkas . '&kontak=1');

        $this->assertStringContainsString(self::teks('Kulkasiana'), $isi);
        $this->assertStringNotContainsString(self::teks('Andiwinata'), $isi, 'filter hadiah berlaku');
        $this->assertStringContainsString(self::teks('kulkas@contoh.com'), $isi, '?kontak=1 menampilkan kontak lengkap');

        // Filter hadiah milik acara lain → tidak ada pemenang (bukan bocor)
        [, $isi] = $this->pdf('?hadiah=' . $this->hadiahLain);
        $this->assertStringNotContainsString(self::teks('Lainsinta'), $isi);
        $this->assertStringContainsString(self::teks('Belum ada pemenang'), $isi);
    }

    public function testDataKartuHasilHanyaAcaraAktif(): void
    {
        $result = $this->withSession($this->sesi())->get('pemenang/hasil/' . $this->tv);
        $result->assertOK();
        $data = json_decode($result->getJSON(), true);

        $this->assertTrue($data['success']);
        $this->assertSame('Gebyar Rekap', $data['acara']['nama']);
        $this->assertSame('Balai Kota, Solo · 8–9 Oktober 2026', $data['acara']['keterangan']);
        $this->assertSame('Televisi', $data['hadiah']['nama']);
        $this->assertSame([['nama' => 'Andiwinata', 'kupon' => 'KPN-0001', 'ronde' => '']], $data['pemenang'], 'hanya pemenang aktif, tanpa kontak');
        $this->assertStringNotContainsString('0812', $result->getJSON());

        // Hadiah acara lain tidak bisa dibuka dari acara aktif
        $lain = $this->withSession($this->sesi())->get('pemenang/hasil/' . $this->hadiahLain);
        $lain->assertStatus(404);
        $this->assertFalse(json_decode($lain->getJSON(), true)['success']);
    }

    public function testHalamanPemenangMenampilkanRekamanHasil(): void
    {
        $result = $this->withSession($this->sesi())->get('pemenang');
        $result->assertSee('Rekaman Hasil per Hadiah');
        $result->assertSee('pemenang/hasil/' . $this->tv);
        $result->assertSee('pemenang/hasil/' . $this->kulkas);
        $result->assertDontSee('pemenang/hasil/' . $this->hadiahLain);
    }
}
