<?php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Models\PresetModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

/**
 * Preset tampilan layar undian (data master global, tanpa acara_id).
 *
 * Urutan pemakaian di layar: pilihan di Persiapan → preset hadiah → preset
 * acara → preset default → konfigurasi bawaan (UndianService::resolvePreset).
 */
class Preset extends BaseController
{
    private PresetModel $presetModel;
    private AuditLogModel $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->presetModel = model(PresetModel::class);
        $this->auditModel  = model(AuditLogModel::class);
    }

    public function index()
    {
        $presets = $this->presetModel->daftarDenganPemakaian();

        foreach ($presets as &$p) {
            $p['config'] = $this->presetModel->configDari($p);
        }
        unset($p);

        return view('preset/index', [
            'title'   => 'Preset Tampilan',
            'presets' => $presets,
        ]);
    }

    public function tambah()
    {
        return $this->form(null);
    }

    public function simpan()
    {
        if (! $this->validate($this->aturan())) {
            return redirect()->back()->withInput()->with('errors', $this->validator->getErrors());
        }

        $data = [
            'name'      => trim((string) $this->request->getPost('name')),
            'config'    => $this->configDariPost($this->presetModel->getDefaultConfig()),
            'author_id' => session('admin_id'),
            'is_public' => 1,
        ];

        $id = (int) $this->presetModel->saveWithConfigs($data);
        if ($this->request->getPost('is_default')) {
            $this->presetModel->jadikanDefault($id);
        }

        $this->audit('TAMBAH_PRESET', ['preset_id' => $id, 'name' => $data['name']]);

        return redirect()->to('/preset')->with('success', 'Preset "' . $data['name'] . '" berhasil ditambahkan');
    }

    public function edit($id)
    {
        $preset = $this->presetModel->find($id);

        if (! $preset) {
            return redirect()->to('/preset')->with('error', 'Preset tidak ditemukan');
        }

        return $this->form($preset);
    }

    public function update($id)
    {
        $preset = $this->presetModel->find($id);

        if (! $preset) {
            return redirect()->to('/preset')->with('error', 'Preset tidak ditemukan');
        }

        if (! $this->validate($this->aturan((int) $id))) {
            return redirect()->back()->withInput()->with('errors', $this->validator->getErrors());
        }

        $nama       = trim((string) $this->request->getPost('name'));
        $configLama = $this->presetModel->configDari($preset);
        $configBaru = $this->configDariPost($configLama);
        $this->presetModel->saveWithConfigs([
            'id'      => (int) $id,
            'name'    => $nama,
            'config'  => $configBaru,
            'version' => (int) $preset['version'] + 1,
        ]);

        // Gambar kotak diganti/dihapus → berkas lama dibuang bila tidak dipakai preset lain
        if (self::gambarKotak($configLama) !== self::gambarKotak($configBaru)) {
            $this->hapusGambarKotakTakTerpakai(self::gambarKotak($configLama));
        }

        $jadiDefault = (bool) $this->request->getPost('is_default');
        if ($jadiDefault !== (bool) $preset['is_default']) {
            $this->presetModel->jadikanDefault($jadiDefault ? (int) $id : null);
        }

        $this->audit('EDIT_PRESET', ['preset_id' => (int) $id, 'name' => $nama]);

        return redirect()->to('/preset')->with('success', 'Preset "' . $nama . '" berhasil diperbarui');
    }

    public function hapus($id)
    {
        $preset = $this->presetModel->find($id);

        if (! $preset) {
            return $this->response->setJSON(['success' => false, 'message' => 'Preset tidak ditemukan']);
        }

        // FK: hadiah.preset_id & acara.preset_id → NULL (kembali otomatis),
        // riwayat preset_usage ikut terhapus (CASCADE).
        $this->presetModel->delete($id);
        $this->hapusGambarKotakTakTerpakai(self::gambarKotak($this->presetModel->configDari($preset)));
        $this->audit('HAPUS_PRESET', ['preset_id' => (int) $id, 'name' => $preset['name']]);

        return $this->response->setJSON(['success' => true, 'message' => 'Preset dihapus']);
    }

    /**
     * Jadikan default; preset yang sudah default → lepas (kembali ke bawaan).
     *
     * @param mixed $id
     */
    public function jadikanDefault($id)
    {
        $preset = $this->presetModel->find($id);

        if (! $preset) {
            return redirect()->to('/preset')->with('error', 'Preset tidak ditemukan');
        }

        $lepas = (bool) $preset['is_default'];
        $this->presetModel->jadikanDefault($lepas ? null : (int) $id);
        $this->audit($lepas ? 'LEPAS_DEFAULT_PRESET' : 'DEFAULT_PRESET', ['preset_id' => (int) $id, 'name' => $preset['name']]);

        return redirect()->to('/preset')->with('success', $lepas
            ? 'Preset "' . $preset['name'] . '" tidak lagi menjadi default'
            : 'Preset "' . $preset['name'] . '" kini menjadi default');
    }

    public function duplikat($id)
    {
        $preset = $this->presetModel->find($id);

        if (! $preset) {
            return redirect()->to('/preset')->with('error', 'Preset tidak ditemukan');
        }

        $nama = mb_substr('Salinan ' . $preset['name'], 0, 191);
        $baru = (int) $this->presetModel->duplikat((int) $id, $nama, session('admin_id') ? (int) session('admin_id') : null);
        $this->audit('DUPLIKAT_PRESET', ['preset_id' => $baru, 'dari' => (int) $id, 'name' => $nama]);

        return redirect()->to('/preset/edit/' . $baru)->with('success', 'Preset disalin — ubah nama & tampilannya di sini');
    }

    /**
     * Layar undian mode pratinjau dengan hadiah contoh (iframe halaman form).
     * ?preset=ID → config preset itu; ?tampilan=JSON → override sekali pakai.
     */
    public function pratinjau()
    {
        $acara  = acara_aktif() ?? ['id' => 0, 'nama' => 'Pratinjau', 'kota' => null, 'tempat' => null];
        $preset = $this->presetModel->find((int) $this->request->getGet('preset'));
        $config = $this->presetModel->configDari($preset);

        $override = json_decode((string) $this->request->getGet('tampilan'), true);
        if (is_array($override)) {
            $config = PresetModel::rapikanConfig($override, $config);
        }

        return view('undian/layar', [
            'preview'     => true,
            'acara'       => $acara,
            'stage'       => AcaraModel::stageSpec($acara),
            'hadiah'      => ['id' => 0, 'nama' => 'Contoh Hadiah', 'gambar_url' => null, 'jumlah_default' => 6, 'sisa_kuota' => 6],
            'ronde'       => ['id' => 0, 'nama' => 'Pratinjau'],
            'preset'      => ['id' => $preset ? (int) $preset['id'] : null, 'name' => $preset['name'] ?? 'Default', 'config' => $config],
            'eligible'    => 0,
            'praPemenang' => 0,
        ]);
    }

    /**
     * Unggah gambar latar kotak nama (R-12) dari kontrol tampilan (form Preset &
     * Persiapan). Mengembalikan path relatif untuk `box.bgImage` + URL pratinjau;
     * path baru tersimpan saat preset disimpan (disaring lagi oleh rapikanConfig()).
     */
    public function uploadKotak()
    {
        $upload = service('upload');

        if (! $this->validate($upload->aturan('gambar', 'kotak'))) {
            return $this->response->setJSON(['success' => false, 'message' => implode(' ', $this->validator->getErrors())]);
        }

        $path = $upload->simpan($this->request->getFile('gambar'), 'kotak');
        $this->audit('UNGGAH_GAMBAR_KOTAK', ['path' => $path]);

        return $this->response->setJSON(['success' => true, 'path' => $path, 'url' => upload_url($path)]);
    }

    private function form(?array $preset)
    {
        $acara = acara_aktif();

        return view('preset/form', [
            'title'  => $preset ? 'Edit Preset' : 'Tambah Preset',
            'preset' => $preset,
            'config' => $this->presetModel->configDari($preset),
            'stage'  => AcaraModel::stageSpec($acara),
        ]);
    }

    /**
     * @return array<string, string>
     */
    private function aturan(?int $id = null): array
    {
        return [
            'name'   => 'required|max_length[191]|is_unique[presets.name,id,' . ($id ?? 0) . ']',
            'config' => 'required|valid_json',
        ];
    }

    /**
     * Config dari input tersembunyi `config` (diisi JS form) di atas config dasar.
     *
     * @param array<string, mixed> $dasar
     *
     * @return array<string, mixed>
     */
    private function configDariPost(array $dasar): array
    {
        $input = json_decode((string) $this->request->getPost('config'), true);

        return PresetModel::rapikanConfig(is_array($input) ? $input : [], $dasar);
    }

    /**
     * @param array<string, mixed> $config
     */
    private static function gambarKotak(array $config): string
    {
        $path = $config['box']['bgImage'] ?? '';

        return is_string($path) ? $path : '';
    }

    /**
     * Hapus berkas `uploads/kotak/…` bila tidak lagi dirujuk preset mana pun
     * (preset hasil duplikat memakai berkas yang sama).
     */
    private function hapusGambarKotakTakTerpakai(string $path): void
    {
        if (! str_starts_with($path, 'uploads/kotak/')) {
            return;
        }

        // Nama berkas acak (hex) → cukup dicari di JSON config (garis miring bisa di-escape)
        $dipakai = $this->presetModel->builder()->like('config', basename($path))->countAllResults();
        if ($dipakai === 0) {
            service('upload')->hapus($path);
        }
    }

    private function audit(string $aksi, array $detail): void
    {
        $this->auditModel->insert([
            'admin_id' => session('admin_id'),
            'aksi'     => $aksi,
            'detail'   => json_encode($detail, JSON_UNESCAPED_UNICODE),
        ]);
    }
}
