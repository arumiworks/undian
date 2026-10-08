<?php

namespace App\Services;

use Dompdf\Dompdf;
use Dompdf\Options;

/**
 * Rekap hasil undian untuk dokumen: export PDF pemenang (dompdf) dan data
 * "kartu hasil" PNG per hadiah (digambar di browser, `assets/js/kartu-hasil.js`).
 *
 * Fungsi tata letak/format di sini murni (tanpa DB) agar mudah diuji;
 * query tetap di controller `Pemenang` (pakai `filter_acara()`).
 *
 *   $rekap = service('rekapHasil');
 *   $grup  = $rekap->kelompokkanPerHadiah($rows);
 *   $pdf   = $rekap->pdf(view('pemenang/pdf', [...]));   // string biner PDF
 */
class RekapHasilService
{
    private const BULAN = [
        1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];

    /**
     * Gambar yang boleh disematkan ke PDF (dibaca lewat path berkas lokal).
     */
    private const EKSTENSI_GAMBAR = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    /**
     * Batas ukuran berkas gambar yang mau diproses (byte).
     */
    private const MAKS_BYTE_GAMBAR = 20 * 1024 * 1024;

    /**
     * @var array<string, string|null> cache data URI per path+ukuran (per request)
     */
    private array $cacheGambar = [];

    /**
     * @param bool $kompres false = stream PDF tidak dikompres (teks bisa dicari di test)
     */
    public function __construct(private readonly bool $kompres = true)
    {
    }

    /**
     * Kelompokkan baris pemenang per hadiah: urutan hadiah (`hadiah_urutan`, lalu id),
     * di dalamnya urut ronde (`ronde_urutan`, tanpa ronde paling akhir), lalu waktu menang.
     *
     * Baris butuh kolom: hadiah_id, hadiah_nama, created_at, id; opsional
     * hadiah_urutan, ronde_id, ronde_urutan, urutan_ke, hadiah_gambar, brand_nama.
     *
     * @param list<array<string, mixed>> $rows
     *
     * @return list<array{hadiah: array{id: int, nama: string, gambar: ?string, brand: ?string}, pemenang: list<array<string, mixed>>}>
     */
    public function kelompokkanPerHadiah(array $rows): array
    {
        usort($rows, static function (array $a, array $b): int {
            $kunci = static fn (array $r): array => [
                (int) ($r['hadiah_urutan'] ?? 0),
                (int) $r['hadiah_id'],
                // Pemenang tanpa ronde ditaruh setelah semua ronde
                ($r['ronde_id'] ?? null) === null ? 1 : 0,
                (int) ($r['ronde_urutan'] ?? 0),
                (int) ($r['ronde_id'] ?? 0),
                (string) ($r['created_at'] ?? ''),
                (int) ($r['urutan_ke'] ?? 0),
                (int) ($r['id'] ?? 0),
            ];

            return $kunci($a) <=> $kunci($b);
        });

        $grup = [];

        foreach ($rows as $row) {
            $id = (int) $row['hadiah_id'];

            $grup[$id] ??= [
                'hadiah' => [
                    'id'     => $id,
                    'nama'   => (string) $row['hadiah_nama'],
                    'gambar' => $row['hadiah_gambar'] ?? null,
                    'brand'  => ($row['brand_nama'] ?? '') !== '' ? (string) $row['brand_nama'] : null,
                ],
                'pemenang' => [],
            ];
            $grup[$id]['pemenang'][] = $row;
        }

        return array_values($grup);
    }

    /**
     * Samarkan kontak untuk dokumen yang dicetak/ditempel (nomor HP, email).
     *
     *   0812-3456-7890     → 0812****890
     *
     *   budi.s@contoh.com  → bu****@contoh.com
     *   lainnya            → 2 karakter awal + ****
     */
    public function samarkanKontak(?string $kontak): string
    {
        $kontak = trim((string) $kontak);
        if ($kontak === '') {
            return '-';
        }

        if (str_contains($kontak, '@')) {
            [$nama, $domain] = explode('@', $kontak, 2);

            return mb_substr($nama, 0, min(2, max(1, mb_strlen($nama) - 1))) . '****@' . $domain;
        }

        $angka = preg_replace('/\D+/', '', $kontak);
        if (strlen($angka) >= 7) {
            $awal = str_starts_with($kontak, '+') ? '+' : '';

            return $awal . substr($angka, 0, 4) . '****' . substr($angka, -3);
        }

        return mb_substr($kontak, 0, min(2, max(1, mb_strlen($kontak) - 1))) . '****';
    }

    /**
     * Tanggal Indonesia: `2026-10-08` → `8 Oktober 2026` (+ ` 14:05` bila $jam).
     */
    public function tanggal(?string $nilai, bool $jam = false): string
    {
        $ts = $nilai ? strtotime($nilai) : false;
        if ($ts === false) {
            return '-';
        }

        $teks = (int) date('j', $ts) . ' ' . self::BULAN[(int) date('n', $ts)] . ' ' . date('Y', $ts);

        return $jam ? $teks . ' ' . date('H:i', $ts) : $teks;
    }

    /**
     * Rentang tanggal acara: `8 Oktober 2026`, `8–10 Oktober 2026`,
     * `30 September – 2 Oktober 2026`, `30 Desember 2026 – 2 Januari 2027`; kosong → ''.
     */
    public function rentangTanggal(?string $mulai, ?string $selesai): string
    {
        $a = $mulai ? strtotime($mulai) : false;
        $b = $selesai ? strtotime($selesai) : false;

        if ($a === false && $b === false) {
            return '';
        }
        if ($a === false || $b === false || date('Y-m-d', $a) === date('Y-m-d', $b) || $b < $a) {
            return $this->tanggal(date('Y-m-d', $a ?: $b));
        }

        if (date('Y-m', $a) === date('Y-m', $b)) {
            return date('j', $a) . '–' . $this->tanggal(date('Y-m-d', $b));
        }

        if (date('Y', $a) === date('Y', $b)) {
            return date('j', $a) . ' ' . self::BULAN[(int) date('n', $a)] . ' – ' . $this->tanggal(date('Y-m-d', $b));
        }

        return $this->tanggal(date('Y-m-d', $a)) . ' – ' . $this->tanggal(date('Y-m-d', $b));
    }

    /**
     * Baris keterangan acara: "Tempat, Kota · 8–10 Oktober 2026" (bagian kosong dilewati).
     *
     * @param array<string, mixed>|null $acara
     */
    public function keteranganAcara(?array $acara): string
    {
        if ($acara === null) {
            return '';
        }

        $lokasi = implode(', ', array_filter([trim((string) ($acara['tempat'] ?? '')), trim((string) ($acara['kota'] ?? ''))]));

        return implode(' · ', array_filter([
            $lokasi,
            $this->rentangTanggal($acara['tanggal_mulai'] ?? null, $acara['tanggal_selesai'] ?? null),
        ]));
    }

    /**
     * Path berkas lokal (di dalam `public/`) untuk disematkan dompdf, atau null.
     * Hanya path di bawah FCPATH dengan ekstensi gambar yang dikenal.
     */
    public function gambarLokal(?string $path): ?string
    {
        $path = trim((string) $path);
        if ($path === '') {
            return null;
        }

        $root = realpath(FCPATH);
        $full = realpath(FCPATH . ltrim(str_replace('\\', '/', $path), '/'));

        if ($root === false || $full === false || ! is_file($full) || ! str_starts_with($full, $root . DIRECTORY_SEPARATOR)) {
            return null;
        }

        $gambar = in_array(strtolower(pathinfo($full, PATHINFO_EXTENSION)), self::EKSTENSI_GAMBAR, true);

        return $gambar && filesize($full) <= self::MAKS_BYTE_GAMBAR ? $full : null;
    }

    /**
     * Gambar lokal (path relatif terhadap public/) sebagai data URI PNG kecil
     * (sisi terpanjang $sisi px) untuk disematkan ke PDF, atau null.
     *
     * Diperkecil dulu dengan GD: logo 1300 px atau foto hadiah 800 px yang
     * disematkan utuh membuat PDF lambat & besar (dompdf memproses alfa per piksel).
     */
    public function gambarPdf(?string $path, int $sisi = 160): ?string
    {
        $full = $this->gambarLokal($path);
        if ($full === null) {
            return null;
        }

        $kunci = $full . '|' . filemtime($full) . '|' . $sisi;
        if (array_key_exists($kunci, $this->cacheGambar)) {
            return $this->cacheGambar[$kunci];
        }

        $sumber = @imagecreatefromstring((string) file_get_contents($full));
        if ($sumber === false) {
            return $this->cacheGambar[$kunci] = null;
        }

        $w     = imagesx($sumber);
        $h     = imagesy($sumber);
        $skala = min(1, $sisi / max($w, $h));
        $bw    = max(1, (int) round($w * $skala));
        $bh    = max(1, (int) round($h * $skala));

        $baru = imagecreatetruecolor($bw, $bh);
        imagealphablending($baru, false);
        imagesavealpha($baru, true);
        imagefill($baru, 0, 0, imagecolorallocatealpha($baru, 255, 255, 255, 127));
        imagecopyresampled($baru, $sumber, 0, 0, 0, 0, $bw, $bh, $w, $h);

        ob_start();
        imagepng($baru, null, 9);
        $png = (string) ob_get_clean();

        return $this->cacheGambar[$kunci] = 'data:image/png;base64,' . base64_encode($png);
    }

    /**
     * Render HTML menjadi PDF A4 (string biner) — tanpa akses jaringan.
     *
     * - `isRemoteEnabled` = false & protokol hanya `data://`/`file://`: tanpa request
     *   jaringan; gambar disematkan sebagai data URI (`gambarPdf()`) atau path lokal
     * - `chroot` = public/: dompdf tidak bisa membaca berkas di luar folder itu
     * - font bawaan dompdf (DejaVu Sans) — mendukung huruf non-latin pada nama
     * - nomor halaman "Halaman X dari Y" di kanan bawah setiap halaman
     */
    public function pdf(string $html, string $orientasi = 'portrait'): string
    {
        $options = new Options();
        $options->setIsRemoteEnabled(false);
        $options->setAllowedProtocols(['data://', 'file://']); // file:// tetap divalidasi chroot
        $options->setIsPhpEnabled(false);
        $options->setIsJavascriptEnabled(false);
        $options->setChroot([realpath(FCPATH) ?: FCPATH]);
        $options->setDefaultFont('DejaVu Sans');
        $options->setDefaultPaperSize('a4');
        $options->setDefaultPaperOrientation($orientasi);

        // Cache metrik font & berkas sementara di writable/, bukan di vendor/ (bisa read-only)
        $cache = WRITEPATH . 'cache' . DIRECTORY_SEPARATOR . 'dompdf';
        if (is_dir($cache) || @mkdir($cache, 0775, true)) {
            $options->setFontCache($cache);
            $options->setTempDir($cache);
        }

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->render();

        $canvas = $dompdf->getCanvas();
        $font   = $dompdf->getFontMetrics()->getFont('DejaVu Sans');
        $teks   = 'Halaman {PAGE_NUM} dari {PAGE_COUNT}';
        $ukuran = 7.5;
        $lebar  = $dompdf->getFontMetrics()->getTextWidth('Halaman 00 dari 00', $font, $ukuran);
        $canvas->page_text($canvas->get_width() - 40 - $lebar, $canvas->get_height() - 39, $teks, $font, $ukuran, [0.39, 0.45, 0.55]);

        return (string) $dompdf->output(['compress' => $this->kompres ? 1 : 0]);
    }
}
