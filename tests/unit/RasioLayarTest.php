<?php

use App\Models\AcaraModel;
use CodeIgniter\Test\CIUnitTestCase;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * @internal
 */
final class RasioLayarTest extends CIUnitTestCase
{
    /**
     * @return iterable<string, array{0: float, 1: float, 2: array{0: float, 1: float}}>
     */
    public static function provideSederhanakan(): iterable
    {
        yield 'full hd'          => [1920, 1080, [16.0, 9.0]];
        yield 'portrait'         => [1080, 1920, [9.0, 16.0]];
        yield 'dua layar'        => [3840, 1080, [32.0, 9.0]];
        yield 'videotron 8x3 m'  => [2046, 767, [8.0, 3.0]];
        yield 'videotron 35:12'  => [4480, 1536, [35.0, 12.0]];
        yield 'laptop 1366x768'  => [1366, 768, [16.0, 9.0]];
        yield 'tak ringkas'      => [1000, 337, [2.967, 1.0]];
    }

    /**
     * @param array{0: float, 1: float} $expected
     */
    #[DataProvider('provideSederhanakan')]
    public function testSederhanakan(float $w, float $h, array $expected): void
    {
        $this->assertSame($expected, AcaraModel::sederhanakan($w, $h));
    }

    public function testHitungRasioPresetMenang(): void
    {
        $this->assertSame([21.0, 9.0], AcaraModel::hitungRasio(['layar_rasio' => '21:9', 'layar_lebar_px' => 1920, 'layar_tinggi_px' => 1080]));
    }

    public function testHitungRasioCustomDariPikselLaluMeter(): void
    {
        $this->assertSame([8.0, 3.0], AcaraModel::hitungRasio(['layar_rasio' => 'custom', 'layar_lebar_px' => 2048, 'layar_tinggi_px' => 768]));
        $this->assertSame([2.0, 1.0], AcaraModel::hitungRasio(['layar_rasio' => 'custom', 'layar_lebar_m' => 6, 'layar_tinggi_m' => 3]));
        $this->assertSame([5.0, 2.0], AcaraModel::hitungRasio(['layar_rasio' => 'custom', 'layar_rasio_w' => 5, 'layar_rasio_h' => 2]));
        $this->assertSame([16.0, 9.0], AcaraModel::hitungRasio(['layar_rasio' => 'custom']));
    }

    public function testStageSpecSisiPendek1080(): void
    {
        $wide = AcaraModel::stageSpec(['layar_rasio_w' => 32, 'layar_rasio_h' => 9]);
        $this->assertSame([3840, 1080], [$wide['baseWidth'], $wide['baseHeight']]);
        $this->assertSame('32:9', $wide['label']);

        $tall = AcaraModel::stageSpec(['layar_rasio_w' => 9, 'layar_rasio_h' => 16]);
        $this->assertSame([1080, 1920], [$tall['baseWidth'], $tall['baseHeight']]);

        $default = AcaraModel::stageSpec(null);
        $this->assertSame([1920, 1080], [$default['baseWidth'], $default['baseHeight']]);
    }
}
