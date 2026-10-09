<?php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Models\HadiahModel;
use App\Models\PresetModel;
use App\Models\RondeModel;
use App\Services\UndianService;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

/**
 * Persiapan & layar undian.
 *
 * Alur: /undian (persiapan: acara & layar → hadiah → ronde → tampilan)
 *       → /undian/layar/{hadiah}/{ronde} (layar fullscreen 3D)
 *       → start → stop (draw) di server.
 *       Gladi: /undian/layar/{hadiah}/{ronde}?gladi=1 → POST gladi (tidak disimpan).
 */
class Undian extends BaseController
{
    private UndianService $service;
    private PresetModel $presetModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->service     = service('undian');
        $this->presetModel = model(PresetModel::class);
    }

    /**
     * Halaman persiapan undian.
     */
    public function index()
    {
        $acara = acara_aktif();
        if (! $acara) {
            return redirect()->to('/acara')->with('error', 'Buat atau pilih acara terlebih dahulu.');
        }

        $hadiah = model(HadiahModel::class)->getWithPemenangCount();

        foreach ($hadiah as &$h) {
            $h['sisa_kuota'] = max(0, (int) $h['jumlah_default'] - (int) $h['total_pemenang']);
        }
        unset($h);

        return view('undian/persiapan', [
            'title'      => 'Persiapan Undian',
            'acara'      => $acara,
            'stage'      => AcaraModel::stageSpec($acara),
            'hadiah'     => $hadiah,
            'ronde'      => model(RondeModel::class)->where('status !=', 'closed')->orderBy('urutan', 'ASC')->findAll(),
            'presets'    => $this->presetModel->select('id, name, is_default, config')->orderBy('is_default', 'DESC')->orderBy('name')->findAll(),
            'lock'       => $this->service->lockStatus((int) $acara['id']),
            'jenisLayar' => AcaraModel::JENIS_LAYAR,
        ]);
    }

    /**
     * Ringkasan hadiah + ronde (AJAX dari halaman persiapan).
     */
    public function info()
    {
        $acaraId = acara_aktif_id();
        $hadiah  = $this->service->hadiah((int) $this->request->getGet('hadiah_id'), $acaraId);
        $ronde   = $this->service->ronde((int) $this->request->getGet('ronde_id'), (int) $acaraId);

        if (! $hadiah) {
            return $this->response->setJSON(['success' => false, 'message' => 'Hadiah tidak ditemukan']);
        }

        return $this->response->setJSON([
            'success'     => true,
            'sisa_kuota'  => $hadiah['sisa_kuota'],
            'eligible'    => $this->service->countEligible($hadiah),
            'praPemenang' => $ronde ? $this->service->countPraPemenang($hadiah, (int) $ronde['id']) : 0,
        ]);
    }

    /**
     * Layar undian fullscreen.
     */
    public function layar(int $hadiahId, int $rondeId)
    {
        $acara  = acara_aktif();
        $hadiah = $acara ? $this->service->hadiah($hadiahId, (int) $acara['id']) : null;
        $ronde  = $acara ? $this->service->ronde($rondeId, (int) $acara['id']) : null;

        if (! $hadiah || ! $ronde) {
            return redirect()->to('/undian')->with('error', 'Hadiah/ronde tidak ditemukan di acara aktif.');
        }

        $presetParam = $this->request->getGet('preset');
        $preset      = $this->service->resolvePreset($presetParam ? (int) $presetParam : null, $hadiah, $acara);

        // Override tampilan sekali pakai dari halaman persiapan (tidak disimpan),
        // disaring sama dengan preset tersimpan (mis. box.bgImage hanya uploads/kotak/…)
        $override = json_decode((string) $this->request->getGet('tampilan'), true);
        if (is_array($override)) {
            $preset['config'] = PresetModel::rapikanConfig($override, $preset['config']);
        }

        return view('undian/layar', [
            'acara'       => $acara,
            'stage'       => AcaraModel::stageSpec($acara),
            'hadiah'      => $hadiah,
            'ronde'       => $ronde,
            'preset'      => $preset,
            'eligible'    => $this->service->countEligible($hadiah),
            'praPemenang' => $this->service->countPraPemenang($hadiah, $rondeId),
            'gladi'       => (bool) $this->request->getGet('gladi'),
        ]);
    }

    public function start()
    {
        $acaraId = acara_aktif_id();
        if ($acaraId === null) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada acara aktif']);
        }

        $presetId = $this->request->getPost('preset_id');
        $tampilan = json_decode((string) $this->request->getPost('tampilan'), true);

        return $this->response->setJSON($this->service->start(
            $acaraId,
            (int) $this->request->getPost('hadiah_id'),
            (int) $this->request->getPost('ronde_id'),
            $presetId ? (int) $presetId : null,
            session('admin_id') ? (int) session('admin_id') : null,
            is_array($tampilan) ? $tampilan : null,
        ));
    }

    /**
     * Gladi undian (R-19): pemenang dipilih seperti undian sungguhan tetapi
     * tidak disimpan — tanpa lock, kuota/pemenang/pra-pemenang tetap, tanpa
     * siaran layar publik. Hanya POST (filter auth + CSRF).
     */
    public function gladi()
    {
        $acaraId = acara_aktif_id();
        if ($acaraId === null) {
            return $this->response->setJSON(['success' => false, 'message' => 'Tidak ada acara aktif']);
        }

        $presetId = $this->request->getPost('preset_id');
        $tampilan = json_decode((string) $this->request->getPost('tampilan'), true);

        return $this->response->setJSON($this->service->gladi(
            $acaraId,
            (int) $this->request->getPost('hadiah_id'),
            (int) $this->request->getPost('ronde_id'),
            $presetId ? (int) $presetId : null,
            session('admin_id') ? (int) session('admin_id') : null,
            is_array($tampilan) ? $tampilan : null,
        ));
    }

    /**
     * Hentikan & tentukan pemenang. mode=one (buka satu per satu) atau all.
     * Server selalu menentukan semua pemenang sekaligus; mode hanya
     * mengatur cara layar membukanya.
     */
    public function stop()
    {
        return $this->draw($this->request->getPost('mode') === 'one' ? 'one' : 'all');
    }

    public function stopOne()
    {
        return $this->draw('one');
    }

    public function stopAll()
    {
        return $this->draw('all');
    }

    private function draw(string $mode)
    {
        return $this->response->setJSON($this->service->draw(
            $this->request->getPost('token'),
            session('admin_id') ? (int) session('admin_id') : null,
            $mode,
        ));
    }

    /**
     * Batalkan sesi berjalan (tanpa pemenang) atau, dengan force=1,
     * lepas paksa kunci acara (mis. browser operator tertutup saat undian).
     */
    public function releaseLock()
    {
        $adminId = session('admin_id') ? (int) session('admin_id') : null;

        if ($this->request->getPost('force')) {
            $acaraId = acara_aktif_id();
            if ($acaraId !== null) {
                $this->service->lepasKunciPaksa($acaraId);
                model(AuditLogModel::class)->insert([
                    'admin_id' => $adminId,
                    'aksi'     => 'UNDIAN_LEPAS_KUNCI',
                    'detail'   => json_encode(['acara_id' => $acaraId]),
                ]);
            }
        } else {
            $this->service->cancel($this->request->getPost('token'), $adminId);
        }

        return $this->response->setJSON(['success' => true]);
    }

    public function status()
    {
        $acaraId = acara_aktif_id();

        return $this->response->setJSON($acaraId ? $this->service->lockStatus($acaraId, session('undian_session')['token'] ?? null) : ['locked' => false]);
    }

    /**
     * Simpan tampilan sebagai preset baru (dari halaman persiapan): pilihan
     * tampilan di atas preset dasar yang dipilih (kosong = konfigurasi bawaan).
     */
    public function savePreset()
    {
        $name   = trim((string) $this->request->getPost('name'));
        $config = json_decode((string) $this->request->getPost('config'), true);

        if ($name === '' || ! is_array($config)) {
            return $this->response->setJSON(['success' => false, 'message' => 'Nama dan konfigurasi wajib diisi']);
        }
        if ($this->presetModel->where('name', $name)->countAllResults() > 0) {
            return $this->response->setJSON(['success' => false, 'message' => 'Nama preset sudah dipakai']);
        }

        $dasar = $this->presetModel->find((int) $this->request->getPost('preset_id'));
        $id    = $this->presetModel->saveWithConfigs([
            'name'      => mb_substr($name, 0, 191),
            'config'    => PresetModel::rapikanConfig($config, $this->presetModel->configDari($dasar)),
            'author_id' => session('admin_id'),
            'is_public' => 1,
        ]);

        return $this->response->setJSON($id
            ? ['success' => true, 'message' => 'Preset disimpan', 'preset_id' => $id]
            : ['success' => false, 'message' => 'Gagal menyimpan preset']);
    }
}
