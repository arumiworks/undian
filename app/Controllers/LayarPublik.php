<?php

namespace App\Controllers;

use App\Models\AcaraModel;
use App\Models\AuditLogModel;
use App\Services\SiaranService;
use App\Services\UndianService;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

/**
 * Kendali layar publik dari panel admin (filter auth + CSRF):
 * aktifkan/buat ulang/nonaktifkan token URL, dan siaran dari layar operator
 * (hadiah siap diundi, progres buka satu per satu).
 */
class LayarPublik extends BaseController
{
    private SiaranService $siaran;
    private UndianService $undian;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->siaran = service('siaran');
        $this->undian = service('undian');
    }

    /**
     * Aktifkan layar publik / buat ulang token (URL lama langsung 404).
     */
    public function buatToken(int $acaraId)
    {
        $acara = model(AcaraModel::class)->find($acaraId);
        if (! $acara) {
            return redirect()->back()->with('error', 'Acara tidak ditemukan.');
        }

        $baru = empty($acara['token_layar']);
        $this->siaran->buatToken($acaraId);
        $this->audit($baru ? 'LAYAR_PUBLIK_AKTIF' : 'LAYAR_PUBLIK_TOKEN_ULANG', $acaraId);

        return redirect()->back()->with('success', $baru
            ? 'Layar publik aktif. Salin URL-nya ke perangkat layar kedua.'
            : 'Token layar publik diganti. URL lama tidak berlaku lagi — perbarui URL di layar kedua.');
    }

    /**
     * Nonaktifkan layar publik (URL 404 sampai diaktifkan lagi dengan token baru).
     */
    public function cabutToken(int $acaraId)
    {
        if (! model(AcaraModel::class)->find($acaraId)) {
            return redirect()->back()->with('error', 'Acara tidak ditemukan.');
        }

        $this->siaran->cabutToken($acaraId);
        $this->audit('LAYAR_PUBLIK_NONAKTIF', $acaraId);

        return redirect()->back()->with('success', 'Layar publik dinonaktifkan.');
    }

    /**
     * Dari layar operator (acara aktif):
     * - aksi=siap  : layar dibuka untuk hadiah + ronde (hadiah_id, ronde_id, preset_id, tampilan)
     * - aksi=buka  : jumlah pemenang yang sudah dibuka (dibuka)
     */
    public function siaran()
    {
        $acaraId = acara_aktif_id();
        if ($acaraId === null) {
            return $this->response->setJSON(['success' => false]);
        }

        if ($this->request->getPost('aksi') === 'buka') {
            return $this->response->setJSON(['success' => $this->undian->siarkanBuka($acaraId, (int) $this->request->getPost('dibuka'))]);
        }

        $presetId = $this->request->getPost('preset_id');
        $tampilan = json_decode((string) $this->request->getPost('tampilan'), true);

        return $this->response->setJSON(['success' => $this->undian->siarkanSiap(
            $acaraId,
            (int) $this->request->getPost('hadiah_id'),
            (int) $this->request->getPost('ronde_id'),
            $presetId ? (int) $presetId : null,
            is_array($tampilan) ? $tampilan : null,
        )]);
    }

    private function audit(string $aksi, int $acaraId): void
    {
        model(AuditLogModel::class)->insert([
            'admin_id' => session('admin_id') ? (int) session('admin_id') : null,
            'aksi'     => $aksi,
            'detail'   => json_encode(['acara_id' => $acaraId]),
        ]);
    }
}
