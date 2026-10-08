<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;

/**
 * Pengaturan khusus aplikasi undian.
 *
 * Setiap properti bisa ditimpa dari `.env` dengan awalan `undian.`,
 * mis. `undian.sessionTimeout = 3600`.
 */
class Undian extends BaseConfig
{
    /**
     * Batas waktu admin tidak aktif (detik) sebelum harus login ulang.
     * 0 = tanpa batas sendiri (sesi tetap berakhir mengikuti `session.expiration`).
     * Nilai di atas `session.expiration` tidak berpengaruh — sesi sudah dihapus lebih dulu.
     */
    public int $sessionTimeout = 1800;
}
