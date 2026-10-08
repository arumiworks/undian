<?php

namespace App\Controllers;

use App\Models\AuditLogModel;
use App\Models\HadiahModel;
use App\Models\PemenangModel;
use App\Models\PesertaModel;
use App\Models\PraPemenangModel;
use App\Models\RondeModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

class Dashboard extends BaseController
{
    protected $pesertaModel;
    protected $hadiahModel;
    protected $rondeModel;
    protected $pemenangModel;
    protected $praPemenangModel;
    protected $auditModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->pesertaModel     = model(PesertaModel::class);
        $this->hadiahModel      = model(HadiahModel::class);
        $this->rondeModel       = model(RondeModel::class);
        $this->pemenangModel    = model(PemenangModel::class);
        $this->praPemenangModel = model(PraPemenangModel::class);
        $this->auditModel       = model(AuditLogModel::class);
    }

    public function index()
    {
        $data = [
            'title'            => 'Dashboard',
            'statistik'        => $this->getStatistik(),
            'hadiah_list'      => $this->hadiahModel->getWithPemenangCount(),
            'ronde_aktif'      => $this->rondeModel->getActiveRonde(),
            'pemenang_terbaru' => $this->pemenangModel->getLatest(10),
            'audit_terbaru'    => $this->auditModel->getWithAdmin(5),
        ];

        return view('dashboard/index', $data);
    }

    private function getStatistik()
    {
        // Hitung total kuota hadiah
        $totalKuota = filter_acara($this->db->table('hadiah'))
            ->selectSum('jumlah_default', 'total')
            ->get()
            ->getRow()
            ->total ?? 0;

        // Hitung sudah diundi
        $sudahDiundi = $this->pemenangModel
            ->where('dibatalkan', 0)
            ->countAllResults();

        // Hitung preselected aktif
        $preselectedAktif = filter_acara($this->db->table('pra_pemenang pp'), 'pp.acara_id')
            ->join('ronde r', 'r.id = pp.ronde_id')
            ->where('r.status', 'open')
            ->countAllResults();

        return [
            'total_peserta'     => $this->pesertaModel->countAll(),
            'peserta_aktif'     => $this->pesertaModel->where('aktif', 1)->countAllResults(),
            'total_hadiah'      => $this->hadiahModel->countAll(),
            'total_kuota'       => $totalKuota,
            'sudah_diundi'      => $sudahDiundi,
            'sisa_kuota'        => $totalKuota - $sudahDiundi,
            'preselected_aktif' => $preselectedAktif,
            'ronde_aktif'       => $this->rondeModel->where('status', 'open')->countAllResults(),
        ];
    }
}
