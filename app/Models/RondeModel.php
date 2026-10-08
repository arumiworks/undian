<?php

// ===================================
// app/Models/RondeModel.php

namespace App\Models;

use App\Models\Traits\AcaraScoped;
use CodeIgniter\Model;

class RondeModel extends Model
{
    use AcaraScoped;

    protected $table             = 'ronde';
    protected $primaryKey        = 'id';
    protected $allowedFields     = ['acara_id', 'nama', 'started_at', 'ended_at', 'urutan', 'status', 'updated_at'];
    protected $beforeInsert      = ['isiAcaraId'];
    protected $beforeInsertBatch = ['isiAcaraId'];
    protected $beforeFind        = ['scopeAcara'];
    protected $useTimestamps     = false;
    protected $returnType        = 'array';
    protected $beforeUpdate      = ['setUpdatedAt'];

    protected function setUpdatedAt(array $data)
    {
        $data['data']['updated_at'] = date('Y-m-d H:i:s');

        return $data;
    }

    public function getActiveRonde()
    {
        return $this->where('status', 'open')->orderBy('urutan', 'ASC')->findAll();
    }

    public function startRonde($id)
    {
        return $this->update($id, [
            'status'     => 'open',
            'started_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function endRonde($id)
    {
        return $this->update($id, [
            'status'   => 'closed',
            'ended_at' => date('Y-m-d H:i:s'),
        ]);
    }
}
