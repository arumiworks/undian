<?php

// app/Models/AdminModel.php

namespace App\Models;

use CodeIgniter\Model;

class AdminModel extends Model
{
    /**
     * Peran admin (kolom `admin.role`, D-06). `superadmin` = pemilik instalasi
     * (admin pertama); `admin` = operator. Saat ini keduanya berhak sama —
     * peran disimpan di sesi (`session('role')`) untuk pembatasan berikutnya.
     */
    public const ROLE_SUPERADMIN = 'superadmin';

    public const ROLE_ADMIN = 'admin';
    public const ROLES      = [self::ROLE_SUPERADMIN, self::ROLE_ADMIN];

    protected $table         = 'admin';
    protected $primaryKey    = 'id';
    protected $allowedFields = ['username', 'password_hash', 'nama', 'email', 'role', 'updated_at'];
    protected $useTimestamps = false;
    protected $returnType    = 'array';
}
