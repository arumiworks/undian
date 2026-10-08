<?php
// File: app/Controllers/Brand.php
namespace App\Controllers;

use App\Models\BrandModel;
use App\Models\AuditLogModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

class Brand extends BaseController
{
    protected $brandModel;
    protected $auditModel;
    
    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->brandModel = model(BrandModel::class);
        $this->auditModel = model(AuditLogModel::class);
    }
    
    public function index()
    {
        $data = [
            'title' => 'Data Brand',
            'brands' => $this->brandModel->getBrandsWithUsageCount()
        ];
        
        return view('brand/index', $data);
    }
    
    public function tambah()
    {
        $data = [
            'title' => 'Tambah Brand',
            'validation' => \Config\Services::validation()
        ];
        
        return view('brand/tambah', $data);
    }
    
    public function simpan()
    {
        $validation = \Config\Services::validation();
        
        $rules = [
            'code' => 'required|min_length[2]|max_length[10]|is_unique[brands.code]',
            'name' => 'required|min_length[3]|max_length[100]',
            'description' => 'permit_empty|max_length[500]'
        ];
        
        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }
        
        $data = [
            'code' => strtoupper($this->request->getPost('code')),
            'name' => $this->request->getPost('name'),
            'description' => $this->request->getPost('description')
        ];
        
        $this->brandModel->insert($data);
        $insertId = $this->brandModel->getInsertID();
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'TAMBAH_BRAND',
            'detail' => json_encode([
                'brand_id' => $insertId,
                'name' => $data['name'],
                'code' => $data['code']
            ])
        ]);
        
        return redirect()->to('/brand')->with('success', 'Brand berhasil ditambahkan');
    }
    
    public function edit($id)
    {
        $brand = $this->brandModel->find($id);
        
        if (!$brand) {
            return redirect()->to('/brand')->with('error', 'Brand tidak ditemukan');
        }
        
        $data = [
            'title' => 'Edit Brand',
            'brand' => $brand,
            'validation' => \Config\Services::validation()
        ];
        
        return view('brand/edit', $data);
    }
    
    public function update($id)
    {
        $brand = $this->brandModel->find($id);
        
        if (!$brand) {
            return redirect()->to('/brand')->with('error', 'Brand tidak ditemukan');
        }
        
        $validation = \Config\Services::validation();
        
        $rules = [
            'code' => "required|min_length[2]|max_length[10]|is_unique[brands.code,id,{$id}]",
            'name' => 'required|min_length[3]|max_length[100]',
            'description' => 'permit_empty|max_length[500]'
        ];
        
        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }
        
        $data = [
            'code' => strtoupper($this->request->getPost('code')),
            'name' => $this->request->getPost('name'),
            'description' => $this->request->getPost('description')
        ];
        
        $this->brandModel->update($id, $data);
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'EDIT_BRAND',
            'detail' => json_encode([
                'brand_id' => $id,
                'name' => $data['name'],
                'code' => $data['code'],
                'changes' => array_diff_assoc($data, $brand)
            ])
        ]);
        
        return redirect()->to('/brand')->with('success', 'Brand berhasil diperbarui');
    }
    
    public function hapus($id)
    {
        $brand = $this->brandModel->find($id);
        
        if (!$brand) {
            return $this->response->setJSON(['success' => false, 'message' => 'Brand tidak ditemukan']);
        }
        
        // Check if brand is used by any template
        $isUsed = $this->db->table('hadiah_templates')
            ->where('brand_id', $id)
            ->countAllResults() > 0;
        
        if ($isUsed) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Brand tidak dapat dihapus karena sedang digunakan oleh beberapa template hadiah'
            ]);
        }
        
        $this->brandModel->delete($id);
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'HAPUS_BRAND',
            'detail' => json_encode([
                'brand_id' => $id,
                'name' => $brand['name']
            ])
        ]);
        
        return $this->response->setJSON(['success' => true, 'message' => 'Brand berhasil dihapus']);
    }
}