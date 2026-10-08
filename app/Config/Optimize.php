<?php

namespace Config;

/**
 * Optimization Configuration.
 *
 * NOTE: This class does not extend BaseConfig for performance reasons.
 *       So you cannot replace the property values with Environment Variables.
 *
 * WARNING: Do not use these options when running the app in the Worker Mode.
 *
 * Tahap 7: kedua cache aktif otomatis untuk request web saat
 * `CI_ENVIRONMENT = production` — hasilnya sama dengan `php spark optimize`,
 * tetapi tanpa mengubah berkas ini (perintah itu menulis ulang `true` ke sini
 * sehingga `git pull` di `update.bat` bentrok).
 *
 * CLI (`php spark`) sengaja tanpa cache: locator cache yang basi setelah
 * `git pull` membuat `migrate --all` tidak melihat migrasi baru. Cache disimpan
 * di `writable/cache`; setelah mengubah `.env` / `app/Config` / kode di
 * production jalankan `php spark cache:clear` (`update.bat` sudah menjalankannya).
 */
class Optimize
{
    /**
     * --------------------------------------------------------------------------
     * Config Caching
     * --------------------------------------------------------------------------
     *
     * @see https://codeigniter.com/user_guide/concepts/factories.html#config-caching
     */
    public bool $configCacheEnabled = false;

    /**
     * --------------------------------------------------------------------------
     * Config Caching
     * --------------------------------------------------------------------------
     *
     * @see https://codeigniter.com/user_guide/concepts/autoloader.html#file-locator-caching
     */
    public bool $locatorCacheEnabled = false;

    public function __construct()
    {
        if (PHP_SAPI !== 'cli' && defined('ENVIRONMENT') && ENVIRONMENT === 'production') {
            $this->configCacheEnabled  = true;
            $this->locatorCacheEnabled = true;
        }
    }
}
