<?php

use App\Models\PresetModel;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * PresetModel::rapikanConfig — hanya opsi UI yang sah yang masuk ke config.
 *
 * @internal
 */
final class PresetConfigTest extends CIUnitTestCase
{
    /**
     * @var list<string> berkas uploads/kotak/ buatan test
     */
    private array $berkas = [];

    protected function tearDown(): void
    {
        foreach ($this->berkas as $path) {
            @unlink(FCPATH . $path);
        }
        parent::tearDown();
    }

    private function dasar(): array
    {
        return (new ReflectionClass(PresetModel::class))->newInstanceWithoutConstructor()->getDefaultConfig();
    }

    /**
     * Berkas gambar kotak tiruan di public/uploads/kotak/ (dihapus di tearDown).
     */
    private function berkasKotak(): string
    {
        $dir = FCPATH . 'uploads' . DIRECTORY_SEPARATOR . 'kotak';
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $path = 'uploads/kotak/test' . bin2hex(random_bytes(6)) . '.png';
        file_put_contents(FCPATH . $path, 'x');
        $this->berkas[] = $path;

        return $path;
    }

    public function testNilaiSahDiterapkan(): void
    {
        $hasil = PresetModel::rapikanConfig([
            'scene'      => ['rays' => false, 'intensity' => 1.25],
            'typography' => ['slotFont' => 'Orbitron', 'displayFormat' => 'kupon'],
            'animation'  => ['particleEffect' => 'none', 'countdownEnabled' => false, 'textEffect' => 'shine'],
            'layout'     => ['sizeMode' => 'manual', 'gridCols' => '4', 'boxAspect' => 2.5, 'boxW' => 720, 'boxH' => '160', 'gapX' => 0, 'gapY' => 40.4],
            'box'        => ['bgType' => 'gambar', 'bgColor' => '#FFEEDD', 'textColor' => '#000000', 'winnerColor' => '#b45309', 'radius' => 0],
            'sound'      => ['enabled' => true, 'volume' => 35],
        ], $this->dasar());

        $this->assertFalse($hasil['scene']['rays']);
        $this->assertSame(1.25, $hasil['scene']['intensity']);
        $this->assertSame('Orbitron', $hasil['typography']['slotFont']);
        $this->assertSame('kupon', $hasil['typography']['displayFormat']);
        $this->assertSame('none', $hasil['animation']['particleEffect']);
        $this->assertFalse($hasil['animation']['countdownEnabled']);
        $this->assertSame('shine', $hasil['animation']['textEffect']);
        $this->assertSame('manual', $hasil['layout']['sizeMode']);
        $this->assertSame(4, $hasil['layout']['gridCols']);
        $this->assertSame(2.5, $hasil['layout']['boxAspect']);
        $this->assertSame(720, $hasil['layout']['boxW']);
        $this->assertSame(160, $hasil['layout']['boxH']);
        $this->assertSame(0, $hasil['layout']['gapX']);
        $this->assertSame(40, $hasil['layout']['gapY']);
        $this->assertSame('gambar', $hasil['box']['bgType']);
        $this->assertSame('#ffeedd', $hasil['box']['bgColor'], 'hex dinormalkan huruf kecil');
        $this->assertSame('#000000', $hasil['box']['textColor']);
        $this->assertSame(0, $hasil['box']['radius'], 'sudut persegi lewat preset (K-26)');
        $this->assertSame(35, $hasil['sound']['volume']);
        // Kunci yang tidak diatur UI tetap dari config dasar
        $this->assertSame('Bebas Neue', $hasil['typography']['titleFont']);
        $this->assertSame('epic', $hasil['sound']['bgMusic']);
    }

    public function testBawaanKotakPolosDanUkuranOtomatis(): void
    {
        $dasar = $this->dasar();

        $this->assertSame(['bgType' => 'polos', 'bgColor' => '#ffffff', 'bgImage' => '', 'textColor' => '#111827', 'winnerColor' => '#b45309', 'radius' => 12], $dasar['box']);
        $this->assertSame('auto', $dasar['layout']['sizeMode']);
        $this->assertSame(0, $dasar['layout']['gridCols']);
        $this->assertSame([600, 140, 24, 24], [$dasar['layout']['boxW'], $dasar['layout']['boxH'], $dasar['layout']['gapX'], $dasar['layout']['gapY']]);
        $this->assertSame('punch', $dasar['animation']['textEffect'], 'efek teks bawaan (K-23)');
        $this->assertArrayNotHasKey('theme', $dasar['scene']);
        $this->assertArrayNotHasKey('theme', $dasar['styling'], 'sisa tema lama (R-24)');
        $this->assertArrayNotHasKey('autoGrid', $dasar['layout']);
        $this->assertArrayNotHasKey('scene.theme', PresetModel::OPSI_UI);
        $this->assertArrayNotHasKey('layout.autoGrid', PresetModel::OPSI_UI);
    }

    public function testNilaiTidakSahDanKunciAsingDiabaikan(): void
    {
        $dasar = $this->dasar();
        $hasil = PresetModel::rapikanConfig([
            'scene'      => ['theme' => 'gold', 'stars' => 'ya', 'intensity' => 9],
            'typography' => ['slotFont' => 'Comic Sans', 'displayFormat' => ['nama'], 'titleFont' => 'Papyrus'],
            'layout'     => ['gridCols' => 40, 'boxAspect' => 'lebar', 'sizeMode' => 'besar', 'boxW' => 50, 'boxH' => 9000, 'gapX' => -1, 'gapY' => 'x'],
            'box'        => ['bgType' => 'video', 'bgColor' => 'red', 'textColor' => '#12345', 'winnerColor' => '#gggggg', 'radius' => 99],
            'sound'      => ['volume' => -5],
            'jahat'      => ['x' => 1],
            'animation'  => ['textEffect' => 'flip'],
        ], $dasar);

        $this->assertSame($dasar, $hasil);
    }

    public function testFormatTampilExternalLamaDipetakanKeNama(): void
    {
        $dasar = $this->dasar();
        $this->assertNotContains('external', PresetModel::OPSI_UI['typography.displayFormat']);

        // Override dari browser lama
        $hasil = PresetModel::rapikanConfig(['typography' => ['displayFormat' => 'external']], $dasar);
        $this->assertSame('nama', $hasil['typography']['displayFormat']);

        // Preset tersimpan yang masih memakai `external`
        $lama                                = $dasar;
        $lama['typography']['displayFormat'] = 'external';
        $hasil                               = PresetModel::rapikanConfig([], $lama);
        $this->assertSame('nama', $hasil['typography']['displayFormat']);
        $this->assertSame($dasar, $hasil, 'hanya displayFormat yang berubah');

        // Pilihan baru tetap menimpa nilai lama di dasar
        $hasil = PresetModel::rapikanConfig(['typography' => ['displayFormat' => 'kupon']], $lama);
        $this->assertSame('kupon', $hasil['typography']['displayFormat']);
    }

    public function testGambarKotakHanyaDariFolderKotakYangAda(): void
    {
        $dasar = $this->dasar();
        $ada   = $this->berkasKotak();

        $sah = PresetModel::rapikanConfig(['box' => ['bgImage' => $ada]], $dasar);
        $this->assertSame($ada, $sah['box']['bgImage']);

        // URL absolut lama → path relatif
        $sah = PresetModel::rapikanConfig(['box' => ['bgImage' => 'http://192.168.1.5/undian/public/' . $ada]], $dasar);
        $this->assertSame($ada, $sah['box']['bgImage']);

        // String kosong = lepas gambar
        $kosong = PresetModel::rapikanConfig(['box' => ['bgImage' => '']], $sah);
        $this->assertSame('', $kosong['box']['bgImage']);

        foreach ([
            'uploads/kotak/tidak-ada.png',          // berkas tidak ada
            'uploads/hadiah/' . basename($ada),      // folder lain
            'uploads/kotak/../hadiah/x.png',         // keluar folder
            'uploads/kotak/' . basename($ada, '.png') . '.svg',
            'https://contoh.com/kotak.png',          // URL luar (aturan domain 4)
            ['uploads/kotak/a.png'],
            123,
        ] as $tidakSah) {
            $hasil = PresetModel::rapikanConfig(['box' => ['bgImage' => $tidakSah]], $dasar);
            $this->assertSame('', $hasil['box']['bgImage'], 'ditolak: ' . json_encode($tidakSah));
        }
    }

    public function testKunciLamaDibuangDanAutoGridDigabung(): void
    {
        // Config preset lama (sebelum Batch R): tema warna + autoGrid
        $lama = $this->dasar();
        unset($lama['layout']['sizeMode']);
        $lama['scene']['theme']     = 'galaxy';
        $lama['styling']['theme']   = 'modern';
        $lama['layout']['autoGrid'] = true;
        $lama['layout']['gridCols'] = 3;

        $hasil = PresetModel::rapikanConfig([], $lama);
        $this->assertArrayNotHasKey('theme', $hasil['scene'], 'scene.theme lama dibuang (R-13)');
        $this->assertArrayNotHasKey('theme', $hasil['styling'], 'styling.theme lama dibuang (R-24)');
        $this->assertSame($this->dasar()['styling'], $hasil['styling'], 'kunci styling lain tetap');
        $this->assertArrayNotHasKey('autoGrid', $hasil['layout']);
        $this->assertSame(0, $hasil['layout']['gridCols'], 'autoGrid true → gridCols 0 (otomatis)');

        $lama['layout']['autoGrid'] = false;
        $this->assertSame(3, PresetModel::rapikanConfig([], $lama)['layout']['gridCols'], 'autoGrid false → kolom tetap');

        // Input dari klien lama (tema + autoGrid) tetap aman
        $hasil = PresetModel::rapikanConfig(['scene' => ['theme' => 'neon'], 'layout' => ['autoGrid' => false, 'gridCols' => 5]], $this->dasar());
        $this->assertArrayNotHasKey('theme', $hasil['scene']);
        $this->assertSame(5, $hasil['layout']['gridCols']);
        $hasil = PresetModel::rapikanConfig(['layout' => ['autoGrid' => true, 'gridCols' => 5]], $this->dasar());
        $this->assertSame(0, $hasil['layout']['gridCols']);
    }

    public function testOpsiAlurLayarBawaanDanRentang(): void
    {
        $dasar = $this->dasar();

        // Bawaan (R-16, R-18, K-24): intro aktif, stop manual, jeda 1,5 s, tick ulang aktif
        $this->assertTrue($dasar['animation']['intro']);
        $this->assertSame('manual', $dasar['animation']['stopMode']);
        $this->assertSame(1.5, $dasar['animation']['autoStopDelay']);
        $this->assertTrue($dasar['sound']['tickUlang']);
        $this->assertSame('bool', PresetModel::OPSI_UI['animation.intro']);
        $this->assertSame(['manual', 'otomatis', 'semua'], PresetModel::OPSI_UI['animation.stopMode']);
        $this->assertSame('float:0.5:10', PresetModel::OPSI_UI['animation.autoStopDelay']);
        $this->assertSame('bool', PresetModel::OPSI_UI['sound.tickUlang']);

        $hasil = PresetModel::rapikanConfig([
            'animation' => ['intro' => false, 'stopMode' => 'otomatis', 'autoStopDelay' => '2.25'],
            'sound'     => ['tickUlang' => '0'],
        ], $dasar);
        $this->assertFalse($hasil['animation']['intro']);
        $this->assertSame('otomatis', $hasil['animation']['stopMode']);
        $this->assertSame(2.25, $hasil['animation']['autoStopDelay']);
        $this->assertFalse($hasil['sound']['tickUlang']);

        // Batas rentang jeda: 0,5 & 10 sah
        $this->assertSame(0.5, PresetModel::rapikanConfig(['animation' => ['autoStopDelay' => 0.5]], $dasar)['animation']['autoStopDelay']);
        $this->assertSame(10.0, PresetModel::rapikanConfig(['animation' => ['autoStopDelay' => 10]], $dasar)['animation']['autoStopDelay']);
        $this->assertSame('semua', PresetModel::rapikanConfig(['animation' => ['stopMode' => 'semua']], $dasar)['animation']['stopMode']);

        // Nilai tidak sah diabaikan → config dasar tetap
        foreach ([
            ['animation' => ['autoStopDelay' => 0.4]],
            ['animation' => ['autoStopDelay' => 10.5]],
            ['animation' => ['autoStopDelay' => 'cepat']],
            ['animation' => ['stopMode' => 'acak']],
            ['animation' => ['stopMode' => ['manual']]],
            ['animation' => ['intro' => 'ya']],
            ['sound' => ['tickUlang' => 2]],
        ] as $tidakSah) {
            $this->assertSame($dasar, PresetModel::rapikanConfig($tidakSah, $dasar), json_encode($tidakSah));
        }

        // Config preset lama tanpa kunci baru: tidak ditambah apa-apa (layar memakai bawaan)
        $lama = $dasar;
        unset($lama['animation']['intro'], $lama['animation']['stopMode'], $lama['animation']['autoStopDelay'], $lama['sound']['tickUlang']);
        $this->assertSame($lama, PresetModel::rapikanConfig([], $lama));
    }

    public function testGridColsNolBerartiOtomatis(): void
    {
        $hasil = PresetModel::rapikanConfig(['layout' => ['gridCols' => 0]], array_replace_recursive($this->dasar(), ['layout' => ['gridCols' => 6]]));
        $this->assertSame(0, $hasil['layout']['gridCols']);
        $this->assertSame(12, PresetModel::rapikanConfig(['layout' => ['gridCols' => 12]], $this->dasar())['layout']['gridCols']);
    }

    public function testOpsiJudulRasioEfekDanAnimasiBerulang(): void
    {
        $hasil = PresetModel::rapikanConfig([
            'typography' => ['titleFont' => 'Cinzel', 'titleStyle' => 'polos', 'titleColor' => '#FF4D6D', 'titleScale' => '140'],
            'layout'     => ['sizeMode' => 'rasio', 'boxAspect' => 1],
            'animation'  => ['particleEffect' => 'mega', 'textLoop' => 'kilau'],
        ], $this->dasar());

        $this->assertSame('Cinzel', $hasil['typography']['titleFont']);
        $this->assertSame('polos', $hasil['typography']['titleStyle']);
        $this->assertSame('#ff4d6d', $hasil['typography']['titleColor']);
        $this->assertSame(140, $hasil['typography']['titleScale']);
        $this->assertSame('rasio', $hasil['layout']['sizeMode']);
        $this->assertSame(1.0, (float) $hasil['layout']['boxAspect'], 'bentuk persegi 1:1 kini sah');
        $this->assertSame('mega', $hasil['animation']['particleEffect']);
        $this->assertSame('kilau', $hasil['animation']['textLoop']);

        $tolak = PresetModel::rapikanConfig([
            'typography' => ['titleFont' => 'Comic Sans', 'titleStyle' => 'pelangi', 'titleColor' => 'merah', 'titleScale' => 400],
            'layout'     => ['boxAspect' => 0.5],
            'animation'  => ['particleEffect' => 'nuklir', 'textLoop' => 'putar'],
        ], $this->dasar());

        $this->assertSame('Bebas Neue', $tolak['typography']['titleFont']);
        $this->assertSame('gradien', $tolak['typography']['titleStyle']);
        $this->assertSame('#ffffff', $tolak['typography']['titleColor']);
        $this->assertSame(100, $tolak['typography']['titleScale']);
        $this->assertSame(3.2, (float) $tolak['layout']['boxAspect']);
        $this->assertSame('both', $tolak['animation']['particleEffect']);
        $this->assertSame('none', $tolak['animation']['textLoop'], 'bawaan: animasi berhenti setelah efek');
    }
}
