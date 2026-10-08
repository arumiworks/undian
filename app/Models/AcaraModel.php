<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * Acara undian: tempat + spesifikasi layar/videotron.
 */
class AcaraModel extends Model
{
    /**
     * Jenis layar yang dikenal.
     */
    public const JENIS_LAYAR = [
        'monitor'   => 'Monitor / TV',
        'proyektor' => 'Proyektor',
        'videotron' => 'Videotron / LED Wall',
        'led_tv'    => 'LED TV besar',
    ];

    /**
     * Preset rasio: kode => [w, h, keterangan].
     */
    public const RASIO = [
        '16:9'   => [16, 9, 'Standar TV / proyektor (1920×1080, 3840×2160)'],
        '16:10'  => [16, 10, 'Proyektor WUXGA (1920×1200)'],
        '4:3'    => [4, 3, 'Proyektor lama (1024×768)'],
        '21:9'   => [21, 9, 'Ultra-wide (2560×1080)'],
        '2:1'    => [2, 1, 'Videotron panggung (mis. 6×3 m)'],
        '3:1'    => [3, 1, 'Videotron lebar (mis. 9×3 m)'],
        '32:9'   => [32, 9, 'Dua layar 16:9 berdampingan (3840×1080)'],
        '4:1'    => [4, 1, 'Videotron sangat lebar / banner LED'],
        '1:1'    => [1, 1, 'Layar persegi'],
        '9:16'   => [9, 16, 'Portrait / totem LED (1080×1920)'],
        'custom' => [0, 0, 'Hitung dari resolusi piksel atau ukuran fisik'],
    ];

    /**
     * Sisi terpendek panggung logis (unit desain).
     */
    public const BASE_SHORT_SIDE = 1080;

    protected $table         = 'acara';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $useTimestamps = true;
    protected $allowedFields = [
        'nama', 'kota', 'tempat', 'alamat', 'tanggal_mulai', 'tanggal_selesai',
        'layar_jenis', 'layar_rasio', 'layar_rasio_w', 'layar_rasio_h',
        'layar_lebar_px', 'layar_tinggi_px', 'layar_lebar_m', 'layar_tinggi_m', 'pixel_pitch_mm',
        'safe_area_pct', 'layar_catatan', 'preset_id', 'status',
    ];
    protected $validationRules = [
        'nama'            => 'required|min_length[3]|max_length[191]',
        'kota'            => 'permit_empty|max_length[100]',
        'tempat'          => 'permit_empty|max_length[191]',
        'layar_rasio'     => 'required|max_length[20]',
        'layar_lebar_px'  => 'permit_empty|is_natural_no_zero|less_than_equal_to[32768]',
        'layar_tinggi_px' => 'permit_empty|is_natural_no_zero|less_than_equal_to[32768]',
        'layar_lebar_m'   => 'permit_empty|decimal',
        'layar_tinggi_m'  => 'permit_empty|decimal',
        'pixel_pitch_mm'  => 'permit_empty|decimal',
        'safe_area_pct'   => 'permit_empty|is_natural|less_than_equal_to[20]',
        'status'          => 'permit_empty|in_list[draft,aktif,selesai]',
    ];

    /**
     * Acara yang dipilih otomatis bila sesi belum punya acara aktif:
     * acara berstatus aktif terbaru, lalu acara apa pun terbaru.
     *
     * @return array<string, mixed>|null
     */
    public function pilihanDefault(): ?array
    {
        return $this->where('status', 'aktif')->orderBy('id', 'DESC')->first()
            ?? $this->orderBy('id', 'DESC')->first();
    }

    /**
     * Daftar acara + ringkasan jumlah data.
     *
     * @return list<array<string, mixed>>
     */
    public function denganRingkasan(): array
    {
        $db = $this->db;

        $sub = static fn (string $table, string $extra = '') => "(SELECT COUNT(*) FROM {$db->prefixTable($table)} t WHERE t.acara_id = acara.id{$extra})";

        return $this->select('acara.*')
            ->select($sub('peserta') . ' AS total_peserta', false)
            ->select($sub('hadiah') . ' AS total_hadiah', false)
            ->select($sub('ronde') . ' AS total_ronde', false)
            ->select($sub('pemenang', ' AND t.dibatalkan = 0') . ' AS total_pemenang', false)
            ->orderBy('FIELD(acara.status, "aktif", "draft", "selesai")', '', false)
            ->orderBy('acara.tanggal_mulai', 'DESC')
            ->orderBy('acara.id', 'DESC')
            ->findAll();
    }

    /**
     * Hitung rasio akhir dari input form (preset, piksel, atau ukuran fisik).
     *
     * @param array<string, mixed> $input
     *
     * @return array{0: float, 1: float}
     */
    public static function hitungRasio(array $input): array
    {
        $kode = (string) ($input['layar_rasio'] ?? '16:9');

        if ($kode !== 'custom' && isset(self::RASIO[$kode])) {
            return [(float) self::RASIO[$kode][0], (float) self::RASIO[$kode][1]];
        }

        $px = [(float) ($input['layar_lebar_px'] ?? 0), (float) ($input['layar_tinggi_px'] ?? 0)];
        if ($px[0] > 0 && $px[1] > 0) {
            return self::sederhanakan($px[0], $px[1]);
        }

        $m = [(float) ($input['layar_lebar_m'] ?? 0), (float) ($input['layar_tinggi_m'] ?? 0)];
        if ($m[0] > 0 && $m[1] > 0) {
            return self::sederhanakan($m[0] * 1000, $m[1] * 1000);
        }

        $w = (float) ($input['layar_rasio_w'] ?? 0);
        $h = (float) ($input['layar_rasio_h'] ?? 0);

        return ($w > 0 && $h > 0) ? [$w, $h] : [16.0, 9.0];
    }

    /**
     * Sederhanakan W:H menjadi rasio bulat terdekat (toleransi 0,2%), mis.
     * 1920×1080 → 16:9, 2046×767 (8×3 m P3.91) → 8:3, 4480×1536 → 35:12.
     * Bila tidak ada pecahan ringkas, dikembalikan X:1 dengan 3 desimal.
     *
     * @return array{0: float, 1: float}
     */
    public static function sederhanakan(float $w, float $h): array
    {
        if ($w <= 0 || $h <= 0) {
            return [16.0, 9.0];
        }

        $r = $w / $h;

        for ($b = 1; $b <= 32; $b++) {
            $a = (int) round($r * $b);
            if ($a > 0 && $a <= 64 && abs($a / $b - $r) / $r < 0.002) {
                $g = self::gcd($a, $b);

                return [(float) ($a / $g), (float) ($b / $g)];
            }
        }

        return $r >= 1 ? [round($r, 3), 1.0] : [1.0, round(1 / $r, 3)];
    }

    private static function gcd(int $a, int $b): int
    {
        return $b === 0 ? $a : self::gcd($b, $a % $b);
    }

    /**
     * Spesifikasi panggung untuk layar undian. Semua tata letak di layar
     * undian dihitung dalam unit panggung ini lalu diskalakan ke ukuran
     * layar sebenarnya, jadi tampilan identik di layar berapa pun selama
     * rasionya sama.
     *
     * @param array<string, mixed>|null $acara
     *
     * @return array<string, mixed>
     */
    public static function stageSpec(?array $acara): array
    {
        $w     = (float) ($acara['layar_rasio_w'] ?? 16) ?: 16.0;
        $h     = (float) ($acara['layar_rasio_h'] ?? 9) ?: 9.0;
        $ratio = $w / $h;

        if ($ratio >= 1) {
            $baseH = self::BASE_SHORT_SIDE;
            $baseW = (int) round($baseH * $ratio);
        } else {
            $baseW = self::BASE_SHORT_SIDE;
            $baseH = (int) round($baseW / $ratio);
        }

        return [
            'ratio'      => round($ratio, 5),
            'ratioW'     => $w,
            'ratioH'     => $h,
            'label'      => self::labelRasio($w, $h),
            'baseWidth'  => $baseW,
            'baseHeight' => $baseH,
            'safeArea'   => (int) ($acara['safe_area_pct'] ?? 4),
            'pxWidth'    => isset($acara['layar_lebar_px']) ? (int) $acara['layar_lebar_px'] : null,
            'pxHeight'   => isset($acara['layar_tinggi_px']) ? (int) $acara['layar_tinggi_px'] : null,
            'jenis'      => $acara['layar_jenis'] ?? 'monitor',
        ];
    }

    public static function labelRasio(float $w, float $h): string
    {
        $fmt = static fn (float $n) => rtrim(rtrim(number_format($n, 3, '.', ''), '0'), '.');

        return $fmt($w) . ':' . $fmt($h);
    }
}
