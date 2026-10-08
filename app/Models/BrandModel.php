<?php

// File: app/Models/BrandModel.php

namespace App\Models;

use CodeIgniter\Model;

class BrandModel extends Model
{
    protected $table         = 'brands';
    protected $primaryKey    = 'id';
    protected $allowedFields = ['code', 'name', 'description'];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';

    public function getBrandsWithUsageCount()
    {
        return $this->select('brands.*, COUNT(hadiah_templates.id) as template_count')
            ->join('hadiah_templates', 'hadiah_templates.brand_id = brands.id', 'left')
            ->groupBy('brands.id')
            ->orderBy('brands.name', 'ASC')
            ->findAll();
    }
}
