<?php

use App\Services\UploadService;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * @internal
 */
final class UploadServiceTest extends CIUnitTestCase
{
    private string $root;

    protected function setUp(): void
    {
        parent::setUp();

        $this->root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'undian_upload_' . bin2hex(random_bytes(4));
        mkdir($this->root . '/hadiah', 0777, true);
        file_put_contents($this->root . '/hadiah/a.jpg', 'x');
        file_put_contents($this->root . '/../undian_rahasia_' . basename($this->root) . '.txt', 'x');
    }

    protected function tearDown(): void
    {
        @unlink($this->root . '/hadiah/a.jpg');
        @rmdir($this->root . '/hadiah');
        @rmdir($this->root);
        @unlink($this->root . '/../undian_rahasia_' . basename($this->root) . '.txt');

        parent::tearDown();
    }

    public function testAturanMemuatSemuaPemeriksaan(): void
    {
        $aturan = (new UploadService())->aturan('gambar', 'hadiah');
        $rules  = $aturan['gambar']['rules'];

        foreach (['uploaded[gambar]', 'max_size[gambar,20480]', 'is_image[gambar]', 'mime_in[gambar,image/jpeg,image/png]', 'ext_in[gambar,', 'max_dims[gambar,'] as $bagian) {
            $this->assertStringContainsString($bagian, $rules);
        }
        $this->assertStringNotContainsString('permit_empty', $rules);
        $this->assertStringNotContainsString('if_exist', $rules);
        $this->assertSame('Ukuran Gambar maksimal 20 MB.', $aturan['gambar']['errors']['max_size']);
    }

    public function testSemuaProfilPunyaAturan(): void
    {
        foreach (array_keys(UploadService::PROFIL) as $profil) {
            $this->assertArrayHasKey('f', (new UploadService())->aturan('f', $profil), $profil);
        }
    }

    public function testProfilTidakDikenal(): void
    {
        $this->expectException(InvalidArgumentException::class);
        (new UploadService())->aturan('f', 'tidak_ada');
    }

    public function testPathDariUrlHanyaDiDalamFolderUpload(): void
    {
        $svc = new UploadService($this->root);

        $this->assertSame(realpath($this->root . '/hadiah/a.jpg'), $svc->pathDariUrl('http://undian.test/uploads/hadiah/a.jpg'));
        // base URL lama/berbeda tetap dikenali
        $this->assertSame(realpath($this->root . '/hadiah/a.jpg'), $svc->pathDariUrl('http://192.168.1.5/undian/public/uploads/hadiah/a.jpg'));
        $this->assertSame(realpath($this->root . '/hadiah/a.jpg'), $svc->pathDariUrl('uploads/hadiah/a.jpg'));

        $this->assertNull($svc->pathDariUrl(null));
        $this->assertNull($svc->pathDariUrl(''));
        $this->assertNull($svc->pathDariUrl('http://undian.test/assets/logo/logo.png'));
        $this->assertNull($svc->pathDariUrl('http://undian.test/uploads/hadiah/tidak-ada.jpg'));
        $this->assertNull($svc->pathDariUrl('http://undian.test/uploads/../undian_rahasia_' . basename($this->root) . '.txt'));
        $this->assertNull($svc->pathDariUrl('http://undian.test/uploads/%2e%2e/undian_rahasia_' . basename($this->root) . '.txt'));
        $this->assertNull($svc->pathDariUrl('http://undian.test/uploads/hadiah'));
    }

    public function testHapus(): void
    {
        $svc = new UploadService($this->root);

        $this->assertFalse($svc->hapus('http://undian.test/uploads/../undian_rahasia_' . basename($this->root) . '.txt'));
        $this->assertFileExists($this->root . '/../undian_rahasia_' . basename($this->root) . '.txt');

        $this->assertTrue($svc->hapus('http://undian.test/uploads/hadiah/a.jpg'));
        $this->assertFileDoesNotExist($this->root . '/hadiah/a.jpg');
        $this->assertFalse($svc->hapus('http://undian.test/uploads/hadiah/a.jpg'));
    }

    public function testRelatifkan(): void
    {
        $this->assertSame('uploads/hadiah/a.jpg', UploadService::relatifkan('uploads/hadiah/a.jpg'));
        $this->assertSame('uploads/hadiah/a.jpg', UploadService::relatifkan('http://localhost/undian/public/uploads/hadiah/a.jpg'));
        $this->assertSame('uploads/avatars/b.png', UploadService::relatifkan('https://192.168.1.5/uploads/avatars/b.png?t=1'));
        $this->assertSame('uploads/hadiah/a.jpg', UploadService::relatifkan('/undian/public/uploads/hadiah/a.jpg'));
        // Bukan berkas upload → apa adanya
        $this->assertSame('http://undian.test/assets/logo.png', UploadService::relatifkan('http://undian.test/assets/logo.png'));
        $this->assertNull(UploadService::relatifkan(null));
        $this->assertNull(UploadService::relatifkan('  '));
    }

    public function testUploadUrlMemakaiBaseUrlSaatIni(): void
    {
        helper('upload');

        $this->assertSame(base_url('uploads/hadiah/a.jpg'), upload_url('uploads/hadiah/a.jpg'));
        // URL absolut lama dari host lain ikut diarahkan ke host sekarang
        $this->assertSame(base_url('uploads/hadiah/a.jpg'), upload_url('http://localhost/undian/public/uploads/hadiah/a.jpg'));
        $this->assertSame('', upload_url(null));
        $this->assertSame('', upload_url(''));
    }
}
