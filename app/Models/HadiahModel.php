<?php
// ===================================
// app/Models/HadiahModel.php
namespace App\Models;

use CodeIgniter\Model;

class HadiahModel extends Model
{
    protected $table = 'hadiah';
    protected $primaryKey = 'id';
    protected $allowedFields = [
        'nama',
        'deskripsi',
        'gambar_url',
        'bg_image_url',
        'template_id',       // Tambahkan ini
        'preset_id',         // Tambahkan ini
        'jumlah_default',
        'bolehMenangLebihDariSatu',
        'bolehMenangLagiSamaPrize',
        'urutan_display',
        'updated_at'
    ];
    protected $useTimestamps = false;
    protected $returnType = 'array';

    protected $beforeUpdate = ['setUpdatedAt'];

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
