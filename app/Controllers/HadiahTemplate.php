<?php
// File: app/Controllers/HadiahTemplate.php
namespace App\Controllers;

use App\Models\HadiahTemplateModel;
use App\Models\BrandModel;
use App\Models\AuditLogModel;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class HadiahTemplate extends BaseController
{
    protected $templateModel;
    protected $brandModel;
    protected $auditModel;
    
    public function __construct()
    {
        $this->templateModel = new HadiahTemplateModel();
        $this->brandModel = new BrandModel();
        $this->auditModel = new AuditLogModel();
    }
    
    public function index()
    {
        $data = [
            'title' => 'Template Hadiah',
            'templates' => $this->templateModel->getTemplatesWithBrand()
        ];
        
        return view('hadiahtemplate/index', $data);
    }
    
    public function tambah()
    {
        $data = [
            'title' => 'Tambah Template Hadiah',
            'brands' => $this->brandModel->findAll(),
            'validation' => \Config\Services::validation()
        ];
        
        return view('hadiahtemplate/tambah', $data);
    }
    
    public function simpan()
    {
         $uploadPath = ROOTPATH . 'public/uploads/';
        if (!is_dir($uploadPath)) {
            mkdir($uploadPath, 0755, true);
        }
        $validation = \Config\Services::validation();
        
        $rules = [
            'name' => 'required|min_length[3]|max_length[191]',
            'description' => 'permit_empty|max_length[500]',
            'jumlah_default' => 'required|integer|greater_than[0]',
            'brand_id' => 'permit_empty|integer',
            'image' => [
                'rules' => 'permit_empty|uploaded[image]|max_size[image,20480]|is_image[image]|mime_in[image,image/jpg,image/jpeg,image/png]',
                'errors' => [
                    'max_size' => 'Ukuran gambar maksimal 20MB',
                    'is_image' => 'File harus berupa gambar',
                    'mime_in' => 'Format gambar harus JPG, JPEG, atau PNG'
                ]
            ],
            'background' => [
                'rules' => 'permit_empty|uploaded[background]|max_size[background,51200]|is_image[background]|mime_in[background,image/jpg,image/jpeg,image/png]',
                'errors' => [
                    'max_size' => 'Ukuran background maksimal 50MB',
                    'is_image' => 'File harus berupa gambar',
                    'mime_in' => 'Format gambar harus JPG, JPEG, atau PNG'
                ]
            ]
        ];
        
        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }
        
        // Process main image
        $gambarUrl = null;
        $gambar = $this->request->getFile('image');
        
        if ($gambar && $gambar->isValid() && !$gambar->hasMoved()) {
            $newName = $gambar->getRandomName();
            $path = ROOTPATH . 'public/uploads/template_hadiah/';
            
            if (!is_dir($path)) {
                mkdir($path, 0755, true);
            }
            
            $gambar->move($path, $newName);
            
            try {
                $manager = new ImageManager(new Driver());
                $image = $manager->read($path . $newName);
                $image->scaleDown(width: 800);
                $image->save($path . $newName);
            } catch (\Exception $e) {
                log_message('error', 'Failed to resize image: ' . $e->getMessage());
            }
            
            $gambarUrl = base_url('uploads/template_hadiah/' . $newName);
        }
        
        // Process background image
        $bgUrl = null;
        $background = $this->request->getFile('background');
        
        if ($background && $background->isValid() && !$background->hasMoved()) {
            $bgName = $background->getRandomName();
            $bgPath = ROOTPATH . 'public/uploads/template_hadiah_bg/';
            
            if (!is_dir($bgPath)) {
                mkdir($bgPath, 0755, true);
            }
            
            $background->move($bgPath, $bgName);
            
            try {
                $manager = new ImageManager(new Driver());
                $image = $manager->read($bgPath . $bgName);
                $image->scaleDown(width: 1920);
                $image->save($bgPath . $bgName, quality: 85);
            } catch (\Exception $e) {
                log_message('error', 'Failed to optimize background: ' . $e->getMessage());
            }
            
            $bgUrl = base_url('uploads/template_hadiah_bg/' . $bgName);
        }
        
        $slug = url_title($this->request->getPost('name'), '-', true);
        
        $data = [
            'name' => $this->request->getPost('name'),
            'slug' => $slug,
            'description' => $this->request->getPost('description'),
            'image_url' => $gambarUrl,
            'bg_image_url' => $bgUrl,
            'brand_id' => $this->request->getPost('brand_id'),
            'jumlah_default' => $this->request->getPost('jumlah_default'),
            'meta' => json_encode([
                'created_by' => session()->get('admin_id'),
                'created_at' => date('Y-m-d H:i:s')
            ])
        ];
        
        $this->templateModel->insert($data);
        $insertId = $this->templateModel->getInsertID();
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'TAMBAH_TEMPLATE_HADIAH',
            'detail' => json_encode([
                'template_id' => $insertId,
                'name' => $data['name'],
                'jumlah_default' => $data['jumlah_default']
            ])
        ]);
        
        return redirect()->to('/hadiahtemplate')->with('success', 'Template hadiah berhasil ditambahkan');
    }
    
    public function edit($id)
    {
        $template = $this->templateModel->find($id);
        
        if (!$template) {
            return redirect()->to('/hadiahtemplate')->with('error', 'Template hadiah tidak ditemukan');
        }
        
        $data = [
            'title' => 'Edit Template Hadiah',
            'template' => $template,
            'brands' => $this->brandModel->findAll(),
            'validation' => \Config\Services::validation()
        ];
        
        return view('hadiahtemplate/edit', $data);
    }
    
    public function update($id)
    {
        $template = $this->templateModel->find($id);
        
        if (!$template) {
            return redirect()->to('/hadiahtemplate')->with('error', 'Template hadiah tidak ditemukan');
        }
        
        $validation = \Config\Services::validation();
        
        $rules = [
            'name' => 'required|min_length[3]|max_length[191]',
            'description' => 'permit_empty|max_length[500]',
            'jumlah_default' => 'required|integer|greater_than[0]',
            'brand_id' => 'permit_empty|integer'
        ];
        
        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }
        
        $slug = url_title($this->request->getPost('name'), '-', true);
        
        $data = [
            'name' => $this->request->getPost('name'),
            'slug' => $slug,
            'description' => $this->request->getPost('description'),
            'brand_id' => $this->request->getPost('brand_id'),
            'jumlah_default' => $this->request->getPost('jumlah_default')
        ];
        
        $this->templateModel->update($id, $data);
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'EDIT_TEMPLATE_HADIAH',
            'detail' => json_encode([
                'template_id' => $id,
                'name' => $data['name'],
                'changes' => array_diff_assoc($data, $template)
            ])
        ]);
        
        return redirect()->to('/hadiahtemplate')->with('success', 'Template hadiah berhasil diperbarui');
    }
    
    public function hapus($id)
    {
        $template = $this->templateModel->find($id);
        
        if (!$template) {
            return $this->response->setJSON(['success' => false, 'message' => 'Template hadiah tidak ditemukan']);
        }
        
        // Check if template is used by any hadiah
        $db = \Config\Database::connect();
        $isUsed = $db->table('hadiah')
            ->where('template_id', $id)
            ->countAllResults() > 0;
        
        if ($isUsed) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Template tidak dapat dihapus karena sedang digunakan oleh beberapa hadiah'
            ]);
        }
        
        // Delete images if exist
        if ($template['image_url']) {
            $imagePath = str_replace(base_url(), ROOTPATH . 'public/', $template['image_url']);
            if (file_exists($imagePath)) {
                unlink($imagePath);
            }
        }
        
        if ($template['bg_image_url']) {
            $bgPath = str_replace(base_url(), ROOTPATH . 'public/', $template['bg_image_url']);
            if (file_exists($bgPath)) {
                unlink($bgPath);
            }
        }
        
        $this->templateModel->delete($id);
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'HAPUS_TEMPLATE_HADIAH',
            'detail' => json_encode([
                'template_id' => $id,
                'name' => $template['name']
            ])
        ]);
        
        return $this->response->setJSON(['success' => true, 'message' => 'Template hadiah berhasil dihapus']);
    }
    
    public function uploadGambar($id)
    {
        $template = $this->templateModel->find($id);
        
        if (!$template) {
            return $this->response->setJSON(['success' => false, 'message' => 'Template hadiah tidak ditemukan']);
        }
        
        $validation = \Config\Services::validation();
        
        $rules = [
            'image' => [
                'rules' => 'uploaded[image]|max_size[image,20480]|is_image[image]|mime_in[image,image/jpg,image/jpeg,image/png]',
                'errors' => [
                    'uploaded' => 'Pilih file gambar',
                    'max_size' => 'Ukuran gambar maksimal 20MB',
                    'is_image' => 'File harus berupa gambar',
                    'mime_in' => 'Format gambar harus JPG, JPEG, atau PNG'
                ]
            ]
        ];
        
        if (!$this->validate($rules)) {
            return $this->response->setJSON([
                'success' => false,
                'message' => implode(', ', $validation->getErrors())
            ]);
        }
        
        $gambar = $this->request->getFile('image');
        $newName = $gambar->getRandomName();
        $path = ROOTPATH . 'public/uploads/template_hadiah/';
        
        // Delete old image if exists
        if ($template['image_url']) {
            $oldPath = str_replace(base_url(), ROOTPATH . 'public/', $template['image_url']);
            if (file_exists($oldPath)) {
                unlink($oldPath);
            }
        }
        
        // Move and resize
        $gambar->move($path, $newName);
        
        try {
            $manager = new ImageManager(new Driver());
            $image = $manager->read($path . $newName);
            $image->scaleDown(width: 800);
            $image->save($path . $newName);
        } catch (\Exception $e) {
            log_message('error', 'Failed to resize image: ' . $e->getMessage());
        }
        
        $gambarUrl = base_url('uploads/template_hadiah/' . $newName);
        
        $this->templateModel->update($id, ['image_url' => $gambarUrl]);
        
        return $this->response->setJSON([
            'success' => true,
            'message' => 'Gambar berhasil diupload',
            'url' => $gambarUrl
        ]);
    }
    
    public function uploadBackground($id)
    {
        $template = $this->templateModel->find($id);
        
        if (!$template) {
            return $this->response->setJSON(['success' => false, 'message' => 'Template hadiah tidak ditemukan']);
        }
        
        $validation = \Config\Services::validation();
        
        $rules = [
            'background' => [
                'rules' => 'uploaded[background]|max_size[background,51200]|is_image[background]|mime_in[background,image/jpg,image/jpeg,image/png]',
                'errors' => [
                    'uploaded' => 'Pilih file background',
                    'max_size' => 'Ukuran background maksimal 50MB',
                    'is_image' => 'File harus berupa gambar',
                    'mime_in' => 'Format gambar harus JPG, JPEG, atau PNG'
                ]
            ]
        ];
        
        if (!$this->validate($rules)) {
            return $this->response->setJSON([
                'success' => false,
                'message' => implode(', ', $validation->getErrors())
            ]);
        }
        
        $background = $this->request->getFile('background');
        $bgName = $background->getRandomName();
        $bgPath = ROOTPATH . 'public/uploads/template_hadiah_bg/';
        
        // Delete old background if exists
        if ($template['bg_image_url']) {
            $oldPath = str_replace(base_url(), ROOTPATH . 'public/', $template['bg_image_url']);
            if (file_exists($oldPath)) {
                unlink($oldPath);
            }
        }
        
        // Move and optimize
        $background->move($bgPath, $bgName);
        
        try {
            $manager = new ImageManager(new Driver());
            $image = $manager->read($bgPath . $bgName);
            $image->scaleDown(width: 1920);
            $image->save($bgPath . $bgName, quality: 85);
        } catch (\Exception $e) {
            log_message('error', 'Failed to optimize background: ' . $e->getMessage());
        }
        
        $bgUrl = base_url('uploads/template_hadiah_bg/' . $bgName);
        
        $this->templateModel->update($id, ['bg_image_url' => $bgUrl]);
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'UPLOAD_BG_TEMPLATE',
            'detail' => json_encode([
                'template_id' => $id,
                'name' => $template['name'],
                'bg_url' => $bgUrl
            ])
        ]);
        
        return $this->response->setJSON([
            'success' => true,
            'message' => 'Background berhasil diupload',
            'url' => $bgUrl
        ]);
    }
}