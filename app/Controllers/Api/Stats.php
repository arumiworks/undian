<?php

// location controllers/api

namespace App\Controllers\Api;

use App\Controllers\BaseController;
use App\Models\HadiahModel;
use App\Models\PemenangModel;
use App\Models\PesertaModel;
use App\Models\RondeModel;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Psr\Log\LoggerInterface;

class Stats extends BaseController
{
    protected $pesertaModel;
    protected $hadiahModel;
    protected $pemenangModel;
    protected $rondeModel;

    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        parent::initController($request, $response, $logger);

        $this->pesertaModel  = model(PesertaModel::class);
        $this->hadiahModel   = model(HadiahModel::class);
        $this->pemenangModel = model(PemenangModel::class);
        $this->rondeModel    = model(RondeModel::class);
    }

    public function index()
    {
        $data = [
            'totalPeserta'  => $this->pesertaModel->countAll(),
            'totalHadiah'   => $this->hadiahModel->countAll(),
            'totalPemenang' => $this->pemenangModel->where('dibatalkan', 0)->countAllResults(),
            'rondeAktif'    => $this->rondeModel->where('status', 'open')->countAllResults(),
        ];

        return $this->response->setJSON($data);
    }
}
