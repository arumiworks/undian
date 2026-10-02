<?php

namespace App\Services;

use App\Models\PesertaModel;
use App\Models\HadiahModel;
use App\Models\PemenangModel;
use App\Models\PraPemenangModel;
use App\Models\RondeModel;
use App\Models\PresetModel;
use App\Models\AuditLogModel;

class UndianService
{
    protected $db;
    protected $pesertaModel;
    protected $hadiahModel;
    protected $pemenangModel;
    protected $praPemenangModel;
    protected $rondeModel;
    protected $presetModel;
    protected $auditModel;
    protected $session;
    protected $currentPreset;

    public function __construct()
    {
        $this->db = \Config\Database::connect();
        $this->pesertaModel = new PesertaModel();
        $this->hadiahModel = new HadiahModel();
        $this->pemenangModel = new PemenangModel();
        $this->praPemenangModel = new PraPemenangModel();
        $this->rondeModel = new RondeModel();
        $this->presetModel = new PresetModel();
        $this->auditModel = new AuditLogModel();
        $this->session = session();
    }

    public function setCurrentPreset($preset)
    {
        $this->currentPreset = $preset;
    }

    public function getCurrentPreset()
    {
        return $this->currentPreset;
    }

    /**
     * Initialize undian with preset - Enhanced version
     */
    public function initializeWithPreset($hadiahId, $rondeId, $presetId = null)
    {
        $hadiah = $this->hadiahModel->find($hadiahId);
        $ronde = $this->rondeModel->find($rondeId);

        if (!$hadiah || !$ronde) {
            throw new \Exception('Invalid hadiah or ronde');
        }

        // Load preset with priority: 
        // 1. Explicitly provided presetId
        // 2. Hadiah's preset_id
        // 3. Default preset
        if ($presetId) {
            $this->currentPreset = $this->presetModel->getWithAssets($presetId);
        } elseif ($hadiah['preset_id']) {
            $this->currentPreset = $this->presetModel->getWithAssets($hadiah['preset_id']);
        } else {
            // Get default preset from database or create default config
            $defaultPreset = $this->presetModel->where('is_default', 1)->first();
            if ($defaultPreset) {
                $this->currentPreset = $this->presetModel->getWithAssets($defaultPreset['id']);
            } else {
                $this->currentPreset = [
                    'id' => null,
                    'name' => 'Default',
                    'config' => $this->presetModel->getDefaultConfig()
                ];
            }
        }

        // Ensure config is properly structured
        if (!isset($this->currentPreset['config']) || !is_array($this->currentPreset['config'])) {
            $this->currentPreset['config'] = $this->presetModel->getDefaultConfig();
        }

        // Calculate grid layout with preset config
        $gridLayout = $this->calculateGridLayout($hadiah['jumlah_default']);

        // Get eligible candidates count
        $eligibleCount = $this->countEligibleCandidates($hadiahId, $rondeId);

        // Get preselected count
        $preselectedCount = $this->countPreselected($hadiahId, $rondeId);

        // Prepare initialization data
        return [
            'hadiah' => $hadiah,
            'ronde' => $ronde,
            'preset' => $this->currentPreset,
            'gridLayout' => $gridLayout,
            'eligibleCount' => $eligibleCount,
            'preselectedCount' => $preselectedCount,
            'sessionData' => [
                'undian_id' => uniqid('undian_'),
                'hadiah_id' => $hadiahId,
                'ronde_id' => $rondeId,
                'preset_id' => $this->currentPreset['id'] ?? null,
                'started_at' => null,
                'status' => 'ready'
            ]
        ];
    }

    /**
     * Calculate optimal grid layout with enhanced centering
     */
    public function calculateGridLayout($totalBoxes)
    {
        $config = $this->currentPreset['config']['layout'] ?? [];
        $cols = intval($config['gridCols'] ?? 3);
        $autoFill = $config['autoFillDummy'] ?? true;

        $rows = ceil($totalBoxes / $cols);
        $totalWithDummy = $autoFill ? $rows * $cols : $totalBoxes;
        $dummyCount = $totalWithDummy - $totalBoxes;

        // Calculate positions for centered last row
        $lastRowBoxes = $totalBoxes % $cols;
        $centerOffset = ($lastRowBoxes > 0 && !$autoFill) ? ($cols - $lastRowBoxes) / 2 : 0;

        return [
            'cols' => $cols,
            'rows' => $rows,
            'totalBoxes' => $totalBoxes,
            'totalWithDummy' => $totalWithDummy,
            'dummyCount' => $dummyCount,
            'lastRowOffset' => $centerOffset,
            'boxPositions' => $this->generateBoxPositions($totalBoxes, $cols, $autoFill),
            'config' => $config
        ];
    }

    /**
     * Generate box positions for grid with enhanced layout options
     */
    private function generateBoxPositions($total, $cols, $autoFill)
    {
        $positions = [];
        $rows = ceil($total / $cols);
        
        // Animation config from preset
        $animConfig = $this->currentPreset['config']['animation'] ?? [];
        $staggerDelay = intval($animConfig['staggerDelay'] ?? 50);
        $staggerPattern = $animConfig['staggerPattern'] ?? 'linear'; // linear, random, wave, center-out

        for ($i = 0; $i < $total; $i++) {
            $row = floor($i / $cols);
            $col = $i % $cols;

            // Check if this is last row and needs centering
            $isLastRow = $row === $rows - 1;
            $lastRowBoxes = $total % $cols;

            if ($isLastRow && $lastRowBoxes > 0 && !$autoFill) {
                // Center the last row
                $offset = ($cols - $lastRowBoxes) / 2;
                $col += $offset;
            }

            // Calculate animation delay based on pattern
            $animationDelay = $this->calculateAnimationDelay($i, $row, $col, $staggerDelay, $staggerPattern, $rows, $cols);

            $positions[] = [
                'index' => $i + 1,
                'row' => $row,
                'col' => $col,
                'isDummy' => false,
                'animationDelay' => $animationDelay,
                'isLastRow' => $isLastRow
            ];
        }

        // Add dummy boxes if auto-fill
        if ($autoFill) {
            $dummyCount = ($rows * $cols) - $total;
            for ($j = 0; $j < $dummyCount; $j++) {
                $index = $total + $j;
                $positions[] = [
                    'index' => $index + 1,
                    'row' => floor($index / $cols),
                    'col' => $index % $cols,
                    'isDummy' => true,
                    'animationDelay' => 0,
                    'isLastRow' => true
                ];
            }
        }

        return $positions;
    }

    /**
     * Calculate animation delay based on pattern
     */
    private function calculateAnimationDelay($index, $row, $col, $baseDelay, $pattern, $totalRows, $totalCols)
    {
        switch ($pattern) {
            case 'random':
                return rand(0, $baseDelay * 10);
                
            case 'wave':
                // Creates a wave effect from left to right
                return ($col + $row) * $baseDelay;
                
            case 'center-out':
                // Animates from center outwards
                $centerRow = $totalRows / 2;
                $centerCol = $totalCols / 2;
                $distance = sqrt(pow($row - $centerRow, 2) + pow($col - $centerCol, 2));
                return $distance * $baseDelay;
                
            case 'spiral':
                // Creates a spiral effect
                // Complex calculation for spiral pattern
                return $this->calculateSpiralDelay($row, $col, $totalRows, $totalCols) * $baseDelay;
                
            case 'linear':
            default:
                return $index * $baseDelay;
        }
    }

    /**
     * Calculate spiral delay for animation
     */
    private function calculateSpiralDelay($row, $col, $totalRows, $totalCols)
    {
        $layer = min($row, $col, $totalRows - 1 - $row, $totalCols - 1 - $col);
        $maxLayer = min(floor($totalRows / 2), floor($totalCols / 2));
        
        if ($layer == $maxLayer) {
            return $layer * 4;
        }
        
        $layerOffset = 0;
        for ($i = 0; $i < $layer; $i++) {
            $layerOffset += 2 * ($totalRows + $totalCols - 4 * $i - 2);
        }
        
        // Position within current layer
        if ($row == $layer) {
            return $layerOffset + ($col - $layer);
        } elseif ($col == $totalCols - 1 - $layer) {
            return $layerOffset + ($totalCols - 2 * $layer - 1) + ($row - $layer);
        } elseif ($row == $totalRows - 1 - $layer) {
            return $layerOffset + ($totalCols - 2 * $layer - 1) + ($totalRows - 2 * $layer - 1) + 
                   ($totalCols - 1 - $layer - $col);
        } else {
            return $layerOffset + 2 * ($totalCols - 2 * $layer - 1) + ($totalRows - 2 * $layer - 1) + 
                   ($totalRows - 1 - $layer - $row);
        }
    }

    /**
     * Start undian with enhanced animation data
     */
    public function startUndian($sessionData)
    {
        // Acquire lock
        if (!$this->acquireLock()) {
            return [
                'success' => false,
                'message' => 'Another lottery is running'
            ];
        }

        // Update session
        $sessionData['started_at'] = microtime(true);
        $sessionData['status'] = 'running';
        $sessionData['preset_config'] = $this->currentPreset['config'] ?? null;
        $this->session->set('undian_session', $sessionData);

        // Get animation candidates
        $candidates = $this->getAnimationCandidates(
            $sessionData['hadiah_id'],
            $sessionData['ronde_id']
        );

        // Prepare enhanced animation data
        $animationData = $this->prepareAnimationData($candidates);

        // Log start with detailed info
        $this->auditModel->insert([
            'admin_id' => $this->session->get('admin_id'),
            'aksi' => 'UNDIAN_START_ENHANCED',
            'detail' => json_encode([
                'session_id' => $sessionData['undian_id'],
                'hadiah_id' => $sessionData['hadiah_id'],
                'ronde_id' => $sessionData['ronde_id'],
                'preset_id' => $sessionData['preset_id'],
                'preset_name' => $this->currentPreset['name'] ?? 'Default',
                'candidate_count' => count($candidates),
                'animation_config' => $animationData
            ])
        ]);

        return [
            'success' => true,
            'sessionId' => $sessionData['undian_id'],
            'animationData' => $animationData,
            'candidates' => $candidates,
            'presetConfig' => $this->currentPreset['config'] ?? null
        ];
    }

    /**
     * Get candidates for animation with enhanced display format
     */
    public function getAnimationCandidates($hadiahId, $rondeId)
    {
        $eligible = $this->ambilKandidatEligible($hadiahId, $rondeId);
        
        // Get display format from preset typography config
        $typographyConfig = $this->currentPreset['config']['typography'] ?? [];
        $displayFormat = $typographyConfig['displayFormat'] ?? 'nama';

        $candidates = [];
        foreach ($eligible as $peserta) {
            $displayText = $this->generateTokenTampilan($peserta, $displayFormat);
            
            $candidates[] = [
                'id' => $peserta['id'],
                'display' => $displayText,
                'nama' => $peserta['nama'],
                'kupon' => $peserta['kupon_undian'],
                'external_code' => $peserta['external_code'],
                'meta' => json_decode($peserta['meta'] ?? '{}', true)
            ];
        }

        // Duplicate if too few for smooth animation
        $minCandidates = intval($this->currentPreset['config']['animation']['minCandidates'] ?? 100);
        while (count($candidates) < $minCandidates && count($candidates) > 0) {
            $candidates = array_merge($candidates, $candidates);
        }

        // Shuffle for randomness
        shuffle($candidates);

        return $candidates;
    }

    /**
     * Prepare enhanced animation data based on preset
     */
    private function prepareAnimationData($candidates)
    {
        $animConfig = $this->currentPreset['config']['animation'] ?? [];
        $soundConfig = $this->currentPreset['config']['sound'] ?? [];

        return [
            // Spin animations
            'spinType' => $animConfig['spinType'] ?? 'smooth',
            'spinSpeed' => intval($animConfig['spinSpeed'] ?? 100),
            'spinEasing' => $animConfig['spinEasing'] ?? 'power2.inOut',
            'spinDirection' => $animConfig['spinDirection'] ?? 'vertical', // vertical, horizontal, both
            
            // Reveal animations
            'revealType' => $animConfig['revealType'] ?? 'scale',
            'revealDuration' => intval($animConfig['revealDuration'] ?? 600),
            'revealEasing' => $animConfig['revealEasing'] ?? 'back.out(1.7)',
            'staggerDelay' => intval($animConfig['staggerDelay'] ?? 100),
            'staggerPattern' => $animConfig['staggerPattern'] ?? 'linear',
            
            // Particle effects
            'particleEffect' => $animConfig['particleEffect'] ?? 'confetti',
            'particleIntensity' => $animConfig['particleIntensity'] ?? 'medium',
            'particleColors' => $animConfig['particleColors'] ?? ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981'],
            
            // Sound configuration
            'soundEnabled' => $soundConfig['enabled'] ?? true,
            'soundVolume' => intval($soundConfig['volume'] ?? 70),
            'soundEffects' => [
                'start' => $soundConfig['startSound'] ?? 'bell',
                'spin' => $soundConfig['spinSound'] ?? 'tick',
                'reveal' => $soundConfig['revealSound'] ?? 'win',
                'celebration' => $soundConfig['celebrationSound'] ?? 'fanfare'
            ],
            
            // Candidate pool for animation
            'candidatePool' => array_slice($candidates, 0, 200), // Limit for performance
            
            // Additional effects
            'glowEffect' => $animConfig['glowEffect'] ?? true,
            'shakeEffect' => $animConfig['shakeEffect'] ?? false,
            'pulseEffect' => $animConfig['pulseEffect'] ?? true,
            'bounceOnReveal' => $animConfig['bounceOnReveal'] ?? true
        ];
    }

    /**
     * Execute lottery with enhanced features and complete animation support
     */
    public function executeDrawWithAnimation($hadiahId, $rondeId, $mode = 'all')
    {
        $this->db->transStart();

        try {
            $hadiah = $this->hadiahModel->find($hadiahId);
            $jumlahPemenang = $hadiah['jumlah_default'];

            // Process preselected
            $preselected = $this->prosesPreselected($hadiahId, $rondeId, $jumlahPemenang);
            $sisaKuota = $jumlahPemenang - count($preselected);

            $pemenangFinal = $preselected;

            // Random selection for remaining quota
            if ($sisaKuota > 0) {
                $kandidatEligible = $this->ambilKandidatEligible($hadiahId, $rondeId);

                // Filter out preselected
                $preselectedIds = array_column($preselected, 'peserta_id');
                $kandidatFiltered = array_filter($kandidatEligible, function ($k) use ($preselectedIds) {
                    return !in_array($k['id'], $preselectedIds);
                });

                // Random pick with cryptographically secure random
                $pemenangTambahan = $this->acakPemenang($kandidatFiltered, $sisaKuota);

                foreach ($pemenangTambahan as $p) {
                    $pemenangFinal[] = [
                        'peserta_id' => $p['id'],
                        'is_preselected' => false
                    ];
                }
            }

            // Shuffle for display order
            shuffle($pemenangFinal);

            // Save winners with enhanced animation data
            $results = [];
            $typographyConfig = $this->currentPreset['config']['typography'] ?? [];
            $displayFormat = $typographyConfig['displayFormat'] ?? 'nama';
            $animConfig = $this->currentPreset['config']['animation'] ?? [];

            foreach ($pemenangFinal as $index => $pemenang) {
                $peserta = $this->pesertaModel->find($pemenang['peserta_id']);
                $displayToken = $this->generateTokenTampilan($peserta, $displayFormat, $index + 1);

                // Calculate reveal timing based on mode and pattern
                $revealDelay = $this->calculateRevealDelay($index, $mode, $animConfig);

                $animationData = [
                    'revealDelay' => $revealDelay,
                    'boxIndex' => $index + 1,
                    'animationType' => $animConfig['revealType'] ?? 'scale',
                    'duration' => $animConfig['revealDuration'] ?? 600,
                    'easing' => $animConfig['revealEasing'] ?? 'back.out(1.7)',
                    'particleEffect' => $animConfig['particleEffect'] ?? 'confetti',
                    'glowColor' => $this->currentPreset['config']['styling']['glowColor'] ?? '#3b82f6'
                ];

                $dataInsert = [
                    'peserta_id' => $pemenang['peserta_id'],
                    'hadiah_id' => $hadiahId,
                    'ronde_id' => $rondeId,
                    'is_preselected' => $pemenang['is_preselected'] ? 1 : 0,
                    'display_token' => $displayToken,
                    'urutan_ke' => $index + 1,
                    'display_order' => $index + 1,
                    'animation_data' => json_encode($animationData),
                    'dibatalkan' => 0,
                    'created_at' => date('Y-m-d H:i:s')
                ];

                $this->pemenangModel->insert($dataInsert);
                $insertId = $this->pemenangModel->getInsertID();

                $results[] = [
                    'id' => $insertId,
                    'peserta' => $peserta,
                    'display_token' => $displayToken,
                    'urutan_ke' => $index + 1,
                    'animation_data' => $animationData,
                    'is_preselected' => $pemenang['is_preselected']
                ];
            }

            // Record preset usage with detailed snapshot
            if ($this->currentPreset && isset($this->currentPreset['id'])) {
                $this->db->table('preset_usage')->insert([
                    'preset_id' => $this->currentPreset['id'],
                    'ronde_id' => $rondeId,
                    'hadiah_id' => $hadiahId,
                    'applied_by' => $this->session->get('admin_id'),
                    'config_snapshot' => json_encode($this->currentPreset['config']),
                    'notes' => "Mode: {$mode}, Winners: " . count($results),
                    'created_at' => date('Y-m-d H:i:s')
                ]);

                // Update preset usage count
                $this->db->table('presets')
                    ->where('id', $this->currentPreset['id'])
                    ->set('version', 'version + 1', false)
                    ->update();
            }

            // Comprehensive audit log
            $this->auditModel->insert([
                'admin_id' => $this->session->get('admin_id'),
                'aksi' => 'UNDIAN_EXECUTE_ENHANCED',
                'detail' => json_encode([
                    'hadiah_id' => $hadiahId,
                    'ronde_id' => $rondeId,
                    'mode' => $mode,
                    'total_winners' => count($results),
                    'preselected_count' => count($preselected),
                    'random_count' => count($results) - count($preselected),
                    'preset_used' => $this->currentPreset['name'] ?? 'default',
                    'preset_config' => $this->currentPreset['config'] ?? null,
                    'animation_mode' => $mode,
                    'timestamp' => microtime(true)
                ])
            ]);

            $this->db->transComplete();

            if ($this->db->transStatus() === false) {
                throw new \Exception('Transaction failed');
            }

            // Clear session
            $this->session->remove('undian_session');
            
            // Release lock
            $this->releaseLock();

            return [
                'success' => true,
                'winners' => $results,
                'metadata' => [
                    'total' => count($results),
                    'preselected' => count($preselected),
                    'random' => count($results) - count($preselected),
                    'mode' => $mode,
                    'preset' => $this->currentPreset['name'] ?? 'default',
                    'animation_config' => $animConfig
                ]
            ];
        } catch (\Exception $e) {
            $this->db->transRollback();
            $this->releaseLock();

            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Calculate reveal delay based on mode and pattern
     */
    private function calculateRevealDelay($index, $mode, $animConfig)
    {
        $baseDelay = intval($animConfig['staggerDelay'] ?? 100);
        
        if ($mode === 'one') {
            // Sequential reveal with longer delays
            return $index * max($baseDelay * 10, 1000);
        } else {
            // All at once with staggered animation
            $pattern = $animConfig['staggerPattern'] ?? 'linear';
            
            switch ($pattern) {
                case 'random':
                    return rand(0, $baseDelay * 5);
                case 'center-out':
                    // Assumes center index
                    $center = floor($index / 2);
                    return abs($index - $center) * $baseDelay;
                case 'edges-in':
                    // Edges first, then center
                    return (floor($index / 2) - abs($index - floor($index / 2))) * $baseDelay;
                default:
                    return $index * $baseDelay;
            }
        }
    }

    // Include other necessary methods...
    
    public function countEligibleCandidates($hadiahId, $rondeId)
    {
        $hadiah = $this->hadiahModel->find($hadiahId);
        $builder = $this->db->table('peserta');
        $builder->where('aktif', 1);

        if (!$hadiah['bolehMenangLebihDariSatu']) {
            $builder->whereNotIn('id', function ($subquery) {
                return $subquery->select('peserta_id')
                    ->from('pemenang')
                    ->where('dibatalkan', 0);
            });
        }

        if (!$hadiah['bolehMenangLagiSamaPrize']) {
            $builder->whereNotIn('id', function ($subquery) use ($hadiahId) {
                return $subquery->select('peserta_id')
                    ->from('pemenang')
                    ->where('hadiah_id', $hadiahId)
                    ->where('dibatalkan', 0);
            });
        }

        return $builder->countAllResults();
    }

    public function countPreselected($hadiahId, $rondeId)
    {
        return $this->praPemenangModel
            ->where('hadiah_id', $hadiahId)
            ->where('ronde_id', $rondeId)
            ->countAllResults();
    }

    public function ambilKandidatEligible($hadiahId, $rondeId, $opsi = [])
    {
        $hadiah = $this->hadiahModel->find($hadiahId);
        $builder = $this->db->table('peserta');
        $builder->where('aktif', 1);

        if (!$hadiah['bolehMenangLebihDariSatu']) {
            $builder->whereNotIn('id', function ($subquery) {
                return $subquery->select('peserta_id')
                    ->from('pemenang')
                    ->where('dibatalkan', 0);
            });
        }

        if (!$hadiah['bolehMenangLagiSamaPrize']) {
            $builder->whereNotIn('id', function ($subquery) use ($hadiahId) {
                return $subquery->select('peserta_id')
                    ->from('pemenang')
                    ->where('hadiah_id', $hadiahId)
                    ->where('dibatalkan', 0);
            });
        }

        return $builder->get()->getResultArray();
    }

    public function prosesPreselected($hadiahId, $rondeId, $jumlahPemenang)
    {
        $preselected = $this->praPemenangModel
            ->where('hadiah_id', $hadiahId)
            ->where('ronde_id', $rondeId)
            ->findAll();

        $hasilPreselected = [];
        foreach ($preselected as $pre) {
            $peserta = $this->pesertaModel->find($pre['peserta_id']);
            if ($peserta && $peserta['aktif']) {
                $hasilPreselected[] = [
                    'peserta_id' => $pre['peserta_id'],
                    'is_preselected' => true
                ];

                if (count($hasilPreselected) >= $jumlahPemenang) {
                    break;
                }
            }
        }

        return $hasilPreselected;
    }

    public function acakPemenang($kandidat, $jumlahDibutuhkan, $seed = null)
    {
        if (count($kandidat) <= $jumlahDibutuhkan) {
            return $kandidat;
        }

        $hasil = [];
        $kandidatCopy = $kandidat;

        for ($i = 0; $i < $jumlahDibutuhkan; $i++) {
            if (empty($kandidatCopy)) break;

            $maxIndex = count($kandidatCopy) - 1;
            $randomIndex = random_int(0, $maxIndex);

            $hasil[] = $kandidatCopy[$randomIndex];
            array_splice($kandidatCopy, $randomIndex, 1);
        }

        return $hasil;
    }

    public function generateTokenTampilan($peserta, $format = 'nama', $urutan = 1)
    {
        switch ($format) {
            case 'id':
                return str_pad($peserta['id'], 6, '0', STR_PAD_LEFT);
                
            case 'kupon':
            case 'kuponUndian':
                return $peserta['kupon_undian'] ?? 'TMP-' . str_pad($peserta['id'], 5, '0', STR_PAD_LEFT);
                
            case 'external':
                return $peserta['external_code'] ?? 'EXT-' . str_pad($peserta['id'], 5, '0', STR_PAD_LEFT);
                
            case 'both':
                $kupon = $peserta['kupon_undian'] ?? 'TMP-' . str_pad($peserta['id'], 5, '0', STR_PAD_LEFT);
                return $peserta['nama'] . ' (' . $kupon . ')';
                
            case 'number':
                return '#' . str_pad($urutan, 3, '0', STR_PAD_LEFT);
                
            case 'nama':
            default:
                return $peserta['nama'];
        }
    }

    public function acquireLock()
    {
        $adminId = $this->session->get('admin_id');
        $lock = $this->db->table('draw_lock')->where('id', 1)->get()->getRowArray();

        if (!$lock) {
            $this->db->table('draw_lock')->insert([
                'id' => 1,
                'is_locked' => 1,
                'locked_by' => $adminId,
                'locked_at' => date('Y-m-d H:i:s')
            ]);
            return true;
        }

        if ($lock['is_locked'] && $lock['locked_by'] != $adminId) {
            $lockTime = strtotime($lock['locked_at']);
            if (time() - $lockTime > 300) { // 5 minutes timeout
                $this->releaseLock();
            } else {
                return false;
            }
        }

        $this->db->table('draw_lock')
            ->where('id', 1)
            ->update([
                'is_locked' => 1,
                'locked_by' => $adminId,
                'locked_at' => date('Y-m-d H:i:s')
            ]);

        return true;
    }

    public function releaseLock()
    {
        $this->db->table('draw_lock')
            ->where('id', 1)
            ->update([
                'is_locked' => 0,
                'locked_by' => null,
                'locked_at' => null
            ]);

        return true;
    }

    public function checkLockStatus()
    {
        $lock = $this->db->table('draw_lock')->where('id', 1)->get()->getRowArray();

        if (!$lock || !$lock['is_locked']) {
            return ['locked' => false];
        }

        $lockTime = strtotime($lock['locked_at']);
        if (time() - $lockTime > 300) {
            $this->releaseLock();
            return ['locked' => false];
        }

        return [
            'locked' => true,
            'locked_by' => $lock['locked_by'],
            'locked_at' => $lock['locked_at'],
            'is_mine' => $lock['locked_by'] == $this->session->get('admin_id')
        ];
    }
}