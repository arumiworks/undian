<?php

use App\Models\AcaraModel;
use App\Models\PresetModel;
use App\Services\SiaranService;
use App\Services\UploadService;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * Ukuran latar layar yang disarankan & cek rasio gambar latar (R-21), urutan latar (K-19).
 *
 * @internal
 */
final class UkuranLatarTest extends CIUnitTestCase
{
    public function testVideotronDariUkuranFisikDanPixelPitch(): void
    {
        // Contoh Dokumen 5 §4 R-21: videotron 8×3 m P3.91 → 2046×767
        $saran = AcaraModel::ukuranLatarDisarankan([
            'layar_rasio' => 'custom', 'layar_lebar_m' => 8, 'layar_tinggi_m' => 3, 'pixel_pitch_mm' => 3.91,
        ]);

        $this->assertSame([2046, 767], $saran['disarankan']);
        $this->assertSame([2046, 767], $saran['minimal']);
        $this->assertSame('fisik', $saran['sumber']);
        $this->assertSame('8:3', $saran['label']);
    }

    public function testResolusiPikselAcaraDipakaiTepat(): void
    {
        $saran = AcaraModel::ukuranLatarDisarankan([
            'layar_rasio_w' => 8, 'layar_rasio_h' => 3, 'layar_lebar_px' => 2046, 'layar_tinggi_px' => 767,
            'layar_lebar_m' => 8, 'layar_tinggi_m' => 3, 'pixel_pitch_mm' => 3.91,
        ]);

        $this->assertSame([2046, 767], $saran['disarankan']);
        $this->assertSame('piksel', $saran['sumber']);
    }

    public function testResolusiBedaRasioDiabaikanPakaiTabelRasio(): void
    {
        // Rasio panggung 16:9 tetapi resolusi 1024×768 (4:3) → saran dari rasio panggung
        $saran = AcaraModel::ukuranLatarDisarankan(['layar_rasio_w' => 16, 'layar_rasio_h' => 9, 'layar_lebar_px' => 1024, 'layar_tinggi_px' => 768]);

        $this->assertSame('rasio', $saran['sumber']);
        $this->assertSame([1920, 1080], $saran['minimal']);
        $this->assertSame([3840, 2160], $saran['disarankan']);
    }

    public function testTabelRasioDokumen(): void
    {
        $harapan = [
            '16:9'  => [[1920, 1080], [3840, 2160]],
            '16:10' => [[1728, 1080], [3840, 2400]],
            '4:3'   => [[1440, 1080], [2880, 2160]],
            '21:9'  => [[2520, 1080], [5040, 2160]],
            '2:1'   => [[2160, 1080], [4320, 2160]],
            '3:1'   => [[3240, 1080], [6480, 2160]],
            '32:9'  => [[3840, 1080], [7680, 2160]],
            '4:1'   => [[4320, 1080], [8640, 2160]],
            '1:1'   => [[1080, 1080], [2160, 2160]],
            '9:16'  => [[1080, 1920], [2160, 3840]],
        ];

        foreach ($harapan as $kode => [$min, $sar]) {
            [$w, $h] = AcaraModel::RASIO[$kode];
            $saran   = AcaraModel::ukuranLatarDisarankan(['layar_rasio_w' => $w, 'layar_rasio_h' => $h]);
            $this->assertSame($min, $saran['minimal'], $kode);
            $this->assertSame($sar, $saran['disarankan'], $kode);
            $this->assertSame($kode, $saran['label']);
        }

        // Rasio lain: rumus sisi pendek 1080, ×2
        $saran = AcaraModel::ukuranLatarDisarankan(['layar_rasio_w' => 5, 'layar_rasio_h' => 2]);
        $this->assertSame([2700, 1080], $saran['minimal']);
        $this->assertSame([5400, 2160], $saran['disarankan']);

        // Tanpa acara → 16:9
        $this->assertSame([3840, 2160], AcaraModel::ukuranLatarDisarankan(null)['disarankan']);
    }

    public function testPeriksaLatar(): void
    {
        $saran = AcaraModel::ukuranLatarDisarankan(['layar_rasio_w' => 3, 'layar_rasio_h' => 1]);

        $this->assertSame(
            ['status' => 'rasio', 'pesan' => 'Gambar 1920×1080 (16:9) tidak cocok untuk layar 3:1. Gunakan 3240×1080 px atau lebih besar (disarankan 6480×2160 px).'],
            UploadService::periksaLatar(1920, 1080, $saran),
        );
        $this->assertSame(['status' => 'ok', 'pesan' => null], UploadService::periksaLatar(6480, 2160, $saran));
        $this->assertSame(['status' => 'ok', 'pesan' => null], UploadService::periksaLatar(3240, 1080, $saran));
        // Dalam toleransi 3 %
        $this->assertSame('ok', UploadService::periksaLatar(3300, 1080, $saran)['status']);
        $this->assertSame('rasio', UploadService::periksaLatar(3400, 1080, $saran)['status']);

        $kecil = UploadService::periksaLatar(1500, 500, $saran);
        $this->assertSame('kecil', $kecil['status']);
        $this->assertSame('Latar 1500×500 px lebih kecil dari minimal 3240×1080 px untuk layar 3:1 — gambar akan tampak buram. Disarankan 6480×2160 px.', $kecil['pesan']);

        $this->assertSame('rasio', UploadService::periksaLatar(0, 0, $saran)['status']);
    }

    public function testUrutanLatarHadiahLaluAcara(): void
    {
        $acara = ['bg_layar_url' => 'uploads/latar/acara.jpg'];

        $this->assertSame('uploads/latar/hadiah.jpg', AcaraModel::latarLayar(['bg_image_url' => 'uploads/latar/hadiah.jpg'], $acara));
        $this->assertSame('uploads/latar/acara.jpg', AcaraModel::latarLayar(['bg_image_url' => ''], $acara));
        $this->assertSame('uploads/latar/acara.jpg', AcaraModel::latarLayar(null, $acara));
        $this->assertNull(AcaraModel::latarLayar(['bg_image_url' => null], ['bg_layar_url' => null]));
        $this->assertNull(AcaraModel::latarLayar(null, null));
    }

    public function testProfilLatarDanOpsiBgDim(): void
    {
        $p = UploadService::PROFIL['latar'];
        $this->assertSame(['latar', 51200, 16384], [$p['folder'], $p['max_kb'], $p['max_px']]);
        $this->assertSame('int:0:80', PresetModel::OPSI_UI['scene.bgDim']);

        $model = new PresetModel();
        $this->assertSame(30, $model->getDefaultConfig()['scene']['bgDim']);
        $this->assertSame(80, PresetModel::rapikanConfig(['scene' => ['bgDim' => 80]], $model->getDefaultConfig())['scene']['bgDim']);
        $this->assertSame(30, PresetModel::rapikanConfig(['scene' => ['bgDim' => 95]], $model->getDefaultConfig())['scene']['bgDim'], 'di luar rentang diabaikan');

        $this->assertSame(30, SiaranService::configTampilan([])['redup']);
        $this->assertSame(0, SiaranService::configTampilan(['scene' => ['bgDim' => 0]])['redup']);
        $this->assertSame(80, SiaranService::configTampilan(['scene' => ['bgDim' => 200]])['redup']);
    }
}
