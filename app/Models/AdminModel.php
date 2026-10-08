<?php

// app/Models/AdminModel.php

namespace App\Models;

use CodeIgniter\Model;

class AdminModel extends Model
{
    protected $table         = 'admin';
    protected $primaryKey    = 'id';
    protected $allowedFields = ['username', 'password_hash', 'nama', 'email', 'updated_at'];
    protected $useTimestamps = false;
    protected $returnType    = 'array';
}
