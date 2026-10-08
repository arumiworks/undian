<?php

namespace App\Models;

use App\Models\Traits\AcaraScoped;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Model;
use Config\Database;

class PraPemenangModel extends Model
{
    use AcaraScoped;

    /**
     * Kode galat MySQL/MariaDB "Duplicate entry" (ER_DUP_ENTRY).
     */
    public const KODE_DUPLIKAT = 1062;

    protected $table            = 'pra_pemenang';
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
        'catatan',
        'created_at',
    ];
    protected $beforeInsert      = ['isiAcaraId'];
    protected $beforeInsertBatch = ['isiAcaraId'];
    protected $beforeFind        = ['scopeAcara'];
    protected $useTimestamps     = false;
    protected $dateFormat        = 'datetime';
    protected $createdField      = 'created_at';
    protected $updatedField      = ''; // kalau tidak ada updated field, bisa kosong
    protected $validationRules   = [
        'peserta_id' => 'required|numeric',
        'hadiah_id'  => 'required|numeric',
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
     * Get preselected by hadiah
     *
     * @param mixed $hadiahId
     */
    public function getByHadiah($hadiahId)
    {
        $db = Database::connect();

        return filter_acara($db->table($this->table . ' pp'), 'pp.acara_id')
            ->select('pp.*, peserta.nama as peserta_nama, peserta.kupon_undian')
            ->join('peserta', 'peserta.id = pp.peserta_id')
            ->where('pp.hadiah_id', $hadiahId)
            ->orderBy('pp.created_at', 'DESC')
            ->get()
            ->getResultArray();
    }

    /**
     * Get preselected by ronde
     *
     * @param mixed $rondeId
     */
    public function getByRonde($rondeId)
    {
        $db = Database::connect();

        return filter_acara($db->table($this->table . ' pp'), 'pp.acara_id')
            ->select('pp.*, peserta.nama as peserta_nama, hadiah.nama as hadiah_nama')
            ->join('peserta', 'peserta.id = pp.peserta_id')
            ->join('hadiah', 'hadiah.id = pp.hadiah_id')
            ->where('pp.ronde_id', $rondeId)
            ->orderBy('pp.created_at', 'DESC')
            ->get()
            ->getResultArray();
    }

    /**
     * Check if peserta is already preselected for hadiah
     *
     * @param mixed      $pesertaId
     * @param mixed      $hadiahId
     * @param mixed|null $rondeId
     */
    public function isPreselected($pesertaId, $hadiahId, $rondeId = null)
    {
        $builder = $this->where('peserta_id', $pesertaId)
            ->where('hadiah_id', $hadiahId);

        if ($rondeId) {
            $builder->where('ronde_id', $rondeId);
        }

        return $builder->countAllResults() > 0;
    }

    /**
     * Kombinasi peserta + hadiah + ronde sudah ada (D-05). Diperiksa lintas
     * acara seperti unique `uq_pra_peserta_hadiah_ronde`; `ronde_id` null
     * dibandingkan dengan `IS NULL` (unique index membolehkan banyak NULL).
     */
    public function sudahAda(int $pesertaId, int $hadiahId, ?int $rondeId): bool
    {
        return $this->semuaAcara()
            ->where('peserta_id', $pesertaId)
            ->where('hadiah_id', $hadiahId)
            ->where('ronde_id', $rondeId)
            ->countAllResults() > 0;
    }

    /**
     * Peserta yang sudah menjadi pra-pemenang hadiah + ronde ini (satu query).
     *
     * @param list<int> $pesertaIds
     *
     * @return list<int>
     */
    public function pesertaSudahAda(int $hadiahId, ?int $rondeId, array $pesertaIds): array
    {
        if ($pesertaIds === []) {
            return [];
        }

        $rows = $this->semuaAcara()
            ->select('peserta_id')
            ->where('hadiah_id', $hadiahId)
            ->where('ronde_id', $rondeId)
            ->whereIn('peserta_id', $pesertaIds)
            ->findAll();

        return array_map(intval(...), array_column($rows, 'peserta_id'));
    }

    /**
     * Simpan satu pra-pemenang.
     *
     * @param array<string, mixed> $data
     *
     * @return int|null id baru, atau null bila kombinasi peserta + hadiah + ronde
     *                  sudah ada (pengecekan aplikasi atau unique index, D-05)
     */
    public function tambah(array $data): ?int
    {
        $rondeId = isset($data['ronde_id']) && $data['ronde_id'] !== '' ? (int) $data['ronde_id'] : null;

        if ($this->sudahAda((int) $data['peserta_id'], (int) $data['hadiah_id'], $rondeId)) {
            return null;
        }

        try {
            $id = $this->insert($data);
        } catch (DatabaseException $e) {
            // Dua permintaan bersamaan: yang kalah ditolak unique index
            if ($e->getCode() === self::KODE_DUPLIKAT) {
                return null;
            }

            throw $e;
        }

        if ($id === false) {
            // DBDebug mati (production): galat DB tidak dilempar
            if (($this->db->error()['code'] ?? 0) === self::KODE_DUPLIKAT) {
                return null;
            }

            throw new DatabaseException('Gagal menyimpan pra-pemenang: ' . implode(' ', $this->errors()));
        }

        return (int) $id;
    }

    /**
     * Get statistics
     */
    public function getStatistics()
    {
        $db = Database::connect();

        $stats = [
            'total'      => $this->countAllResults(),
            'per_hadiah' => [],
            'per_ronde'  => [],
        ];

        // Per hadiah
        $perHadiah = filter_acara($db->table($this->table . ' pp'), 'pp.acara_id')
            ->select('hadiah.nama, COUNT(pp.id) as total')
            ->join('hadiah', 'hadiah.id = pp.hadiah_id')
            ->groupBy('pp.hadiah_id')
            ->get()
            ->getResultArray();

        $stats['per_hadiah'] = $perHadiah;

        // Per ronde
        $perRonde = filter_acara($db->table($this->table . ' pp'), 'pp.acara_id')
            ->select('ronde.nama, COUNT(pp.id) as total')
            ->join('ronde', 'ronde.id = pp.ronde_id', 'left')
            ->groupBy('pp.ronde_id')
            ->get()
            ->getResultArray();

        $stats['per_ronde'] = $perRonde;

        return $stats;
    }

    // Tambahkan method ini ke PraPemenangModel
    public function getWithDetails()
    {
        $db = Database::connect();

        return filter_acara($db->table($this->table . ' pp'), 'pp.acara_id')
            ->select('pp.*, peserta.nama as peserta_nama, hadiah.nama as hadiah_nama, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = pp.peserta_id')
            ->join('hadiah', 'hadiah.id = pp.hadiah_id')
            ->join('ronde', 'ronde.id = pp.ronde_id', 'left')
            ->orderBy('pp.created_at', 'DESC')
            ->get()
            ->getResultArray();
    }

    public function getFiltered($hadiah = null, $ronde = null, $search = null)
    {
        $db      = Database::connect();
        $builder = filter_acara($db->table($this->table . ' pp'), 'pp.acara_id')
            ->select('pp.*, peserta.nama as peserta_nama, hadiah.nama as hadiah_nama, ronde.nama as ronde_nama')
            ->join('peserta', 'peserta.id = pp.peserta_id')
            ->join('hadiah', 'hadiah.id = pp.hadiah_id')
            ->join('ronde', 'ronde.id = pp.ronde_id', 'left');

        if ($hadiah) {
            $builder->where('hadiah.nama', $hadiah);
        }

        if ($ronde) {
            if ($ronde === '__belum__') {
                $builder->where('pp.ronde_id IS NULL');
            } else {
                $builder->where('ronde.nama', $ronde);
            }
        }

        if ($search) {
            $builder->like('peserta.nama', $search);
        }

        return $builder->orderBy('pp.created_at', 'DESC')
            ->get()
            ->getResultArray();
    }
}
