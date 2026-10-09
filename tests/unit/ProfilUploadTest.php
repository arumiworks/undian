<?php

use App\Services\ResetService;
use App\Services\UploadService;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * Profil unggahan setelah Batch R (R-24): latar hadiah memakai profil `latar`
 * (profil lama `hadiah_bg` dihapus), dan reset "semua" + --uploads ikut
 * mengosongkan folder setiap profil.
 *
 * @internal
 */
final class ProfilUploadTest extends CIUnitTestCase
{
    public function testProfilHadiahBgDihapus(): void
    {
        $this->assertArrayNotHasKey('hadiah_bg', UploadService::PROFIL);
        $this->assertArrayHasKey('latar', UploadService::PROFIL);

        $this->expectException(InvalidArgumentException::class);
        (new UploadService())->aturan('background', 'hadiah_bg');
    }

    public function testProfilYangMasihDipakaiTetapAda(): void
    {
        foreach (['latar', 'hadiah', 'template', 'template_bg', 'kotak', 'avatar'] as $profil) {
            $this->assertArrayHasKey($profil, UploadService::PROFIL, $profil);
            $this->assertArrayHasKey('background', (new UploadService())->aturan('background', $profil));
        }
    }

    public function testResetUploadMencakupSemuaFolderProfil(): void
    {
        foreach (UploadService::PROFIL as $nama => $p) {
            $this->assertContains($p['folder'], ResetService::UPLOAD_DIRS, "folder profil {$nama}");
        }
        // Berkas lama hasil profil hadiah_bg masih bisa ada di DB/disk
        $this->assertContains('hadiah_bg', ResetService::UPLOAD_DIRS);
    }

    public function testUkuranGambarJudul(): void
    {
        $this->assertSame('ok', UploadService::periksaJudul(2400, 600)['status']);
        $this->assertSame('kecil', UploadService::periksaJudul(800, 200)['status'], 'lebar < 1200 px: diterima dengan peringatan');
        $this->assertSame('rasio', UploadService::periksaJudul(800, 800)['status'], 'gambar persegi ditolak');
        $this->assertSame('rasio', UploadService::periksaJudul(4000, 300)['status'], 'lebih dari 10:1 ditolak');
        $this->assertStringContainsString('2400×600', (string) UploadService::periksaJudul(800, 800)['pesan']);
        $this->assertArrayHasKey('judul_gambar', (new UploadService())->aturanJudul('judul_gambar'));
    }
}
