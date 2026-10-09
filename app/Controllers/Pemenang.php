<?php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Models\HadiahModel;
use App\Models\PemenangModel;
use App\Models\RondeModel;
use CodeIgniter\Database\BaseBuilder;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Psr\Log\LoggerInterface;

class Pemenang extends BaseController
{
    protected $pemenangModel;
    protected $hadiahModel;
    protected $rondeModel;
    protected $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->pemenangModel = model(PemenangModel::class);
        $this->hadiahModel   = model(HadiahModel::class);
        $this->rondeModel    = model(RondeModel::class);
        $this->auditModel    = model(AuditLogModel::class);
    }

    public function index()
    {
        $filter = [
            'hadiah_id' => $this->request->getGet('hadiah'),
            'ronde_id'  => $this->request->getGet('ronde'),
            'search'    => $this->request->getGet('search'),
            'date_from' => $this->request->getGet('date_from'),
            'date_to'   => $this->request->getGet('date_to'),
        ];

        $perPage = 50;

        // Build query manually since buildFilterQuery doesn't exist
        $builder = filter_acara($this->db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, 
                     hadiah.nama as hadiah_nama, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left');

        // Apply filters
        if (! empty($filter['hadiah_id'])) {
            $builder->where('p.hadiah_id', $filter['hadiah_id']);
        }
        if (! empty($filter['ronde_id'])) {
            $builder->where('p.ronde_id', $filter['ronde_id']);
        }
        if (! empty($filter['search'])) {
            $builder->groupStart()
                ->like('peserta.nama', $filter['search'])
                ->orLike('peserta.kontak', $filter['search'])
                ->orLike('p.display_token', $filter['search'])
                ->groupEnd();
        }
        if (! empty($filter['date_from'])) {
            $builder->where('DATE(p.created_at) >=', $filter['date_from']);
        }
        if (! empty($filter['date_to'])) {
            $builder->where('DATE(p.created_at) <=', $filter['date_to']);
        }

        // Clone for counting
        $countBuilder  = clone $builder;
        $totalFiltered = $countBuilder->countAllResults(false);

        // Get paginated results
        $builder->orderBy('p.created_at', 'DESC');

        // Manual pagination
        $page   = $this->request->getGet('page_pemenang') ?? 1;
        $offset = ($page - 1) * $perPage;
        $builder->limit($perPage, $offset);

        $pemenang = $builder->get()->getResultArray();

        // Setup pager manually
        $pager = Services::pager();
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
            'totalDibatalkan' => $this->pemenangModel->where('dibatalkan', 1)->countAllResults(),
            'totalFiltered'   => $totalFiltered,
            // Tombol "hapus semua yang dibatalkan" mengikuti filter hadiah/ronde (R-01)
            'batalTerfilter' => $this->builderBatal($filter['hadiah_id'], $filter['ronde_id'])->countAllResults(),
        ];

        // Rekaman hasil (PNG/PDF per hadiah): hanya hadiah yang sudah punya pemenang aktif
        $data['hadiahHasil'] = array_values(array_filter(
            $this->hadiahModel->getWithPemenangCount(),
            static fn (array $h): bool => (int) $h['total_pemenang'] > 0,
        ));

        return view('pemenang/index', $data);
    }

    public function byHadiah($hadiahId)
    {
        $hadiah = $this->hadiahModel->find($hadiahId);

        if (! $hadiah) {
            return redirect()->to('/pemenang')->with('error', 'Hadiah tidak ditemukan');
        }

        $pemenang = filter_acara($this->db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->where('p.hadiah_id', $hadiahId)
            ->where('p.dibatalkan', 0)
            ->orderBy('p.created_at', 'DESC')
            ->get()
            ->getResultArray();

        $data = [
            'title'    => 'Pemenang ' . $hadiah['nama'],
            'hadiah'   => $hadiah,
            'pemenang' => $pemenang,
            'total'    => count($pemenang),
            'kuota'    => $hadiah['jumlah_default'],
        ];

        return view('pemenang/by_hadiah', $data);
    }

    public function byRonde($rondeId)
    {
        $ronde = $this->rondeModel->find($rondeId);

        if (! $ronde) {
            return redirect()->to('/pemenang')->with('error', 'Ronde tidak ditemukan');
        }

        $pemenang = filter_acara($this->db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, hadiah.nama as hadiah_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->where('p.ronde_id', $rondeId)
            ->where('p.dibatalkan', 0)
            ->orderBy('p.created_at', 'DESC')
            ->get()
            ->getResultArray();

        $data = [
            'title'    => 'Pemenang Ronde ' . $ronde['nama'],
            'ronde'    => $ronde,
            'pemenang' => $pemenang,
            'total'    => count($pemenang),
        ];

        return view('pemenang/by_ronde', $data);
    }

    public function batalkan($id)
    {
        // Token CSRF diverifikasi filter global `csrf` (S-01).
        $pemenang = $this->pemenangModel->find($id);

        if (! $pemenang) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Data pemenang tidak ditemukan',
            ]);
        }

        if ($pemenang['dibatalkan']) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Pemenang sudah dibatalkan sebelumnya',
            ]);
        }

        $detail = filter_acara($this->db->table('pemenang p'), 'p.acara_id')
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
            'updated_at'    => date('Y-m-d H:i:s'),
        ]);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'BATALKAN_PEMENANG',
            'detail'   => json_encode([
                'pemenang_id' => $id,
                'peserta'     => $detail['peserta_nama'],
                'hadiah'      => $detail['hadiah_nama'],
                'alasan'      => $this->request->getPost('alasan') ?? 'Tidak ada alasan',
            ]),
        ]);

        return $this->response->setJSON([
            'success' => true,
            'message' => 'Pemenang berhasil dibatalkan',
        ]);
    }

    public function verifikasi($id)
    {
        $pemenang = $this->pemenangModel->find($id);

        if (! $pemenang) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Data tidak ditemukan',
            ]);
        }

        // Get full details
        $detail = filter_acara($this->db->table('pemenang p'), 'p.acara_id')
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
        $wasPreselected = $this->db->table('pra_pemenang')
            ->where('peserta_id', $pemenang['peserta_id'])
            ->where('hadiah_id', $pemenang['hadiah_id'])
            ->countAllResults() > 0;

        // Get audit trail
        $auditTrail = $this->db->table('audit_log')
            ->like('detail', '"pemenang_id":' . $id, 'both')
            ->orderBy('created_at', 'DESC')
            ->limit(10)
            ->get()
            ->getResultArray();

        return $this->response->setJSON([
            'success'    => true,
            'data'       => $detail,
            'verifikasi' => [
                'is_preselected_db'        => $pemenang['is_preselected'] == 1,
                'was_in_preselected_table' => $wasPreselected,
                'peserta_aktif'            => $detail['aktif'] == 1,
                'dibatalkan'               => $pemenang['dibatalkan'] == 1,
            ],
            'audit_trail' => $auditTrail,
        ]);
    }

    /**
     * Hapus permanen satu pemenang yang sudah dibatalkan (R-01, K-20).
     *
     * Pemenang aktif ditolak — batalkan dulu. Salinan baris disimpan di
     * `audit_log` (`HAPUS_PEMENANG_BATAL`) sehingga jejaknya tetap ada.
     * Kuota & eligibility tidak berubah: keduanya hanya menghitung
     * `dibatalkan = 0`. Token CSRF diverifikasi filter global `csrf`.
     *
     * @param mixed $id
     */
    public function hapus($id)
    {
        $row = $this->barisPemenang([(int) $id])[(int) $id] ?? null;

        if (! $row) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Data pemenang tidak ditemukan',
            ]);
        }

        if ((int) $row['dibatalkan'] !== 1) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Pemenang masih aktif. Batalkan dulu sebelum menghapus.',
            ]);
        }

        if (! $this->hapusPermanen([$row], 'HAPUS_PEMENANG_BATAL')) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Gagal menghapus pemenang',
            ]);
        }

        return $this->response->setJSON([
            'success' => true,
            'message' => 'Pemenang yang dibatalkan dihapus',
        ]);
    }

    /**
     * Hapus permanen semua pemenang yang dibatalkan di acara aktif (R-01),
     * opsional dibatasi `hadiah` / `ronde` (filter halaman Pemenang).
     */
    public function hapusDibatalkan()
    {
        $hadiahId = $this->request->getPost('hadiah');
        $rondeId  = $this->request->getPost('ronde');

        $rows = $this->builderBatal($hadiahId, $rondeId)
            ->select('p.*, peserta.nama AS peserta_nama, peserta.kupon_undian AS peserta_kupon,
                     hadiah.nama AS hadiah_nama, ronde.nama AS ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->orderBy('p.id')
            ->get()
            ->getResultArray();

        if ($rows === []) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Tidak ada pemenang dibatalkan yang bisa dihapus',
            ]);
        }

        $lingkup = array_filter([
            'lingkup'   => 'semua_dibatalkan',
            'hadiah_id' => empty($hadiahId) ? null : (int) $hadiahId,
            'ronde_id'  => empty($rondeId) ? null : (int) $rondeId,
        ], static fn ($v): bool => $v !== null);

        if (! $this->hapusPermanen($rows, 'BULK_HAPUS_PEMENANG_BATAL', $lingkup)) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Terjadi kesalahan dalam pemrosesan data',
            ]);
        }

        return $this->response->setJSON([
            'success' => true,
            'message' => count($rows) . ' pemenang yang dibatalkan dihapus',
            'jumlah'  => count($rows),
        ]);
    }

    /**
     * Batalkan / verifikasi / hapus banyak pemenang sekaligus.
     *
     * O-02: satu SELECT untuk semua id (dulu find + join per id), satu UPDATE
     * (atau DELETE) `whereIn`, dan audit lewat satu `insertBatch` — total 3
     * query berapa pun jumlah yang dipilih. `hapus` (R-01) hanya untuk pemenang
     * yang sudah dibatalkan; yang masih aktif dilewati & dilaporkan.
     * Token CSRF diverifikasi filter global `csrf` (S-01).
     */
    public function bulkAction()
    {
        $ids    = array_values(array_unique(array_filter(array_map('intval', (array) $this->request->getPost('ids')))));
        $action = $this->request->getPost('action');

        if ($ids === []) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Tidak ada data yang dipilih',
            ]);
        }

        if (! in_array($action, ['batalkan', 'verifikasi', 'hapus'], true)) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Aksi tidak dikenal',
            ]);
        }

        $rows = $this->barisPemenang($ids);

        $messages = [];
        $proses   = [];

        foreach ($ids as $id) {
            if (! isset($rows[$id])) {
                $messages[] = "ID {$id} tidak ditemukan";
            } elseif ($action === 'batalkan' && (int) $rows[$id]['dibatalkan'] === 1) {
                $messages[] = "ID {$id} sudah dibatalkan";
            } elseif ($action === 'hapus' && (int) $rows[$id]['dibatalkan'] !== 1) {
                $messages[] = "ID {$id} masih aktif (batalkan dulu sebelum menghapus)";
            } else {
                $proses[] = $id;
            }
        }

        if ($proses !== [] && $action === 'hapus') {
            $dihapus = array_map(static fn (int $id): array => $rows[$id], $proses);

            if (! $this->hapusPermanen($dihapus, 'BULK_HAPUS_PEMENANG_BATAL')) {
                return $this->response->setJSON([
                    'success' => false,
                    'message' => 'Terjadi kesalahan dalam pemrosesan data',
                ]);
            }
        } elseif ($proses !== []) {
            // verified_by / dibatalkan_by = admin.id (INT + FK, D-04)
            $adminId = session('admin_id') ? (int) session('admin_id') : null;
            $now     = date('Y-m-d H:i:s');

            if ($action === 'batalkan') {
                $alasan = mb_substr(trim((string) $this->request->getPost('alasan')) ?: 'Pembatalan massal', 0, 255);
                $set    = [
                    'dibatalkan'    => 1,
                    'alasan_batal'  => $alasan,
                    'dibatalkan_at' => $now,
                    'dibatalkan_by' => $adminId,
                    'updated_at'    => $now,
                ];
                $audit = static fn (int $id): array => [
                    'pemenang_id' => $id,
                    'peserta'     => $rows[$id]['peserta_nama'],
                    'hadiah'      => $rows[$id]['hadiah_nama'],
                    'alasan'      => $alasan,
                ];
            } else {
                $set   = ['verified_at' => $now, 'verified_by' => $adminId];
                $audit = static fn (int $id): array => ['pemenang_id' => $id];
            }

            $aksi = $action === 'batalkan' ? 'BULK_BATALKAN_PEMENANG' : 'BULK_VERIFIKASI_PEMENANG';

            $this->db->transStart();
            filter_acara($this->db->table('pemenang'))->whereIn('id', $proses)->update($set);
            $this->auditModel->insertBatch(array_map(static fn (int $id): array => [
                'admin_id' => $adminId,
                'aksi'     => $aksi,
                'detail'   => json_encode($audit($id)),
            ], $proses));
            $this->db->transComplete();

            if ($this->db->transStatus() === false) {
                return $this->response->setJSON([
                    'success' => false,
                    'message' => 'Terjadi kesalahan dalam pemrosesan data',
                ]);
            }
        }

        $berhasil = count($proses);
        $gagal    = count($messages);

        return $this->response->setJSON([
            'success' => true,
            'message' => "{$berhasil} data berhasil diproses, {$gagal} gagal",
            'details' => ['success' => $berhasil, 'failed' => $gagal, 'messages' => $messages],
        ]);
    }

    public function exportCsv()
    {
        $filter   = $this->getExportFilters();
        $pemenang = $this->getFilteredPemenang($filter);

        // Create spreadsheet
        $spreadsheet = new Spreadsheet();
        $sheet       = $spreadsheet->getActiveSheet();

        // Set headers
        $headers = [
            'No', 'Nama Peserta', 'Kontak', 'Kupon Undian',
            'Hadiah', 'Ronde', 'Token Display', 'Urutan Ke',
            'Preselected', 'Waktu Undian',
        ];

        $col = 'A';

        foreach ($headers as $header) {
            $sheet->setCellValue($col . '1', $header);
            $col++;
        }

        // Add data
        $row = 2;
        $no  = 1;

        foreach ($pemenang as $p) {
            $sheet->setCellValue('A' . $row, $no++);
            $sheet->setCellValue('B' . $row, $p['peserta_nama']);
            $sheet->setCellValue('C' . $row, $p['kontak'] ?? '-');
            $sheet->setCellValue('D' . $row, $p['kupon_undian'] ?? '-');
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
            'aksi'     => 'EXPORT_PEMENANG_CSV',
            'detail'   => json_encode([
                'total_records' => count($pemenang),
                'filters'       => $filter,
            ]),
        ]);

        return $this->unduhSpreadsheet($spreadsheet, 'pemenang_undian_' . date('YmdHis') . '.csv', 'Csv');
    }

    public function exportExcel()
    {
        $filter   = $this->getExportFilters();
        $pemenang = $this->getFilteredPemenang($filter);

        // Create spreadsheet with styling
        $spreadsheet = new Spreadsheet();
        $this->createExcelReport($spreadsheet, $pemenang);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'EXPORT_PEMENANG_EXCEL',
            'detail'   => json_encode([
                'total_records' => count($pemenang),
                'filters'       => $filter,
            ]),
        ]);

        return $this->unduhSpreadsheet($spreadsheet, 'pemenang_undian_' . date('YmdHis') . '.xlsx');
    }

    /**
     * Export PDF pemenang aktif acara aktif, dikelompokkan per hadiah (dompdf).
     *
     * Filter sama dengan export Excel/CSV (`hadiah`, `ronde`, `date_from`,
     * `date_to`, `ids[]`). Kontak disamarkan (dokumen biasanya dicetak/ditempel);
     * `?kontak=1` menampilkan kontak lengkap untuk arsip internal panitia.
     */
    public function exportPdf()
    {
        $filter        = $this->getExportFilters();
        $pemenang      = $this->getFilteredPemenang($filter);
        $kontakLengkap = $this->request->getGet('kontak') === '1';
        $rekap         = service('rekapHasil');
        $acara         = $this->acaraAktif();

        $html = view('pemenang/pdf', [
            'acara'         => $acara,
            'keterangan'    => $rekap->keteranganAcara($acara),
            'grup'          => $rekap->kelompokkanPerHadiah($pemenang),
            'total'         => count($pemenang),
            'filterTeks'    => $this->keteranganFilter($filter),
            'kontakLengkap' => $kontakLengkap,
            'rekap'         => $rekap,
            'logo'          => $rekap->gambarPdf('assets/logo/logo.png'),
            'dicetak'       => $rekap->tanggal(date('Y-m-d H:i:s'), true),
            'oleh'          => (string) session()->get('nama'),
        ]);

        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'EXPORT_PEMENANG_PDF',
            'detail'   => json_encode([
                'total_records'  => count($pemenang),
                'filters'        => $filter,
                'kontak_lengkap' => $kontakLengkap,
            ]),
        ]);

        $nama = trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower((string) ($acara['nama'] ?? 'acara'))), '-') ?: 'acara';

        return $this->unduhPdf($rekap->pdf($html), 'pemenang_' . $nama . '_' . date('YmdHis') . '.pdf');
    }

    /**
     * Data "kartu hasil" satu hadiah (JSON) untuk digambar menjadi PNG di browser
     * (`assets/js/kartu-hasil.js`): acara aktif, hadiah + gambarnya, ronde, dan
     * pemenang aktif (tanpa kontak). Opsional `?ronde=<id>`.
     *
     * @param mixed $hadiahId
     */
    public function hasilHadiah($hadiahId)
    {
        $hadiah = $this->hadiahModel->find($hadiahId);

        if (! $hadiah) {
            return $this->response->setStatusCode(404)->setJSON([
                'success' => false,
                'message' => 'Hadiah tidak ditemukan di acara aktif',
            ]);
        }

        $rekap = service('rekapHasil');
        $rows  = $this->getFilteredPemenang([
            'hadiah_id' => (int) $hadiah['id'],
            'ronde_id'  => $this->request->getGet('ronde'),
        ]);
        $pemenang = $rekap->kelompokkanPerHadiah($rows)[0]['pemenang'] ?? [];
        $acara    = $this->acaraAktif();

        return $this->response->setJSON([
            'success' => true,
            'acara'   => [
                'nama'       => (string) ($acara['nama'] ?? ''),
                'keterangan' => $rekap->keteranganAcara($acara),
            ],
            'hadiah' => [
                'id'        => (int) $hadiah['id'],
                'nama'      => (string) $hadiah['nama'],
                'deskripsi' => (string) ($hadiah['deskripsi'] ?? ''),
                'gambar'    => upload_url($hadiah['gambar_url'] ?? null),
                'brand'     => (string) ($rows[0]['brand_nama'] ?? ''),
            ],
            'ronde'    => array_values(array_unique(array_filter(array_column($pemenang, 'ronde_nama')))),
            'pemenang' => array_map(static fn (array $p): array => [
                'nama'  => (string) $p['peserta_nama'],
                'kupon' => (string) ($p['kupon_undian'] ?? ''),
                'ronde' => (string) ($p['ronde_nama'] ?? ''),
            ], $pemenang),
            'dibuat' => $rekap->tanggal(date('Y-m-d H:i:s'), true),
        ]);
    }

    // Helper methods

    /**
     * Baris pemenang acara aktif (status apa pun) + nama peserta/hadiah/ronde,
     * satu query untuk semua id.
     *
     * @param list<int> $ids
     *
     * @return array<int, array<string, mixed>> id => baris
     */
    private function barisPemenang(array $ids): array
    {
        if ($ids === []) {
            return [];
        }

        $rows = filter_acara($this->db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama AS peserta_nama, peserta.kupon_undian AS peserta_kupon,
                     hadiah.nama AS hadiah_nama, ronde.nama AS ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->whereIn('p.id', $ids)
            ->get()
            ->getResultArray();

        $hasil = [];

        foreach ($rows as $row) {
            $hasil[(int) $row['id']] = $row;
        }

        return $hasil;
    }

    /**
     * Query pemenang dibatalkan di acara aktif, opsional per hadiah/ronde.
     *
     * @param mixed $hadiahId
     * @param mixed $rondeId
     */
    private function builderBatal($hadiahId, $rondeId): BaseBuilder
    {
        $builder = filter_acara($this->db->table('pemenang p'), 'p.acara_id')->where('p.dibatalkan', 1);

        if (! empty($hadiahId)) {
            $builder->where('p.hadiah_id', (int) $hadiahId);
        }
        if (! empty($rondeId)) {
            $builder->where('p.ronde_id', (int) $rondeId);
        }

        return $builder;
    }

    /**
     * Hapus permanen baris pemenang yang dibatalkan + audit berisi salinan
     * datanya (K-20), dalam satu transaksi: satu DELETE + satu insertBatch.
     * DELETE tetap dibatasi acara aktif & `dibatalkan = 1` sebagai pengaman.
     *
     * @param list<array<string, mixed>> $rows     dari barisPemenang()/hapusDibatalkan()
     * @param array<string, mixed>       $tambahan detail audit tambahan (mis. lingkup)
     */
    private function hapusPermanen(array $rows, string $aksi, array $tambahan = []): bool
    {
        $adminId = session('admin_id') ? (int) session('admin_id') : null;
        $gabung  = ['peserta_nama', 'peserta_kupon', 'hadiah_nama', 'ronde_nama'];

        $this->db->transStart();
        filter_acara($this->db->table('pemenang'))
            ->whereIn('id', array_map(static fn (array $r): int => (int) $r['id'], $rows))
            ->where('dibatalkan', 1)
            ->delete();
        $this->auditModel->insertBatch(array_map(static fn (array $r): array => [
            'admin_id' => $adminId,
            'aksi'     => $aksi,
            'detail'   => json_encode([
                'pemenang_id'   => (int) $r['id'],
                'peserta'       => $r['peserta_nama'],
                'kupon'         => $r['peserta_kupon'],
                'hadiah'        => $r['hadiah_nama'],
                'ronde'         => $r['ronde_nama'],
                'alasan'        => $r['alasan_batal'] ?? null,
                'dibatalkan_at' => $r['dibatalkan_at'] ?? null,
                'salinan'       => array_diff_key($r, array_flip($gabung)),
            ] + $tambahan, JSON_UNESCAPED_UNICODE),
        ], $rows));
        $this->db->transComplete();

        return $this->db->transStatus() !== false;
    }

    private function getExportFilters()
    {
        return [
            'hadiah_id' => $this->request->getGet('hadiah'),
            'ronde_id'  => $this->request->getGet('ronde'),
            'date_from' => $this->request->getGet('date_from'),
            'date_to'   => $this->request->getGet('date_to'),
            'ids'       => $this->request->getGet('ids'),
        ];
    }

    private function getFilteredPemenang($filter)
    {
        $builder = filter_acara($this->db->table('pemenang p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, peserta.kupon_undian,
                     hadiah.nama as hadiah_nama, hadiah.deskripsi as hadiah_deskripsi,
                     hadiah.gambar_url as hadiah_gambar, hadiah.urutan_display as hadiah_urutan,
                     ronde.nama as ronde_nama, ronde.urutan as ronde_urutan, brands.name as brand_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->join('hadiah_templates ht', 'ht.id = hadiah.template_id', 'left')
            ->join('brands', 'brands.id = ht.brand_id', 'left')
            ->where('p.dibatalkan', 0);

        // Apply filters
        if (! empty($filter['ids']) && is_array($filter['ids'])) {
            $builder->whereIn('p.id', $filter['ids']);
        } else {
            if (! empty($filter['hadiah_id'])) {
                $builder->where('p.hadiah_id', $filter['hadiah_id']);
            }
            if (! empty($filter['ronde_id'])) {
                $builder->where('p.ronde_id', $filter['ronde_id']);
            }
            if (! empty($filter['date_from'])) {
                $builder->where('DATE(p.created_at) >=', $filter['date_from']);
            }
            if (! empty($filter['date_to'])) {
                $builder->where('DATE(p.created_at) <=', $filter['date_to']);
            }
        }

        return $builder->orderBy('p.created_at', 'DESC')->get()->getResultArray();
    }

    /**
     * Baris acara aktif langsung dari DB (bukan cache statis `acara_aktif()`),
     * agar kop dokumen selalu memakai nama/tempat/tanggal terbaru.
     *
     * @return array<string, mixed>|null
     */
    private function acaraAktif(): ?array
    {
        $id = acara_aktif_id();

        return $id === null ? null : model(AcaraModel::class)->find($id);
    }

    /**
     * Ringkasan filter export untuk kop dokumen ("Hadiah: TV · Ronde: Sesi 1").
     *
     * @param array<string, mixed> $filter
     */
    private function keteranganFilter(array $filter): string
    {
        if (! empty($filter['ids']) && is_array($filter['ids'])) {
            return count($filter['ids']) . ' pemenang terpilih';
        }

        $bagian = [];

        if (! empty($filter['hadiah_id']) && ($h = $this->hadiahModel->find($filter['hadiah_id']))) {
            $bagian[] = 'Hadiah: ' . $h['nama'];
        }
        if (! empty($filter['ronde_id']) && ($r = $this->rondeModel->find($filter['ronde_id']))) {
            $bagian[] = 'Ronde: ' . $r['nama'];
        }
        if (! empty($filter['date_from']) || ! empty($filter['date_to'])) {
            $rekap    = service('rekapHasil');
            $bagian[] = 'Tanggal: ' . (empty($filter['date_from']) ? '…' : $rekap->tanggal($filter['date_from']))
                . ' s.d. ' . (empty($filter['date_to']) ? '…' : $rekap->tanggal($filter['date_to']));
        }

        return implode(' · ', $bagian);
    }

    private function createExcelReport($spreadsheet, $pemenang)
    {
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Pemenang');

        // Title
        $sheet->mergeCells('A1:L1');
        $sheet->setCellValue('A1', 'DAFTAR PEMENANG UNDIAN RUCIKA');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);

        // Export info
        $sheet->mergeCells('A2:L2');
        $sheet->setCellValue('A2', 'Diekspor: ' . date('d F Y H:i') . ' oleh ' . session()->get('nama'));
        $sheet->getStyle('A2')->getFont()->setItalic(true)->setSize(10);

        // Headers
        $headers = ['No', 'ID', 'Nama Peserta', 'Kontak', 'Kupon Undian', 'Hadiah',
            'Deskripsi', 'Ronde', 'Token', 'Urutan', 'Preselected', 'Waktu'];

        $col = 'A';

        foreach ($headers as $header) {
            $sheet->setCellValue($col . '4', $header);
            $col++;
        }

        // Style headers
        $sheet->getStyle('A4:L4')->getFont()->setBold(true);
        $sheet->getStyle('A4:L4')->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FF6366F1');
        $sheet->getStyle('A4:L4')->getFont()->getColor()->setARGB('FFFFFFFF');

        // Add data
        $row = 5;
        $no  = 1;

        foreach ($pemenang as $p) {
            $sheet->setCellValue('A' . $row, $no++);
            $sheet->setCellValue('B' . $row, 'WIN-' . str_pad($p['id'], 6, '0', STR_PAD_LEFT));
            $sheet->setCellValue('C' . $row, $p['peserta_nama']);
            $sheet->setCellValue('D' . $row, $p['kontak'] ?? '-');
            $sheet->setCellValue('E' . $row, $p['kupon_undian'] ?? '-');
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
                    ->setFillType(Fill::FILL_SOLID)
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
            ->setBorderStyle(Border::BORDER_THIN);
    }
}
