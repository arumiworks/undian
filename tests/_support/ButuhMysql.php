<?php

namespace Tests\Support;

/**
 * Test di `tests/database` butuh MySQL/MariaDB untuk grup database `tests`.
 *
 * Tanpa koneksi itu test di-skip dengan pesan cara menjalankannya — kecuali
 * env `UNDIAN_TEST_DB_WAJIB=1` (dipakai CI): skip berubah menjadi gagal agar
 * test DB tidak hilang diam-diam.
 *
 * Panggil `$this->butuhMysql()` di awal `setUp()`, sebelum `parent::setUp()`.
 */
trait ButuhMysql
{
    protected function butuhMysql(): void
    {
        $driver = config('Database')->tests['DBDriver'] ?? '';

        if ($driver === 'MySQLi') {
            return;
        }

        $pesan = 'Test DB butuh MySQL/MariaDB (grup `tests` sekarang: ' . ($driver ?: '-') . '). Jalankan dengan '
            . 'env database.tests.DBDriver=MySQLi database.tests.hostname=localhost database.tests.database=tests '
            . 'database.tests.username=tests_user database.tests.password= database.tests.DBPrefix= vendor/bin/phpunit';

        if (filter_var(getenv('UNDIAN_TEST_DB_WAJIB'), FILTER_VALIDATE_BOOL)) {
            $this->fail('UNDIAN_TEST_DB_WAJIB aktif. ' . $pesan);
        }

        $this->markTestSkipped($pesan);
    }
}
