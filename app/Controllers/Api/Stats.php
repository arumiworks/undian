<?php
//location controllers/api

namespace App\Controllers\Api;

use App\Controllers\BaseController;
use App\Models\PesertaModel;
use App\Models\HadiahModel;
use App\Models\PemenangModel;
use App\Models\RondeModel;

class Stats extends BaseController
{
    protected $pesertaModel;
    protected $hadiahModel;
    protected $pemenangModel;
    protected $rondeModel;

    public function __construct()
    {
        $this->pesertaModel = new PesertaModel();
        $this->hadiahModel = new HadiahModel();
        $this->pemenangModel = new PemenangModel();
        $this->rondeModel   = new RondeModel();
    }

    public function index()
    {
        $data = [
            'totalPeserta'   => $this->pesertaModel->countAll(),
            'totalHadiah'    => $this->hadiahModel->countAll(),
            'totalPemenang'  => $this->pemenangModel->where('dibatalkan', 0)->countAllResults(),
            'rondeAktif'     => $this->rondeModel->where('status', 'open')->countAllResults(),
        ];

        return $this->response->setJSON($data);
    }
}
