<?php

namespace App\Controllers;

use App\Models\PesertaModel;
use App\Models\AuditLogModel;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Reader\Csv;
use PhpOffice\PhpSpreadsheet\Reader\Xlsx as ReaderXlsx;

class Peserta extends BaseController
{
    protected $pesertaModel;
    protected $auditModel;

    public function __construct()
    {
        $this->pesertaModel = new PesertaModel();
        $this->auditModel = new AuditLogModel();
    }

    public function index()
    {
        $keyword = $this->request->getGet('search');
        $perPage = $this->request->getGet('perPage') ?: 20;

        $paginated = $this->pesertaModel->getPaginated($perPage, 'peserta', $keyword);

        $data = [
            'title'          => 'Data Peserta',
            'peserta'        => $paginated['peserta'],   // 🔥 ambil datanya saja
            'pager'          => $paginated['pager'],     // 🔥 ambil pager dari return
            'keyword'        => $keyword,
            'perPage'        => $perPage,
            'total_all'      => $this->pesertaModel->countAll(),
            'total_filtered' => $this->pesertaModel->countFiltered($keyword),
            'aktif'          => $this->pesertaModel->where('aktif', 1)->countAllResults(),
            'activePage' => 'peserta',
            'breadcrumb' => [
                ['label' => 'Dashboard', 'url' => base_url('dashboard')],
                ['label' => 'Peserta', 'url' => null]
            ],
        ];

        return view('peserta/index', $data);
    }



    public function tambah()
    {
        $data = [
            'title' => 'Tambah Peserta',
            'validation' => \Config\Services::validation(),
            'activePage' => 'peserta',
            'breadcrumb' => [
                ['label' => 'Dashboard', 'url' => base_url('dashboard')],
                ['label' => 'Peserta', 'url' => base_url('peserta')],
                ['label' => 'Tambah', 'url' => null]
            ]
        ];
        return view('peserta/tambah', $data);
    }

    public function simpan()
    {
        $validation = \Config\Services::validation();

        $rules = [
            'nama' => 'required|min_length[3]|max_length[191]',
            'kontak' => 'permit_empty|max_length[150]',
            'kupon_undian' => 'permit_empty|max_length[11]|alpha_numeric',
            'avatar' => [
                'rules' => 'permit_empty|uploaded[avatar]|max_size[avatar,2048]|is_image[avatar]|mime_in[avatar,image/jpg,image/jpeg,image/png]',
                'errors' => [
                    'max_size' => 'Ukuran gambar maksimal 2MB',
                    'is_image' => 'File harus berupa gambar',
                    'mime_in' => 'Format gambar harus JPG, JPEG, atau PNG'
                ]
            ]
        ];

        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        // Cek duplikat kupon manual
        $kuponManual = $this->request->getPost('kupon_undian');
        if ($kuponManual) {
            $exists = $this->pesertaModel->where('kupon_undian', $kuponManual)->first();
            if ($exists) {
                session()->setFlashdata('toast', [
                    'message' => 'Kupon sudah digunakan!',
                    'type' => 'error'
                ]);
                return redirect()->back()->withInput();
            }
        }

        // Upload avatar
        $avatarUrl = null;
        $avatar = $this->request->getFile('avatar');
        if ($avatar && $avatar->isValid() && !$avatar->hasMoved()) {
            $newName = $avatar->getRandomName();
            $avatar->move(ROOTPATH . 'public/uploads/avatars', $newName);
            $avatarUrl = base_url('uploads/avatars/' . $newName);
        }

        $data = [
            'nama' => $this->request->getPost('nama'),
            'kontak' => $this->request->getPost('kontak'),
            'kupon_undian' => $kuponManual,
            'avatar_url' => $avatarUrl,
            'meta' => json_encode([
                'added_by' => session()->get('admin_id'),
                'added_at' => date('Y-m-d H:i:s')
            ]),
            'aktif' => 1
        ];

        $this->pesertaModel->insert($data);
        $insertId = $this->pesertaModel->getInsertID();

        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'TAMBAH_PESERTA',
            'detail' => json_encode([
                'peserta_id' => $insertId,
                'nama' => $data['nama'],
                'kupon_undian' => $kuponManual ?: 'AUTO'
            ])
        ]);

        // Toast sukses
        session()->setFlashdata('toast', [
            'message' => 'Peserta berhasil ditambahkan',
            'type' => 'success'
        ]);

        return redirect()->to('/peserta');
    }



    // Bulk Actions
    public function bulkDelete()
    {
        $data = $this->request->getJSON(true);
        $ids = $data['ids'] ?? [];
        if (empty($ids)) return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada peserta yang dipilih']);
        $deleted = $this->pesertaModel->whereIn('id', $ids)->delete();
        return $this->response->setJSON(['success' => true, 'message' => "Berhasil menghapus $deleted peserta"]);
    }

    public function bulkToggleStatus()
    {
        $data = $this->request->getJSON(true);
        $ids = $data['ids'] ?? [];
        $status = $data['status'] ?? null;
        if (empty($ids)) return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada peserta yang dipilih']);
        if (!in_array($status, [0, 1])) return $this->response->setJSON(['success' => false, 'message' => 'Status tidak valid']);
        $updated = $this->pesertaModel->whereIn('id', $ids)->set(['aktif' => $status])->update();
        $statusText = $status ? 'diaktifkan' : 'dinonaktifkan';
        return $this->response->setJSON(['success' => true, 'message' => "Berhasil $statusText $updated peserta"]);
    }


 

    public function edit($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (!$peserta) {
            return redirect()->to('/peserta')->with('error', 'Peserta tidak ditemukan');
        }

        $data = [
            'title' => 'Edit Peserta',
            'peserta' => $peserta,
            'activePage' => 'peserta',
            'validation' => \Config\Services::validation(),
            'breadcrumb' => [
                ['label' => 'Dashboard', 'url' => base_url('dashboard')],
                ['label' => 'Peserta', 'url' => base_url('peserta')],
                ['label' => 'Edit', 'url' => null]
            ]
        ];
        return view('peserta/edit', $data);
    }

    public function update($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (!$peserta) {
            return redirect()->to('/peserta')->with('error', 'Peserta tidak ditemukan');
        }

        $validation = \Config\Services::validation();

        $rules = [
            'nama' => 'required|min_length[3]|max_length[191]',
            'kontak' => 'permit_empty|max_length[150]',
            'avatar' => [
                'rules' => 'permit_empty|uploaded[avatar]|max_size[avatar,2048]|is_image[avatar]|mime_in[avatar,image/jpg,image/jpeg,image/png]',
                'errors' => [
                    'max_size' => 'Ukuran gambar maksimal 2MB',
                    'is_image' => 'File harus berupa gambar',
                    'mime_in' => 'Format gambar harus JPG, JPEG, atau PNG'
                ]
            ]
        ];

        if (!$this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $data = [
            'nama' => $this->request->getPost('nama'),
            'kontak' => $this->request->getPost('kontak')
        ];

        $avatar = $this->request->getFile('avatar');
        if ($avatar && $avatar->isValid() && !$avatar->hasMoved()) {
            // Delete old avatar if exists
            if ($peserta['avatar_url']) {
                $oldPath = str_replace(base_url(), ROOTPATH . 'public/', $peserta['avatar_url']);
                if (file_exists($oldPath)) {
                    unlink($oldPath);
                }
            }

            $newName = $avatar->getRandomName();
            $avatar->move(ROOTPATH . 'public/uploads/avatars', $newName);
            $data['avatar_url'] = base_url('uploads/avatars/' . $newName);
        }

        $this->pesertaModel->update($id, $data);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'EDIT_PESERTA',
            'detail' => json_encode([
                'peserta_id' => $id,
                'changes' => array_diff_assoc($data, $peserta)
            ])
        ]);

        return redirect()->to('/peserta')->with('success', 'Peserta berhasil diperbarui');
    }

    public function hapus($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (!$peserta) {
            return $this->response->setJSON(['success' => false, 'message' => 'Peserta tidak ditemukan']);
        }

        // Check if participant has won any prize
        $db = \Config\Database::connect();
        $hasPrize = $db->table('pemenang')
            ->where('peserta_id', $id)
            ->where('dibatalkan', 0)
            ->countAllResults() > 0;

        if ($hasPrize) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Peserta tidak dapat dihapus karena sudah memenangkan hadiah'
            ]);
        }

        // Delete avatar if exists
        if ($peserta['avatar_url']) {
            $avatarPath = str_replace(base_url(), ROOTPATH . 'public/', $peserta['avatar_url']);
            if (file_exists($avatarPath)) {
                unlink($avatarPath);
            }
        }

        $this->pesertaModel->delete($id);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'HAPUS_PESERTA',
            'detail' => json_encode([
                'peserta_id' => $id,
                'nama' => $peserta['nama']
            ])
        ]);

        return $this->response->setJSON(['success' => true, 'message' => 'Peserta berhasil dihapus']);
    }

    public function toggleAktif($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (!$peserta) {
            return $this->response->setJSON(['success' => false, 'message' => 'Peserta tidak ditemukan']);
        }

        $newStatus = $peserta['aktif'] ? 0 : 1;
        $this->pesertaModel->update($id, ['aktif' => $newStatus]);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => $newStatus ? 'AKTIFKAN_PESERTA' : 'NONAKTIFKAN_PESERTA',
            'detail' => json_encode([
                'peserta_id' => $id,
                'nama' => $peserta['nama']
            ])
        ]);

        return $this->response->setJSON([
            'success' => true,
            'message' => $newStatus ? 'Peserta diaktifkan' : 'Peserta dinonaktifkan',
            'status' => $newStatus
        ]);
    }

    public function import()
    {
        $validation = \Config\Services::validation();

        $rules = [
            'import_file' => [
                'rules' => 'uploaded[import_file]|max_size[import_file,5120]|ext_in[import_file,csv,xlsx,xls]',
                'errors' => [
                    'uploaded' => 'Pilih file untuk diimport',
                    'max_size' => 'Ukuran file maksimal 5MB',
                    'ext_in' => 'File harus berformat CSV atau Excel'
                ]
            ]
        ];

        if (!$this->validate($rules)) {
            return redirect()->back()->with('error', 'File tidak valid: ' . implode(', ', $validation->getErrors()));
        }

        $file = $this->request->getFile('import_file');
        $extension = $file->getClientExtension();

        try {
            if ($extension === 'csv') {
                $reader = new \PhpOffice\PhpSpreadsheet\Reader\Csv();
                $reader->setInputEncoding('UTF-8');
                $reader->setDelimiter(',');
                $reader->setEnclosure('"');
            } else {
                $reader = new \PhpOffice\PhpSpreadsheet\Reader\Xlsx();
            }

            $spreadsheet = $reader->load($file->getTempName());
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();

            // Skip header row
            $header = array_shift($rows);

            $imported = 0;
            $failed = 0;
            $errors = [];

            foreach ($rows as $index => $row) {
                // Expected columns: nama, kontak, kupon_undian (opsional)
                if (count($row) < 1 || empty(trim($row[0]))) {
                    $failed++;
                    $errors[] = "Baris " . ($index + 2) . ": Nama tidak boleh kosong";
                    continue;
                }

                $data = [
                    'nama' => trim($row[0]),
                    'kontak' => isset($row[1]) ? trim($row[1]) : null,
                    'kupon_undian' => isset($row[2]) && !empty(trim($row[2])) ? trim($row[2]) : null,
                    'meta' => json_encode([
                        'imported' => true,
                        'imported_by' => session()->get('admin_id'),
                        'imported_at' => date('Y-m-d H:i:s')
                    ]),
                    'aktif' => 1
                ];

                try {
                    // Check if kupon_undian already exists
                    if ($data['kupon_undian'] && $this->pesertaModel->where('kupon_undian', $data['kupon_undian'])->countAllResults() > 0) {
                        $failed++;
                        $errors[] = "Baris " . ($index + 2) . ": Kupon undian '{$data['kupon_undian']}' sudah digunakan";
                        continue;
                    }

                    $this->pesertaModel->insert($data);
                    $imported++;
                } catch (\Exception $e) {
                    $failed++;
                    $errors[] = "Baris " . ($index + 2) . ": " . $e->getMessage();
                }
            }

            // Log audit
            $this->auditModel->insert([
                'admin_id' => session()->get('admin_id'),
                'aksi' => 'IMPORT_PESERTA',
                'detail' => json_encode([
                    'imported' => $imported,
                    'failed' => $failed,
                    'errors' => $errors
                ])
            ]);

            $message = "Import selesai: $imported berhasil";
            if ($failed > 0) {
                $message .= ", $failed gagal";
                session()->setFlashdata('import_errors', $errors);
            }

            return redirect()->to('/peserta')->with('success', $message);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Gagal membaca file: ' . $e->getMessage());
        }
    }

    public function export()
    {
        $peserta = $this->pesertaModel->findAll();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        // Set headers
        $sheet->setCellValue('A1', 'No');
        $sheet->setCellValue('B1', 'Nama');
        $sheet->setCellValue('C1', 'Kontak');
        $sheet->setCellValue('D1', 'Kupon Undian');
        $sheet->setCellValue('E1', 'External Code');
        $sheet->setCellValue('F1', 'Status');
        $sheet->setCellValue('G1', 'Tanggal Dibuat');

        // Style headers
        $sheet->getStyle('A1:G1')->getFont()->setBold(true);
        $sheet->getStyle('A1:G1')->getFill()
            ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');

        // Add data
        $row = 2;
        foreach ($peserta as $index => $p) {
            $sheet->setCellValue('A' . $row, $index + 1);
            $sheet->setCellValue('B' . $row, $p['nama']);
            $sheet->setCellValue('C' . $row, $p['kontak'] ?? '');
            $sheet->setCellValue('D' . $row, $p['kupon_undian'] ?? '');
            $sheet->setCellValue('E' . $row, $p['external_code'] ?? '');
            $sheet->setCellValue('F' . $row, $p['aktif'] ? 'Aktif' : 'Nonaktif');
            $sheet->setCellValue('G' . $row, $p['created_at']);
            $row++;
        }

        // Auto size columns
        foreach (range('A', 'G') as $column) {
            $sheet->getColumnDimension($column)->setAutoSize(true);
        }

        // Create writer and output
        $writer = new Xlsx($spreadsheet);
        $filename = 'data_peserta_' . date('YmdHis') . '.xlsx';

        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');

        $writer->save('php://output');
        exit;
    }

    public function exportTemplate()
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        // Set headers
        $sheet->setCellValue('A1', 'Nama*');
        $sheet->setCellValue('B1', 'Kontak (Opsional)');
        $sheet->setCellValue('C1', 'Kupon Undian (Opsional)');

        // Add sample data
        $sheet->setCellValue('A2', 'John Doe');
        $sheet->setCellValue('B2', '081234567890');
        $sheet->setCellValue('C2', 'RCK-12345');
        $sheet->setCellValue('A3', 'Jane Smith');
        $sheet->setCellValue('B3', 'jane@email.com');
        $sheet->setCellValue('C3', 'RCK-67890');

        // Add note
        $sheet->setCellValue('A5', '*Wajib diisi');
        $sheet->setCellValue('A6', 'Format file: CSV atau Excel');
        $sheet->setCellValue('A7', 'Kolom Kupon Undian akan digenerate otomatis jika dikosongkan');

        // Style headers
        $sheet->getStyle('A1:C1')->getFont()->setBold(true);
        $sheet->getStyle('A1:C1')->getFill()
            ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');

        // Auto size columns
        foreach (range('A', 'C') as $column) {
            $sheet->getColumnDimension($column)->setAutoSize(true);
        }

        // Create writer and output
        $writer = new Xlsx($spreadsheet);
        $filename = 'template_import_peserta.xlsx';

        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');

        $writer->save('php://output');
        exit;
    }
}
