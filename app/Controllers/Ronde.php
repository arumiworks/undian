<?php

namespace App\Controllers;

use App\Models\AuditLogModel;
use App\Models\PemenangModel;
use App\Models\PraPemenangModel;
use App\Models\RondeModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use Psr\Log\LoggerInterface;

class Ronde extends BaseController
{
    protected $rondeModel;
    protected $pemenangModel;
    protected $praPemenangModel;
    protected $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->rondeModel       = model(RondeModel::class);
        $this->pemenangModel    = model(PemenangModel::class);
        $this->praPemenangModel = model(PraPemenangModel::class);
        $this->auditModel       = model(AuditLogModel::class);
    }

    public function index()
    {
        $ronde = $this->rondeModel->orderBy('urutan', 'ASC')->findAll();

        // Add statistics for each ronde
        foreach ($ronde as &$r) {
            $r['total_pemenang'] = $this->pemenangModel
                ->where('ronde_id', $r['id'])
                ->where('dibatalkan', 0)
                ->countAllResults();

            $r['total_preselected'] = $this->praPemenangModel
                ->where('ronde_id', $r['id'])
                ->countAllResults();
        }

        $data = [
            'title'       => 'Manajemen Ronde',
            'ronde'       => $ronde,
            'activeCount' => $this->rondeModel->where('status', 'open')->countAllResults(),
        ];

        return view('ronde/index', $data);
    }

    public function tambah()
    {
        $data = [
            'title'      => 'Tambah Ronde',
            'validation' => Services::validation(),
            'lastUrutan' => $this->getLastUrutan(),
        ];

        return view('ronde/tambah', $data);
    }

    public function simpan()
    {
        $validation = Services::validation();

        $rules = [
            'nama'   => 'required|min_length[3]|max_length[191]',
            'urutan' => 'required|integer|greater_than[0]',
            'status' => 'required|in_list[draft,open,closed]',
        ];

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $status = $this->request->getPost('status');

        // If setting as open, check if there are other open rounds
        if ($status == 'open') {
            $openRonde = $this->rondeModel->where('status', 'open')->countAllResults();
            if ($openRonde >= 3) { // Max 3 concurrent open rounds
                return redirect()->back()->with('warning', 'Maksimal 3 ronde dapat dibuka bersamaan');
            }
        }

        $data = [
            'nama'       => $this->request->getPost('nama'),
            'urutan'     => $this->request->getPost('urutan'),
            'status'     => $status,
            'started_at' => $status == 'open' ? date('Y-m-d H:i:s') : null,
        ];

        $this->rondeModel->insert($data);
        $insertId = $this->rondeModel->getInsertID();

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'TAMBAH_RONDE',
            'detail'   => json_encode([
                'ronde_id' => $insertId,
                'nama'     => $data['nama'],
                'status'   => $data['status'],
            ]),
        ]);

        return redirect()->to('/ronde')->with('success', 'Ronde berhasil ditambahkan');
    }

    public function edit($id)
    {
        $ronde = $this->rondeModel->find($id);

        if (! $ronde) {
            return redirect()->to('/ronde')->with('error', 'Ronde tidak ditemukan');
        }

        $data = [
            'title'      => 'Edit Ronde',
            'ronde'      => $ronde,
            'validation' => Services::validation(),
        ];

        return view('ronde/edit', $data);
    }

    public function update($id)
    {
        $ronde = $this->rondeModel->find($id);

        if (! $ronde) {
            return redirect()->to('/ronde')->with('error', 'Ronde tidak ditemukan');
        }

        $validation = Services::validation();

        $rules = [
            'nama'   => 'required|min_length[3]|max_length[191]',
            'urutan' => 'required|integer|greater_than[0]',
        ];

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $data = [
            'nama'   => $this->request->getPost('nama'),
            'urutan' => $this->request->getPost('urutan'),
        ];

        $this->rondeModel->update($id, $data);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'EDIT_RONDE',
            'detail'   => json_encode([
                'ronde_id' => $id,
                'changes'  => array_diff_assoc($data, $ronde),
            ]),
        ]);

        return redirect()->to('/ronde')->with('success', 'Ronde berhasil diperbarui');
    }

    public function hapus($id)
    {
        $ronde = $this->rondeModel->find($id);

        if (! $ronde) {
            return $this->response->setJSON(['success' => false, 'message' => 'Ronde tidak ditemukan']);
        }

        // Check if ronde has winners
        $hasWinners = $this->pemenangModel
            ->where('ronde_id', $id)
            ->where('dibatalkan', 0)
            ->countAllResults() > 0;

        if ($hasWinners) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Ronde tidak dapat dihapus karena sudah memiliki pemenang',
            ]);
        }

        // Check if ronde is open
        if ($ronde['status'] == 'open') {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Ronde yang sedang aktif tidak dapat dihapus. Tutup ronde terlebih dahulu.',
            ]);
        }

        // Delete related pra-pemenang winners
        $this->praPemenangModel->where('ronde_id', $id)->delete();

        // Delete ronde
        $this->rondeModel->delete($id);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'HAPUS_RONDE',
            'detail'   => json_encode([
                'ronde_id' => $id,
                'nama'     => $ronde['nama'],
            ]),
        ]);

        return $this->response->setJSON(['success' => true, 'message' => 'Ronde berhasil dihapus']);
    }

    public function ubahStatus($id)
    {
        // Parse JSON body (compatibility dengan fetch JSON)
        $input     = $this->request->getJSON(true) ?? $this->request->getPost();
        $newStatus = isset($input['status']) ? trim($input['status']) : null;

        $id = (int) $id;
        if ($id <= 0) {
            return $this->response->setJSON(['success' => false, 'message' => 'ID tidak valid']);
        }

        $ronde = $this->rondeModel->find($id);
        if (! $ronde) {
            return $this->response->setJSON(['success' => false, 'message' => 'Ronde tidak ditemukan']);
        }

        if (! in_array($newStatus, ['draft', 'open', 'closed'])) {
            return $this->response->setJSON(['success' => false, 'message' => 'Status tidak valid']);
        }

        // business rules & prepare updateData
        $updateData    = [];
        $currentStatus = $ronde['status'];

        // Start transaction to reduce race window
        $this->db->transStart();

        if ($newStatus === 'open' && $currentStatus !== 'open') {
            // Hitung open rounds saat ini
            $openCount = (int) $this->rondeModel->where('status', 'open')->countAllResults();

            // Jika openCount sudah >= 3, tolak
            if ($openCount >= 3) {
                $this->db->transComplete();

                return $this->response->setJSON([
                    'success' => false,
                    'message' => 'Maksimal 3 ronde dapat dibuka bersamaan',
                ]);
            }

            $updateData['status'] = 'open';
            // hanya set started_at jika belum terbuka sebelumnya
            if (empty($ronde['started_at'])) {
                $updateData['started_at'] = date('Y-m-d H:i:s');
            }
        } elseif ($newStatus === 'closed' && $currentStatus === 'open') {
            $updateData['status']   = 'closed';
            $updateData['ended_at'] = date('Y-m-d H:i:s');
        } elseif ($newStatus === 'draft') {
            // cek pemenang sebelum revert ke draft
            $hasWinners = $this->pemenangModel->where('ronde_id', $id)->countAllResults() > 0;
            if ($hasWinners) {
                $this->db->transComplete();

                return $this->response->setJSON([
                    'success' => false,
                    'message' => 'Tidak dapat mengubah ke draft karena sudah ada pemenang',
                ]);
            }
            $updateData['status']     = 'draft';
            $updateData['started_at'] = null;
            $updateData['ended_at']   = null;
        } else {
            // fallback (mis. status sama atau transisi lain)
            $updateData['status'] = $newStatus;
        }

        // lakukan update dan cek hasil
        $updated = $this->rondeModel->update($id, $updateData);
        $this->db->transComplete();

        if ($this->db->transStatus() === false || $updated === false) {
            return $this->response->setJSON(['success' => false, 'message' => 'Gagal memperbarui status ronde']);
        }

        // audit log (cek session admin)
        $adminId = session()->get('admin_id') ?? session()->get('user_id') ?? null;
        $this->auditModel->insert([
            'admin_id' => $adminId,
            'aksi'     => 'UBAH_STATUS_RONDE',
            'detail'   => json_encode([
                'ronde_id'    => $id,
                'nama'        => $ronde['nama'],
                'status_lama' => $currentStatus,
                'status_baru' => $newStatus,
                'ip'          => $this->request->getIPAddress(),
            ]),
        ]);

        $statusText = ['draft' => 'Draft', 'open' => 'Dibuka', 'closed' => 'Ditutup'];

        return $this->response->setJSON([
            'success' => true,
            'message' => 'Ronde berhasil ' . strtolower($statusText[$newStatus]),
            'status'  => $newStatus,
        ]);
    }

    public function batchStatus()
    {
        $input     = $this->request->getJSON(true) ?? $this->request->getPost();
        $rondeIds  = $input['ronde_ids'] ?? $this->request->getPost('ronde_ids');
        $newStatus = $input['status'] ?? $this->request->getPost('status');

        if (! is_array($rondeIds) || empty($rondeIds)) {
            return $this->response->setJSON(['success' => false, 'message' => 'Pilih minimal satu ronde']);
        }
        if (! in_array($newStatus, ['open', 'closed'])) {
            return $this->response->setJSON(['success' => false, 'message' => 'Status tidak valid untuk batch update']);
        }

        // sanitize IDs (ints, unique)
        $rondeIds = array_values(array_filter(array_map('intval', $rondeIds), fn ($v) => $v > 0));
        if (empty($rondeIds)) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada ID ronde valid']);
        }

        $this->db->transStart();

        $errors  = [];
        $updated = 0;

        if ($newStatus === 'open') {
            // hitung berapa sudah open (selain yang kemungkinan sudah open di array)
            $currentOpen = (int) $this->rondeModel->where('status', 'open')->countAllResults();

            // hitung berapa dari $rondeIds yang *perlu* dibuka (bukan yang sudah open)
            $existing    = $this->rondeModel->whereIn('id', $rondeIds)->findAll();
            $toOpenCount = 0;
            $mapExisting = [];

            foreach ($existing as $r) {
                $mapExisting[$r['id']] = $r;
                if ($r['status'] !== 'open') {
                    $toOpenCount++;
                }
            }

            $available = 3 - $currentOpen;
            if ($toOpenCount > $available) {
                $this->db->transComplete();

                return $this->response->setJSON([
                    'success'           => false,
                    'message'           => "Tidak cukup slot untuk membuka semua ronde. Slot tersisa: {$available}, yang diminta buka: {$toOpenCount}",
                    'available_slots'   => $available,
                    'requested_to_open' => $toOpenCount,
                ]);
            }

            // lakukan update per item (bisa diganti updateBatch)
            foreach ($rondeIds as $rid) {
                if (! isset($mapExisting[$rid])) {
                    $errors[] = "Ronde ID {$rid} tidak ditemukan";

                    continue;
                }
                $r = $mapExisting[$rid];
                if ($r['status'] === 'open') {
                    // sudah open, skip
                    continue;
                }
                $data = ['status' => 'open'];
                if (empty($r['started_at'])) {
                    $data['started_at'] = date('Y-m-d H:i:s');
                }

                $res = $this->rondeModel->update($rid, $data);
                if ($res === false) {
                    $errors[] = "Gagal membuka ronde ID {$rid}";

                    continue;
                }
                $updated++;
            }
        } else { // closing
            // menutup semua yang ada di array (boleh menutup yang sudah closed/draft asalkan kebijakan diijinkan)
            $existing    = $this->rondeModel->whereIn('id', $rondeIds)->findAll();
            $mapExisting = [];

            foreach ($existing as $r) {
                $mapExisting[$r['id']] = $r;
            }

            foreach ($rondeIds as $rid) {
                if (! isset($mapExisting[$rid])) {
                    $errors[] = "Ronde ID {$rid} tidak ditemukan";

                    continue;
                }
                $r = $mapExisting[$rid];
                // jika sudah closed, skip
                if ($r['status'] === 'closed') {
                    continue;
                }

                $data = ['status' => 'closed'];
                // set ended_at jika sebelumnya open
                if ($r['status'] === 'open') {
                    $data['ended_at'] = date('Y-m-d H:i:s');
                }

                $res = $this->rondeModel->update($rid, $data);
                if ($res === false) {
                    $errors[] = "Gagal menutup ronde ID {$rid}";

                    continue;
                }
                $updated++;
            }
        }

        $this->db->transComplete();

        // audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id') ?? session()->get('user_id') ?? null,
            'aksi'     => 'BATCH_STATUS_RONDE',
            'detail'   => json_encode([
                'ronde_ids'    => $rondeIds,
                'status'       => $newStatus,
                'updated'      => $updated,
                'errors_count' => count($errors),
                'ip'           => $this->request->getIPAddress(),
            ]),
        ]);

        return $this->response->setJSON([
            'success' => true,
            'message' => "{$updated} ronde berhasil diperbarui",
            'updated' => $updated,
            'errors'  => $errors,
        ]);
    }

    /**
     * Get statistics for a specific round
     *
     * @param mixed $id
     */
    public function statistik($id)
    {
        $ronde = $this->rondeModel->find($id);

        if (! $ronde) {
            return $this->response->setJSON(['success' => false, 'message' => 'Ronde tidak ditemukan']);
        }

        // Get winners by prize in this round
        $winnersByPrize = $this->db->table('pemenang p')
            ->select('h.nama as hadiah_nama, COUNT(p.id) as total')
            ->join('hadiah h', 'h.id = p.hadiah_id')
            ->where('p.ronde_id', $id)
            ->where('p.dibatalkan', 0)
            ->groupBy('p.hadiah_id')
            ->get()
            ->getResultArray();

        // Get pra-pemenang count
        $preselectedCount = $this->praPemenangModel
            ->where('ronde_id', $id)
            ->countAllResults();

        // Get total participants who won in this round
        $uniqueWinners = $this->db->table('pemenang')
            ->select('COUNT(DISTINCT peserta_id) as total')
            ->where('ronde_id', $id)
            ->where('dibatalkan', 0)
            ->get()
            ->getRow()
            ->total;

        return $this->response->setJSON([
            'success'   => true,
            'ronde'     => $ronde,
            'statistik' => [
                'total_pemenang'     => array_sum(array_column($winnersByPrize, 'total')),
                'unique_pemenang'    => $uniqueWinners,
                'preselected'        => $preselectedCount,
                'pemenang_by_hadiah' => $winnersByPrize,
            ],
        ]);
    }

    private function getLastUrutan()
    {
        $lastRonde = $this->rondeModel
            ->orderBy('urutan', 'DESC')
            ->first();

        return $lastRonde ? $lastRonde['urutan'] + 1 : 1;
    }
}
