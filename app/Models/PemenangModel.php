<?php

namespace App\Models;

use App\Models\Traits\AcaraScoped;
use CodeIgniter\Model;
use Config\Database;

class PemenangModel extends Model
{
    use AcaraScoped;

    protected $table            = 'pemenang';
    protected $primaryKey       = 'id';
    protected $useAutoIncrement = true;
    protected $returnType       = 'array';
    protected $useSoftDeletes   = false;
    protected $protectFields    = true;
    protected $allowedFields    = [
        'acara_id',
        'peserta_id',
        'hadiah_id',
        'ronde_id',
        'display_token',
        'urutan_ke',
        'is_preselected',
        'dibatalkan',
        'verified_at',
        'verified_by',
        'created_at',
        'animation_data',
        'revealed_at',
        'display_order',
        'alasan_batal',
        'dibatalkan_at',
        'dibatalkan_by',
        'updated_at',
    ];
    protected $beforeInsert      = ['isiAcaraId'];
    protected $beforeInsertBatch = ['isiAcaraId'];
    protected $beforeFind        = ['scopeAcara'];
    protected $useTimestamps     = false; // Changed to false since we manage timestamps manually
    protected $dateFormat        = 'datetime';
    protected $createdField      = 'created_at';
    protected $validationRules   = [
        'peserta_id'    => 'required|numeric',
        'hadiah_id'     => 'required|numeric',
        'display_token' => 'permit_empty',
    ];
    protected $validationMessages = [
        'peserta_id' => [
            'required' => 'Peserta harus dipilih',
            'numeric'  => 'ID peserta tidak valid',
        ],
        'hadiah_id' => [
            'required' => 'Hadiah harus dipilih',
            'numeric'  => 'ID hadiah tidak valid',
        ],
    ];

    /**
     * Get pemenang by hadiah with related data
     *
     * @param mixed $hadiahId
     */
    public function getByHadiah($hadiahId)
    {
        $db = Database::connect();

        return filter_acara($db->table($this->table . ' p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->where('p.hadiah_id', $hadiahId)
            ->where('p.dibatalkan', 0)
            ->orderBy('p.created_at', 'DESC')
            ->get()
            ->getResultArray();
    }

    /**
     * Get pemenang by ronde with related data
     *
     * @param mixed $rondeId
     */
    public function getByRonde($rondeId)
    {
        $db = Database::connect();

        return filter_acara($db->table($this->table . ' p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, hadiah.nama as hadiah_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->where('p.ronde_id', $rondeId)
            ->where('p.dibatalkan', 0)
            ->orderBy('p.created_at', 'DESC')
            ->get()
            ->getResultArray();
    }

    /**
     * Get all pemenang with related data
     *
     * @param mixed $filters
     */
    public function getAllWithDetails($filters = [])
    {
        $db      = Database::connect();
        $builder = filter_acara($db->table($this->table . ' p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, 
                     hadiah.nama as hadiah_nama, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left');

        // Apply filters
        if (! empty($filters['dibatalkan'])) {
            $builder->where('p.dibatalkan', $filters['dibatalkan']);
        }

        if (! empty($filters['hadiah_id'])) {
            $builder->where('p.hadiah_id', $filters['hadiah_id']);
        }

        if (! empty($filters['ronde_id'])) {
            $builder->where('p.ronde_id', $filters['ronde_id']);
        }

        if (! empty($filters['is_preselected'])) {
            $builder->where('p.is_preselected', $filters['is_preselected']);
        }

        return $builder->orderBy('p.created_at', 'DESC')
            ->get()
            ->getResultArray();
    }

    /**
     * Check if peserta already won a hadiah
     *
     * @param mixed      $pesertaId
     * @param mixed|null $hadiahId
     * @param mixed|null $rondeId
     */
    public function hasWon($pesertaId, $hadiahId = null, $rondeId = null)
    {
        $builder = $this->where('peserta_id', $pesertaId)
            ->where('dibatalkan', 0);

        if ($hadiahId) {
            $builder->where('hadiah_id', $hadiahId);
        }

        if ($rondeId) {
            $builder->where('ronde_id', $rondeId);
        }

        return $builder->countAllResults() > 0;
    }

    /**
     * Get statistics
     */
    public function getStatistics()
    {
        $db = Database::connect();

        $stats = [
            'total'       => $this->where('dibatalkan', 0)->countAllResults(),
            'dibatalkan'  => $this->where('dibatalkan', 1)->countAllResults(),
            'preselected' => $this->where('dibatalkan', 0)->where('is_preselected', 1)->countAllResults(),
            'random'      => $this->where('dibatalkan', 0)->where('is_preselected', 0)->countAllResults(),
        ];

        // Get per hadiah
        $perHadiah = filter_acara($db->table($this->table . ' p'), 'p.acara_id')
            ->select('hadiah.nama, COUNT(p.id) as total')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->where('p.dibatalkan', 0)
            ->groupBy('p.hadiah_id')
            ->get()
            ->getResultArray();

        $stats['per_hadiah'] = $perHadiah;

        // Get per ronde
        $perRonde = filter_acara($db->table($this->table . ' p'), 'p.acara_id')
            ->select('ronde.nama, COUNT(p.id) as total')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->where('p.dibatalkan', 0)
            ->groupBy('p.ronde_id')
            ->get()
            ->getResultArray();

        $stats['per_ronde'] = $perRonde;

        return $stats;
    }

    /**
     * Verify winner
     *
     * @param mixed $id
     * @param mixed $adminId
     */
    public function verifyWinner($id, $adminId)
    {
        return $this->update($id, [
            'verified_at' => date('Y-m-d H:i:s'),
            'verified_by' => $adminId ? (int) $adminId : null, // admin.id (D-04)
        ]);
    }

    /**
     * Cancel winner
     *
     * @param mixed $id
     */
    public function cancelWinner($id)
    {
        return $this->update($id, [
            'dibatalkan' => 1,
        ]);
    }

    /**
     * Get latest winners
     *
     * @param mixed $limit
     */
    public function getLatest($limit = 10)
    {
        $db = Database::connect();

        return filter_acara($db->table($this->table . ' p'), 'p.acara_id')
            ->select('p.*, peserta.nama as peserta_nama, peserta.kontak, hadiah.nama as hadiah_nama, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = p.peserta_id')
            ->join('hadiah', 'hadiah.id = p.hadiah_id')
            ->join('ronde', 'ronde.id = p.ronde_id', 'left')
            ->where('p.dibatalkan', 0)
            ->orderBy('p.created_at', 'DESC')
            ->limit($limit)
            ->get()
            ->getResultArray();
    }
}
