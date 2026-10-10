<?php

// ===================================
// app/Models/HadiahModel.php

namespace App\Models;

use App\Models\Traits\AcaraScoped;
use CodeIgniter\Model;

class HadiahModel extends Model
{
    use AcaraScoped;

    protected $table         = 'hadiah';
    protected $primaryKey    = 'id';
    protected $allowedFields = [
        'acara_id',
        'nama',
        'deskripsi',
        'gambar_url',
        'bg_image_url',
        'judul_gambar_url',  // gambar pengganti teks judul di layar undian
        'template_id',       // Tambahkan ini
        'preset_id',         // Tambahkan ini
        'jumlah_default',
        'bolehMenangLebihDariSatu',
        'bolehMenangLagiSamaPrize',
        'urutan_display',
        'updated_at',
    ];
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

    public function getWithPemenangCount()
    {
        return $this->select('hadiah.*, COUNT(pemenang.id) as total_pemenang')
            ->join('pemenang', 'pemenang.hadiah_id = hadiah.id AND pemenang.dibatalkan = 0', 'left')
            ->groupBy('hadiah.id')
            ->orderBy('hadiah.urutan_display', 'ASC')
            ->findAll();
    }
}
