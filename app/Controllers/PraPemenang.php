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
     * Export pra-pemenang (RAHASIA) ke Excel: daftar, ringkasan per hadiah & ronde,
     * dan validasi peserta yang tercatat di lebih dari satu hadiah.
     * Filter sama dengan halaman: `hadiah` (nama), `ronde` (nama / `__belum__`), `search`, `ids[]`.
     */
    public function exportExcel()
    {
        $filter = [
            'hadiah' => $this->request->getGet('hadiah'),
            'ronde'  => $this->request->getGet('ronde'),
            'search' => $this->request->getGet('search'),
            'ids'    => $this->request->getGet('ids'),
        ];

        $builder = filter_acara($this->db->table('pra_pemenang pp'), 'pp.acara_id')
            ->select('pp.*, peserta.nama as peserta_nama, peserta.kontak, peserta.kupon_undian,
                 hadiah.nama as hadiah_nama, hadiah.jumlah_default, ronde.nama as ronde_nama, ronde.status as ronde_status')
            ->join('peserta', 'peserta.id = pp.peserta_id')
            ->join('hadiah', 'hadiah.id = pp.hadiah_id')
            ->join('ronde', 'ronde.id = pp.ronde_id', 'left');

        if (! empty($filter['ids']) && is_array($filter['ids'])) {
            $builder->whereIn('pp.id', array_map('intval', $filter['ids']));
        } else {
            if (! empty($filter['hadiah'])) {
                $builder->where('hadiah.nama', $filter['hadiah']);
            }
            if ($filter['ronde'] === '__belum__') {
                $builder->where('pp.ronde_id IS NULL'); // "Belum Ditentukan" = berlaku di semua ronde
            } elseif (! empty($filter['ronde'])) {
                $builder->where('ronde.nama', $filter['ronde']);
            }
            if (! empty($filter['search'])) {
                $builder->groupStart()
                    ->like('peserta.nama', $filter['search'])
                    ->orLike('peserta.kupon_undian', $filter['search'])
                    ->groupEnd();
            }
        }

        $praPemenang = $builder->orderBy('hadiah.urutan_display', 'ASC')->orderBy('pp.created_at', 'ASC')->get()->getResultArray();
        $acara       = acara_aktif();
        $excel       = service('eksporExcel');
        $peringatan  = 'RAHASIA — berisi pemenang yang sudah ditentukan. Jangan dibagikan atau ditampilkan di layar publik.';

        $ss = $excel->buku('Pra-Pemenang (RAHASIA) — ' . ($acara['nama'] ?? 'Acara'), 'Export pra-pemenang', 'Rahasia');
        $excel->lembar($ss, 'Pra-Pemenang', 'PRA-PEMENANG (RAHASIA) — ' . mb_strtoupper((string) ($acara['nama'] ?? 'Acara')), count($praPemenang) . ' entri · diekspor ' . date('d/m/Y H:i') . ' oleh ' . session()->get('nama'), [
            ['judul' => 'No', 'kunci' => 'no', 'jenis' => 'angka', 'lebar' => 6],
            ['judul' => 'ID Entri', 'kunci' => 'kode', 'lebar' => 11],
            ['judul' => 'Nama Peserta', 'kunci' => 'peserta_nama', 'lebar' => 30],
            ['judul' => 'Kontak', 'kunci' => 'kontak', 'lebar' => 20],
            ['judul' => 'Kupon Undian', 'kunci' => 'kupon_undian', 'lebar' => 16],
            ['judul' => 'Hadiah', 'kunci' => 'hadiah_nama', 'lebar' => 26],
            ['judul' => 'Kuota Hadiah', 'kunci' => 'jumlah_default', 'jenis' => 'angka', 'lebar' => 10],
            ['judul' => 'Ronde', 'kunci' => 'ronde', 'lebar' => 18],
            ['judul' => 'Catatan', 'kunci' => 'catatan', 'lebar' => 30],
            ['judul' => 'Dibuat', 'kunci' => 'created_at', 'jenis' => 'waktu', 'lebar' => 17],
        ], array_map(static fn (array $pp, int $i): array => $pp + [
            'no'    => $i + 1,
            'kode'  => 'PRE-' . str_pad((string) $pp['id'], 5, '0', STR_PAD_LEFT),
            'ronde' => $pp['ronde_nama'] ?? 'Semua ronde',
        ], $praPemenang, array_keys($praPemenang)), ['keterangan2' => $peringatan, 'warnaJudul' => 'FF7C3AED']);

        // Ringkasan per hadiah (terhadap kuota) & per ronde
        $perHadiah  = [];
        $perRonde   = [];
        $perPeserta = [];

        foreach ($praPemenang as $pp) {
            $perHadiah[$pp['hadiah_nama']] ??= ['jumlah' => 0, 'kuota' => (int) $pp['jumlah_default']];
            $perHadiah[$pp['hadiah_nama']]['jumlah']++;
            $ronde            = $pp['ronde_nama'] ?? 'Semua ronde';
            $perRonde[$ronde] = ($perRonde[$ronde] ?? 0) + 1;
            $kunci            = $pp['peserta_id'];
            $perPeserta[$kunci] ??= ['nama' => $pp['peserta_nama'], 'kupon' => $pp['kupon_undian'], 'hadiah' => []];
            $perPeserta[$kunci]['hadiah'][] = $pp['hadiah_nama'];
        }

        $excel->lembarRingkas($ss, 'Ringkasan', 'RINGKASAN PER HADIAH (RAHASIA)', ['Hadiah', 'Pra-pemenang', 'Kuota', 'Sisa kuota acak'], array_map(
            static fn (string $nama, array $h): array => [$nama, $h['jumlah'], $h['kuota'], max(0, $h['kuota'] - $h['jumlah'])],
            array_keys($perHadiah),
            $perHadiah,
        ));
        $excel->lembarRingkas($ss, 'Per Ronde', 'RINGKASAN PER RONDE (RAHASIA)', ['Ronde', 'Pra-pemenang'], array_map(
            static fn (string $nama, int $n): array => [$nama, $n],
            array_keys($perRonde),
            $perRonde,
        ));

        $ganda = array_values(array_filter($perPeserta, static fn (array $p): bool => count($p['hadiah']) > 1));
        $excel->lembar($ss, 'Validasi', 'PESERTA DI LEBIH DARI SATU HADIAH', $ganda === [] ? 'Tidak ada peserta dengan lebih dari satu entri.' : count($ganda) . ' peserta perlu diperiksa.', [
            ['judul' => 'Nama Peserta', 'kunci' => 'nama', 'lebar' => 30],
            ['judul' => 'Kupon', 'kunci' => 'kupon', 'lebar' => 16],
            ['judul' => 'Jumlah Hadiah', 'kunci' => 'jumlah', 'jenis' => 'angka', 'lebar' => 12],
            ['judul' => 'Hadiah', 'kunci' => 'daftar', 'lebar' => 60],
        ], array_map(static fn (array $p): array => $p + ['jumlah' => count($p['hadiah']), 'daftar' => implode(', ', $p['hadiah'])], $ganda), ['cetakTegak' => true]);
        $ss->setActiveSheetIndex(0);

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

        return $this->unduhSpreadsheet($ss, 'RAHASIA_pra_pemenang_' . date('YmdHis') . '.xlsx');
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
