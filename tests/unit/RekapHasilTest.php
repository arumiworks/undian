<?php

use App\Services\RekapHasilService;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * Logika murni rekap hasil: penyamaran kontak, format tanggal, pengelompokan
 * per hadiah, gambar lokal untuk PDF, dan render PDF tanpa jaringan.
 *
 * @internal
 */
final class RekapHasilTest extends CIUnitTestCase
{
    private RekapHasilService $rekap;

    protected function setUp(): void
    {
        parent::setUp();
        $this->rekap = new RekapHasilService();
    }

    public function testSamarkanKontak(): void
    {
        $this->assertSame('0812****890', $this->rekap->samarkanKontak('0812-3456-7890'));
        $this->assertSame('+6281****890', $this->rekap->samarkanKontak('+62 812 3456 7890'));
        $this->assertSame('bu****@contoh.com', $this->rekap->samarkanKontak('budi.s@contoh.com'));
        $this->assertSame('a****@x.id', $this->rekap->samarkanKontak('ab@x.id'));
        $this->assertSame('Ja****', $this->rekap->samarkanKontak('Jalan Mawar'));
        $this->assertSame('-', $this->rekap->samarkanKontak(null));
        $this->assertSame('-', $this->rekap->samarkanKontak('  '));
        $this->assertStringNotContainsString('3456', $this->rekap->samarkanKontak('081234567890'));
    }

    public function testTanggalDanRentang(): void
    {
        $this->assertSame('8 Oktober 2026', $this->rekap->tanggal('2026-10-08'));
        $this->assertSame('8 Oktober 2026 14:05', $this->rekap->tanggal('2026-10-08 14:05:59', true));
        $this->assertSame('-', $this->rekap->tanggal(null));

        $this->assertSame('', $this->rekap->rentangTanggal(null, null));
        $this->assertSame('8 Oktober 2026', $this->rekap->rentangTanggal('2026-10-08', null));
        $this->assertSame('8 Oktober 2026', $this->rekap->rentangTanggal('2026-10-08', '2026-10-08'));
        $this->assertSame('8–10 Oktober 2026', $this->rekap->rentangTanggal('2026-10-08', '2026-10-10'));
        $this->assertSame('30 September – 2 Oktober 2026', $this->rekap->rentangTanggal('2026-09-30', '2026-10-02'));
        $this->assertSame('30 Desember 2026 – 2 Januari 2027', $this->rekap->rentangTanggal('2026-12-30', '2027-01-02'));
        $this->assertSame('10 Oktober 2026', $this->rekap->rentangTanggal('2026-10-10', '2026-10-08'), 'rentang terbalik → tanggal mulai');

        $this->assertSame('Gedung A, Semarang · 8–10 Oktober 2026', $this->rekap->keteranganAcara([
            'tempat' => 'Gedung A', 'kota' => 'Semarang', 'tanggal_mulai' => '2026-10-08', 'tanggal_selesai' => '2026-10-10',
        ]));
        $this->assertSame('Semarang', $this->rekap->keteranganAcara(['tempat' => '', 'kota' => 'Semarang']));
        $this->assertSame('', $this->rekap->keteranganAcara(null));
    }

    public function testKelompokkanPerHadiahUrutHadiahRondeWaktu(): void
    {
        $baris = static fn (int $id, int $hadiah, string $nama, int $urutanHadiah, ?int $ronde, int $urutanRonde, string $waktu): array => [
            'id'       => $id, 'hadiah_id' => $hadiah, 'hadiah_nama' => $nama, 'hadiah_urutan' => $urutanHadiah,
            'ronde_id' => $ronde, 'ronde_urutan' => $urutanRonde, 'created_at' => $waktu, 'peserta_nama' => "P{$id}",
        ];

        $grup = $this->rekap->kelompokkanPerHadiah([
            $baris(1, 10, 'TV', 2, 2, 2, '2026-10-08 10:00:00'),
            $baris(2, 20, 'Motor', 1, 1, 1, '2026-10-08 12:00:00'),
            $baris(3, 10, 'TV', 2, 1, 1, '2026-10-08 11:00:00'),
            $baris(4, 10, 'TV', 2, null, 0, '2026-10-08 09:00:00'),
            $baris(5, 10, 'TV', 2, 1, 1, '2026-10-08 10:30:00'),
        ]);

        $this->assertSame(['Motor', 'TV'], array_column(array_column($grup, 'hadiah'), 'nama'));
        // ronde urut (tanpa ronde paling akhir), lalu waktu menang
        $this->assertSame([5, 3, 1, 4], array_column($grup[1]['pemenang'], 'id'));
        $this->assertSame([], $this->rekap->kelompokkanPerHadiah([]));
    }

    public function testGambarLokalHanyaDiDalamPublic(): void
    {
        $this->assertNotNull($this->rekap->gambarLokal('assets/logo/logo.png'));
        $this->assertNull($this->rekap->gambarLokal('../app/Config/App.php'));
        $this->assertNull($this->rekap->gambarLokal('index.php'), 'bukan gambar');
        $this->assertNull($this->rekap->gambarLokal('http://contoh.com/a.png'));
        $this->assertNull($this->rekap->gambarLokal(''));

        $uri = $this->rekap->gambarPdf('assets/logo/logo.png', 64);
        $this->assertStringStartsWith('data:image/png;base64,', (string) $uri);
        $info = getimagesizefromstring(base64_decode(substr((string) $uri, strlen('data:image/png;base64,')), true));
        $this->assertSame(64, max($info[0], $info[1]), 'diperkecil ke sisi terpanjang');
    }

    public function testPdfTanpaJaringan(): void
    {
        $rekap = new RekapHasilService(false);
        // Gambar remote harus diabaikan (isRemoteEnabled = false) — render tetap berhasil tanpa request
        $pdf = $rekap->pdf('<html><body><p>Halo Pemenang</p><img src="http://192.0.2.1/x.png"></body></html>');

        $this->assertStringStartsWith('%PDF-', $pdf);
        $this->assertStringContainsString(mb_convert_encoding('Halo', 'UTF-16BE', 'UTF-8'), $pdf);
        $this->assertStringContainsString(mb_convert_encoding('Halaman', 'UTF-16BE', 'UTF-8'), $pdf, 'nomor halaman');
    }
}
