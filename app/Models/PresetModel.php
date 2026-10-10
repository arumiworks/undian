<?php

namespace App\Models;

use App\Services\UploadService;
use CodeIgniter\Model;

class PresetModel extends Model
{
    /**
     * Nilai yang boleh diubah dari UI (halaman Preset & Persiapan Undian):
     * path config => jenis/daftar nilai. Kunci lain di config dibiarkan apa adanya.
     *
     * Jenis aturan: daftar nilai, `bool`, `int:min:maks`, `float:min:maks`,
     * `hex` (warna `#rrggbb`), `upload:<folder>` (path relatif `uploads/<folder>/…`
     * yang berkasnya ada; string kosong = tanpa berkas).
     * Ukuran `layout.*` dalam unit panggung (sisi pendek layar = 1080).
     *
     * @var array<string, list<string>|string>
     */
    public const OPSI_UI = [
        'scene.rays'               => 'bool',
        'scene.stars'              => 'bool',
        'scene.showPrizeImage'     => 'bool',
        'scene.intensity'          => 'float:0.3:1.5',
        'scene.bgDim'              => 'int:0:80',
        'typography.slotFont'      => ['Montserrat', 'Inter', 'Orbitron', 'Bebas Neue'],
        'typography.displayFormat' => ['nama', 'kupon', 'both'],
        // Judul hadiah di layar: font lokal, gaya (gradien emas bawaan | warna polos), warna, skala %
        'typography.titleFont'  => self::FONT_JUDUL,
        'typography.titleStyle' => ['gradien', 'polos'],
        'typography.titleColor' => 'hex',
        'typography.titleScale' => 'int:50:200',
        // Efek perayaan: koin = hujan koin emas 3D, airmancur = air mancur partikel GPU, mega = semua efek
        'animation.particleEffect' => ['both', 'confetti', 'fireworks', 'koin', 'airmancur', 'mega', 'none'],
        // Animasi nama pemenang yang terus berjalan setelah efek tampil (none = berhenti)
        'animation.textLoop'         => ['none', 'denyut', 'kilau', 'melayang', 'pendar'],
        'animation.intro'            => 'bool',                         // tahap intro hadiah besar (R-16)
        'animation.stopMode'         => ['manual', 'otomatis', 'semua'], // perilaku tombol Stop (R-18)
        'animation.autoStopDelay'    => 'float:0.5:10',                 // jeda stop otomatis, detik (R-18)
        'sound.tickUlang'            => 'bool',                         // tick lagi setelah tiap reveal 1-1 (K-24)
        'animation.countdownEnabled' => 'bool',
        'animation.textEffect'       => ['punch', 'shine', 'fade'],
        'layout.sizeMode'            => ['auto', 'manual', 'rasio'], // rasio = lebar×tinggi terkunci pada boxAspect
        'layout.gridCols'            => 'int:0:12',
        'layout.boxAspect'           => 'float:1:6',
        'layout.boxW'                => 'int:120:2400',
        'layout.boxH'                => 'int:40:600',
        'layout.gapX'                => 'int:0:200',
        'layout.gapY'                => 'int:0:200',
        'box.bgType'                 => ['polos', 'gambar'],
        'box.bgColor'                => 'hex',
        'box.textColor'              => 'hex',
        'box.winnerColor'            => 'hex',
        'box.bgImage'                => 'upload:kotak',
        'box.radius'                 => 'int:0:60',
        'sound.enabled'              => 'bool',
        'sound.volume'               => 'int:0:100',
    ];

    /**
     * Font lokal (public/assets/fonts/fonts.css) yang boleh dipakai judul hadiah.
     *
     * @var list<string>
     */
    public const FONT_JUDUL = [
        'Bebas Neue', 'Anton', 'Oswald', 'Montserrat', 'Poppins', 'Inter', 'Orbitron', 'Playfair Display', 'Cinzel',
    ];

    /**
     * Nilai lama yang sudah tidak ada di OPSI_UI → pengganti, untuk config
     * preset tersimpan & override dari browser lama: path => [lama => baru].
     *
     * @var array<string, array<string, string>>
     */
    public const NILAI_LAMA = [
        'typography.displayFormat' => ['external' => 'nama'], // kode eksternal dihapus (R-02)
    ];

    protected $table         = 'presets';
    protected $primaryKey    = 'id';
    protected $allowedFields = [
        'name', 'slug', 'brand_id', 'cols', 'total_hadiah',
        'config', 'thumbnail_url', 'preview_url', 'author_id',
        'version', 'is_public', 'animation_config', 'sound_config',
        'keyboard_shortcuts', 'ui_config', 'is_default',
    ];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';
    protected $returnType    = 'array';
    protected $beforeInsert  = ['generateSlug', 'validateConfig'];
    protected $beforeUpdate  = ['validateConfig'];

    /**
     * Get default preset config structure
     */
    public function getDefaultConfig()
    {
        return [
            'layout' => [
                'gridCols'      => 0,         // 0 = otomatis (ikut rasio layar acara)
                'maxWidth'      => 1400,
                'alignment'     => 'center',
                'autoFillDummy' => true,
                'sizeMode'      => 'auto',    // auto = kotak terbesar yang muat | manual = boxW × boxH | rasio = boxW, tinggi = boxW / boxAspect
                'boxAspect'     => 3.2,       // rasio lebar:tinggi kotak (mode auto & rasio)
                'boxW'          => 600,       // unit panggung (mode manual)
                'boxH'          => 140,
                'gapX'          => 24,        // jarak antar kotak, unit panggung (kedua mode)
                'gapY'          => 24,
            ],
            'box' => [
                'bgType'      => 'polos',     // polos | gambar
                'bgColor'     => '#ffffff',
                'bgImage'     => '',          // uploads/kotak/… (UploadService profil `kotak`)
                'textColor'   => '#111827',   // teks saat mengacak
                'winnerColor' => '#b45309',   // teks pemenang
                'radius'      => 12,          // sudut kotak, unit panggung (0 = persegi)
            ],
            'scene' => [
                'rays'           => true,
                'stars'          => true,
                'intensity'      => 1,
                'showPrizeImage' => true,
                'bgDim'          => 30,           // penggelap gambar latar layar, % (R-20)
            ],
            'styling' => [
                'boxBgColor'    => '#ffffff',
                'boxOpacity'    => 90,
                'borderColor'   => '#3b82f6',
                'borderWidth'   => 2,
                'borderRadius'  => 16,
                'boxShadow'     => 3,
                'backdropBlur'  => 12,
                'glowEffect'    => true,
                'glowColor'     => '#3b82f6',
                'glowIntensity' => 50,
            ],
            'animation' => [
                'intro'             => true,     // tahap 1: gambar & nama hadiah besar di tengah (R-16)
                'stopMode'          => 'manual', // manual (S per kotak) | otomatis (1-1 berjeda) | semua (R-18)
                'autoStopDelay'     => 1.5,      // detik antar pemenang pada stop otomatis (R-18)
                'spinType'          => 'smooth',
                'spinSpeed'         => 100,
                'spinEasing'        => 'power2.inOut',
                'revealType'        => 'scale',
                'revealDuration'    => 600,
                'revealEasing'      => 'back.out(1.7)',
                'staggerDelay'      => 100,
                'particleEffect'    => 'both', // both|confetti|fireworks|koin|airmancur|mega|none
                'particleIntensity' => 'medium',
                'countdownEnabled'  => true,
                'textEffect'        => 'punch', // punch|shine|fade — efek teks pemenang (K-23)
                'textLoop'          => 'none',  // none|denyut|kilau|melayang|pendar — animasi nama yang terus berjalan
            ],
            'typography' => [
                'titleFont'           => 'Bebas Neue', // FONT_JUDUL
                'titleStyle'          => 'gradien',    // gradien (putih → emas) | polos (titleColor)
                'titleColor'          => '#ffffff',
                'titleScale'          => 100,          // % ukuran judul bawaan layar
                'titleSize'           => 96,
                'titleWeight'         => 700,
                'titleGradient'       => true,
                'titleGradientColors' => ['#3b82f6', '#8b5cf6'],
                'slotFont'            => 'Montserrat',
                'displayFormat'       => 'nama',  // nama|kupon|both (external lama → nama, R-02)
                'slotSize'            => 28,
                'slotWeight'          => 600,
                'placeholderColor'    => '#94a3b8',
                'winnerColor'         => '#3b82f6',
                'numberBgColor'       => '#3b82f6',
                'numberColor'         => '#ffffff',
            ],
            'background' => [
                'type'           => 'gradient',
                'gradientColors' => ['#0f172a', '#1e293b'],
                'gradientAngle'  => 135,
                'overlay'        => true,
                'overlayColor'   => '#000000',
                'overlayOpacity' => 30,
                'particles'      => true,
                'particlesColor' => '#3b82f6',
                'particlesCount' => 50,
            ],
            'sound' => [
                'enabled'     => true,
                'tickUlang'   => true,   // mode 1-1: tick berbunyi lagi untuk kotak yang masih mengacak (K-24)
                'startSound'  => 'bell',
                'spinSound'   => 'tick',
                'revealSound' => 'win',
                'bgMusic'     => 'epic',
                'volume'      => 70,
            ],
            'ui' => [
                'showControls'         => true,
                'controlsPosition'     => 'bottom',
                'controlsStyle'        => 'modern',
                'showProgress'         => true,
                'showTimer'            => false,
                'showParticipantCount' => true,
                'fullscreenOnStart'    => true,
            ],
        ];
    }

    /**
     * @param array<string, mixed> $config
     *
     * @return array<string, mixed>
     */
    private static function petakanNilaiLama(array $config): array
    {
        foreach (self::NILAI_LAMA as $path => $peta) {
            [$grup, $kunci] = explode('.', $path);
            $nilai          = $config[$grup][$kunci] ?? null;
            if (is_string($nilai) && isset($peta[$nilai]) && is_array($config[$grup])) {
                $config[$grup][$kunci] = $peta[$nilai];
            }
        }

        return $config;
    }

    /**
     * Terapkan pilihan tampilan dari UI ke config dasar. Hanya kunci di OPSI_UI
     * yang diambil; nilai di luar daftar/rentang diabaikan (nilai dasar tetap).
     * Nilai lama (NILAI_LAMA) di input maupun dasar dipetakan ke penggantinya.
     *
     * @param array<string, mixed> $input config/override dari browser
     * @param array<string, mixed> $dasar config preset yang sedang diedit atau getDefaultConfig()
     *
     * @return array<string, mixed>
     */
    public static function rapikanConfig(array $input, array $dasar): array
    {
        $input = self::petakanNilaiLama(self::tanpaKunciLama($input));
        $dasar = self::petakanNilaiLama(self::tanpaKunciLama($dasar));

        foreach (self::OPSI_UI as $path => $aturan) {
            [$grup, $kunci] = explode('.', $path);
            if (! is_array($input[$grup] ?? null) || ! array_key_exists($kunci, $input[$grup])) {
                continue;
            }

            $nilai = self::nilaiSah($input[$grup][$kunci], $aturan);
            if ($nilai !== null) {
                $dasar[$grup]         = is_array($dasar[$grup] ?? null) ? $dasar[$grup] : [];
                $dasar[$grup][$kunci] = $nilai;
            }
        }

        return $dasar;
    }

    /**
     * Rapikan kunci format lama (tanpa migrasi DB — config preset tersimpan tetap terbaca):
     *  - `scene.theme` (tema warna, dihapus R-13) & `styling.theme` (sisa tema lama,
     *    tidak pernah dibaca layar) dibuang;
     *  - `layout.autoGrid` digabung ke `layout.gridCols` (0 = otomatis).
     *
     * @param array<string, mixed> $config
     *
     * @return array<string, mixed>
     */
    public static function tanpaKunciLama(array $config): array
    {
        foreach (['scene', 'styling'] as $grup) {
            if (is_array($config[$grup] ?? null)) {
                unset($config[$grup]['theme']);
            }
        }
        if (is_array($config['layout'] ?? null) && array_key_exists('autoGrid', $config['layout'])) {
            if (! in_array($config['layout']['autoGrid'], [false, 0, '0', 'false'], true)) {
                $config['layout']['gridCols'] = 0;
            }
            unset($config['layout']['autoGrid']);
        }

        return $config;
    }

    /**
     * @param list<string>|string $aturan
     */
    private static function nilaiSah(mixed $nilai, array|string $aturan): bool|float|int|string|null
    {
        if (is_array($aturan)) {
            return is_string($nilai) && in_array($nilai, $aturan, true) ? $nilai : null;
        }
        if ($aturan === 'bool') {
            return is_bool($nilai) ? $nilai : (in_array($nilai, [0, 1, '0', '1'], true) ? (bool) $nilai : null);
        }
        if ($aturan === 'hex') {
            return is_string($nilai) && preg_match('/^#[0-9a-f]{6}$/i', $nilai) ? strtolower($nilai) : null;
        }
        if (str_starts_with($aturan, 'upload:')) {
            return self::pathUnggahanSah($nilai, substr($aturan, 7));
        }
        if (! is_numeric($nilai)) {
            return null;
        }

        [$jenis, $min, $maks] = explode(':', $aturan);
        $angka                = $jenis === 'int' ? (int) round((float) $nilai) : round((float) $nilai, 2);

        return $angka >= (float) $min && $angka <= (float) $maks ? $angka : null;
    }

    /**
     * Path relatif berkas unggahan di `public/uploads/<folder>/` yang benar-benar ada
     * (URL absolut lama dijadikan relatif dulu). '' = tanpa berkas; lainnya null.
     */
    private static function pathUnggahanSah(mixed $nilai, string $folder): ?string
    {
        if (! is_string($nilai)) {
            return null;
        }
        if (trim($nilai) === '') {
            return '';
        }

        $path = UploadService::relatifkan($nilai);
        if ($path === null || ! preg_match('#^uploads/' . preg_quote($folder, '#') . '/[A-Za-z0-9_-]+\.(jpe?g|png)$#', $path)) {
            return null;
        }

        return is_file(FCPATH . str_replace('/', DIRECTORY_SEPARATOR, $path)) ? $path : null;
    }

    /**
     * Config preset (array) — config rusak/kosong diganti bawaan.
     *
     * @return array<string, mixed>
     */
    public function configDari(?array $preset): array
    {
        $config = $preset ? json_decode((string) $preset['config'], true) : null;

        return is_array($config) && $config !== [] ? self::tanpaKunciLama($config) : $this->getDefaultConfig();
    }

    /**
     * Semua preset + jumlah pemakaian (hadiah & acara dari semua acara — preset
     * adalah data master global — serta berapa kali dipakai mengundi).
     *
     * @return list<array<string, mixed>>
     */
    public function daftarDenganPemakaian(): array
    {
        $hadiah = $this->db->prefixTable('hadiah');
        $acara  = $this->db->prefixTable('acara');
        $usage  = $this->db->prefixTable('preset_usage');
        $tabel  = $this->db->prefixTable('presets');

        return $this->select('presets.*, admin.nama AS author_nama')
            ->select("(SELECT COUNT(*) FROM {$hadiah} h WHERE h.preset_id = {$tabel}.id) AS jumlah_hadiah", false)
            ->select("(SELECT COUNT(*) FROM {$acara} a WHERE a.preset_id = {$tabel}.id) AS jumlah_acara", false)
            ->select("(SELECT COUNT(*) FROM {$usage} u WHERE u.preset_id = {$tabel}.id) AS jumlah_undian", false)
            ->join('admin', 'admin.id = presets.author_id', 'left')
            ->orderBy('presets.is_default', 'DESC')
            ->orderBy('presets.name', 'ASC')
            ->findAll();
    }

    /**
     * Jadikan satu preset default (yang lain dilepas); null = tanpa default.
     */
    public function jadikanDefault(?int $id): void
    {
        $this->db->transStart();
        $this->builder()->where('is_default', 1)->update(['is_default' => 0]);
        if ($id !== null) {
            $this->builder()->where('id', $id)->update(['is_default' => 1]);
        }
        $this->db->transComplete();
    }

    /**
     * Salin preset dengan nama baru (bukan default).
     *
     * @return false|int id preset baru
     */
    public function duplikat(int $presetId, string $namaBaru, ?int $authorId)
    {
        $asal = $this->find($presetId);
        if (! $asal) {
            return false;
        }

        unset($asal['id'], $asal['slug'], $asal['created_at'], $asal['updated_at']);
        $asal['name']       = $namaBaru;
        $asal['author_id']  = $authorId;
        $asal['is_default'] = 0;
        $asal['version']    = 1;

        return $this->insert($asal);
    }

    /**
     * Get preset with all related data
     *
     * @param mixed $presetId
     */
    public function getWithAssets($presetId)
    {
        $preset = $this->find($presetId);
        if (! $preset) {
            return null;
        }

        // Decode JSON configs
        $config                       = json_decode((string) $preset['config'], true);
        $preset['config']             = is_array($config) ? self::tanpaKunciLama($config) : $this->getDefaultConfig();
        $preset['animation_config']   = json_decode($preset['animation_config'] ?? '', true) ?? [];
        $preset['sound_config']       = json_decode($preset['sound_config'] ?? '', true) ?? [];
        $preset['ui_config']          = json_decode($preset['ui_config'] ?? '', true) ?? [];
        $preset['keyboard_shortcuts'] = json_decode($preset['keyboard_shortcuts'] ?? '', true) ?? $this->getDefaultKeyboardShortcuts();

        $preset['assets'] = $this->db->table('preset_assets')
            ->where('preset_id', $presetId)
            ->get()
            ->getResultArray();

        return $preset;
    }

    /**
     * Save preset with all configs
     *
     * @param mixed $data
     */
    public function saveWithConfigs($data)
    {
        // Ensure JSON fields are encoded
        foreach (['config', 'animation_config', 'sound_config', 'ui_config', 'keyboard_shortcuts'] as $kolom) {
            if (isset($data[$kolom]) && is_array($data[$kolom])) {
                $data[$kolom] = json_encode($data[$kolom], JSON_UNESCAPED_UNICODE);
            }
        }

        if (isset($data['id'])) {
            return $this->update($data['id'], $data);
        }

        return $this->insert($data);
    }

    /**
     * Get default keyboard shortcuts
     */
    public function getDefaultKeyboardShortcuts()
    {
        return [
            'start'       => 'space',
            'stopOne'     => 's',
            'stopAll'     => 'a',
            'reset'       => 'r',
            'fullscreen'  => 'f',
            'toggleSound' => 'm',
            'toggleUI'    => 'h',
            'back'        => 'escape',
        ];
    }

    /**
     * Validate config structure
     */
    protected function validateConfig(array $data)
    {
        if (isset($data['data']['config'])) {
            $config = is_string($data['data']['config'])
                ? json_decode($data['data']['config'], true)
                : $data['data']['config'];

            if (! $config) {
                $data['data']['config'] = json_encode($this->getDefaultConfig());
            }
        }

        return $data;
    }

    /**
     * Generate slug from name
     */
    protected function generateSlug(array $data)
    {
        if (! empty($data['data']['name']) && empty($data['data']['slug'])) {
            $data['data']['slug'] = $this->createSlug($data['data']['name']);
        }

        return $data;
    }

    /**
     * Create URL-friendly slug
     *
     * @param mixed $name
     */
    private function createSlug($name)
    {
        $slug = strtolower(trim($name));
        $slug = preg_replace('/[^a-z0-9-]/', '-', $slug);
        $slug = preg_replace('/-+/', '-', $slug);
        $slug = trim($slug, '-');

        // Ensure uniqueness (builder terpisah: callback ini berjalan di tengah insert)
        $count = $this->db->table($this->table)->where('slug', $slug)->countAllResults();
        if ($count > 0) {
            $slug .= '-' . ($count + 1);
        }

        return $slug;
    }
}
