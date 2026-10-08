<?php

namespace App\Controllers;

use App\Models\PemenangModel;
use App\Models\HadiahModel;
use App\Models\RondeModel;
use App\Models\AuditLogModel;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Writer\Csv;

class Pemenang extends BaseController
{
    protected $pemenangModel;
    protected $hadiahModel;
    protected $rondeModel;
    protected $auditModel;
    
    public function __construct()
    {
        $this->pemenangModel = new PemenangModel();
        $this->hadiahModel = new HadiahModel();
        $this->rondeModel = new RondeModel();
        $this->auditModel = new AuditLogModel();
    }
    
    public function index()
    {
        $filter = [
            'hadiah_id' => $this->request->getGet('hadiah'),
            'ronde_id'  => $this->request->getGet('ronde'),
            'search'    => $this->request->getGet('search'),
            'date_from' => $this->request->getGet('date_from'),
            'date_to'   => $this->request->getGet('date_to')
        ];

        $perPage = 50;
        
        // Build query manually since buildFilterQuery doesn't exist
        $db = \Config\Database::connect();
        $builder = filter_acara($db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, 
                     hadiah.nama as hadiah_nama, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left');
        
        // Apply filters
        if (!empty($filter['hadiah_id'])) {
            $builder->where('p.hadiah_id', $filter['hadiah_id']);
        }
        if (!empty($filter['ronde_id'])) {
            $builder->where('p.ronde_id', $filter['ronde_id']);
        }
        if (!empty($filter['search'])) {
            $builder->groupStart()
                ->like('peserta.nama', $filter['search'])
                ->orLike('peserta.kontak', $filter['search'])
                ->orLike('p.display_token', $filter['search'])
                ->groupEnd();
        }
        if (!empty($filter['date_from'])) {
            $builder->where('DATE(p.created_at) >=', $filter['date_from']);
        }
        if (!empty($filter['date_to'])) {
            $builder->where('DATE(p.created_at) <=', $filter['date_to']);
        }
        
        // Clone for counting
        $countBuilder = clone $builder;
        $totalFiltered = $countBuilder->countAllResults(false);
        
        // Get paginated results
        $builder->orderBy('p.created_at', 'DESC');
        
        // Manual pagination
        $page = $this->request->getGet('page_pemenang') ?? 1;
        $offset = ($page - 1) * $perPage;
        $builder->limit($perPage, $offset);
        
        $pemenang = $builder->get()->getResultArray();
        
        // Setup pager manually
        $pager = \Config\Services::pager();
        $pager->setPath('pemenang', 'pemenang');
        $pager->makeLinks($page, $perPage, $totalFiltered, 'default_full', 0, 'pemenang');

        $data = [
            'title'           => 'Daftar Pemenang',
            'pemenang'        => $pemenang,
            'pager'           => $pager,
            'hadiah'          => $this->hadiahModel->findAll(),
            'ronde'           => $this->rondeModel->findAll(),
            'filter'          => $filter,
            'totalPemenang'   => $this->pemenangModel->where('dibatalkan', 0)->countAllResults(),
            'totalDibatalkan' => $this->pemenangModel->where('dibatalkan', 1)->countAllResults()
        ];

        return view('pemenang/index', $data);
    }
    
    public function byHadiah($hadiahId)
    {
        $hadiah = $this->hadiahModel->find($hadiahId);
        
        if (!$hadiah) {
            return redirect()->to('/pemenang')->with('error', 'Hadiah tidak ditemukan');
        }
        
        $db = \Config\Database::connect();
        $pemenang = filter_acara($db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->where('p.hadiah_id', $hadiahId)
            ->where('p.dibatalkan', 0)
            ->orderBy('p.created_at', 'DESC')
            ->get()
            ->getResultArray();
        
        $data = [
            'title' => 'Pemenang ' . $hadiah['nama'],
            'hadiah' => $hadiah,
            'pemenang' => $pemenang,
            'total' => count($pemenang),
            'kuota' => $hadiah['jumlah_default']
        ];
        
        return view('pemenang/by_hadiah', $data);
    }
    
    public function byRonde($rondeId)
    {
        $ronde = $this->rondeModel->find($rondeId);
        
        if (!$ronde) {
            return redirect()->to('/pemenang')->with('error', 'Ronde tidak ditemukan');
        }
        
        $db = \Config\Database::connect();
        $pemenang = filter_acara($db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, hadiah.nama as hadiah_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->where('p.ronde_id', $rondeId)
            ->where('p.dibatalkan', 0)
            ->orderBy('p.created_at', 'DESC')
            ->get()
            ->getResultArray();
        
        $data = [
            'title' => 'Pemenang Ronde ' . $ronde['nama'],
            'ronde' => $ronde,
            'pemenang' => $pemenang,
            'total' => count($pemenang)
        ];
        
        return view('pemenang/by_ronde', $data);
    }
    
    public function batalkan($id)
    {
        // Validate CSRF token for security
        if (!$this->validate(['csrf_test_name' => 'required'])) {
            return $this->response->setJSON([
                'success' => false, 
                'message' => 'Invalid CSRF token'
            ]);
        }
        
        $pemenang = $this->pemenangModel->find($id);
        
        if (!$pemenang) {
            return $this->response->setJSON([
                'success' => false, 
                'message' => 'Data pemenang tidak ditemukan'
            ]);
        }
        
        if ($pemenang['dibatalkan']) {
            return $this->response->setJSON([
                'success' => false, 
                'message' => 'Pemenang sudah dibatalkan sebelumnya'
            ]);
        }
        
        $db = \Config\Database::connect();
        $detail = filter_acara($db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, hadiah.nama as hadiah_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->where('p.id', $id)
            ->get()
            ->getRowArray();
        
        // Soft delete - mark as cancelled
        $this->pemenangModel->update($id, [
            'dibatalkan'    => 1,
            'alasan_batal'  => mb_substr((string) ($this->request->getPost('alasan') ?: 'Tidak ada alasan'), 0, 255),
            'dibatalkan_at' => date('Y-m-d H:i:s'),
            'dibatalkan_by' => session()->get('admin_id'),
            'updated_at'    => date('Y-m-d H:i:s')
        ]);
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'BATALKAN_PEMENANG',
            'detail' => json_encode([
                'pemenang_id' => $id,
                'peserta' => $detail['peserta_nama'],
                'hadiah' => $detail['hadiah_nama'],
                'alasan' => $this->request->getPost('alasan') ?? 'Tidak ada alasan'
            ])
        ]);
        
        return $this->response->setJSON([
            'success' => true,
            'message' => 'Pemenang berhasil dibatalkan'
        ]);
    }
    
    public function verifikasi($id)
    {
        $pemenang = $this->pemenangModel->find($id);
        
        if (!$pemenang) {
            return $this->response->setJSON([
                'success' => false, 
                'message' => 'Data tidak ditemukan'
            ]);
        }
        
        $db = \Config\Database::connect();
        
        // Get full details
        $detail = filter_acara($db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.aktif, 
                     hadiah.nama as hadiah_nama, hadiah.jumlah_default,
                     ronde.nama as ronde_nama, ronde.status as ronde_status')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->where('p.id', $id)
            ->get()
            ->getRowArray();
        
        // Check if was preselected
        $wasPreselected = $db->table('pra_pemenang')
            ->where('peserta_id', $pemenang['peserta_id'])
            ->where('hadiah_id', $pemenang['hadiah_id'])
            ->countAllResults() > 0;
        
        // Get audit trail
        $auditTrail = $db->table('audit_log')
            ->like('detail', '"pemenang_id":' . $id, 'both')
            ->orderBy('created_at', 'DESC')
            ->limit(10)
            ->get()
            ->getResultArray();
        
        return $this->response->setJSON([
            'success' => true,
            'data' => $detail,
            'verifikasi' => [
                'is_preselected_db' => $pemenang['is_preselected'] == 1,
                'was_in_preselected_table' => $wasPreselected,
                'peserta_aktif' => $detail['aktif'] == 1,
                'dibatalkan' => $pemenang['dibatalkan'] == 1
            ],
            'audit_trail' => $auditTrail
        ]);
    }
    
    public function bulkAction()
    {
        // Validate CSRF
        if (!$this->validate(['csrf_test_name' => 'required'])) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Invalid CSRF token'
            ]);
        }
        
        $ids = $this->request->getPost('ids');
        $action = $this->request->getPost('action');
        
        if (empty($ids) || !is_array($ids)) {
            return $this->response->setJSON([
                'success' => false, 
                'message' => 'Tidak ada data yang dipilih'
            ]);
        }
        
        $db = \Config\Database::connect();
        $results = ['success' => 0, 'failed' => 0, 'messages' => []];
        
        $db->transStart();
        
        foreach ($ids as $id) {
            $pemenang = $this->pemenangModel->find($id);
            if (!$pemenang) {
                $results['failed']++;
                $results['messages'][] = "ID $id tidak ditemukan";
                continue;
            }
            
            if ($action === 'batalkan') {
                if ($pemenang['dibatalkan']) {
                    $results['failed']++;
                    $results['messages'][] = "ID $id sudah dibatalkan";
                    continue;
                }
                
                // Get detail for audit
                $detail = filter_acara($db->table('pemenang p'), 'p.acara_id')
                    ->select('peserta.nama as peserta_nama, hadiah.nama as hadiah_nama')
                    ->join('peserta', 'peserta.id = p.peserta_id')
                    ->join('hadiah', 'hadiah.id = p.hadiah_id')
                    ->where('p.id', $id)
                    ->get()
                    ->getRowArray();
                
                $this->pemenangModel->update($id, [
                    'dibatalkan' => 1,
                    'updated_at' => date('Y-m-d H:i:s')
                ]);
                
                $this->auditModel->insert([
                    'admin_id' => session()->get('admin_id'),
                    'aksi' => 'BULK_BATALKAN_PEMENANG',
                    'detail' => json_encode([
                        'pemenang_id' => $id,
                        'peserta' => $detail['peserta_nama'],
                        'hadiah' => $detail['hadiah_nama']
                    ])
                ]);
                
                $results['success']++;
            }
            
            if ($action === 'verifikasi') {
                // Mark as verified (you may need to add verified column)
                $this->pemenangModel->update($id, [
                    'verified_at' => date('Y-m-d H:i:s'),
                    'verified_by' => session()->get('admin_id')
                ]);
                
                $this->auditModel->insert([
                    'admin_id' => session()->get('admin_id'),
                    'aksi' => 'BULK_VERIFIKASI_PEMENANG',
                    'detail' => json_encode(['pemenang_id' => $id])
                ]);
                
                $results['success']++;
            }
        }
        
        $db->transComplete();
        
        if ($db->transStatus() === false) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Terjadi kesalahan dalam pemrosesan data'
            ]);
        }
        
        return $this->response->setJSON([
            'success' => true,
            'message' => "{$results['success']} data berhasil diproses, {$results['failed']} gagal",
            'details' => $results
        ]);
    }
    
    public function exportCsv()
    {
        $filter = $this->getExportFilters();
        $pemenang = $this->getFilteredPemenang($filter);
        
        // Create spreadsheet
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Set headers
        $headers = [
            'No', 'Nama Peserta', 'Kontak', 'Kode External', 
            'Hadiah', 'Ronde', 'Token Display', 'Urutan Ke', 
            'Preselected', 'Waktu Undian'
        ];
        
        $col = 'A';
        foreach ($headers as $header) {
            $sheet->setCellValue($col . '1', $header);
            $col++;
        }
        
        // Add data
        $row = 2;
        $no = 1;
        foreach ($pemenang as $p) {
            $sheet->setCellValue('A' . $row, $no++);
            $sheet->setCellValue('B' . $row, $p['peserta_nama']);
            $sheet->setCellValue('C' . $row, $p['kontak'] ?? '-');
            $sheet->setCellValue('D' . $row, $p['external_code'] ?? '-');
            $sheet->setCellValue('E' . $row, $p['hadiah_nama']);
            $sheet->setCellValue('F' . $row, $p['ronde_nama'] ?? '-');
            $sheet->setCellValue('G' . $row, $p['display_token']);
            $sheet->setCellValue('H' . $row, $p['urutan_ke']);
            $sheet->setCellValue('I' . $row, $p['is_preselected'] ? 'Ya' : 'Tidak');
            $sheet->setCellValue('J' . $row, date('d/m/Y H:i', strtotime($p['created_at'])));
            $row++;
        }
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'EXPORT_PEMENANG_CSV',
            'detail' => json_encode([
                'total_records' => count($pemenang),
                'filters' => $filter
            ])
        ]);
        
        // Output
        $writer = new Csv($spreadsheet);
        $filename = 'pemenang_undian_' . date('YmdHis') . '.csv';
        
        header('Content-Type: text/csv');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        
        $writer->save('php://output');
        exit;
    }
    
    public function exportExcel()
    {
        $filter = $this->getExportFilters();
        $pemenang = $this->getFilteredPemenang($filter);
        
        // Create spreadsheet with styling
        $spreadsheet = new Spreadsheet();
        $this->createExcelReport($spreadsheet, $pemenang);
        
        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi' => 'EXPORT_PEMENANG_EXCEL',
            'detail' => json_encode([
                'total_records' => count($pemenang),
                'filters' => $filter
            ])
        ]);
        
        // Output
        $writer = new Xlsx($spreadsheet);
        $filename = 'pemenang_undian_' . date('YmdHis') . '.xlsx';
        
        // Clear any existing output
        if (ob_get_contents()) ob_end_clean();
        
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment;filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        
        $writer->save('php://output');
        exit;
    }
    
    public function exportPdf()
    {
        // Implement PDF export using TCPDF or DomPDF
        $filter = $this->getExportFilters();
        $pemenang = $this->getFilteredPemenang($filter);
        
        // For now, redirect with message
        return redirect()->back()->with('info', 'Fitur export PDF dalam pengembangan');
    }
    
    // Helper methods
    private function getExportFilters()
    {
        return [
            'hadiah_id' => $this->request->getGet('hadiah'),
            'ronde_id' => $this->request->getGet('ronde'),
            'date_from' => $this->request->getGet('date_from'),
            'date_to' => $this->request->getGet('date_to'),
            'ids' => $this->request->getGet('ids')
        ];
    }
    
    private function getFilteredPemenang($filter)
    {
        $db = \Config\Database::connect();
        $builder = filter_acara($db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, peserta.external_code,
                     hadiah.nama as hadiah_nama, hadiah.deskripsi as hadiah_deskripsi,
                     ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->where('p.dibatalkan', 0);
        
        // Apply filters
        if (!empty($filter['ids']) && is_array($filter['ids'])) {
            $builder->whereIn('p.id', $filter['ids']);
        } else {
            if (!empty($filter['hadiah_id'])) {
                $builder->where('p.hadiah_id', $filter['hadiah_id']);
            }
            if (!empty($filter['ronde_id'])) {
                $builder->where('p.ronde_id', $filter['ronde_id']);
            }
            if (!empty($filter['date_from'])) {
                $builder->where('DATE(p.created_at) >=', $filter['date_from']);
            }
            if (!empty($filter['date_to'])) {
                $builder->where('DATE(p.created_at) <=', $filter['date_to']);
            }
        }
        
        return $builder->orderBy('p.created_at', 'DESC')->get()->getResultArray();
    }
    
    private function createExcelReport($spreadsheet, $pemenang)
    {
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Pemenang');
        
        // Title
        $sheet->mergeCells('A1:L1');
        $sheet->setCellValue('A1', 'DAFTAR PEMENANG UNDIAN RUCIKA');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(\PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER);
        
        // Export info
        $sheet->mergeCells('A2:L2');
        $sheet->setCellValue('A2', 'Diekspor: ' . date('d F Y H:i') . ' oleh ' . session()->get('nama'));
        $sheet->getStyle('A2')->getFont()->setItalic(true)->setSize(10);
        
        // Headers
        $headers = ['No', 'ID', 'Nama Peserta', 'Kontak', 'Kode External', 'Hadiah', 
                   'Deskripsi', 'Ronde', 'Token', 'Urutan', 'Preselected', 'Waktu'];
        
        $col = 'A';
        foreach ($headers as $header) {
            $sheet->setCellValue($col . '4', $header);
            $col++;
        }
        
        // Style headers
        $sheet->getStyle('A4:L4')->getFont()->setBold(true);
        $sheet->getStyle('A4:L4')->getFill()
            ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FF6366F1');
        $sheet->getStyle('A4:L4')->getFont()->getColor()->setARGB('FFFFFFFF');
        
        // Add data
        $row = 5;
        $no = 1;
        foreach ($pemenang as $p) {
            $sheet->setCellValue('A' . $row, $no++);
            $sheet->setCellValue('B' . $row, 'WIN-' . str_pad($p['id'], 6, '0', STR_PAD_LEFT));
            $sheet->setCellValue('C' . $row, $p['peserta_nama']);
            $sheet->setCellValue('D' . $row, $p['kontak'] ?? '-');
            $sheet->setCellValue('E' . $row, $p['external_code'] ?? '-');
            $sheet->setCellValue('F' . $row, $p['hadiah_nama']);
            $sheet->setCellValue('G' . $row, $p['hadiah_deskripsi'] ?? '-');
            $sheet->setCellValue('H' . $row, $p['ronde_nama'] ?? '-');
            $sheet->setCellValue('I' . $row, $p['display_token']);
            $sheet->setCellValue('J' . $row, $p['urutan_ke']);
            $sheet->setCellValue('K' . $row, $p['is_preselected'] ? 'Ya' : 'Tidak');
            $sheet->setCellValue('L' . $row, date('d/m/Y H:i:s', strtotime($p['created_at'])));
            
            // Alternate row colors
            if ($row % 2 == 0) {
                $sheet->getStyle('A' . $row . ':L' . $row)->getFill()
                    ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                    ->getStartColor()->setARGB('FFF3F4F6');
            }
            
            $row++;
        }
        
        // Auto size columns
        foreach (range('A', 'L') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        
        // Add borders
        $sheet->getStyle('A4:L' . ($row - 1))->getBorders()->getAllBorders()
            ->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
    }
}