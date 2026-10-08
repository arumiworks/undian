<?php
// File: app/Controllers/Hadiah.php

namespace App\Controllers;

use App\Models\HadiahModel;
use App\Models\AuditLogModel;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class Hadiah extends BaseController
{
    protected $hadiahModel;
    protected $auditModel;

    public function __construct()
    {
        $this->hadiahModel = new HadiahModel();
        $this->auditModel = new AuditLogModel();
    }

    public function index()
    {
        $data = [
            'title' => 'Data Hadiah',
            'hadiah' => $this->hadiahModel->getWithPemenangCount()
        ];

        return view('hadiah/index', $data);
    }

    public function tambah()
    {
        // Ambil data template hadiah dari database
        $templateModel = new \App\Models\HadiahTemplateModel();
        $templates = $templateModel->findAll();



        $data = [
            'title' => 'Tambah Hadiah',
            'validation' => \Config\Services::validation(),
            'templates' => $templates // Teruskan data template ke view
        ];

        return view('hadiah/tambah', $data);
    }

    public function simpan()
    {

        $uploadPath = ROOTPATH . 'public/uploads/';
        if (!is_dir($uploadPath)) {
            mkdir($uploadPath, 0755, true);
        }
        $validation = \Config\Services::validation();

        $rules = [
            'nama' => 'required|min_length[3]|max_length[191]',
            'deskripsi' => 'permit_empty|max_length[500]',
            'jumlah_default' => 'required|integer|greater_than[0]',
            'urutan_display' => 'required|integer',
            'gambar' => [
                'rules' => 'permit_empty|uploaded[background]|max_size[background,51200]|is_image[background]|mime_in[background,image/jpg,image/jpeg,image/png]',
                'errors' => [
                    'max_size' => 'Ukuran gambar maksimal 20MB',
                    'is_image' => 'File harus berupa gambar',
                    'mime_in' => 'Format gambar harus JPG, JPEG, atau PNG'
                ]
            ],
            'background' => [
                'rules' => 'if_exist|uploaded[gambar]|max_size[gambar,20480]|is_image[gambar]|mime_in[gambar,image/jpg,image/jpeg,image/png]',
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
        $gambar = $this->request->getFile('gambar');

        if ($gambar && $gambar->isValid() && !$gambar->hasMoved()) {
            $newName = $gambar->getRandomName();
            $path = ROOTPATH . 'public/uploads/hadiah/';

            // Create directory if not exists
            if (!is_dir($path)) {
                mkdir($path, 0755, true);
            }

            // Move and resize image
            $gambar->move($path, $newName);

            // Resize image using Intervention
            try {
                $manager = new ImageManager(new Driver());
                $image = $manager->read($path . $newName);
                $image->scaleDown(width: 800);
                $image->save($path . $newName);
            } catch (\Exception $e) {
                // Log error but continue
                log_message('error', 'Failed to resize image: ' . $e->getMessage());
            }

            $gambarUrl = base_url('uploads/hadiah/' . $newName);
        }

        // Process background image
        $bgUrl = null;
        $background = $this->request->getFile('background');

        if ($background && $background->isValid() && !$background->hasMoved()) {
            $bgName = $background->getRandomName();
            $bgPath = ROOTPATH . 'public/uploads/hadiah_bg/';

            // Create directory if not exists
            if (!is_dir($bgPath)) {
                mkdir($bgPath, 0755, true);
            }

            // Move and optimize background
            $background->move($bgPath, $bgName);

            // Optimize for display
            try {
                $manager = new ImageManager(new Driver());
                $image = $manager->read($bgPath . $bgName);
                $image->scaleDown(width: 1920); // Full HD max
                $image->save($bgPath . $bgName, quality: 85);
            } catch (\Exception $e) {
                log_message('error', 'Failed to optimize background: ' . $e->getMessage());
            }

            $bgUrl = base_url('uploads/hadiah_bg/' . $bgName);
        }

        $data = [
            'nama' => $this->request->getPost('nama'),
            'deskripsi' => $this->request->getPost('deskripsi'),
            'gambar_url' => $gambarUrl,
            'bg_image_url' => $bgUrl,
            'jumlah_default' => $this->request->getPost('jumlah_default'),
            'bolehMenangLebihDariSatu' => $this->request->getPost('bolehMenangLebihDariSatu') ? 1 : 0,
            'bolehMenangLagiSamaPrize' => $this->request->getPost('bolehMenangLagiSamaPrize') ? 1 : 0,
            'urutan_display' => $this->request->getPost('urutan_display'),
            'template_id' => $this->request->getPost('template_id') ?: null,
            'preset_id' => $this->request->getPost('preset_id')
        ];

        $this->hadiahModel->insert($data);
        $insertId = $this->hadiahModel->getInsertID();

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'TAMBAH_HADIAH',
            'detail' => json_encode([
                'hadiah_id' => $insertId,
                'nama' => $data['nama'],
                'jumlah' => $data['jumlah_default']
            ])
        ]);

        return redirect()->to('/hadiah')->with('success', 'Hadiah berhasil ditambahkan');
    }

    public function edit($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (!$hadiah) {
            return redirect()->to('/hadiah')->with('error', 'Hadiah tidak ditemukan');
        }

        // Ambil data template hadiah dari database
        $db = \Config\Database::connect();
        $templates = $db->table('hadiah_templates')->get()->getResultArray();


        $data = [
            'title' => 'Edit Hadiah',
            'hadiah' => $hadiah,
            'validation' => \Config\Services::validation(),
            'templates' => $templates // Teruskan data template ke view
        ];

        return view('hadiah/edit', $data);
    }

    public function update($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (!$hadiah) {
            return redirect()->to('/hadiah')->with('error', 'Hadiah tidak ditemukan');
        }

        $validation = \Config\Services::validation();

        $rules = [
            'nama' => 'required|min_length[3]|max_length[191]',
            'deskripsi' => 'permit_empty|max_length[500]',
            'jumlah_default' => 'required|integer|greater_than[0]',
            'urutan_display' => 'required|integer'
        ];

        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $data = [
            'nama' => $this->request->getPost('nama'),
            'deskripsi' => $this->request->getPost('deskripsi'),
            'jumlah_default' => $this->request->getPost('jumlah_default'),
            'bolehMenangLebihDariSatu' => $this->request->getPost('bolehMenangLebihDariSatu') ? 1 : 0,
            'bolehMenangLagiSamaPrize' => $this->request->getPost('bolehMenangLagiSamaPrize') ? 1 : 0,
            'urutan_display' => $this->request->getPost('urutan_display'),
            'template_id' => $this->request->getPost('template_id') ?: null,
            'preset_id' => $this->request->getPost('preset_id')
        ];

        $this->hadiahModel->update($id, $data);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'EDIT_HADIAH',
            'detail' => json_encode([
                'hadiah_id' => $id,
                'changes' => array_diff_assoc($data, $hadiah)
            ])
        ]);

        return redirect()->to('/hadiah')->with('success', 'Hadiah berhasil diperbarui');
    }

    public function hapus($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (!$hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        // Check if prize has winners
        $db = \Config\Database::connect();
        $hasWinners = $db->table('pemenang')
            ->where('hadiah_id', $id)
            ->where('dibatalkan', 0)
            ->countAllResults() > 0;

        if ($hasWinners) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Hadiah tidak dapat dihapus karena sudah memiliki pemenang'
            ]);
        }

        // Delete images if exist
        if ($hadiah['gambar_url']) {
            $imagePath = str_replace(base_url(), ROOTPATH . 'public/', $hadiah['gambar_url']);
            if (file_exists($imagePath)) {
                unlink($imagePath);
            }
        }

        if ($hadiah['bg_image_url']) {
            $bgPath = str_replace(base_url(), ROOTPATH . 'public/', $hadiah['bg_image_url']);
            if (file_exists($bgPath)) {
                unlink($bgPath);
            }
        }

        $this->hadiahModel->delete($id);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'HAPUS_HADIAH',
            'detail' => json_encode([
                'hadiah_id' => $id,
                'nama' => $hadiah['nama']
            ])
        ]);

        return $this->response->setJSON(['success' => true, 'message' => 'Hadiah berhasil dihapus']);
    }

    public function uploadGambar($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (!$hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        $validation = \Config\Services::validation();

        $rules = [
            'gambar' => [
                'rules' => 'uploaded[gambar]|max_size[gambar,20480]|is_image[gambar]|mime_in[gambar,image/jpg,image/jpeg,image/png]',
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

        $gambar = $this->request->getFile('gambar');
        $newName = $gambar->getRandomName();
        $path = ROOTPATH . 'public/uploads/hadiah/';

        // Delete old image if exists
        if ($hadiah['gambar_url']) {
            $oldPath = str_replace(base_url(), ROOTPATH . 'public/', $hadiah['gambar_url']);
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

        $gambarUrl = base_url('uploads/hadiah/' . $newName);

        $this->hadiahModel->update($id, ['gambar_url' => $gambarUrl]);

        return $this->response->setJSON([
            'success' => true,
            'message' => 'Gambar berhasil diupload',
            'url' => $gambarUrl
        ]);
    }

    public function uploadBackground($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (!$hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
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
        $bgPath = ROOTPATH . 'public/uploads/hadiah_bg/';

        // Delete old background if exists
        if ($hadiah['bg_image_url']) {
            $oldPath = str_replace(base_url(), ROOTPATH . 'public/', $hadiah['bg_image_url']);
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

        $bgUrl = base_url('uploads/hadiah_bg/' . $bgName);

        $this->hadiahModel->update($id, ['bg_image_url' => $bgUrl]);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'UPLOAD_BG_HADIAH',
            'detail' => json_encode([
                'hadiah_id' => $id,
                'nama' => $hadiah['nama'],
                'bg_url' => $bgUrl
            ])
        ]);

        return $this->response->setJSON([
            'success' => true,
            'message' => 'Background berhasil diupload',
            'url' => $bgUrl
        ]);
    }

    /**
     * Bulk delete hadiah (AJAX)
     */
    public function bulkDelete()
    {
        // hanya AJAX POST
        if (!$this->request->isAJAX() || ! $this->request->is('post')) {
            return $this->response->setStatusCode(403)->setJSON(['success' => false, 'message' => 'Akses tidak diizinkan']);
        }

        $ids = $this->request->getPost('ids');
        if (empty($ids) || !is_array($ids)) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada item yang dipilih']);
        }

        // pastikan semua numeric
        $ids = array_filter($ids, function ($v) {
            return is_numeric($v) && (int)$v > 0;
        });
        if (empty($ids)) {
            return $this->response->setJSON(['success' => false, 'message' => 'ID tidak valid']);
        }

        try {
            // gunakan model (anda punya HadiahModel)
            $this->hadiahModel->transStart();
            // delete menerima array pada CI4
            $deleted = $this->hadiahModel->delete($ids);
            $this->hadiahModel->transComplete();

            if ($this->hadiahModel->transStatus() === false) {
                return $this->response->setJSON(['success' => false, 'message' => 'Gagal menghapus hadiah. Silakan coba lagi.']);
            }

            // $deleted mungkin true/false atau jumlah tergantung implementasi model.
            return $this->response->setJSON([
                'success' => true,
                'message' => 'Berhasil menghapus ' . count($ids) . ' hadiah.',
                'deleted_count' => count($ids)
            ]);
        } catch (\Exception $e) {
            // log error kalau perlu
            log_message('error', 'Bulk delete hadiah error: ' . $e->getMessage());
            return $this->response->setJSON(['success' => false, 'message' => 'Terjadi kesalahan server saat menghapus.']);
        }
    }
}
