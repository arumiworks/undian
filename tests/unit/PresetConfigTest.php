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
    private function dasar(): array
    {
        return (new ReflectionClass(PresetModel::class))->newInstanceWithoutConstructor()->getDefaultConfig();
    }

    public function testNilaiSahDiterapkan(): void
    {
        $hasil = PresetModel::rapikanConfig([
            'scene'      => ['theme' => 'gold', 'rays' => false, 'intensity' => 1.25],
            'typography' => ['slotFont' => 'Orbitron', 'displayFormat' => 'kupon'],
            'animation'  => ['particleEffect' => 'none', 'countdownEnabled' => false],
            'layout'     => ['autoGrid' => false, 'gridCols' => '4', 'boxAspect' => 2.5],
            'sound'      => ['enabled' => true, 'volume' => 35],
        ], $this->dasar());

        $this->assertSame('gold', $hasil['scene']['theme']);
        $this->assertFalse($hasil['scene']['rays']);
        $this->assertSame(1.25, $hasil['scene']['intensity']);
        $this->assertSame('Orbitron', $hasil['typography']['slotFont']);
        $this->assertSame('kupon', $hasil['typography']['displayFormat']);
        $this->assertSame('none', $hasil['animation']['particleEffect']);
        $this->assertFalse($hasil['animation']['countdownEnabled']);
        $this->assertFalse($hasil['layout']['autoGrid']);
        $this->assertSame(4, $hasil['layout']['gridCols']);
        $this->assertSame(2.5, $hasil['layout']['boxAspect']);
        $this->assertSame(35, $hasil['sound']['volume']);
        // Kunci yang tidak diatur UI tetap dari config dasar
        $this->assertSame('Bebas Neue', $hasil['typography']['titleFont']);
        $this->assertSame('epic', $hasil['sound']['bgMusic']);
    }

    public function testNilaiTidakSahDanKunciAsingDiabaikan(): void
    {
        $dasar = $this->dasar();
        $hasil = PresetModel::rapikanConfig([
            'scene'      => ['theme' => '<script>', 'stars' => 'ya', 'intensity' => 9],
            'typography' => ['slotFont' => 'Comic Sans', 'displayFormat' => ['nama'], 'titleFont' => 'Papyrus'],
            'layout'     => ['gridCols' => 40, 'boxAspect' => 'lebar'],
            'sound'      => ['volume' => -5],
            'jahat'      => ['x' => 1],
            'animation'  => 'bukan-array',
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
}
