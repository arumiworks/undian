<?php

/**
 * Helper acara aktif.
 *
 * Admin selalu bekerja di dalam satu "acara aktif" (disimpan di sesi).
 * Semua data peserta/hadiah/ronde/pra-pemenang/pemenang otomatis
 * difilter ke acara ini oleh trait App\Models\Traits\AcaraScoped.
 */

use App\Models\AcaraModel;

if (! function_exists('acara_aktif_id')) {
    /**
     * ID acara aktif, atau null di CLI / sebelum login.
     */
    function acara_aktif_id(): ?int
    {
        if (is_cli() && ENVIRONMENT !== 'testing') {
            return null;
        }

        $id = session('acara_id');

        return $id ? (int) $id : null;
    }
}

if (! function_exists('acara_aktif')) {
    /**
     * Baris acara aktif (di-cache per request).
     *
     * @return array<string, mixed>|null
     */
    function acara_aktif(): ?array
    {
        static $cache = [];

        $id = acara_aktif_id();
        if ($id === null) {
            return null;
        }

        return $cache[$id] ??= model(AcaraModel::class)->find($id);
    }
}

if (! function_exists('set_acara_aktif')) {
    function set_acara_aktif(int $id): void
    {
        session()->set('acara_id', $id);
    }
}

if (! function_exists('pastikan_acara_aktif')) {
    /**
     * Pastikan sesi punya acara aktif yang masih ada di DB.
     * Dipanggil oleh AuthFilter setiap request admin.
     */
    function pastikan_acara_aktif(): ?int
    {
        $model = model(AcaraModel::class);
        $id    = session('acara_id');

        if ($id && $model->where('id', $id)->countAllResults() > 0) {
            return (int) $id;
        }

        $acara = $model->pilihanDefault();
        if ($acara === null) {
            session()->remove('acara_id');

            return null;
        }

        set_acara_aktif((int) $acara['id']);

        return (int) $acara['id'];
    }
}

if (! function_exists('filter_acara')) {
    /**
     * Batasi query builder manual ke acara aktif.
     *
     *   filter_acara($db->table('pemenang p'), 'p.acara_id')->where(...)
     *
     * @template T of \CodeIgniter\Database\BaseBuilder
     *
     * @param T $builder
     *
     * @return T
     */
    function filter_acara($builder, string $column = 'acara_id')
    {
        $id = acara_aktif_id();
        if ($id !== null) {
            $builder->where($column, $id);
        }

        return $builder;
    }
}
