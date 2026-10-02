<?php

namespace App\Controllers;

use App\Services\UndianService;
use App\Models\HadiahModel;
use App\Models\RondeModel;
use App\Models\PesertaModel;
use App\Models\PemenangModel;
use App\Models\PresetModel;

class Undian extends BaseController
{
    protected $undianService;
    protected $hadiahModel;
    protected $rondeModel;
    protected $pesertaModel;
    protected $pemenangModel;
    protected $presetModel;

    public function __construct()
    {
        $this->undianService = new UndianService();
        $this->hadiahModel = new HadiahModel();
        $this->rondeModel = new RondeModel();
        $this->pesertaModel = new PesertaModel();
        $this->pemenangModel = new PemenangModel();
        $this->presetModel = new PresetModel();
    }

    /**
     * Enhanced Wizard UI
     */
    public function index()
    {
        // Get hadiah with templates
        $hadiah = $this->hadiahModel->getWithPemenangCount();

        // Get active rounds
        $ronde = $this->rondeModel->getActiveRonde();

        // Get presets
        $presets = $this->presetModel->getPublicPresets();
        $popularPresets = $this->presetModel->getPopular(6);

        // Get templates for quick setup
        $db = \Config\Database::connect();
        $templates = $db->table('hadiah_templates')
            ->where('is_active', 1)
            ->orderBy('category', 'ASC')
            ->orderBy('name', 'ASC')
            ->get()
            ->getResultArray();

        $data = [
            'title' => 'Wizard Konfigurasi Undian',
            'hadiah' => $hadiah,
            'ronde' => $ronde,
            'presets' => $presets,
            'popularPresets' => $popularPresets,
            'templates' => $templates,
            'defaultPreset' => $this->presetModel->getDefaultConfig()
        ];

        return view('undian/wizard', $data);
    }

    /**
     * Initialize undian with preset
     */
    public function initialize()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $hadiahId = $this->request->getPost('hadiah_id');
        $rondeId = $this->request->getPost('ronde_id');
        $presetId = $this->request->getPost('preset_id');

        try {
            $initData = $this->undianService->initializeWithPreset($hadiahId, $rondeId, $presetId);

            return $this->response->setJSON([
                'success' => true,
                'hadiah' => $initData['hadiah'],
                'ronde' => $initData['ronde'],
                'preset' => $initData['preset'],
                'gridLayout' => $initData['gridLayout'],
                'eligibleCount' => $initData['eligibleCount'],
                'preselectedCount' => $initData['preselectedCount'],
                'sessionData' => $initData['sessionData']
            ]);
        } catch (\Exception $e) {
            return $this->response->setJSON([
                'success' => false,
                'message' => $e->getMessage()
            ]);
        }
    }

    /**
     * Enhanced fullscreen view
     */
    public function fullscreen($hadiahId, $rondeId)
    {
        $hadiah = $this->hadiahModel->find($hadiahId);
        $ronde = $this->rondeModel->find($rondeId);

        if (!$hadiah || !$ronde) {
            return redirect()->to('/undian')->with('error', 'Data tidak valid');
        }

        // Get preset
        $presetId = $this->request->getGet('preset') ?? $hadiah['preset_id'];
        $preset = null;

        if ($presetId) {
            $preset = $this->presetModel->getWithAssets($presetId);
        }

        if (!$preset) {
            $preset = [
                'config' => $this->presetModel->getDefaultConfig(),
                'name' => 'Default'
            ];
        }

        // Initialize service with preset
        // benar: gunakan setter publik
        $this->undianService->setCurrentPreset($preset);

        // Get grid layout
        $gridLayout = $this->undianService->calculateGridLayout($hadiah['jumlah_default']);

        // Check eligibility
        $eligibleCount = $this->undianService->countEligibleCandidates($hadiahId, $rondeId);
        $preselectedCount = $this->undianService->countPreselected($hadiahId, $rondeId);

        $data = [
            'title' => 'Undian ' . $hadiah['nama'],
            'hadiah' => $hadiah,
            'ronde' => $ronde,
            'preset' => $preset,
            'gridLayout' => $gridLayout,
            'eligibleCount' => $eligibleCount,
            'preselectedCount' => $preselectedCount,
            'csrfToken' => csrf_hash(),
            'csrfName' => csrf_token()
        ];

        return view('undian/layar_fullscreen', $data);
    }

    /**
     * Start undian with animation
     */
    public function start()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $hadiahId = $this->request->getPost('hadiah_id');
        $rondeId = $this->request->getPost('ronde_id');

        $sessionData = [
            'undian_id' => uniqid('undian_'),
            'hadiah_id' => $hadiahId,
            'ronde_id' => $rondeId,
            'preset_id' => $this->request->getPost('preset_id'),
            'started_at' => microtime(true),
            'status' => 'running'
        ];

        $result = $this->undianService->startUndian($sessionData);

        return $this->response->setJSON($result);
    }

    /**
     * Get animation candidates
     */
    public function getCandidates()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $hadiahId = session()->get('undian_session')['hadiah_id'] ?? $this->request->getGet('hadiah_id');
        $rondeId = session()->get('undian_session')['ronde_id'] ?? $this->request->getGet('ronde_id');

        $candidates = $this->undianService->getAnimationCandidates($hadiahId, $rondeId);

        return $this->response->setJSON([
            'success' => true,
            'candidates' => $candidates,
            'total' => count($candidates)
        ]);
    }

    /**
     * Stop with reveal one by one
     */
    public function stopOne()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $sessionData = session()->get('undian_session');
        if (!$sessionData) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Sesi tidak valid'
            ]);
        }

        $result = $this->undianService->executeDrawWithAnimation(
            $sessionData['hadiah_id'],
            $sessionData['ronde_id'],
            'one'
        );

        // Clear session
        session()->remove('undian_session');

        // Format for frontend
        if ($result['success']) {
            $sequence = [];
            foreach ($result['winners'] as $winner) {
                $sequence[] = [
                    'id' => $winner['id'],
                    'nama' => $winner['peserta']['nama'],
                    'token' => $winner['display_token'],
                    'display' => $winner['display_token'],
                    'urutan' => $winner['urutan_ke'],
                    'index' => $winner['urutan_ke'],
                    'animation_data' => $winner['animation_data']
                ];
            }

            $result['sequence'] = $sequence;
        }

        return $this->response->setJSON($result);
    }

    /**
     * Stop with reveal all at once
     */
    public function stopAll()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $sessionData = session()->get('undian_session');
        if (!$sessionData) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Sesi tidak valid'
            ]);
        }

        $result = $this->undianService->executeDrawWithAnimation(
            $sessionData['hadiah_id'],
            $sessionData['ronde_id'],
            'all'
        );

        // Clear session
        session()->remove('undian_session');

        // Format for frontend
        if ($result['success']) {
            $winners = [];
            foreach ($result['winners'] as $winner) {
                $winners[] = [
                    'id' => $winner['id'],
                    'nama' => $winner['peserta']['nama'],
                    'token' => $winner['display_token'],
                    'display' => $winner['display_token'],
                    'urutan' => $winner['urutan_ke'],
                    'index' => $winner['urutan_ke'],
                    'animation_data' => $winner['animation_data']
                ];
            }

            $result['winners'] = $winners;
        }

        return $this->response->setJSON($result);
    }

    /**
     * Release lock
     */
    public function releaseLock()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $this->undianService->releaseLock();
        session()->remove('undian_session');

        return $this->response->setJSON([
            'success' => true,
            'message' => 'Lock released'
        ]);
    }

    /**
     * Get undian status
     */
    public function status()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $lockStatus = $this->undianService->checkLockStatus();
        $sessionData = session()->get('undian_session');

        return $this->response->setJSON([
            'locked' => $lockStatus['locked'],
            'is_mine' => $lockStatus['is_mine'] ?? false,
            'undian_aktif' => !empty($sessionData),
            'session_data' => $sessionData
        ]);
    }

    /**
     * Preview with custom settings
     */
    public function preview()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $settings = $this->request->getPost('settings');
        $hadiahId = $this->request->getPost('hadiah_id');

        $hadiah = $this->hadiahModel->find($hadiahId);
        if (!$hadiah) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Hadiah tidak ditemukan'
            ]);
        }

        // Parse settings
        $config = is_string($settings) ? json_decode($settings, true) : $settings;

        // Generate preview data
        $gridLayout = $this->calculatePreviewGrid($hadiah['jumlah_default'], $config);

        return $this->response->setJSON([
            'success' => true,
            'gridLayout' => $gridLayout,
            'config' => $config
        ]);
    }

    /**
     * Save custom preset
     */
    public function savePreset()
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $data = [
            'name' => $this->request->getPost('name'),
            'config' => $this->request->getPost('config'),
            'animation_config' => $this->request->getPost('animation_config'),
            'sound_config' => $this->request->getPost('sound_config'),
            'ui_config' => $this->request->getPost('ui_config'),
            'author_id' => session()->get('admin_id'),
            'is_public' => $this->request->getPost('is_public') ? 1 : 0
        ];

        $result = $this->presetModel->saveWithConfigs($data);

        if ($result) {
            return $this->response->setJSON([
                'success' => true,
                'message' => 'Preset berhasil disimpan',
                'preset_id' => $result
            ]);
        }

        return $this->response->setJSON([
            'success' => false,
            'message' => 'Gagal menyimpan preset'
        ]);
    }

    /**
     * Clone existing preset
     */
    public function clonePreset($presetId)
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $newName = $this->request->getPost('name') ?? 'Copy of Preset';
        $authorId = session()->get('admin_id');

        $result = $this->presetModel->clonePreset($presetId, $newName, $authorId);

        if ($result) {
            return $this->response->setJSON([
                'success' => true,
                'message' => 'Preset berhasil diduplikasi',
                'preset_id' => $result
            ]);
        }

        return $this->response->setJSON([
            'success' => false,
            'message' => 'Gagal menduplikasi preset'
        ]);
    }

    /**
     * Calculate preview grid
     */
    private function calculatePreviewGrid($totalBoxes, $config)
    {
        $layout = $config['layout'] ?? [];
        $cols = $layout['gridCols'] ?? 3;
        $autoFill = $layout['autoFillDummy'] ?? true;

        $rows = ceil($totalBoxes / $cols);
        $totalWithDummy = $autoFill ? $rows * $cols : $totalBoxes;
        $dummyCount = $totalWithDummy - $totalBoxes;

        $positions = [];
        for ($i = 0; $i < $totalWithDummy; $i++) {
            $positions[] = [
                'index' => $i + 1,
                'row' => floor($i / $cols),
                'col' => $i % $cols,
                'isDummy' => $i >= $totalBoxes
            ];
        }

        return [
            'cols' => $cols,
            'rows' => $rows,
            'totalBoxes' => $totalBoxes,
            'totalWithDummy' => $totalWithDummy,
            'dummyCount' => $dummyCount,
            'positions' => $positions
        ];
    }
}
