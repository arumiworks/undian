<?php

namespace App\Models\Traits;

/**
 * Membatasi model ke acara aktif (kolom `acara_id`).
 *
 * - find / findAll / first / paginate / countAllResults / countAll /
 *   update / delete otomatis diberi `WHERE <tabel>.acara_id = <acara aktif>`.
 * - insert otomatis mengisi `acara_id` bila belum diisi.
 * - Tanpa acara aktif (CLI, belum login) tidak ada filter.
 *
 * Pakai `->semuaAcara()` untuk melewati filter pada instance tersebut.
 *
 * Model wajib mendaftarkan callback:
 *   protected $beforeFind        = ['scopeAcara'];
 *   protected $beforeInsert      = ['isiAcaraId', ...];
 *   protected $beforeInsertBatch = ['isiAcaraId'];
 */
trait AcaraScoped
{
    protected bool $acaraScope = true;

    public function semuaAcara(): static
    {
        $this->acaraScope = false;

        return $this;
    }

    protected function acaraScopeId(): ?int
    {
        return $this->acaraScope ? acara_aktif_id() : null;
    }

    protected function applyAcaraScope(): void
    {
        $id = $this->acaraScopeId();
        if ($id !== null) {
            $this->builder()->where($this->table . '.acara_id', $id);
        }
    }

    /**
     * Callback beforeFind.
     *
     * @param array<string, mixed> $data
     *
     * @return array<string, mixed>
     */
    protected function scopeAcara(array $data): array
    {
        $this->applyAcaraScope();

        return $data;
    }

    /**
     * Callback beforeInsert / beforeInsertBatch.
     *
     * @param array<string, mixed> $data
     *
     * @return array<string, mixed>
     */
    protected function isiAcaraId(array $data): array
    {
        $id = acara_aktif_id();
        if ($id === null) {
            return $data;
        }

        if (isset($data['data']) && is_array($data['data'])) {
            $first = reset($data['data']);
            if (is_array($first)) {
                foreach ($data['data'] as $i => $row) {
                    $data['data'][$i]['acara_id'] ??= $id;
                }
            } else {
                $data['data']['acara_id'] ??= $id;
            }
        }

        return $data;
    }

    public function countAllResults(bool $reset = true, bool $test = false)
    {
        $this->applyAcaraScope();

        return parent::countAllResults($reset, $test);
    }

    /**
     * countAll() bawaan builder mengabaikan WHERE, jadi dialihkan ke
     * countAllResults() agar tetap terbatas ke acara aktif.
     */
    public function countAll(bool $reset = true): int
    {
        if ($this->acaraScopeId() === null) {
            return $this->builder()->countAll($reset);
        }

        return (int) $this->countAllResults($reset);
    }

    public function update($id = null, $row = null): bool
    {
        $this->applyAcaraScope();

        return parent::update($id, $row);
    }

    public function delete($id = null, bool $purge = false)
    {
        $this->applyAcaraScope();

        return parent::delete($id, $purge);
    }
}
