<?php

namespace App\Services;

use CodeIgniter\Cache\CacheInterface;

/**
 * Pembatas percobaan login gagal (S-04), disimpan di cache (writable/cache).
 *
 * Kunci = alamat IP. Setelah MAKS_GAGAL kali gagal dalam JENDELA detik,
 * login dari IP tersebut ditolak sampai jendela berakhir. Login berhasil
 * menghapus hitungan. Operator yang terkunci cukup menunggu, atau
 * jalankan `php spark cache:clear`.
 */
class LoginThrottle
{
    public const MAKS_GAGAL = 5;
    public const JENDELA    = 600; // detik (10 menit)

    private CacheInterface $cache;

    public function __construct(?CacheInterface $cache = null)
    {
        $this->cache = $cache ?? service('cache');
    }

    /**
     * Sisa detik penguncian; 0 bila boleh mencoba login.
     */
    public function sisaKunci(string $ip): int
    {
        $data = $this->baca($ip);

        if ($data['gagal'] < self::MAKS_GAGAL) {
            return 0;
        }

        return max(0, $data['mulai'] + self::JENDELA - time());
    }

    /**
     * Catat satu kegagalan; mengembalikan jumlah gagal dalam jendela berjalan.
     */
    public function catatGagal(string $ip): int
    {
        $data = $this->baca($ip);
        $data['gagal']++;

        $sisa = max(1, $data['mulai'] + self::JENDELA - time());
        $this->cache->save($this->kunci($ip), $data, $sisa);

        return $data['gagal'];
    }

    public function reset(string $ip): void
    {
        $this->cache->delete($this->kunci($ip));
    }

    /**
     * @return array{gagal: int, mulai: int}
     */
    private function baca(string $ip): array
    {
        $data = $this->cache->get($this->kunci($ip));

        if (! is_array($data) || ! isset($data['gagal'], $data['mulai']) || time() >= $data['mulai'] + self::JENDELA) {
            return ['gagal' => 0, 'mulai' => time()];
        }

        return ['gagal' => (int) $data['gagal'], 'mulai' => (int) $data['mulai']];
    }

    private function kunci(string $ip): string
    {
        // Karakter {}()/\@: dilarang di kunci cache CodeIgniter.
        return 'login_gagal_' . sha1($ip);
    }
}
