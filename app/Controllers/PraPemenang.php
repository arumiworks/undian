<?php

namespace App\Controllers;

use App\Models\AuditLogModel;
use App\Models\HadiahModel;
use App\Models\PesertaModel;
use App\Models\PraPemenangModel;
use App\Models\RondeModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use Exception;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Psr\Log\LoggerInterface;

class PraPemenang extends BaseController
{
    protected $praPemenangModel;
    protected $pesertaModel;
    protected $hadiahModel;
    protected $rondeModel;
    protected $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->praPemenangModel = model(PraPemenangModel::class);
        $this->pesertaModel     = model(PesertaModel::class);
        $this->hadiahModel      = model(HadiahModel::class);
        $this->rondeModel       = model(RondeModel::class);
        $this->auditModel       = model(AuditLogModel::class);
    }

    public function index()
    {
        $data = [
            'title'            => 'Pra-Pemenang (Preselected)',
            'praPemenang'      => $this->praPemenangModel->getWithDetails(), // Method yang baru dibuat
            'totalPreselected' => $this->praPemenangModel->countAll(),
        ];

        return view('pra_pemenang/index', $data);
    }

    public function tambah()
    {
        $data = [
            'title'      => 'Tambah Pra-Pemenang',
            'peserta'    => $this->pesertaModel->getAktif(),
            'hadiah'     => $this->hadiahModel->orderBy('urutan_display', 'ASC')->findAll(),
            'ronde'      => $this->rondeModel->where('status !=', 'closed')->findAll(),
            'validation' => Services::validation(),
        ];

        return view('pra_pemenang/tambah', $data);
    }

    public function simpan()
    {
        $validation = Services::validation();

        $rules = [
            'peserta_id' => 'required|numeric',
            'hadiah_id'  => 'required|numeric',
            'ronde_id'   => 'required|numeric',
            'catatan'    => 'permit_empty|max_length[255]',
        ];

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $pesertaId = (int) $this->request->getPost('peserta_id');
        $hadiahId  = (int) $this->request->getPost('hadiah_id');
        $rondeId   = (int) $this->request->getPost('ronde_id');

        $peserta = $this->pesertaModel->find($pesertaId);
        if (! $peserta || empty($peserta['aktif'])) {
            return redirect()->back()->with('error', 'Peserta tidak valid atau tidak aktif');
        }

        $hadiah = $this->hadiahModel->find($hadiahId);
        if (! $hadiah) {
            return redirect()->back()->with('error', 'Hadiah tidak valid');
        }

        $ronde = $this->rondeModel->find($rondeId);
        if (! $ronde || ($ronde['status'] ?? '') === 'closed') {
            return redirect()->back()->with('error', 'Ronde tidak valid atau sudah ditutup');
        }

        // Kombinasi peserta + hadiah + ronde unik (D-05)
        if ($this->praPemenangModel->sudahAda($pesertaId, $hadiahId, $rondeId)) {
            return redirect()->back()->with('warning', 'Pra-pemenang sudah ada untuk kombinasi ini');
        }

        // Check if participant already won this prize (pemenang table)
        $alreadyWon = $this->db->table('pemenang')
            ->where('peserta_id', $pesertaId)
            ->where('hadiah_id', $hadiahId)
            ->where('dibatalkan', 0)
            ->countAllResults() > 0;

        // robust check: coba beberapa nama kolom hadiah di-case DB
        $bolehMenangLagi = true;
        if (isset($hadiah['bolehMenangLagiSamaPrize'])) {
            $bolehMenangLagi = (bool) $hadiah['bolehMenangLagiSamaPrize'];
        } elseif (isset($hadiah['boleh_menang_lagi_sama_prize'])) {
            $bolehMenangLagi = (bool) $hadiah['boleh_menang_lagi_sama_prize'];
        } elseif (isset($hadiah['boleh_menang_lagi'])) {
            $bolehMenangLagi = (bool) $hadiah['boleh_menang_lagi'];
        }

        if ($alreadyWon && ! $bolehMenangLagi) {
            return redirect()->back()->with('warning', 'Peserta sudah memenangkan hadiah ini dan tidak boleh menang lagi');
        }

        // Check total preselected vs hadiah quota
        $totalPreselected = $this->praPemenangModel
            ->where('hadiah_id', $hadiahId)
            ->where('ronde_id', $rondeId)
            ->countAllResults();

        $kuota = isset($hadiah['jumlah_default']) ? (int) $hadiah['jumlah_default'] : 0;
        if ($kuota > 0 && $totalPreselected >= $kuota) {
            return redirect()->back()->with('warning', 'Jumlah pra-pemenang sudah mencapai kuota hadiah');
        }

        $data = [
            'peserta_id' => $pesertaId,
            'hadiah_id'  => $hadiahId,
            'ronde_id'   => $rondeId,
            'catatan'    => $this->request->getPost('catatan'),
        ];

        // Jika model tidak auto-timestamp, set created_at manual (YYYY-mm-dd H:i:s)
        if (! $this->praPemenangModel->useTimestamps) {
            $data['created_at'] = date('Y-m-d H:i:s');
        }

        $insertId = $this->praPemenangModel->tambah($data);
        if ($insertId === null) {
            // Didahului permintaan lain di antara pengecekan & simpan
            return redirect()->back()->with('warning', 'Pra-pemenang sudah ada untuk kombinasi ini');
        }

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'TAMBAH_PRA_PEMENANG',
            'detail'   => json_encode([
                'pra_pemenang_id' => $insertId,
                'peserta'         => $peserta['nama'],
                'hadiah'          => $hadiah['nama'],
                'ronde'           => $ronde['nama'],
                'catatan'         => $data['catatan'],
            ]),
        ]);

        return redirect()->to('/pra-pemenang')->with('success', 'Pra-pemenang berhasil ditambahkan (RAHASIA)');
    }

    public function hapus($id)
    {
        $praPemenang = $this->praPemenangModel->find($id);

        if (! $praPemenang) {
            return $this->response->setJSON(['success' => false, 'message' => 'Data tidak ditemukan']);
        }

        // Check if ronde is still open
        $ronde = $this->rondeModel->find($praPemenang['ronde_id']);
        if ($ronde && $ronde['status'] == 'closed') {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Tidak dapat menghapus pra-pemenang untuk ronde yang sudah ditutup',
            ]);
        }

        // Check if draw already executed
        $drawExecuted = $this->db->table('pemenang')
            ->where('hadiah_id', $praPemenang['hadiah_id'])
            ->where('ronde_id', $praPemenang['ronde_id'])
            ->countAllResults() > 0;

        if ($drawExecuted) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Tidak dapat menghapus karena undian sudah dijalankan',
            ]);
        }

        $this->praPemenangModel->delete($id);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'HAPUS_PRA_PEMENANG',
            'detail'   => json_encode([
                'pra_pemenang_id' => $id,
                'data'            => $praPemenang,
            ]),
        ]);

        return $this->response->setJSON(['success' => true, 'message' => 'Pra-pemenang berhasil dihapus']);
    }

    public function byHadiah($hadiahId)
    {
        $hadiah = $this->hadiahModel->find($hadiahId);

        if (! $hadiah) {
            return $this->response->setJSON(['success' => false, 'data' => []]);
        }

        $praPemenang = $this->praPemenangModel
            ->select('pra_pemenang.*, peserta.nama as peserta_nama, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = pra_pemenang.peserta_id')
            ->join('ronde', 'ronde.id = pra_pemenang.ronde_id')
            ->where('pra_pemenang.hadiah_id', $hadiahId)
            ->findAll();

        return $this->response->setJSON([
            'success' => true,
            'data'    => $praPemenang,
            'hadiah'  => $hadiah,
        ]);
    }

    /**
     * Batch add preselected winners
     */
    public function batchAdd()
    {
        if (! $this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        // NOTE: CSRF diharapkan ditangani oleh middleware / filter.
        // Jika kamu mengaktifkan CSRF, pastikan token dikirim pada request via FormData.

        $pesertaIds = $this->request->getPost('peserta_ids');
        $hadiahId   = (int) $this->request->getPost('hadiah_id');
        $rondeId    = (int) $this->request->getPost('ronde_id');

        if (! is_array($pesertaIds) || empty($pesertaIds)) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Pilih minimal satu peserta',
            ]);
        }

        $hadiah = $this->hadiahModel->find($hadiahId);
        $ronde  = $this->rondeModel->find($rondeId);

        if (! $hadiah || ! $ronde || ($ronde['status'] ?? '') === 'closed') {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Hadiah atau ronde tidak valid',
            ]);
        }

        $pesertaIds = array_values(array_unique(array_filter(array_map(intval(...), $pesertaIds), static fn (int $id): bool => $id > 0)));

        // Hanya peserta aktif di acara aktif; sisanya dilaporkan tidak valid
        $valid = $pesertaIds === [] ? [] : array_map(intval(...), array_column(
            $this->pesertaModel->select('id')->whereIn('id', $pesertaIds)->where('aktif', 1)->findAll(),
            'id',
        ));
        $sudahAda = array_flip($this->praPemenangModel->pesertaSudahAda($hadiahId, $rondeId, $valid));

        $added   = 0;
        $skipped = 0;
        $invalid = count($pesertaIds) - count($valid);
        $errors  = [];

        foreach ($valid as $pesertaId) {
            if (isset($sudahAda[$pesertaId])) {
                $skipped++;

                continue;
            }

            try {
                $insertData = [
                    'peserta_id' => $pesertaId,
                    'hadiah_id'  => $hadiahId,
                    'ronde_id'   => $rondeId,
                    'catatan'    => 'Batch added',
                ];

                if (! $this->praPemenangModel->useTimestamps) {
                    $insertData['created_at'] = date('Y-m-d H:i:s');
                }

                // null = kombinasi sudah ada (unique D-05), dihitung "dilewati"
                $this->praPemenangModel->tambah($insertData) === null ? $skipped++ : $added++;
            } catch (Exception $e) {
                log_message('error', 'Batch pra-pemenang peserta {id}: {msg}', ['id' => $pesertaId, 'msg' => $e->getMessage()]);
                $errors[] = "Peserta ID {$pesertaId}: gagal disimpan";
            }
        }

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'BATCH_ADD_PRA_PEMENANG',
            'detail'   => json_encode([
                'hadiah_id'      => $hadiahId,
                'ronde_id'       => $rondeId,
                'added'          => $added,
                'skipped'        => $skipped,
                'invalid'        => $invalid,
                'total_selected' => count($pesertaIds),
            ]),
        ]);

        $message = "{$added} pra-pemenang berhasil ditambahkan";
        if ($skipped > 0) {
            $message .= ", {$skipped} dilewati (sudah ada)";
        }
        if ($invalid > 0) {
            $message .= ", {$invalid} dilewati (peserta tidak aktif / bukan acara ini)";
        }

        return $this->response->setJSON([
            'success' => true,
            'message' => $message,
            'added'   => $added,
            'skipped' => $skipped,
            'invalid' => $invalid,
            'errors'  => $errors,
        ]);
    }

    /**
     * Export Pra-Pemenang to Excel
     */
    public function exportExcel()
    {
        $filter = [
            'hadiah' => $this->request->getGet('hadiah'),
            'ronde'  => $this->request->getGet('ronde'),
            'search' => $this->request->getGet('search'),
            'ids'    => $this->request->getGet('ids'),
        ];
        // Gunakan method getFiltered yang baru
        $praPemenang = $this->praPemenangModel->getFiltered(
            $filter['hadiah'],
            $filter['ronde'],
            $filter['search'],
        );

        $builder = filter_acara($this->db->table('pra_pemenang pp'), 'pp.acara_id')
            ->select('pp.*, peserta.nama as peserta_nama, peserta.kontak, peserta.external_code,
                 hadiah.nama as hadiah_nama, hadiah.deskripsi as hadiah_deskripsi, hadiah.jumlah_default,
                 ronde.nama as ronde_nama, ronde.status as ronde_status')
            ->join('peserta', 'peserta.id = pp.peserta_id')
            ->join('hadiah', 'hadiah.id = pp.hadiah_id')
            ->join('ronde', 'ronde.id = pp.ronde_id', 'left');

        // Apply filters
        if (! empty($filter['ids']) && is_array($filter['ids'])) {
            $builder->whereIn('pp.id', $filter['ids']);
        } else {
            if (! empty($filter['hadiah'])) {
                $builder->where('hadiah.nama', $filter['hadiah']);
            }
            if (! empty($filter['ronde'])) {
                $builder->where('ronde.nama', $filter['ronde']);
            }
            if (! empty($filter['search'])) {
                $builder->like('peserta.nama', $filter['search']);
            }
        }

        $praPemenang = $builder->orderBy('pp.created_at', 'DESC')->get()->getResultArray();

        // Create new Spreadsheet
        $spreadsheet = new Spreadsheet();
        $spreadsheet->getProperties()
            ->setCreator('Sistem Undian Rucika')
            ->setLastModifiedBy(session()->get('nama'))
            ->setTitle('Data Pra-Pemenang (RAHASIA)')
            ->setSubject('Export Data Pra-Pemenang')
            ->setDescription('Data rahasia pra-pemenang undian Rucika')
            ->setKeywords('preselected rahasia undian rucika')
            ->setCategory('Confidential');

        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Pra-Pemenang');

        // Add confidential header
        $sheet->mergeCells('A1:J1');
        $sheet->setCellValue('A1', '🔒 DOKUMEN RAHASIA - PRA-PEMENANG UNDIAN RUCIKA');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16)->getColor()->setARGB('FF8B5CF6');
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        $sheet->getRowDimension('1')->setRowHeight(30);

        // Add warning
        $sheet->mergeCells('A2:J2');
        $sheet->setCellValue('A2', '⚠️ PERINGATAN: Dokumen ini berisi informasi sangat rahasia. Tidak boleh dibagikan kepada pihak yang tidak berwenang!');
        $sheet->getStyle('A2')->getFont()->setItalic(true)->setSize(10)->getColor()->setARGB('FFDC2626');
        $sheet->getStyle('A2')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        $sheet->getStyle('A2')->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFFEF3C7');

        // Export info
        $sheet->mergeCells('A3:J3');
        $sheet->setCellValue('A3', 'Diekspor: ' . date('d F Y H:i:s') . ' | Oleh: ' . session()->get('nama') . ' | Total: ' . count($praPemenang) . ' entry');
        $sheet->getStyle('A3')->getFont()->setSize(9);
        $sheet->getStyle('A3')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);

        // Headers
        $headers = [
            'A5' => 'No',
            'B5' => 'ID Entry',
            'C5' => 'Nama Peserta',
            'D5' => 'Kontak',
            'E5' => 'Kode External',
            'F5' => 'Hadiah',
            'G5' => 'Kuota Hadiah',
            'H5' => 'Ronde',
            'I5' => 'Catatan',
            'J5' => 'Dibuat Pada',
        ];

        foreach ($headers as $cell => $header) {
            $sheet->setCellValue($cell, $header);
        }

        // Style headers with purple gradient
        $headerStyle = [
            'font' => [
                'bold'  => true,
                'color' => ['rgb' => 'FFFFFF'],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical'   => Alignment::VERTICAL_CENTER,
            ],
            'fill' => [
                'fillType'   => Fill::FILL_GRADIENT_LINEAR,
                'rotation'   => 90,
                'startColor' => ['argb' => 'FF8B5CF6'],
                'endColor'   => ['argb' => 'FF7C3AED'],
            ],
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                    'color'       => ['argb' => 'FF000000'],
                ],
            ],
        ];

        $sheet->getStyle('A5:J5')->applyFromArray($headerStyle);
        $sheet->getRowDimension('5')->setRowHeight(25);

        // Add data with security indicators
        $row = 6;
        $no  = 1;

        foreach ($praPemenang as $pp) {
            $sheet->setCellValue('A' . $row, $no++);
            $sheet->setCellValue('B' . $row, 'PRE-' . str_pad($pp['id'], 5, '0', STR_PAD_LEFT));
            $sheet->setCellValue('C' . $row, $pp['peserta_nama']);
            $sheet->setCellValue('D' . $row, $pp['kontak'] ?? '-');
            $sheet->setCellValue('E' . $row, $pp['external_code'] ?? '-');
            $sheet->setCellValue('F' . $row, $pp['hadiah_nama']);
            $sheet->setCellValue('G' . $row, $pp['jumlah_default']);
            $sheet->setCellValue('H' . $row, $pp['ronde_nama'] ?? 'Belum Ditentukan');
            $sheet->setCellValue('I' . $row, $pp['catatan'] ?? '-');
            $sheet->setCellValue('J' . $row, date('d/m/Y H:i', strtotime($pp['created_at'])));

            // Add purple background for every row to indicate confidential
            $sheet->getStyle('A' . $row . ':J' . $row)->getFill()
                ->setFillType(Fill::FILL_SOLID)
                ->getStartColor()->setARGB('FFF3E8FF');

            // Add lock icon to ID
            $sheet->getStyle('B' . $row)->getFont()->getColor()->setARGB('FF7C3AED');

            // Highlight active rounds
            if ($pp['ronde_status'] === 'open') {
                $sheet->getStyle('H' . $row)->getFont()->getColor()->setARGB('FF10B981');
                $sheet->getStyle('H' . $row)->getFont()->setBold(true);
            }

            $row++;
        }

        // Add borders to all data
        $sheet->getStyle('A5:J' . ($row - 1))->getBorders()->getAllBorders()
            ->setBorderStyle(Border::BORDER_THIN);

        // Auto size columns
        foreach (range('A', 'J') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        // Add Summary Sheet
        $summarySheet = $spreadsheet->createSheet();
        $summarySheet->setTitle('Ringkasan RAHASIA');

        // Summary title
        $summarySheet->mergeCells('A1:E1');
        $summarySheet->setCellValue('A1', '📊 RINGKASAN PRA-PEMENANG (RAHASIA)');
        $summarySheet->getStyle('A1')->getFont()->setBold(true)->setSize(14)->getColor()->setARGB('FF7C3AED');

        // Warning on summary
        $summarySheet->mergeCells('A2:E2');
        $summarySheet->setCellValue('A2', 'Dokumen ini berisi informasi rahasia tentang pemenang yang sudah ditentukan');
        $summarySheet->getStyle('A2')->getFont()->setItalic(true)->setSize(10)->getColor()->setARGB('FFDC2626');
        $summarySheet->getStyle('A2')->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFFEF3C7');

        // Statistics
        $summarySheet->setCellValue('A4', 'STATISTIK UMUM');
        $summarySheet->getStyle('A4')->getFont()->setBold(true);

        $summarySheet->setCellValue('A5', 'Total Pra-Pemenang:');
        $summarySheet->setCellValue('B5', count($praPemenang));
        $summarySheet->getStyle('B5')->getFont()->setBold(true)->getColor()->setARGB('FF7C3AED');

        // Group by hadiah
        $byHadiah      = [];
        $byRonde       = [];
        $uniquePeserta = [];

        foreach ($praPemenang as $pp) {
            // Count by hadiah
            $hadiahKey = $pp['hadiah_nama'] . ' (Kuota: ' . $pp['jumlah_default'] . ')';
            if (! isset($byHadiah[$hadiahKey])) {
                $byHadiah[$hadiahKey] = 0;
            }
            $byHadiah[$hadiahKey]++;

            // Count by ronde
            $rondeKey = $pp['ronde_nama'] ?? 'Belum Ditentukan';
            if (! isset($byRonde[$rondeKey])) {
                $byRonde[$rondeKey] = 0;
            }
            $byRonde[$rondeKey]++;

            // Count unique peserta
            $uniquePeserta[$pp['peserta_nama']] = true;
        }

        $summarySheet->setCellValue('A6', 'Peserta Unik:');
        $summarySheet->setCellValue('B6', count($uniquePeserta));

        $summarySheet->setCellValue('A7', 'Hadiah Terlibat:');
        $summarySheet->setCellValue('B7', count($byHadiah));

        $summarySheet->setCellValue('A8', 'Ronde Terlibat:');
        $summarySheet->setCellValue('B8', count($byRonde));

        // Detail by hadiah
        $row = 10;
        $summarySheet->setCellValue('A' . $row, 'DISTRIBUSI PER HADIAH');
        $summarySheet->getStyle('A' . $row)->getFont()->setBold(true);
        $summarySheet->mergeCells('A' . $row . ':D' . $row);
        $summarySheet->getStyle('A' . $row . ':D' . $row)->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E7FF');

        $row++;
        $summarySheet->setCellValue('A' . $row, 'Hadiah');
        $summarySheet->setCellValue('B' . $row, 'Jumlah Pre');
        $summarySheet->setCellValue('C' . $row, 'Persentase');
        $summarySheet->setCellValue('D' . $row, 'Status');
        $summarySheet->getStyle('A' . $row . ':D' . $row)->getFont()->setBold(true);
        $row++;

        foreach ($byHadiah as $hadiah => $count) {
            $percentage = round(($count / count($praPemenang)) * 100, 1);
            $summarySheet->setCellValue('A' . $row, $hadiah);
            $summarySheet->setCellValue('B' . $row, $count);
            $summarySheet->setCellValue('C' . $row, $percentage . '%');

            // Check if quota is met
            preg_match('/Kuota: (\d+)/', $hadiah, $matches);
            $kuota = isset($matches[1]) ? (int) $matches[1] : 0;

            if ($kuota > 0 && $count >= $kuota) {
                $summarySheet->setCellValue('D' . $row, 'PENUH');
                $summarySheet->getStyle('D' . $row)->getFont()->getColor()->setARGB('FFDC2626');
            } elseif ($kuota > 0) {
                $summarySheet->setCellValue('D' . $row, 'Sisa: ' . ($kuota - $count));
                $summarySheet->getStyle('D' . $row)->getFont()->getColor()->setARGB('FF059669');
            }

            // Add progress bar visualization
            for ($i = 0; $i < min(10, round($percentage / 10)); $i++) {
                $summarySheet->getStyle(chr(69 + $i) . $row)->getFill()
                    ->setFillType(Fill::FILL_SOLID)
                    ->getStartColor()->setARGB('FF8B5CF6');
            }

            $row++;
        }

        // Detail by ronde
        $row += 2;
        $summarySheet->setCellValue('A' . $row, 'DISTRIBUSI PER RONDE');
        $summarySheet->getStyle('A' . $row)->getFont()->setBold(true);
        $summarySheet->mergeCells('A' . $row . ':C' . $row);
        $summarySheet->getStyle('A' . $row . ':C' . $row)->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E7FF');

        $row++;
        $summarySheet->setCellValue('A' . $row, 'Ronde');
        $summarySheet->setCellValue('B' . $row, 'Jumlah');
        $summarySheet->setCellValue('C' . $row, 'Persentase');
        $summarySheet->getStyle('A' . $row . ':C' . $row)->getFont()->setBold(true);
        $row++;

        foreach ($byRonde as $ronde => $count) {
            $percentage = round(($count / count($praPemenang)) * 100, 1);
            $summarySheet->setCellValue('A' . $row, $ronde);
            $summarySheet->setCellValue('B' . $row, $count);
            $summarySheet->setCellValue('C' . $row, $percentage . '%');
            $row++;
        }

        // Add security notice at bottom
        $row += 2;
        $summarySheet->mergeCells('A' . $row . ':E' . $row);
        $summarySheet->setCellValue('A' . $row, '🔐 CATATAN KEAMANAN: Dokumen ini hanya untuk admin terotorisasi. Jangan bagikan atau tampilkan di layar publik.');
        $summarySheet->getStyle('A' . $row)->getFont()->setBold(true)->setSize(9)->getColor()->setARGB('FFDC2626');
        $summarySheet->getStyle('A' . $row . ':E' . $row)->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFFECACA');
        $summarySheet->getStyle('A' . $row . ':E' . $row)->getBorders()->getAllBorders()
            ->setBorderStyle(Border::BORDER_THICK)
            ->getColor()->setARGB('FFDC2626');

        // Auto size summary columns
        foreach (range('A', 'E') as $col) {
            $summarySheet->getColumnDimension($col)->setAutoSize(true);
        }

        // Add Validation Sheet for cross-checking
        $validationSheet = $spreadsheet->createSheet();
        $validationSheet->setTitle('Validasi');

        $validationSheet->setCellValue('A1', 'VALIDASI DATA PRA-PEMENANG');
        $validationSheet->getStyle('A1')->getFont()->setBold(true)->setSize(12);

        $validationSheet->setCellValue('A3', 'Peserta dengan Multiple Entry:');
        $validationSheet->getStyle('A3')->getFont()->setBold(true);

        // Check for duplicate peserta
        $pesertaCount = [];

        foreach ($praPemenang as $pp) {
            if (! isset($pesertaCount[$pp['peserta_nama']])) {
                $pesertaCount[$pp['peserta_nama']] = [];
            }
            $pesertaCount[$pp['peserta_nama']][] = $pp['hadiah_nama'];
        }

        $row = 4;

        foreach ($pesertaCount as $nama => $hadiahList) {
            if (count($hadiahList) > 1) {
                $validationSheet->setCellValue('A' . $row, $nama);
                $validationSheet->setCellValue('B' . $row, count($hadiahList) . ' hadiah');
                $validationSheet->setCellValue('C' . $row, implode(', ', $hadiahList));
                $validationSheet->getStyle('A' . $row . ':C' . $row)->getFill()
                    ->setFillType(Fill::FILL_SOLID)
                    ->getStartColor()->setARGB('FFFEF3C7');
                $row++;
            }
        }

        if ($row == 4) {
            $validationSheet->setCellValue('A' . $row, 'Tidak ada peserta dengan multiple entry');
            $validationSheet->getStyle('A' . $row)->getFont()->setItalic(true);
        }

        // Set active sheet back to first
        $spreadsheet->setActiveSheetIndex(0);

        // Protect sheets with password (optional - uncomment if needed)
        // $sheet->getProtection()->setPassword('rucika2025');
        // $sheet->getProtection()->setSheet(true);
        // $sheet->getProtection()->setSort(true);
        // $sheet->getProtection()->setInsertRows(true);
        // $sheet->getProtection()->setFormatCells(true);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'EXPORT_PRA_PEMENANG',
            'detail'   => json_encode([
                'format'          => 'XLSX',
                'total_records'   => count($praPemenang),
                'filters'         => $filter,
                'security_notice' => 'CONFIDENTIAL EXPORT',
            ]),
        ]);

        return $this->unduhSpreadsheet($spreadsheet, 'RAHASIA_pra_pemenang_' . date('YmdHis') . '.xlsx');
    }

    /**
     * Get statistics for dashboard
     */
    public function getStatistik()
    {
        if (! $this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        // Get overall statistics
        $stats = [
            'total'         => $this->praPemenangModel->countAll(),
            'byHadiah'      => [],
            'byRonde'       => [],
            'recentEntries' => [],
        ];

        // Group by hadiah
        $byHadiah = filter_acara($this->db->table('pra_pemenang pp'), 'pp.acara_id')
            ->select('hadiah.nama, COUNT(pp.id) as total')
            ->join('hadiah', 'hadiah.id = pp.hadiah_id')
            ->groupBy('pp.hadiah_id')
            ->get()
            ->getResultArray();

        foreach ($byHadiah as $item) {
            $stats['byHadiah'][$item['nama']] = (int) $item['total'];
        }

        // Group by ronde
        $byRonde = filter_acara($this->db->table('pra_pemenang pp'), 'pp.acara_id')
            ->select('ronde.nama, COUNT(pp.id) as total')
            ->join('ronde', 'ronde.id = pp.ronde_id', 'left')
            ->groupBy('pp.ronde_id')
            ->get()
            ->getResultArray();

        foreach ($byRonde as $item) {
            $rondeNama                    = $item['nama'] ?? 'Belum Ditentukan';
            $stats['byRonde'][$rondeNama] = (int) $item['total'];
        }

        // Get recent entries
        $stats['recentEntries'] = $this->praPemenangModel
            ->select('pra_pemenang.*, peserta.nama as peserta_nama, hadiah.nama as hadiah_nama')
            ->join('peserta', 'peserta.id = pra_pemenang.peserta_id')
            ->join('hadiah', 'hadiah.id = pra_pemenang.hadiah_id')
            ->orderBy('pra_pemenang.created_at', 'DESC')
            ->limit(5)
            ->findAll();

        return $this->response->setJSON([
            'success' => true,
            'data'    => $stats,
        ]);
    }

    /**
     * Bulk delete pra-pemenang
     */
    public function bulkDelete()
    {
        if (! $this->request->isAJAX()) {
            return $this->response->setStatusCode(403);
        }

        $ids = $this->request->getPost('ids');

        if (! is_array($ids) || empty($ids)) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Tidak ada item yang dipilih',
            ]);
        }

        $this->db->transStart();

        $deleted = 0;
        $failed  = 0;

        foreach ($ids as $id) {
            // Check if can be deleted (not yet drawn)
            $praPemenang = $this->praPemenangModel->find($id);

            if (! $praPemenang) {
                $failed++;

                continue;
            }

            // Check if draw has been executed for this hadiah/ronde
            $drawExecuted = $this->db->table('pemenang')
                ->where('hadiah_id', $praPemenang['hadiah_id'])
                ->where('ronde_id', $praPemenang['ronde_id'])
                ->countAllResults() > 0;

            if ($drawExecuted) {
                $failed++;

                continue;
            }

            // Delete
            if ($this->praPemenangModel->delete($id)) {
                $deleted++;
            } else {
                $failed++;
            }
        }

        $this->db->transComplete();

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'BULK_DELETE_PRA_PEMENANG',
            'detail'   => json_encode([
                'total_selected' => count($ids),
                'deleted'        => $deleted,
                'failed'         => $failed,
                'ids'            => $ids,
            ]),
        ]);

        $message = "{$deleted} item berhasil dihapus";
        if ($failed > 0) {
            $message .= ", {$failed} gagal (sudah diundi atau tidak ditemukan)";
        }

        return $this->response->setJSON([
            'success' => true,
            'message' => $message,
            'deleted' => $deleted,
            'failed'  => $failed,
        ]);
    }
}
