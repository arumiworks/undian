<?php

use App\Services\UploadService;

if (! function_exists('upload_url')) {
    /**
     * URL lengkap untuk berkas unggahan yang tersimpan di DB (B-24).
     *
     * DB menyimpan path relatif (`uploads/hadiah/abc.jpg`) sehingga aplikasi
     * bisa pindah host/folder tanpa merusak gambar. URL absolut lama yang
     * menunjuk ke `/uploads/` (mis. `http://localhost/undian/public/uploads/...`)
     * ikut diarahkan ke baseURL saat ini; URL lain dikembalikan apa adanya.
     *
     * Kosong/null → string kosong.
     */
    function upload_url(?string $path): string
    {
        $relatif = UploadService::relatifkan($path);

        if ($relatif === null) {
            return '';
        }

        return str_starts_with($relatif, 'uploads/') ? base_url($relatif) : $relatif;
    }
}
