<?php

// File: app/Controllers/Hadiah.php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Models\HadiahModel;
use App\Models\HadiahTemplateModel;
use App\Models\PresetModel;
use App\Services\UploadService;
use CodeIgniter\HTTP\Files\UploadedFile;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use Psr\Log\LoggerInterface;
use Throwable;

class Hadiah extends BaseController
{
    protected $hadiahModel;
    protected $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->hadiahModel = model(HadiahModel::class);
        $this->auditModel  = model(AuditLogModel::class);
    }

    public function index()
    {
        $data = [
            'title'  => 'Data Hadiah',
            'hadiah' => $this->hadiahModel->getWithPemenangCount(),
        ];

        return view('hadiah/index', $data);
    }

    public function tambah()
    {
        // Ambil data template hadiah dari database
        $templateModel = model(HadiahTemplateModel::class);
        $templates     = $templateModel->findAll();

        $data = [
            'title'      => 'Tambah Hadiah',
            'validation' => Services::validation(),
            'templates'  => $templates, // Teruskan data template ke view
            'presets'    => $this->daftarPreset(),
            'latarSaran' => AcaraModel::ukuranLatarDisarankan(acara_aktif()),
        ];

        return view('hadiah/tambah', $data);
    }

    public function simpan()
    {
        $validation = Services::validation();
        $upload     = service('upload');

        $rules = [
            'nama'           => 'required|min_length[3]|max_length[191]',
            'deskripsi'      => 'permit_empty|max_length[500]',
            'jumlah_default' => 'required|integer|greater_than[0]',
            'urutan_display' => 'required|integer',
            'preset_id'      => 'permit_empty|is_natural_no_zero|is_not_unique[presets.id]',
        ];
        $rules += $upload->aturanOpsional($this->request, 'gambar', 'hadiah');
        // Latar per hadiah (R-20/R-21): divalidasi terhadap layar acara aktif
        $rules += $upload->aturanLatarOpsional($this->request, 'background', acara_aktif());
        $rules += $upload->aturanJudulOpsional($this->request, 'judul_gambar');

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $gambar     = $this->request->getFile('gambar');
        $background = $this->request->getFile('background');
        $peringatan = UploadService::adaBerkas($background) ? $upload->peringatanLatar($background, acara_aktif()) : null;
        $gambarUrl  = UploadService::adaBerkas($gambar) ? $upload->simpan($gambar, 'hadiah') : null;
        $bgUrl      = UploadService::adaBerkas($background) ? $this->simpanLatar($background) : null;
        $judul      = $this->request->getFile('judul_gambar');
        $peringatan = UploadService::adaBerkas($judul) ? ($upload->peringatanJudul($judul) ?? $peringatan) : $peringatan;
        $judulUrl   = UploadService::adaBerkas($judul) ? $upload->simpan($judul, 'judul') : null;

        $data = [
            'nama'                     => $this->request->getPost('nama'),
            'deskripsi'                => $this->request->getPost('deskripsi'),
            'gambar_url'               => $gambarUrl,
            'bg_image_url'             => $bgUrl,
            'judul_gambar_url'         => $judulUrl,
            'jumlah_default'           => $this->request->getPost('jumlah_default'),
            'bolehMenangLebihDariSatu' => $this->request->getPost('bolehMenangLebihDariSatu') ? 1 : 0,
            'bolehMenangLagiSamaPrize' => $this->request->getPost('bolehMenangLagiSamaPrize') ? 1 : 0,
            'urutan_display'           => $this->request->getPost('urutan_display'),
            'template_id'              => $this->request->getPost('template_id') ?: null,
            'preset_id'                => $this->request->getPost('preset_id') ?: null,
        ];

        $this->hadiahModel->insert($data);
        $insertId = $this->hadiahModel->getInsertID();

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'TAMBAH_HADIAH',
            'detail'   => json_encode([
                'hadiah_id' => $insertId,
                'nama'      => $data['nama'],
                'jumlah'    => $data['jumlah_default'],
            ]),
        ]);

        $redirect = redirect()->to('/hadiah')->with('success', 'Hadiah berhasil ditambahkan');

        return $peringatan !== null ? $redirect->with('warning', $peringatan) : $redirect;
    }

    public function edit($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (! $hadiah) {
            return redirect()->to('/hadiah')->with('error', 'Hadiah tidak ditemukan');
        }

        $data = [
            'title'      => 'Edit Hadiah',
            'hadiah'     => $hadiah,
            'validation' => Services::validation(),
            'templates'  => model(HadiahTemplateModel::class)->findAll(),
            'presets'    => $this->daftarPreset(),
            'latarSaran' => AcaraModel::ukuranLatarDisarankan(acara_aktif()),
            'latarCek'   => service('upload')->periksaLatarTersimpan($hadiah['bg_image_url'] ?? null, acara_aktif()),
            // Pemenang aktif hadiah ini (peringatan & tombol hapus di view)
            'winnerCount' => filter_acara($this->db->table('pemenang'))
                ->where('hadiah_id', $hadiah['id'])
                ->where('dibatalkan', 0)
                ->countAllResults(),
        ];

        return view('hadiah/edit', $data);
    }

    public function update($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (! $hadiah) {
            return redirect()->to('/hadiah')->with('error', 'Hadiah tidak ditemukan');
        }

        $validation = Services::validation();

        $rules = [
            'nama'           => 'required|min_length[3]|max_length[191]',
            'deskripsi'      => 'permit_empty|max_length[500]',
            'jumlah_default' => 'required|integer|greater_than[0]',
            'urutan_display' => 'required|integer',
            'preset_id'      => 'permit_empty|is_natural_no_zero|is_not_unique[presets.id]',
        ];

        if (! $this->validate($rules)) {
            return redirect()->back()->withInput()->with('errors', $validation->getErrors());
        }

        $data = [
            'nama'                     => $this->request->getPost('nama'),
            'deskripsi'                => $this->request->getPost('deskripsi'),
            'jumlah_default'           => $this->request->getPost('jumlah_default'),
            'bolehMenangLebihDariSatu' => $this->request->getPost('bolehMenangLebihDariSatu') ? 1 : 0,
            'bolehMenangLagiSamaPrize' => $this->request->getPost('bolehMenangLagiSamaPrize') ? 1 : 0,
            'urutan_display'           => $this->request->getPost('urutan_display'),
            'template_id'              => $this->request->getPost('template_id') ?: null,
            'preset_id'                => $this->request->getPost('preset_id') ?: null,
        ];

        $this->hadiahModel->update($id, $data);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'EDIT_HADIAH',
            'detail'   => json_encode([
                'hadiah_id' => $id,
                'changes'   => array_diff_assoc($data, $hadiah),
            ]),
        ]);

        return redirect()->to('/hadiah')->with('success', 'Hadiah berhasil diperbarui');
    }

    /**
     * Simpan latar hadiah (profil `latar`) tanpa memperkecil di bawah ukuran
     * yang disarankan untuk layar acara aktif.
     */
    private function simpanLatar(UploadedFile $file): string
    {
        return service('upload')->simpan($file, 'latar', AcaraModel::ukuranLatarDisarankan(acara_aktif())['disarankan'][0]);
    }

    /**
     * Pilihan preset tampilan untuk form tambah/edit.
     */
    private function daftarPreset(): array
    {
        return model(PresetModel::class)->select('id, name, is_default')->orderBy('is_default', 'DESC')->orderBy('name')->findAll();
    }

    public function hapus($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (! $hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        // Check if prize has winners
        $hasWinners = $this->db->table('pemenang')
            ->where('hadiah_id', $id)
            ->where('dibatalkan', 0)
            ->countAllResults() > 0;

        if ($hasWinners) {
            return $this->response->setJSON([
                'success' => false,
                'message' => 'Hadiah tidak dapat dihapus karena sudah memiliki pemenang',
            ]);
        }

        $upload = service('upload');
        $upload->hapus($hadiah['gambar_url']);
        $upload->hapus($hadiah['bg_image_url']);
        $upload->hapus($hadiah['judul_gambar_url'] ?? null);

        $this->hadiahModel->delete($id);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'HAPUS_HADIAH',
            'detail'   => json_encode([
                'hadiah_id' => $id,
                'nama'      => $hadiah['nama'],
            ]),
        ]);

        return $this->response->setJSON(['success' => true, 'message' => 'Hadiah berhasil dihapus']);
    }

    public function uploadGambar($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (! $hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        $upload = service('upload');

        if (! $this->validate($upload->aturan('gambar', 'hadiah'))) {
            return $this->response->setJSON([
                'success' => false,
                'message' => implode(', ', $this->validator->getErrors()),
            ]);
        }

        $gambarUrl = $upload->simpan($this->request->getFile('gambar'), 'hadiah');
        $upload->hapus($hadiah['gambar_url']);

        $this->hadiahModel->update($id, ['gambar_url' => $gambarUrl]);

        return $this->response->setJSON([
            'success' => true,
            'message' => 'Gambar berhasil diupload',
            'url'     => upload_url($gambarUrl),
        ]);
    }

    public function uploadBackground($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (! $hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        $upload = service('upload');

        if (! $this->validate($upload->aturanLatar('background', acara_aktif()))) {
            return $this->response->setJSON([
                'success' => false,
                'message' => implode(', ', $this->validator->getErrors()),
            ]);
        }

        $file       = $this->request->getFile('background');
        $peringatan = $upload->peringatanLatar($file, acara_aktif());
        $bgUrl      = $this->simpanLatar($file);
        $upload->hapus($hadiah['bg_image_url']);

        $this->hadiahModel->update($id, ['bg_image_url' => $bgUrl]);

        // Log audit
        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'UPLOAD_BG_HADIAH',
            'detail'   => json_encode([
                'hadiah_id' => $id,
                'nama'      => $hadiah['nama'],
                'bg_url'    => $bgUrl,
            ]),
        ]);

        return $this->response->setJSON([
            'success'    => true,
            'message'    => 'Background berhasil diupload',
            'url'        => upload_url($bgUrl),
            'peringatan' => $peringatan,
        ]);
    }

    /**
     * Unggah gambar judul hadiah (AJAX, form edit) — menggantikan teks judul di layar undian.
     *
     * @param mixed $id
     */
    public function uploadJudul($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (! $hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        $upload = service('upload');

        if (! $this->validate($upload->aturanJudul('judul_gambar'))) {
            return $this->response->setJSON([
                'success' => false,
                'message' => implode(', ', $this->validator->getErrors()),
            ]);
        }

        $file       = $this->request->getFile('judul_gambar');
        $peringatan = $upload->peringatanJudul($file);
        $url        = $upload->simpan($file, 'judul');
        $upload->hapus($hadiah['judul_gambar_url'] ?? null);

        $this->hadiahModel->update($id, ['judul_gambar_url' => $url]);

        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'UPLOAD_JUDUL_HADIAH',
            'detail'   => json_encode(['hadiah_id' => (int) $id, 'nama' => $hadiah['nama'], 'url' => $url]),
        ]);

        return $this->response->setJSON([
            'success'    => true,
            'message'    => 'Gambar judul berhasil diupload',
            'url'        => upload_url($url),
            'peringatan' => $peringatan,
        ]);
    }

    /**
     * Lepas gambar judul — layar kembali menampilkan teks nama hadiah.
     *
     * @param mixed $id
     */
    public function hapusJudul($id)
    {
        $hadiah = $this->hadiahModel->find($id);

        if (! $hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        service('upload')->hapus($hadiah['judul_gambar_url'] ?? null);
        $this->hadiahModel->update($id, ['judul_gambar_url' => null]);

        return $this->response->setJSON(['success' => true, 'message' => 'Gambar judul dilepas — layar memakai teks nama hadiah']);
    }

    /**
     * Bulk delete hadiah (AJAX)
     */
    public function bulkDelete()
    {
        // hanya AJAX POST
        if (! $this->request->isAJAX() || ! $this->request->is('post')) {
            return $this->response->setStatusCode(403)->setJSON(['success' => false, 'message' => 'Akses tidak diizinkan']);
        }

        $ids = $this->request->getPost('ids');
        if (empty($ids) || ! is_array($ids)) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada item yang dipilih']);
        }

        // pastikan semua numeric
        $ids = array_filter($ids, function ($v) {
            return is_numeric($v) && (int) $v > 0;
        });
        if (empty($ids)) {
            return $this->response->setJSON(['success' => false, 'message' => 'ID tidak valid']);
        }

        // Hanya hadiah di acara aktif; yang sudah punya pemenang aktif dilewati (sama dengan hapus())
        $hadiah = $this->hadiahModel->whereIn('id', array_map('intval', $ids))->findAll();
        $rows   = $hadiah === [] ? [] : filter_acara($this->db->table('pemenang'))
            ->distinct()
            ->select('hadiah_id')
            ->whereIn('hadiah_id', array_column($hadiah, 'id'))
            ->where('dibatalkan', 0)
            ->get()
            ->getResultArray();
        $menang = array_fill_keys(array_map('intval', array_column($rows, 'hadiah_id')), true);
        $hapus  = array_values(array_filter($hadiah, static fn (array $h): bool => ! isset($menang[(int) $h['id']])));

        if ($hapus === []) {
            return $this->response->setJSON([
                'success' => false,
                'message' => $menang !== []
                    ? 'Hadiah terpilih tidak dapat dihapus karena sudah memiliki pemenang'
                    : 'Hadiah tidak ditemukan',
            ]);
        }

        try {
            $this->hadiahModel->whereIn('id', array_column($hapus, 'id'))->delete();
        } catch (Throwable $e) {
            log_message('error', 'Bulk delete hadiah error: ' . $e->getMessage());

            return $this->response->setJSON(['success' => false, 'message' => 'Terjadi kesalahan server saat menghapus.']);
        }

        $upload = service('upload');

        foreach ($hapus as $h) {
            $upload->hapus($h['gambar_url']);
            $upload->hapus($h['bg_image_url']);
            $upload->hapus($h['judul_gambar_url'] ?? null);
        }

        $this->auditModel->insert([
            'admin_id' => session()->get('admin_id'),
            'aksi'     => 'HAPUS_HADIAH_MASSAL',
            'detail'   => json_encode([
                'hadiah'   => array_map(static fn (array $h): array => ['id' => (int) $h['id'], 'nama' => $h['nama']], $hapus),
                'dilewati' => array_keys($menang),
            ]),
        ]);

        $pesan = 'Berhasil menghapus ' . count($hapus) . ' hadiah.';
        if ($menang !== []) {
            $pesan .= ' ' . count($menang) . ' dilewati karena sudah memiliki pemenang.';
        }

        return $this->response->setJSON([
            'success'       => true,
            'message'       => $pesan,
            'deleted_count' => count($hapus),
            'deleted_ids'   => array_map(static fn (array $h): int => (int) $h['id'], $hapus),
        ]);
    }
}
