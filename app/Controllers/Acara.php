<?php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Models\PresetModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

/**
 * Kelola acara (tempat + spesifikasi layar) dan acara aktif.
 */
class Acara extends BaseController
{
    private AcaraModel $acaraModel;
    private AuditLogModel $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->acaraModel = model(AcaraModel::class);
        $this->auditModel = model(AuditLogModel::class);
    }

    public function index()
    {
        return view('acara/index', [
            'title'      => 'Acara & Layar',
            'activePage' => 'acara',
            'acara'      => $this->acaraModel->denganRingkasan(),
            'aktifId'    => acara_aktif_id(),
        ]);
    }

    public function tambah()
    {
        return $this->form(null);
    }

    public function edit(int $id)
    {
        $acara = $this->acaraModel->find($id);
        if (! $acara) {
            return redirect()->to('/acara')->with('error', 'Acara tidak ditemukan');
        }

        return $this->form($acara);
    }

    public function simpan()
    {
        $data = $this->dataDariForm();

        if (! $this->acaraModel->insert($data)) {
            return redirect()->back()->withInput()->with('errors', $this->acaraModel->errors());
        }

        $id = (int) $this->acaraModel->getInsertID();
        $this->audit('ACARA_TAMBAH', ['acara_id' => $id, 'nama' => $data['nama']]);

        if ($this->request->getPost('jadikan_aktif')) {
            set_acara_aktif($id);
        }

        return redirect()->to('/acara')->with('success', 'Acara "' . $data['nama'] . '" ditambahkan');
    }

    public function update(int $id)
    {
        if (! $this->acaraModel->find($id)) {
            return redirect()->to('/acara')->with('error', 'Acara tidak ditemukan');
        }

        $data = $this->dataDariForm();

        if (! $this->acaraModel->update($id, $data)) {
            return redirect()->back()->withInput()->with('errors', $this->acaraModel->errors());
        }

        $this->audit('ACARA_UBAH', ['acara_id' => $id, 'nama' => $data['nama']]);

        return redirect()->to('/acara')->with('success', 'Acara "' . $data['nama'] . '" diperbarui');
    }

    /**
     * Jadikan acara aktif untuk sesi admin ini.
     */
    public function pilih(int $id)
    {
        $acara = $this->acaraModel->find($id);
        if (! $acara) {
            return redirect()->back()->with('error', 'Acara tidak ditemukan');
        }

        set_acara_aktif($id);

        return redirect()->back()->with('success', 'Acara aktif: ' . $acara['nama']);
    }

    /**
     * Reset data satu acara (hasil undian saja, atau seluruh data acara).
     * Wajib mengetik ulang nama acara. Backup JSON otomatis dibuat.
     */
    public function reset(int $id)
    {
        $acara = $this->acaraModel->find($id);
        if (! $acara) {
            return redirect()->to('/acara')->with('error', 'Acara tidak ditemukan');
        }

        $scope = $this->request->getPost('scope') === 'data' ? 'data' : 'hasil';
        if (trim((string) $this->request->getPost('konfirmasi')) !== $acara['nama']) {
            return redirect()->to('/acara')->with('error', 'Konfirmasi tidak cocok. Ketik nama acara persis untuk mereset.');
        }

        $service = service('resetData');
        $backup  = $service->backup($scope, $id);
        $counts  = $service->run($scope, $id);

        $this->audit('ACARA_RESET', ['acara_id' => $id, 'scope' => $scope, 'baris' => $counts, 'backup' => basename($backup)]);

        return redirect()->to('/acara')->with('success', sprintf(
            'Reset %s acara "%s" selesai (%d baris). Backup: writable/backups/%s',
            $scope === 'data' ? 'seluruh data' : 'hasil undian',
            $acara['nama'],
            array_sum($counts),
            basename($backup),
        ));
    }

    /**
     * Hapus acara beserta seluruh datanya (FK ON DELETE CASCADE).
     */
    public function hapus(int $id)
    {
        $acara = $this->acaraModel->find($id);
        if (! $acara) {
            return redirect()->to('/acara')->with('error', 'Acara tidak ditemukan');
        }

        if ($this->acaraModel->countAllResults() <= 1) {
            return redirect()->to('/acara')->with('error', 'Minimal harus ada satu acara.');
        }

        if (trim((string) $this->request->getPost('konfirmasi')) !== $acara['nama']) {
            return redirect()->to('/acara')->with('error', 'Konfirmasi tidak cocok. Ketik nama acara persis untuk menghapus.');
        }

        $backup = service('resetData')->backup('data', $id);
        $this->acaraModel->delete($id);
        $this->audit('ACARA_HAPUS', ['acara_id' => $id, 'nama' => $acara['nama'], 'backup' => basename($backup)]);

        if (acara_aktif_id() === $id) {
            session()->remove('acara_id');
        }

        return redirect()->to('/acara')->with('success', 'Acara "' . $acara['nama'] . '" dihapus. Backup: writable/backups/' . basename($backup));
    }

    /**
     * Halaman uji layar: bingkai panggung + grid kalibrasi pada rasio acara
     * (lingkaran, kotak sudut, color bar, ukuran aktual). Buka di PC yang
     * tersambung ke videotron; layar penuh lewat F11 browser (K-22).
     */
    public function ujiLayar(int $id)
    {
        $acara = $this->acaraModel->find($id);
        if (! $acara) {
            return redirect()->to('/acara')->with('error', 'Acara tidak ditemukan');
        }

        return view('acara/uji_layar', [
            'acara' => $acara,
            'stage' => AcaraModel::stageSpec($acara),
        ]);
    }

    private function form(?array $acara)
    {
        return view('acara/form', [
            'title'      => $acara ? 'Edit Acara' : 'Tambah Acara',
            'activePage' => 'acara',
            'acara'      => $acara,
            'presets'    => model(PresetModel::class)->select('id, name')->orderBy('name')->findAll(),
            'rasio'      => AcaraModel::RASIO,
            'jenisLayar' => AcaraModel::JENIS_LAYAR,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function dataDariForm(): array
    {
        $post = $this->request->getPost();
        $num  = static fn ($v) => ($v === null || $v === '') ? null : $v;

        $data = [
            'nama'            => trim((string) ($post['nama'] ?? '')),
            'kota'            => $num(trim((string) ($post['kota'] ?? ''))),
            'tempat'          => $num(trim((string) ($post['tempat'] ?? ''))),
            'alamat'          => $num(trim((string) ($post['alamat'] ?? ''))),
            'tanggal_mulai'   => $num($post['tanggal_mulai'] ?? null),
            'tanggal_selesai' => $num($post['tanggal_selesai'] ?? null),
            'status'          => $post['status'] ?? 'aktif',
            'layar_jenis'     => array_key_exists($post['layar_jenis'] ?? '', AcaraModel::JENIS_LAYAR) ? $post['layar_jenis'] : 'monitor',
            'layar_rasio'     => array_key_exists($post['layar_rasio'] ?? '', AcaraModel::RASIO) ? $post['layar_rasio'] : '16:9',
            'layar_lebar_px'  => $num($post['layar_lebar_px'] ?? null),
            'layar_tinggi_px' => $num($post['layar_tinggi_px'] ?? null),
            'layar_lebar_m'   => $num($post['layar_lebar_m'] ?? null),
            'layar_tinggi_m'  => $num($post['layar_tinggi_m'] ?? null),
            'pixel_pitch_mm'  => $num($post['pixel_pitch_mm'] ?? null),
            'safe_area_pct'   => $num($post['safe_area_pct'] ?? null) ?? 4,
            'layar_catatan'   => $num(trim((string) ($post['layar_catatan'] ?? ''))),
            'preset_id'       => $num($post['preset_id'] ?? null),
        ];

        // Resolusi dari ukuran fisik ÷ pixel pitch (videotron), bila piksel kosong
        if (! $data['layar_lebar_px'] && $data['layar_lebar_m'] && $data['pixel_pitch_mm'] > 0) {
            $data['layar_lebar_px']  = (int) round($data['layar_lebar_m'] * 1000 / $data['pixel_pitch_mm']);
            $data['layar_tinggi_px'] = $data['layar_tinggi_m'] ? (int) round($data['layar_tinggi_m'] * 1000 / $data['pixel_pitch_mm']) : null;
        }

        [$data['layar_rasio_w'], $data['layar_rasio_h']] = AcaraModel::hitungRasio($data + [
            'layar_rasio_w' => $post['layar_rasio_w'] ?? null,
            'layar_rasio_h' => $post['layar_rasio_h'] ?? null,
        ]);

        return $data;
    }

    private function audit(string $aksi, array $detail): void
    {
        $this->auditModel->insert([
            'admin_id' => session('admin_id'),
            'aksi'     => $aksi,
            'detail'   => json_encode($detail),
        ]);
    }
}
