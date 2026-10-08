<?php

// File: app/Models/HadiahTemplateModel.php

namespace App\Models;

use CodeIgniter\Model;

class HadiahTemplateModel extends Model
{
    protected $table         = 'hadiah_templates';
    protected $primaryKey    = 'id';
    protected $allowedFields = [
        'name', 'slug', 'brand_id', 'image_url', 'bg_image_url',
        'jumlah_default', 'description', 'meta',
    ];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';

    public function getTemplatesWithBrand()
    {
        return $this->select('hadiah_templates.*, brands.name as brand_name')
            ->join('brands', 'brands.id = hadiah_templates.brand_id', 'left')
            ->orderBy('hadiah_templates.name', 'ASC')
            ->findAll();
    }

    public function getTemplateBySlug($slug)
    {
        return $this->where('slug', $slug)->first();
    }
}
