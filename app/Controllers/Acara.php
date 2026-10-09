<?php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Models\PresetModel;
use App\Services\UploadService;
use CodeIgniter\HTTP\RedirectResponse;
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
        $acara = $this->acaraModel->denganRingkasan();
        $latar = [];

        foreach ($acara as $a) {
            $latar[(int) $a['id']] = service('upload')->periksaLatarTersimpan($a['bg_layar_url'] ?? null, $a);
        }

        return view('acara/index', [
            'title'      => 'Acara & Layar',
            'activePage' => 'acara',
            'acara'      => $acara,
            'latar'      => $latar,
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
        $data  = $this->dataDariForm();
        $latar = $this->latarDariForm($data, null);
        if (! is_array($latar)) {
            return $latar;
        }
        [$data, $peringatan] = $latar;

        if (! $this->acaraModel->insert($data)) {
            service('upload')->hapus($data['bg_layar_url'] ?? null);

            return redirect()->back()->withInput()->with('errors', $this->acaraModel->errors());
        }

        $id = (int) $this->acaraModel->getInsertID();
        $this->audit('ACARA_TAMBAH', ['acara_id' => $id, 'nama' => $data['nama']]);

        if ($this->request->getPost('jadikan_aktif')) {
            set_acara_aktif($id);
        }

        return $this->kembaliKeDaftar('Acara "' . $data['nama'] . '" ditambahkan', $peringatan);
    }

    public function update(int $id)
    {
        $lama = $this->acaraModel->find($id);
        if (! $lama) {
            return redirect()->to('/acara')->with('error', 'Acara tidak ditemukan');
        }

        $data  = $this->dataDariForm();
        $latar = $this->latarDariForm($data, $lama);
        if (! is_array($latar)) {
            return $latar;
        }
        [$data, $peringatan] = $latar;

        if (! $this->acaraModel->update($id, $data)) {
            if (($data['bg_layar_url'] ?? null) !== ($lama['bg_layar_url'] ?? null)) {
                service('upload')->hapus($data['bg_layar_url'] ?? null);
            }

            return redirect()->back()->withInput()->with('errors', $this->acaraModel->errors());
        }

        // Latar lama diganti / dihapus → berkasnya dibuang setelah tersimpan
        if (array_key_exists('bg_layar_url', $data) && ($lama['bg_layar_url'] ?? null) !== $data['bg_layar_url']) {
            service('upload')->hapus($lama['bg_layar_url'] ?? null);
        }

        // Rasio diubah setelah latar diunggah → ingatkan bila latar tidak cocok lagi
        if ($peringatan === null && ! array_key_exists('bg_layar_url', $data)) {
            $cek = service('upload')->periksaLatarTersimpan($lama['bg_layar_url'] ?? null, $data);
            if ($cek !== null && $cek['status'] === 'rasio') {
                $peringatan = 'Latar layar tidak cocok dengan rasio baru. ' . $cek['pesan'] . ' Unggah latar baru atau hapus latar.';
            }
        }

        $this->audit('ACARA_UBAH', ['acara_id' => $id, 'nama' => $data['nama']]);

        return $this->kembaliKeDaftar('Acara "' . $data['nama'] . '" diperbarui', $peringatan);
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
        service('upload')->hapus($acara['bg_layar_url'] ?? null);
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
            'title'       => $acara ? 'Edit Acara' : 'Tambah Acara',
            'activePage'  => 'acara',
            'acara'       => $acara,
            'presets'     => model(PresetModel::class)->select('id, name')->orderBy('name')->findAll(),
            'rasio'       => AcaraModel::RASIO,
            'jenisLayar'  => AcaraModel::JENIS_LAYAR,
            'latarSaran'  => AcaraModel::ukuranLatarDisarankan($acara),
            'latarCek'    => $acara ? service('upload')->periksaLatarTersimpan($acara['bg_layar_url'] ?? null, $acara) : null,
            'latarProfil' => UploadService::PROFIL['latar'],
        ]);
    }

    /**
     * Latar layar dari form (R-20/R-21): unggah baru (divalidasi terhadap rasio
     * acara yang sedang disimpan) atau hapus latar lama. Mengembalikan
     * [data + bg_layar_url bila berubah, peringatan|null] atau redirect bila ditolak.
     *
     * @param array<string, mixed>      $data
     * @param array<string, mixed>|null $lama
     *
     * @return array{0: array<string, mixed>, 1: string|null}|RedirectResponse
     */
    private function latarDariForm(array $data, ?array $lama): array|RedirectResponse
    {
        $upload = service('upload');
        $file   = $this->request->getFile('latar');

        if (UploadService::adaBerkas($file)) {
            if (! $this->validate($upload->aturanLatar('latar', $data))) {
                return redirect()->back()->withInput()->with('errors', $this->validator->getErrors());
            }

            $peringatan           = $upload->peringatanLatar($file, $data);
            $data['bg_layar_url'] = $upload->simpan($file, 'latar', AcaraModel::ukuranLatarDisarankan($data)['disarankan'][0]);

            return [$data, $peringatan];
        }

        if ($lama !== null && $this->request->getPost('hapus_latar') && ! empty($lama['bg_layar_url'])) {
            $data['bg_layar_url'] = null;
        }

        return [$data, null];
    }

    private function kembaliKeDaftar(string $pesan, ?string $peringatan): RedirectResponse
    {
        $redirect = redirect()->to('/acara')->with('success', $pesan);

        return $peringatan !== null ? $redirect->with('warning', $peringatan) : $redirect;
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
