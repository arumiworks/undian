<?php

namespace App\Controllers;

use CodeIgniter\Controller;
use CodeIgniter\Database\BaseConnection;
use CodeIgniter\HTTP\DownloadResponse;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use Psr\Log\LoggerInterface;
use Throwable;

/**
 * BaseController provides a convenient place for loading components
 * and performing functions that are needed by all your controllers.
 *
 * Extend this class in any new controllers:
 * ```
 *     class Home extends BaseController
 * ```
 *
 * For security, be sure to declare any new methods as protected or private.
 */
abstract class BaseController extends Controller
{
    /**
     * Koneksi database bersama (O-01) — pakai ini, bukan `\Config\Database::connect()`
     * di tiap method.
     */
    protected BaseConnection $db;

    /**
     * @return void
     */
    public function initController(RequestInterface $request, ResponseInterface $response, LoggerInterface $logger)
    {
        // Load here all helpers you want to be available in your controllers that extend BaseController.
        // Caution: Do not put the this below the parent::initController() call below.
        // $this->helpers = ['form', 'url'];

        // Caution: Do not edit this line.
        parent::initController($request, $response, $logger);

        $this->db = db_connect();
    }

    /**
     * Kirim spreadsheet sebagai unduhan lewat Response CodeIgniter (B-23).
     *
     * Jangan `header()` + `$writer->save('php://output')` + `exit`: cara itu
     * melewati filter `after` (secureheaders, toolbar) dan penutupan sesi.
     *
     * Selalu XLSX (export CSV dihapus — kontak/kupon & tanggal rusak saat dibuka Excel).
     */
    protected function unduhSpreadsheet(Spreadsheet $spreadsheet, string $filename): DownloadResponse
    {
        $writer = IOFactory::createWriter($spreadsheet, 'Xlsx');
        $writer->setPreCalculateFormulas(false);

        ob_start();

        try {
            $writer->save('php://output');
            $isi = (string) ob_get_clean();
        } catch (Throwable $e) {
            ob_end_clean();

            throw $e;
        } finally {
            $spreadsheet->disconnectWorksheets();
        }

        return $this->response->download($filename, $isi, true)->noCache();
    }

    /**
     * Kirim PDF (string biner, mis. dari `service('rekapHasil')->pdf()`) sebagai
     * unduhan lewat Response — pola sama dengan `unduhSpreadsheet()`.
     */
    protected function unduhPdf(string $isi, string $filename): DownloadResponse
    {
        return $this->response->download($filename, $isi, true)->noCache();
    }
}
