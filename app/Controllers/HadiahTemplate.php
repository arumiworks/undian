<?php
// File: app/Controllers/HadiahTemplate.php
namespace App\Controllers;

use App\Models\HadiahTemplateModel;
use App\Models\BrandModel;
use App\Models\AuditLogModel;
use App\Services\UploadService;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

class HadiahTemplate extends BaseController
{
    protected $templateModel;
    protected $brandModel;
    protected $auditModel;
    
    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->templateModel = model(HadiahTemplateModel::class);
        $this->brandModel = model(BrandModel::class);
        $this->auditModel = model(AuditLogModel::class);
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
        $validation = \Config\Services::validation();
        $upload     = service('upload');

        $rules = [
            'name' => 'required|min_length[3]|max_length[191]',
            'description' => 'permit_empty|max_length[500]',
            'jumlah_default' => 'required|integer|greater_than[0]',
            'brand_id' => 'permit_empty|integer',
        ];
        $rules += $upload->aturanOpsional($this->request, 'image', 'template');
        $rules += $upload->aturanOpsional($this->request, 'background', 'template_bg');

        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $gambar     = $this->request->getFile('image');
        $background = $this->request->getFile('background');
        $gambarUrl  = UploadService::adaBerkas($gambar) ? $upload->simpan($gambar, 'template') : null;
        $bgUrl      = UploadService::adaBerkas($background) ? $upload->simpan($background, 'template_bg') : null;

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
            'validation' => \Config\Services::validation(),
            // Template bersifat global → hitung pemakaian di semua acara
            'usedCount' => $this->db->table('hadiah')
                ->where('template_id', $template['id'])
                ->countAllResults(),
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
        $isUsed = $this->db->table('hadiah')
            ->where('template_id', $id)
            ->countAllResults() > 0;
        
        if ($isUsed) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Template tidak dapat dihapus karena sedang digunakan oleh beberapa hadiah'
            ]);
        }
        
        $upload = service('upload');
        $upload->hapus($template['image_url']);
        $upload->hapus($template['bg_image_url']);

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
        
        $upload = service('upload');

        if (!$this->validate($upload->aturan('image', 'template'))) {
            return $this->response->setJSON([
                'success' => false,
                'message' => implode(', ', $this->validator->getErrors())
            ]);
        }
        
        $gambarUrl = $upload->simpan($this->request->getFile('image'), 'template');
        $upload->hapus($template['image_url']);
        
        $this->templateModel->update($id, ['image_url' => $gambarUrl]);
        
        return $this->response->setJSON([
            'success' => true,
            'message' => 'Gambar berhasil diupload',
            'url' => upload_url($gambarUrl)
        ]);
    }
    
    public function uploadBackground($id)
    {
        $template = $this->templateModel->find($id);
        
        if (!$template) {
            return $this->response->setJSON(['success' => false, 'message' => 'Template hadiah tidak ditemukan']);
        }
        
        $upload = service('upload');

        if (!$this->validate($upload->aturan('background', 'template_bg'))) {
            return $this->response->setJSON([
                'success' => false,
                'message' => implode(', ', $this->validator->getErrors())
            ]);
        }
        
        $bgUrl = $upload->simpan($this->request->getFile('background'), 'template_bg');
        $upload->hapus($template['bg_image_url']);
        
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
            'url' => upload_url($bgUrl)
        ]);
    }
}