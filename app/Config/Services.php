<?php

namespace Config;

use App\Models\PesertaModel;
use App\Services\EksporExcelService;
use App\Services\ImportPesertaService;
use App\Services\LoginThrottle;
use App\Services\RekapHasilService;
use App\Services\ResetService;
use App\Services\SiaranService;
use App\Services\UndianService;
use App\Services\UploadService;
use CodeIgniter\Config\BaseService;

/**
 * Services Configuration file.
 *
 * Layanan aplikasi (O-01): pakai `service('undian')`, `service('upload')`, dst.
 * di controller — bukan `new ...Service()` — agar satu instance per request
 * dan mudah diganti tiruan di test (`Services::injectMock('undian', $tiruan)`).
 *
 * `resetData` sengaja bukan `reset`: nama itu sudah dipakai
 * `BaseService::reset()`.
 */
class Services extends BaseService
{
    public static function undian(bool $getShared = true): UndianService
    {
        if ($getShared) {
            return static::getSharedInstance('undian');
        }

        return new UndianService();
    }

    public static function upload(bool $getShared = true): UploadService
    {
        if ($getShared) {
            return static::getSharedInstance('upload');
        }

        return new UploadService();
    }

    public static function importPeserta(bool $getShared = true): ImportPesertaService
    {
        if ($getShared) {
            return static::getSharedInstance('importPeserta');
        }

        return new ImportPesertaService(model(PesertaModel::class));
    }

    public static function resetData(bool $getShared = true): ResetService
    {
        if ($getShared) {
            return static::getSharedInstance('resetData');
        }

        return new ResetService();
    }

    public static function loginThrottle(bool $getShared = true): LoginThrottle
    {
        if ($getShared) {
            return static::getSharedInstance('loginThrottle');
        }

        return new LoginThrottle();
    }

    /**
     * Rekap hasil undian: export PDF pemenang & data kartu hasil PNG per hadiah.
     */
    public static function rekapHasil(bool $getShared = true): RekapHasilService
    {
        if ($getShared) {
            return static::getSharedInstance('rekapHasil');
        }

        return new RekapHasilService();
    }

    /**
     * Pembuat lembar Excel seragam untuk semua export (Pemenang, Peserta, Pra-Pemenang).
     */
    public static function eksporExcel(bool $getShared = true): EksporExcelService
    {
        if ($getShared) {
            return static::getSharedInstance('eksporExcel');
        }

        return new EksporExcelService();
    }

    /**
     * Siaran keadaan undian untuk layar publik read-only (`/tayang/{token}`).
     */
    public static function siaran(bool $getShared = true): SiaranService
    {
        if ($getShared) {
            return static::getSharedInstance('siaran');
        }

        return new SiaranService();
    }
}
