<?php

namespace App\Models;

use CodeIgniter\Model;
use Config\Database;

class PresetModel extends Model
{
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
                'gridCols'      => 3,
                'maxWidth'      => 1400,
                'gridGap'       => 3,
                'boxWidth'      => 420,
                'boxHeight'     => 140,
                'alignment'     => 'center',
                'autoFillDummy' => true,
                'autoGrid'      => true,      // kolom dihitung otomatis dari rasio layar acara
                'boxAspect'     => 3.2,       // rasio lebar:tinggi kotak pemenang
            ],
            'scene' => [
                'theme'          => 'galaxy',     // galaxy|gold|festive|ocean|corporate|neon (lihat assets/js/undian/tema.js)
                'rays'           => true,
                'stars'          => true,
                'intensity'      => 1,
                'showPrizeImage' => true,
            ],
            'styling' => [
                'theme'         => 'modern',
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
                'spinType'          => 'smooth',
                'spinSpeed'         => 100,
                'spinEasing'        => 'power2.inOut',
                'revealType'        => 'scale',
                'revealDuration'    => 600,
                'revealEasing'      => 'back.out(1.7)',
                'staggerDelay'      => 100,
                'particleEffect'    => 'both', // confetti|fireworks|both|none
                'particleIntensity' => 'medium',
                'countdownEnabled'  => true,
            ],
            'typography' => [
                'titleFont'           => 'Bebas Neue',
                'titleSize'           => 96,
                'titleWeight'         => 700,
                'titleGradient'       => true,
                'titleGradientColors' => ['#3b82f6', '#8b5cf6'],
                'slotFont'            => 'Montserrat',
                'displayFormat'       => 'nama',  // nama|kupon|both|external|id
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
     * Get all public presets with author info
     */
    public function getPublicPresets()
    {
        return $this->select('presets.*, admin.nama as author_name, brands.name as brand_name')
            ->join('admin', 'admin.id = presets.author_id', 'left')
            ->join('brands', 'brands.id = presets.brand_id', 'left')
            ->where('presets.is_public', 1)
            ->orderBy('presets.created_at', 'DESC')
            ->findAll();
    }

    /**
     * Get presets by brand
     *
     * @param mixed $brandId
     */
    public function getByBrand($brandId)
    {
        return $this->where('brand_id', $brandId)
            ->orderBy('is_default', 'DESC')
            ->orderBy('created_at', 'DESC')
            ->findAll();
    }

    /**
     * Clone a preset
     *
     * @param mixed $presetId
     * @param mixed $newName
     * @param mixed $authorId
     */
    public function clonePreset($presetId, $newName, $authorId)
    {
        $original = $this->find($presetId);
        if (! $original) {
            return false;
        }

        unset($original['id']);
        $original['name']       = $newName;
        $original['slug']       = $this->createSlug($newName);
        $original['author_id']  = $authorId;
        $original['is_default'] = 0;
        $original['is_public']  = 0;
        $original['version']    = 1;
        $original['created_at'] = date('Y-m-d H:i:s');
        $original['updated_at'] = null;

        return $this->insert($original);
    }

    /**
     * Apply preset to hadiah
     *
     * @param mixed $presetId
     * @param mixed $hadiahId
     */
    public function applyToHadiah($presetId, $hadiahId)
    {
        $preset = $this->find($presetId);
        if (! $preset) {
            return false;
        }

        $hadiahModel = new HadiahModel();

        return $hadiahModel->update($hadiahId, [
            'preset_id'  => $presetId,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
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
        $preset['config']             = json_decode($preset['config'], true) ?? $this->getDefaultConfig();
        $preset['animation_config']   = json_decode($preset['animation_config'], true) ?? [];
        $preset['sound_config']       = json_decode($preset['sound_config'], true) ?? [];
        $preset['ui_config']          = json_decode($preset['ui_config'], true) ?? [];
        $preset['keyboard_shortcuts'] = json_decode($preset['keyboard_shortcuts'], true) ?? $this->getDefaultKeyboardShortcuts();

        // Get assets
        $db               = Database::connect();
        $preset['assets'] = $db->table('preset_assets')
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
        if (isset($data['config']) && is_array($data['config'])) {
            $data['config'] = json_encode($data['config']);
        }
        if (isset($data['animation_config']) && is_array($data['animation_config'])) {
            $data['animation_config'] = json_encode($data['animation_config']);
        }
        if (isset($data['sound_config']) && is_array($data['sound_config'])) {
            $data['sound_config'] = json_encode($data['sound_config']);
        }
        if (isset($data['ui_config']) && is_array($data['ui_config'])) {
            $data['ui_config'] = json_encode($data['ui_config']);
        }
        if (isset($data['keyboard_shortcuts']) && is_array($data['keyboard_shortcuts'])) {
            $data['keyboard_shortcuts'] = json_encode($data['keyboard_shortcuts']);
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
     * Generate thumbnail for preset
     *
     * @param mixed $presetId
     */
    public function generateThumbnail($presetId)
    {
        // This would generate a preview image of the preset
        // For now, return a placeholder
        return '/assets/images/preset-thumb-default.png';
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

        // Ensure uniqueness
        $count = $this->where('slug', $slug)->countAllResults();
        if ($count > 0) {
            $slug .= '-' . ($count + 1);
        }

        return $slug;
    }

    /**
     * Get popular presets
     *
     * @param mixed $limit
     */
    public function getPopular($limit = 10)
    {
        $db = Database::connect();

        return $db->table('presets p')
            ->select('p.*, COUNT(pu.id) as usage_count, admin.nama as author_name')
            ->join('preset_usage pu', 'pu.preset_id = p.id', 'left')
            ->join('admin', 'admin.id = p.author_id', 'left')
            ->where('p.is_public', 1)
            ->groupBy('p.id')
            ->orderBy('usage_count', 'DESC')
            ->limit($limit)
            ->get()
            ->getResultArray();
    }
}
