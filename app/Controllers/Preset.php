<?php

namespace App\Controllers;

use App\Models\PresetModel;
use App\Models\BrandModel;
use App\Models\AuditLogModel;

class Preset extends BaseController
{
    protected $presetModel;
    protected $brandModel;
    protected $auditModel;
    
    public function __construct()
    {
        $this->presetModel = new PresetModel();
        $this->brandModel = new BrandModel();
        $this->auditModel = new AuditLogModel();
    }
    
    /**
     * List all presets
     */
    public function index()
    {
        $filter = $this->request->getGet('filter') ?? 'all';
        $search = $this->request->getGet('search');
        
        $presets = [];
        
        switch ($filter) {
            case 'mine':
                $presets = $this->presetModel
                    ->where('author_id', session()->get('admin_id'))
                    ->orderBy('created_at', 'DESC')
                    ->findAll();
                break;
            case 'public':
                $presets = $this->presetModel->getPublicPresets();
                break;
            case 'popular':
                $presets = $this->presetModel->getPopular(20);
                break;
            default:
                $presets = $this->presetModel
                    ->orderBy('is_default', 'DESC')
                    ->orderBy('created_at', 'DESC')
                    ->findAll();
        }
        
        if ($search) {
            $presets = array_filter($presets, function($p) use ($search) {
                return stripos($p['name'], $search) !== false;
            });
        }
        
        $data = [
            'title' => 'Manajemen Preset',
            'presets' => $presets,
            'filter' => $filter,
            'search' => $search,
            'brands' => $this->brandModel->findAll()
        ];
        
        return view('preset/index', $data);
    }
    
    /**
     * Create new preset
     */
    public function create()
    {
        $data = [
            'title' => 'Buat Preset Baru',
            'brands' => $this->brandModel->findAll(),
            'defaultConfig' => $this->presetModel->getDefaultConfig(),
            'validation' => \Config\Services::validation()
        ];
        
        return view('preset/create', $data);
    }
    
    /**
     * Store new preset
     */
    public function store()
    {
        $rules = [
            'name' => 'required|min_length[3]|max_length[191]',
            'brand_id' => 'permit_empty|numeric',
            'cols' => 'required|numeric|greater_than[0]|less_than[7]',
            'is_public' => 'permit_empty'
        ];
        
        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $this->validator->getErrors());
        }
        
        $config = $this->buildConfigFromRequest();
        
        $data = [
            'name' => $this->request->getPost('name'),
            'brand_id' => $this->request->getPost('brand_id') ?: null,
            'cols' => $this->request->getPost('cols'),
            'config' => json_encode($config),
            'animation_config' => json_encode($config['animation'] ?? []),
            'sound_config' => json_encode($config['sound'] ?? []),
            'ui_config' => json_encode($config['ui'] ?? []),
            'keyboard_shortcuts' => json_encode($this->presetModel->getDefaultKeyboardShortcuts()),
            'author_id' => session()->get('admin_id'),
            'is_public' => $this->request->getPost('is_public') ? 1 : 0,
            'version' => 1
        ];
        
        $presetId = $this->presetModel->insert($data);
        
        if ($presetId) {
            // Generate thumbnail
            $thumbnail = $this->presetModel->generateThumbnail($presetId);
            $this->presetModel->update($presetId, ['thumbnail_url' => $thumbnail]);
            
            // Log
            $this->auditModel->insert([
                'admin_id' => session()->get('admin_id'),
                'aksi' => 'CREATE_PRESET',
                'detail' => json_encode([
                    'preset_id' => $presetId,
                    'name' => $data['name']
                ])
            ]);
            
            return redirect()->to('/preset')->with('success', 'Preset berhasil dibuat');
        }
        
        return redirect()->back()->withInput()->with('error', 'Gagal membuat preset');
    }
    
    /**
     * Edit preset
     */
    public function edit($id)
    {
        $preset = $this->presetModel->getWithAssets($id);
        
        if (!$preset) {
            return redirect()->to('/preset')->with('error', 'Preset tidak ditemukan');
        }
        
        // Check ownership
        if ($preset['author_id'] != session()->get('admin_id') && !session()->get('is_super_admin')) {
            return redirect()->to('/preset')->with('error', 'Anda tidak memiliki akses untuk mengedit preset ini');
        }
        
        $data = [
            'title' => 'Edit Preset',
            'preset' => $preset,
            'brands' => $this->brandModel->findAll(),
            'validation' => \Config\Services::validation()
        ];
        
        return view('preset/edit', $data);
    }
    
    /**
     * Update preset
     */
    public function update($id)
    {
        $preset = $this->presetModel->find($id);
        
        if (!$preset) {
            return redirect()->to('/preset')->with('error', 'Preset tidak ditemukan');
        }
        
        // Check ownership
        if ($preset['author_id'] != session()->get('admin_id') && !session()->get('is_super_admin')) {
            return redirect()->to('/preset')->with('error', 'Anda tidak memiliki akses');
        }
        
        $rules = [
            'name' => 'required|min_length[3]|max_length[191]',
            'cols' => 'required|numeric|greater_than[0]|less_than[7]'
        ];
        
        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $this->validator->getErrors());
        }
        
        $config = $this->buildConfigFromRequest();
        
        $data = [
            'name' => $this->request->getPost('name'),
            'brand_id' => $this->request->getPost('brand_id') ?: null,
            'cols' => $this->request->getPost('cols'),
            'config' => json_encode($config),
            'animation_config' => json_encode($config['animation'] ?? []),
            'sound_config' => json_encode($config['sound'] ?? []),
            'ui_config' => json_encode($config['ui'] ?? []),
            'is_public' => $this->request->getPost('is_public') ? 1 : 0,
            'version' => $preset['version'] + 1
        ];
        
        $this->presetModel->update($id, $data);
        
        // Log
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'UPDATE_PRESET',
            'detail' => json_encode([
                'preset_id' => $id,
                'name' => $data['name'],
                'version' => $data['version']
            ])
        ]);
        
        return redirect()->to('/preset')->with('success', 'Preset berhasil diperbarui');
    }
    
    /**
     * Delete preset
     */
    public function delete($id)
    {
        $preset = $this->presetModel->find($id);
        
        if (!$preset) {
            return $this->response->setJSON(['success' => false, 'message' => 'Preset tidak ditemukan']);
        }
        
        // Check ownership
        if ($preset['author_id'] != session()->get('admin_id') && !session()->get('is_super_admin')) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak memiliki akses']);
        }
        
        // Check if default
        if ($preset['is_default']) {
            return $this->response->setJSON(['success' => false, 'message' => 'Preset default tidak dapat dihapus']);
        }
        
        // Check usage
        $db = \Config\Database::connect();
        $usage = $db->table('preset_usage')->where('preset_id', $id)->countAllResults();
        
        if ($usage > 0) {
            return $this->response->setJSON([
                'success' => false, 
                'message' => "Preset telah digunakan $usage kali dan tidak dapat dihapus"
            ]);
        }
        
        $this->presetModel->delete($id);
        
        // Log
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'DELETE_PRESET',
            'detail' => json_encode([
                'preset_id' => $id,
                'name' => $preset['name']
            ])
        ]);
        
        return $this->response->setJSON(['success' => true, 'message' => 'Preset berhasil dihapus']);
    }
    
    /**
     * Clone preset
     */
    public function clone($id)
    {
        if (!$this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }
        
        $newName = $this->request->getPost('name') ?? 'Copy of Preset';
        $authorId = session()->get('admin_id');
        
        $newId = $this->presetModel->clonePreset($id, $newName, $authorId);
        
        if ($newId) {
            // Log
            $this->auditModel->insert([
                'admin_id' => $authorId,
                'aksi' => 'CLONE_PRESET',
                'detail' => json_encode([
                    'original_id' => $id,
                    'new_id' => $newId,
                    'name' => $newName
                ])
            ]);
            
            return $this->response->setJSON([
                'success' => true,
                'message' => 'Preset berhasil diduplikasi',
                'preset_id' => $newId
            ]);
        }
        
        return $this->response->setJSON([
            'success' => false,
            'message' => 'Gagal menduplikasi preset'
        ]);
    }
    
    /**
     * Preview preset
     */
    public function preview($id)
    {
        $preset = $this->presetModel->getWithAssets($id);
        
        if (!$preset) {
            return $this->response->setJSON(['success' => false, 'message' => 'Preset tidak ditemukan']);
        }
        
        // Generate preview HTML
        $previewHtml = $this->generatePreviewHtml($preset);
        
        return $this->response->setJSON([
            'success' => true,
            'html' => $previewHtml,
            'config' => $preset['config']
        ]);
    }
    
    /**
     * Export preset
     */
    public function export($id)
    {
        $preset = $this->presetModel->getWithAssets($id);
        
        if (!$preset) {
            return redirect()->to('/preset')->with('error', 'Preset tidak ditemukan');
        }
        
        // Remove sensitive data
        unset($preset['author_id'], $preset['created_at'], $preset['updated_at']);
        
        // Create JSON export
        $export = [
            'version' => '1.0',
            'exported_at' => date('Y-m-d H:i:s'),
            'preset' => $preset
        ];
        
        // Download as JSON
        return $this->response
            ->setHeader('Content-Type', 'application/json')
            ->setHeader('Content-Disposition', 'attachment; filename="preset_' . $preset['slug'] . '.json"')
            ->setBody(json_encode($export, JSON_PRETTY_PRINT));
    }
    
    /**
     * Import preset
     */
    public function import()
    {
        $file = $this->request->getFile('preset_file');
        
        if (!$file || !$file->isValid()) {
            return redirect()->back()->with('error', 'File tidak valid');
        }
        
        if ($file->getExtension() !== 'json') {
            return redirect()->back()->with('error', 'File harus berformat JSON');
        }
        
        try {
            $content = file_get_contents($file->getTempName());
            $data = json_decode($content, true);
            
            if (!$data || !isset($data['preset'])) {
                throw new \Exception('Format file tidak valid');
            }
            
            $preset = $data['preset'];
            $preset['author_id'] = session()->get('admin_id');
            $preset['name'] = $preset['name'] . ' (Imported)';
            $preset['is_public'] = 0;
            $preset['is_default'] = 0;
            
            unset($preset['id']);
            
            $newId = $this->presetModel->saveWithConfigs($preset);
            
            if ($newId) {
                // Log
                $this->auditModel->insert([
                    'admin_id' => session()->get('admin_id'),
                    'aksi' => 'IMPORT_PRESET',
                    'detail' => json_encode([
                        'preset_id' => $newId,
                        'name' => $preset['name']
                    ])
                ]);
                
                return redirect()->to('/preset')->with('success', 'Preset berhasil diimpor');
            }
            
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Gagal mengimpor preset: ' . $e->getMessage());
        }
        
        return redirect()->back()->with('error', 'Gagal mengimpor preset');
    }
    
    /**
     * Set as default preset
     */
    public function setDefault($id)
    {
        if (!session()->get('is_super_admin')) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak memiliki akses']);
        }
        
        $preset = $this->presetModel->find($id);
        
        if (!$preset) {
            return $this->response->setJSON(['success' => false, 'message' => 'Preset tidak ditemukan']);
        }
        
        // Remove current default
        $this->presetModel->where('is_default', 1)->set(['is_default' => 0])->update();
        
        // Set new default
        $this->presetModel->update($id, ['is_default' => 1]);
        
        // Log
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'SET_DEFAULT_PRESET',
            'detail' => json_encode([
                'preset_id' => $id,
                'name' => $preset['name']
            ])
        ]);
        
        return $this->response->setJSON(['success' => true, 'message' => 'Preset berhasil dijadikan default']);
    }
    
    /**
     * Build config from request
     */
    private function buildConfigFromRequest()
    {
        return [
            'layout' => [
                'gridCols' => $this->request->getPost('cols') ?: 3,
                'maxWidth' => $this->request->getPost('max_width') ?: 1400,
                'gridGap' => $this->request->getPost('grid_gap') ?: 3,
                'boxWidth' => $this->request->getPost('box_width') ?: 420,
                'boxHeight' => $this->request->getPost('box_height') ?: 140,
                'alignment' => $this->request->getPost('alignment') ?: 'center',
                'autoFillDummy' => $this->request->getPost('auto_fill_dummy') ? true : false,
                'aspectRatio' => '16:9'
            ],
            'styling' => [
                'theme' => $this->request->getPost('theme') ?: 'modern',
                'boxBgColor' => $this->request->getPost('box_bg_color') ?: '#ffffff',
                'boxOpacity' => $this->request->getPost('box_opacity') ?: 90,
                'borderColor' => $this->request->getPost('border_color') ?: '#3b82f6',
                'borderWidth' => $this->request->getPost('border_width') ?: 2,
                'borderRadius' => $this->request->getPost('border_radius') ?: 16,
                'boxShadow' => $this->request->getPost('box_shadow') ?: 3,
                'backdropBlur' => $this->request->getPost('backdrop_blur') ?: 12,
                'glowEffect' => $this->request->getPost('glow_effect') ? true : false,
                'glowColor' => $this->request->getPost('glow_color') ?: '#3b82f6'
            ],
            'animation' => [
                'spinType' => $this->request->getPost('spin_type') ?: 'smooth',
                'spinSpeed' => $this->request->getPost('spin_speed') ?: 100,
                'revealType' => $this->request->getPost('reveal_type') ?: 'scale',
                'revealDuration' => $this->request->getPost('reveal_duration') ?: 600,
                'particleEffect' => $this->request->getPost('particle_effect') ?: 'confetti'
            ],
            'typography' => [
                'titleFont' => $this->request->getPost('title_font') ?: 'Bebas Neue',
                'titleSize' => $this->request->getPost('title_size') ?: 96,
                'slotFont' => $this->request->getPost('slot_font') ?: 'Orbitron',
                'slotSize' => $this->request->getPost('slot_size') ?: 28,
                'displayFormat' => $this->request->getPost('display_format') ?: 'nama'
            ],
            'sound' => [
                'enabled' => $this->request->getPost('sound_enabled') ? true : false,
                'volume' => $this->request->getPost('volume') ?: 70
            ],
            'ui' => [
                'showControls' => true,
                'controlsPosition' => 'bottom',
                'showProgress' => true,
                'fullscreenOnStart' => $this->request->getPost('fullscreen_on_start') ? true : false
            ]
        ];
    }
    
    /**
     * Generate preview HTML
     */
    private function generatePreviewHtml($preset)
    {
        $config = $preset['config'];
        $cols = $config['layout']['gridCols'] ?? 3;
        
        $html = '<div style="background: #000; padding: 2rem; border-radius: 8px;">';
        $html .= '<h2 style="color: white; text-align: center; font-family: ' . ($config['typography']['titleFont'] ?? 'Bebas Neue') . '">PREVIEW</h2>';
        $html .= '<div style="display: grid; grid-template-columns: repeat(' . $cols . ', 1fr); gap: 1rem; max-width: 600px; margin: 0 auto;">';
        
        for ($i = 1; $i <= 6; $i++) {
            $html .= '<div style="background: rgba(255,255,255,0.9); border: 2px solid #3b82f6; border-radius: 8px; padding: 1rem; text-align: center;">';
            $html .= '<span style="font-family: ' . ($config['typography']['slotFont'] ?? 'Orbitron') . '">.....</span>';
            $html .= '</div>';
        }
        
        $html .= '</div></div>';
        
        return $html;
    }
}