<?php

use CodeIgniter\Config\Services;
use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\HTTP\DownloadResponse;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use Tests\Support\ButuhMysql;

/**
 * Export Excel lewat EksporExcelService: kontak & kupon tetap teks (0 di depan tidak
 * hilang), waktu = tanggal Excel asli, lembar ringkasan & per hadiah, filter
 * pra-pemenang "Belum ditentukan" (`__belum__`), dan export CSV sudah dihapus.
 *
 * @internal
 */
final class EksporExcelTest extends CIUnitTestCase
{
    use ButuhMysql;
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    private int $acara;
    private string $dir;

    protected function setUp(): void
    {
        $this->butuhMysql();

        parent::setUp();

        Services::resetSingle('security');

        $this->db->table('admin')->insert(['username' => 'admin', 'password_hash' => 'x', 'nama' => 'Operator']);
        $this->acara = (int) $this->db->table('acara')->select('id')->get()->getRow()->id;
        $this->db->table('acara')->where('id', $this->acara)->update(['nama' => 'Gebyar Ekspor']);

        $this->db->table('hadiah')->insert(['acara_id' => $this->acara, 'nama' => 'Kulkas: 2 Pintu', 'jumlah_default' => 3, 'urutan_display' => 1]);
        $hadiah = (int) $this->db->insertID();
        $this->db->table('peserta')->insert([
            'acara_id' => $this->acara, 'nama' => 'Budi Nol', 'kontak' => '081234567890', 'kupon_undian' => '000123', 'aktif' => 1,
        ]);
        $peserta = (int) $this->db->insertID();
        $this->db->table('pemenang')->insert([
            'acara_id' => $this->acara, 'peserta_id' => $peserta, 'hadiah_id' => $hadiah, 'display_token' => 'T1', 'created_at' => '2026-10-09 14:05:00',
        ]);
        $this->db->table('pra_pemenang')->insert(['acara_id' => $this->acara, 'peserta_id' => $peserta, 'hadiah_id' => $hadiah, 'ronde_id' => null]);

        $this->dir = sys_get_temp_dir() . '/undian_xlsx_' . bin2hex(random_bytes(4));
        mkdir($this->dir);
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        array_map('unlink', glob($this->dir . '/*') ?: []);
        @rmdir($this->dir);
    }

    private function sesi(): array
    {
        return ['isLoggedIn' => true, 'admin_id' => 1, 'nama' => 'Operator', 'role' => 'superadmin', 'last_activity' => time(), 'acara_id' => $this->acara];
    }

    private function unduh(string $uri): Spreadsheet
    {
        $result = $this->withSession($this->sesi())->get($uri);
        $result->assertStatus(200);
        $response = $result->response();
        $this->assertInstanceOf(DownloadResponse::class, $response);

        ob_start();
        $response->sendBody();
        $path = $this->dir . '/x' . bin2hex(random_bytes(3)) . '.xlsx';
        file_put_contents($path, (string) ob_get_clean());

        return IOFactory::load($path);
    }

    /**
     * Sel pertama di lembar yang nilainya sama dengan $teks.
     */
    private function cari(Spreadsheet $ss, string $lembar, string $teks): ?string
    {
        foreach ($ss->getSheetByNameOrThrow($lembar)->getRowIterator() as $row) {
            foreach ($row->getCellIterator() as $cell) {
                if ((string) $cell->getValue() === $teks) {
                    return $cell->getCoordinate();
                }
            }
        }

        return null;
    }

    public function testPemenangKontakTeksWaktuTanggalDanLembar(): void
    {
        $ss = $this->unduh('pemenang/export-excel');

        $this->assertSame(['Semua Pemenang', 'Ringkasan', 'Kulkas 2 Pintu'], $ss->getSheetNames(), 'nama lembar hadiah dibersihkan dari ":"');
        $sheet = $ss->getSheetByNameOrThrow('Semua Pemenang');
        $this->assertStringContainsString('GEBYAR EKSPOR', (string) $sheet->getCell('A1')->getValue(), 'judul memakai nama acara, bukan teks tetap');

        $kontak = $this->cari($ss, 'Semua Pemenang', '081234567890');
        $this->assertNotNull($kontak, 'nomor HP utuh dengan 0 di depan');
        $this->assertSame(DataType::TYPE_STRING, $sheet->getCell($kontak)->getDataType());
        $this->assertNotNull($this->cari($ss, 'Semua Pemenang', '000123'), 'kupon angka tetap teks');

        // Kolom "Waktu Menang" = tanggal Excel asli
        $judul           = $this->cari($ss, 'Semua Pemenang', 'Waktu Menang');
        [$kolom, $baris] = [preg_replace('/\d+/', '', $judul), (int) preg_replace('/\D+/', '', $judul) + 1];
        $sel             = $sheet->getCell($kolom . $baris);
        $this->assertSame(DataType::TYPE_NUMERIC, $sel->getDataType());
        $this->assertSame('09/10/2026 14:05', $sel->getFormattedValue());
        $this->assertNotNull($sheet->getAutoFilter()->getRange(), 'filter otomatis');
        $this->assertSame('A' . ($baris), $sheet->getFreezePane(), 'judul kolom dibekukan');
    }

    public function testExportCsvDihapus(): void
    {
        $this->expectException(PageNotFoundException::class);
        $this->withSession($this->sesi())->get('pemenang/export-csv');
    }

    public function testPraPemenangFilterBelumDitentukan(): void
    {
        $ss = $this->unduh('pra-pemenang/export-excel?ronde=__belum__');

        $this->assertNotNull($this->cari($ss, 'Pra-Pemenang', 'Budi Nol'), 'pra-pemenang tanpa ronde ikut terekspor');
        $this->assertNotNull($this->cari($ss, 'Pra-Pemenang', 'Semua ronde'));
        $this->assertContains('Ringkasan', $ss->getSheetNames());
    }

    public function testPesertaKontakTeks(): void
    {
        $ss = $this->unduh('peserta/export');

        $this->assertNotNull($this->cari($ss, 'Peserta', '081234567890'));
        $this->assertNotNull($this->cari($ss, 'Peserta', '000123'));
    }
}
