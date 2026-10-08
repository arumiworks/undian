<?php

// ===================================
// app/Models/AuditLogModel.php

namespace App\Models;

use CodeIgniter\Model;

class AuditLogModel extends Model
{
    protected $table         = 'audit_log';
    protected $primaryKey    = 'id';
    protected $allowedFields = ['admin_id', 'aksi', 'detail'];
    protected $useTimestamps = false;
    protected $returnType    = 'array';

    public function getWithAdmin($limit = 100)
    {
        return $this->select('audit_log.*, admin.nama as admin_nama')
            ->join('admin', 'admin.id = audit_log.admin_id', 'left')
            ->orderBy('audit_log.created_at', 'DESC')
            ->limit($limit)
            ->findAll();
    }

    public function getByAction($action, $limit = 50)
    {
        return $this->where('aksi', $action)
            ->orderBy('created_at', 'DESC')
            ->limit($limit)
            ->findAll();
    }
}
