<?php

namespace App\Controllers;

use App\Models\AuditLogModel;
use App\Models\PesertaModel;
use App\Services\UploadService;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Psr\Log\LoggerInterface;
use Throwable;

class Peserta extends BaseController
{
    /**
     * Maksimal pesan galat import yang disimpan ke flash (sisanya diringkas).
     */
    private const MAKS_GALAT_IMPORT = 50;

    protected $pesertaModel;
    protected $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->pesertaModel = model(PesertaModel::class);
        $this->auditModel   = model(AuditLogModel::class);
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
            'activePage'     => 'peserta',
            'breadcrumb'     => [
                ['label' => 'Dashboard', 'url' => base_url('dashboard')],
                ['label' => 'Peserta', 'url' => null],
            ],
        ];

        return view('peserta/index', $data);
    }

    public function tambah()
    {
        $data = [
            'title'      => 'Tambah Peserta',
            'validation' => Services::validation(),
            'activePage' => 'peserta',
            'breadcrumb' => [
                ['label' => 'Dashboard', 'url' => base_url('dashboard')],
                ['label' => 'Peserta', 'url' => base_url('peserta')],
                ['label' => 'Tambah', 'url' => null],
            ],
        ];

        return view('peserta/tambah', $data);
    }

    public function simpan()
    {
        $validation = Services::validation();
        $upload     = service('upload');

        $rules = PesertaModel::aturanForm();
        $rules += $upload->aturanOpsional($this->request, 'avatar', 'avatar');

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        // Cek duplikat kupon manual
        $kuponManual = trim((string) $this->request->getPost('kupon_undian')) ?: null;
        if ($kuponManual) {
            $exists = $this->pesertaModel->where('kupon_undian', $kuponManual)->first();
            if ($exists) {
                session()->setFlashdata('toast', [
                    'message' => 'Kupon sudah digunakan!',
                    'type'    => 'error',
                ]);

                return redirect()->back()->withInput();
            }
        }

        // Upload avatar
        $avatar    = $this->request->getFile('avatar');
        $avatarUrl = UploadService::adaBerkas($avatar) ? $upload->simpan($avatar, 'avatar') : null;

        $data = [
            'nama'         => $this->request->getPost('nama'),
            'kontak'       => $this->request->getPost('kontak'),
            'kupon_undian' => $kuponManual,
            'avatar_url'   => $avatarUrl,
            'meta'         => json_encode([
                'added_by' => session()->get('admin_id'),
                'added_at' => date('Y-m-d H:i:s'),
            ]),
            'aktif' => 1,
        ];

        $this->pesertaModel->insert($data);
        $insertId = $this->pesertaModel->getInsertID();

        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'TAMBAH_PESERTA',
            'detail'   => json_encode([
                'peserta_id'   => $insertId,
                'nama'         => $data['nama'],
                'kupon_undian' => $kuponManual ?: 'AUTO',
            ]),
        ]);

        // Toast sukses
        session()->setFlashdata('toast', [
            'message' => 'Peserta berhasil ditambahkan',
            'type'    => 'success',
        ]);

        return redirect()->to('/peserta');
    }

    // Bulk Actions
    /**
     * Hapus banyak peserta (B-22): aturan sama dengan hapus() satuan —
     * peserta yang sudah menang dilewati, avatar ikut dihapus, dicatat di audit.
     */
    public function bulkDelete()
    {
        $data = $this->request->getJSON(true);
        $ids  = array_values(array_unique(array_filter(
            array_map('intval', (array) ($data['ids'] ?? [])),
            static fn (int $id): bool => $id > 0,
        )));
        if ($ids === []) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada peserta yang dipilih']);
        }

        // Hanya peserta di acara aktif (AcaraScoped)
        $peserta = $this->pesertaModel->whereIn('id', $ids)->findAll();
        $menang  = $this->idPesertaMenang(array_column($peserta, 'id'));
        $hapus   = array_values(array_filter($peserta, static fn (array $p): bool => ! isset($menang[(int) $p['id']])));

        if ($hapus === []) {
            return $this->response->setJSON([
                'success' => false,
                'message' => $menang !== []
                    ? 'Peserta terpilih tidak dapat dihapus karena sudah memenangkan hadiah'
                    : 'Peserta tidak ditemukan',
            ]);
        }

        $this->pesertaModel->whereIn('id', array_column($hapus, 'id'))->delete();

        $upload = service('upload');

        foreach ($hapus as $p) {
            $upload->hapus($p['avatar_url']);
        }

        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'HAPUS_PESERTA_MASSAL',
            'detail'   => json_encode([
                'peserta'  => array_map(static fn (array $p): array => ['id' => (int) $p['id'], 'nama' => $p['nama']], $hapus),
                'dilewati' => array_keys($menang),
            ]),
        ]);

        $pesan = 'Berhasil menghapus ' . count($hapus) . ' peserta';
        if ($menang !== []) {
            $pesan .= '; ' . count($menang) . ' dilewati karena sudah memenangkan hadiah';
        }

        return $this->response->setJSON(['success' => true, 'message' => $pesan]);
    }

    public function bulkToggleStatus()
    {
        $data   = $this->request->getJSON(true);
        $ids    = $data['ids'] ?? [];
        $status = $data['status'] ?? null;
        if (empty($ids)) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada peserta yang dipilih']);
        }
        if (! in_array($status, [0, 1])) {
            return $this->response->setJSON(['success' => false, 'message' => 'Status tidak valid']);
        }
        $updated    = $this->pesertaModel->whereIn('id', $ids)->set(['aktif' => $status])->update();
        $statusText = $status ? 'diaktifkan' : 'dinonaktifkan';

        return $this->response->setJSON(['success' => true, 'message' => "Berhasil {$statusText} {$updated} peserta"]);
    }

    public function edit($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (! $peserta) {
            return redirect()->to('/peserta')->with('error', 'Peserta tidak ditemukan');
        }

        $data = [
            'title'      => 'Edit Peserta',
            'peserta'    => $peserta,
            'activePage' => 'peserta',
            'validation' => Services::validation(),
            'breadcrumb' => [
                ['label' => 'Dashboard', 'url' => base_url('dashboard')],
                ['label' => 'Peserta', 'url' => base_url('peserta')],
                ['label' => 'Edit', 'url' => null],
            ],
        ];

        return view('peserta/edit', $data);
    }

    public function update($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (! $peserta) {
            return redirect()->to('/peserta')->with('error', 'Peserta tidak ditemukan');
        }

        $validation = Services::validation();
        $upload     = service('upload');

        $rules = [
            'nama'   => 'required|min_length[3]|max_length[191]',
            'kontak' => 'permit_empty|max_length[150]',
        ];
        $rules += $upload->aturanOpsional($this->request, 'avatar', 'avatar');

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $data = [
            'nama'   => $this->request->getPost('nama'),
            'kontak' => $this->request->getPost('kontak'),
        ];

        $avatar = $this->request->getFile('avatar');
        if (UploadService::adaBerkas($avatar)) {
            $data['avatar_url'] = $upload->simpan($avatar, 'avatar');
            $upload->hapus($peserta['avatar_url']);
        }

        $this->pesertaModel->update($id, $data);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'EDIT_PESERTA',
            'detail'   => json_encode([
                'peserta_id' => $id,
                'changes'    => array_diff_assoc($data, $peserta),
            ]),
        ]);

        return redirect()->to('/peserta')->with('success', 'Peserta berhasil diperbarui');
    }

    public function hapus($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (! $peserta) {
            return $this->response->setJSON(['success' => false, 'message' => 'Peserta tidak ditemukan']);
        }

        if ($this->idPesertaMenang([(int) $peserta['id']]) !== []) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Peserta tidak dapat dihapus karena sudah memenangkan hadiah',
            ]);
        }

        (service('upload'))->hapus($peserta['avatar_url']);

        $this->pesertaModel->delete($id);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'HAPUS_PESERTA',
            'detail'   => json_encode([
                'peserta_id' => $id,
                'nama'       => $peserta['nama'],
            ]),
        ]);

        return $this->response->setJSON(['success' => true, 'message' => 'Peserta berhasil dihapus']);
    }

    public function toggleAktif($id)
    {
        $peserta = $this->pesertaModel->find($id);

        if (! $peserta) {
            return $this->response->setJSON(['success' => false, 'message' => 'Peserta tidak ditemukan']);
        }

        $newStatus = $peserta['aktif'] ? 0 : 1;
        $this->pesertaModel->update($id, ['aktif' => $newStatus]);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => $newStatus ? 'AKTIFKAN_PESERTA' : 'NONAKTIFKAN_PESERTA',
            'detail'   => json_encode([
                'peserta_id' => $id,
                'nama'       => $peserta['nama'],
            ]),
        ]);

        return $this->response->setJSON([
            'success' => true,
            'message' => $newStatus ? 'Peserta diaktifkan' : 'Peserta dinonaktifkan',
            'status'  => $newStatus,
        ]);
    }

    /**
     * Import peserta dari CSV / XLSX / XLS (B-21) — lihat ImportPesertaService.
     */
    public function import()
    {
        $validation = Services::validation();

        $rules = [
            'import_file' => [
                'rules'  => 'uploaded[import_file]|max_size[import_file,5120]|ext_in[import_file,csv,xlsx,xls]',
                'errors' => [
                    'uploaded' => 'Pilih file untuk diimport',
                    'max_size' => 'Ukuran file maksimal 5MB',
                    'ext_in'   => 'File harus berformat CSV atau Excel',
                ],
            ],
        ];

        if (! $this->validate($rules)) {
            return redirect()->back()->with('error', 'File tidak valid: ' . implode(', ', $validation->getErrors()));
        }

        $file = $this->request->getFile('import_file');

        try {
            $hasil = service('importPeserta')->import($file->getTempName(), (int) session()->get('admin_id'));
        } catch (Throwable $e) {
            log_message('error', 'Import peserta gagal dibaca: {msg}', ['msg' => $e->getMessage()]);

            return redirect()->back()->with('error', 'Gagal membaca file: pastikan formatnya CSV, XLSX, atau XLS yang valid.');
        }

        ['imported' => $imported, 'failed' => $failed, 'errors' => $errors] = $hasil;

        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'IMPORT_PESERTA',
            'detail'   => json_encode([
                'file'     => $file->getClientName(),
                'imported' => $imported,
                'failed'   => $failed,
                'errors'   => array_slice($errors, 0, self::MAKS_GALAT_IMPORT),
            ]),
        ]);

        $message = "Import selesai: {$imported} berhasil";
        if ($failed > 0) {
            $message .= ", {$failed} gagal";
            if (count($errors) > self::MAKS_GALAT_IMPORT) {
                $sisa     = count($errors) - self::MAKS_GALAT_IMPORT;
                $errors   = array_slice($errors, 0, self::MAKS_GALAT_IMPORT);
                $errors[] = "… dan {$sisa} baris lain";
            }
            session()->setFlashdata('import_errors', $errors);
        }

        return redirect()->to('/peserta')->with($imported > 0 ? 'success' : 'warning', $message);
    }

    /**
     * Export peserta acara aktif ke Excel (kontak & kupon sebagai teks, tanggal Excel asli).
     * Judul kolom di baris 1 agar berkas bisa diimpor ulang (ImportPesertaService).
     */
    public function export()
    {
        $peserta = $this->pesertaModel->orderBy('id', 'ASC')->findAll();
        $acara   = acara_aktif();
        $excel   = service('eksporExcel');

        $ss = $excel->buku('Data Peserta — ' . ($acara['nama'] ?? 'Acara'), 'Export peserta undian');
        $excel->lembar($ss, 'Peserta', 'DATA PESERTA — ' . mb_strtoupper((string) ($acara['nama'] ?? 'Acara')), count($peserta) . ' peserta · diekspor ' . date('d/m/Y H:i'), [
            ['judul' => 'No', 'kunci' => 'no', 'jenis' => 'angka', 'lebar' => 7],
            ['judul' => 'Nama', 'kunci' => 'nama', 'lebar' => 34],
            ['judul' => 'Kontak', 'kunci' => 'kontak', 'lebar' => 24],
            ['judul' => 'Kupon Undian', 'kunci' => 'kupon_undian', 'lebar' => 18],
            ['judul' => 'Status', 'kunci' => 'status', 'lebar' => 11],
            ['judul' => 'Tanggal Dibuat', 'kunci' => 'created_at', 'jenis' => 'waktu', 'lebar' => 17],
        ], array_map(static fn (array $p, int $i): array => $p + ['no' => $i + 1, 'status' => $p['aktif'] ? 'Aktif' : 'Nonaktif'], $peserta, array_keys($peserta)), [
            'tanpaJudul' => true, // baris 1 = judul kolom: hasil export bisa langsung diimpor ulang
        ]);

        return $this->unduhSpreadsheet($ss, 'data_peserta_' . date('YmdHis') . '.xlsx');
    }

    public function exportTemplate()
    {
        $spreadsheet = new Spreadsheet();
        $sheet       = $spreadsheet->getActiveSheet();

        // Set headers
        $sheet->setCellValue('A1', 'Nama*');
        $sheet->setCellValue('B1', 'Kontak (Opsional)');
        $sheet->setCellValue('C1', 'Kupon Undian (Opsional)');

        // Contoh data. Kolom kontak & kupon bertipe teks agar angka 0 di depan tidak hilang.
        $sheet->setTitle('Peserta');
        $sheet->getStyle('B:C')->getNumberFormat()->setFormatCode('@');
        $sheet->setCellValue('A2', 'John Doe');
        $sheet->setCellValueExplicit('B2', '081234567890', DataType::TYPE_STRING);
        $sheet->setCellValue('C2', 'RCK-12345');
        $sheet->setCellValue('A3', 'Jane Smith');
        $sheet->setCellValue('B3', 'jane@email.com');
        $sheet->setCellValue('C3', 'RCK-67890');

        // Petunjuk di sheet terpisah — import hanya membaca sheet pertama,
        // jadi catatan ini tidak ikut terbaca sebagai peserta.
        $petunjuk = $spreadsheet->createSheet();
        $petunjuk->setTitle('Petunjuk');
        $petunjuk->fromArray([
            ['Petunjuk import peserta'],
            ['Isi data mulai baris 2 di sheet "Peserta"; baris 1 adalah judul kolom.'],
            ['Nama* wajib diisi, 3–191 karakter.'],
            ['Kontak opsional, maksimal 150 karakter.'],
            ['Kupon Undian opsional: huruf, angka, tanda - atau _, maksimal 20 karakter, unik per acara.'],
            ['Kupon dikosongkan → dibuat otomatis (format RCK-XXXXX).'],
            ['Format file: XLSX, XLS, atau CSV (pemisah koma/titik koma).'],
            ['Kolom dikenali dari judulnya (Nama, Kontak, Kupon); kolom lain — mis. Kode Eksternal dari template lama — diabaikan.'],
        ]);
        $petunjuk->getStyle('A1')->getFont()->setBold(true);
        $petunjuk->getColumnDimension('A')->setAutoSize(true);
        $spreadsheet->setActiveSheetIndex(0);

        // Style headers
        $sheet->getStyle('A1:C1')->getFont()->setBold(true);
        $sheet->getStyle('A1:C1')->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');

        // Auto size columns
        foreach (range('A', 'C') as $column) {
            $sheet->getColumnDimension($column)->setAutoSize(true);
        }

        return $this->unduhSpreadsheet($spreadsheet, 'template_import_peserta.xlsx');
    }

    /**
     * ID peserta (dari daftar) yang punya kemenangan yang belum dibatalkan.
     *
     * @param list<int|string> $ids
     *
     * @return array<int, true> id => true
     */
    private function idPesertaMenang(array $ids): array
    {
        if ($ids === []) {
            return [];
        }

        $rows = filter_acara($this->db->table('pemenang'))
            ->distinct()
            ->select('peserta_id')
            ->whereIn('peserta_id', $ids)
            ->where('dibatalkan', 0)
            ->get()
            ->getResultArray();

        return array_fill_keys(array_map('intval', array_column($rows, 'peserta_id')), true);
    }
}
