<?php

namespace App\Models;

use App\Models\Traits\AcaraScoped;
use CodeIgniter\Model;

class PesertaModel extends Model
{
    use AcaraScoped;

    protected $table            = 'peserta';
    protected $primaryKey       = 'id';
    protected $allowedFields    = [
        'acara_id',
        'nama',
        'kontak',
        'external_code',
        'kupon_undian',
        'avatar_url',
        'meta',
        'aktif',
        'updated_at'
    ];
    protected $useTimestamps    = true;
    protected $createdField     = 'created_at';
    protected $updatedField     = 'updated_at';
    protected $returnType       = 'array';

    protected $beforeInsert     = ['isiAcaraId', 'generateCodes'];
    protected $beforeInsertBatch = ['isiAcaraId'];
    protected $beforeFind       = ['scopeAcara'];
    protected $beforeUpdate     = ['setUpdatedAt'];

    /**
     * Aturan validasi data peserta — dipakai form tambah peserta dan
     * ImportPesertaService (B-21). Sengaja bukan `$validationRules` model agar
     * insert/update lain (seeder, ganti avatar) tidak ikut divalidasi.
     *
     * @return array<string, array{label: string, rules: string, errors: array<string, string>}>
     */
    public static function aturanForm(): array
    {
        return [
            'nama' => [
                'label'  => 'Nama',
                'rules'  => 'required|min_length[3]|max_length[191]',
                'errors' => [
                    'required'   => 'Nama wajib diisi.',
                    'min_length' => 'Nama minimal 3 karakter.',
                    'max_length' => 'Nama maksimal 191 karakter.',
                ],
            ],
            'kontak' => [
                'label'  => 'Kontak',
                'rules'  => 'permit_empty|max_length[150]',
                'errors' => ['max_length' => 'Kontak maksimal 150 karakter.'],
            ],
            // Format otomatis RCK-XXXXX memakai tanda hubung → alpha_dash, bukan alpha_numeric
            'kupon_undian' => [
                'label'  => 'Kupon undian',
                'rules'  => 'permit_empty|max_length[20]|alpha_dash',
                'errors' => [
                    'max_length' => 'Kupon undian maksimal 20 karakter.',
                    'alpha_dash' => 'Kupon undian hanya boleh berisi huruf, angka, tanda - atau _.',
                ],
            ],
        ];
    }

    /** 
     * Generate kode external dan kupon undian unik
     */
    protected function generateCodes(array $data)
    {
        if (empty($data['data']['external_code'])) {
            $data['data']['external_code'] = strtoupper(bin2hex(random_bytes(4)));
        }

        if (empty($data['data']['kupon_undian'])) {
            $data['data']['kupon_undian'] = $this->generateUniqueKupon();
        }

        return $data;
    }

    protected function generateUniqueKupon()
    {
        $maxAttempts = 100;
        $attempt = 0;

        do {
            $characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            $kupon = 'RCK-';
            for ($i = 0; $i < 5; $i++) {
                $kupon .= $characters[random_int(0, strlen($characters) - 1)];
            }

            $exists = $this->where('kupon_undian', $kupon)->countAllResults() > 0;
            $attempt++;

            if ($attempt >= $maxAttempts) {
                $kupon = 'RCK-' . time() . random_int(100, 999);
                break;
            }
        } while ($exists);

        return $kupon;
    }

    protected function setUpdatedAt(array $data)
    {
        $data['data']['updated_at'] = date('Y-m-d H:i:s');
        return $data;
    }

    /**
     * Ambil semua peserta yang aktif
     */
    public function getAktif()
    {
        return $this->where('aktif', 1)->findAll();
    }

    /**
     * Cari peserta by nama (tanpa pagination)
     */
    public function searchByName($keyword)
    {
        return $this->like('nama', $keyword)->findAll();
    }

    /**
     * Cari peserta by kupon
     */
    public function searchByKupon($kupon)
    {
        return $this->where('kupon_undian', $kupon)->first();
    }

    /**
     * Update status banyak peserta sekaligus
     */
    public function bulkUpdateStatus($ids, $status)
    {
        return $this->whereIn('id', $ids)
            ->set([
                'aktif'      => $status,
                'updated_at' => date('Y-m-d H:i:s')
            ])
            ->update();
    }

    /**
     * Hapus banyak peserta sekaligus
     */
    public function bulkDelete($ids)
    {
        return $this->whereIn('id', $ids)->delete();
    }

    /**
     * === Tambahan untuk Pagination + Pencarian ===
     * Gunakan di controller:
     * $peserta = $this->pesertaModel->getPaginated(20, 'peserta', $keyword);
     */
    public function getPaginated(int $perPage = 20, string $group = 'default', ?string $keyword = null)
    {
        $query = $this; // Mulai dari model

        if ($keyword) {
            $query = $query->groupStart()
                ->like('nama', $keyword)
                ->orLike('kontak', $keyword)
                ->orLike('external_code', $keyword)
                ->orLike('kupon_undian', $keyword)
                ->groupEnd();
        }

        return [
            'peserta' => $query->paginate($perPage, $group),
            'pager'   => $this->pager,
        ];
    }


    /**
     * Hitung total peserta setelah filter
     */
    public function countFiltered(?string $keyword = null): int
    {
        $builder = $this->builder();

        if ($keyword) {
            $builder = $builder->groupStart()
                ->like('nama', $keyword)
                ->orLike('kontak', $keyword)
                ->orLike('external_code', $keyword)
                ->orLike('kupon_undian', $keyword)
                ->groupEnd();
        }

        return $builder->countAllResults();
    }

    public function getPesertaBelumMenang()
    {
        $db = \Config\Database::connect();
        return filter_acara($db->table('peserta p'), 'p.acara_id')
            ->select('p.*')
            ->join('pemenang pm', 'p.id = pm.peserta_id AND pm.dibatalkan = 0', 'left')
            ->where('pm.id IS NULL')
            ->where('p.aktif', 1)
            ->get()
            ->getResultArray();
    }
}
