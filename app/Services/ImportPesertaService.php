<?php

namespace App\Services;

use App\Models\PesertaModel;
use Config\Services;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Reader\Csv as CsvReader;
use RuntimeException;
use Throwable;

/**
 * Import peserta dari berkas CSV / XLSX / XLS ke acara aktif (B-21).
 *
 * - Jenis berkas dikenali dari isinya, bukan nama (nama sementara upload tidak
 *   berekstensi; `.xls` dulu dibaca reader Xlsx dan selalu gagal). Hanya
 *   XLSX/XLS/CSV yang diterima. CSV: pemisah koma/titik koma terdeteksi otomatis.
 * - Hanya sheet pertama; baris 1 = judul kolom; kolom A nama, B kontak, C kupon.
 * - Setiap baris divalidasi dengan aturan form (`PesertaModel::aturanForm()`).
 * - Baris kosong dilewati; kupon kembar (di DB acara aktif atau di berkas yang
 *   sama, tanpa beda huruf besar/kecil) ditolak per baris.
 * - Baris yang lolos disimpan dengan `insertBatch` per 500 baris dalam satu
 *   transaksi (O-03): galat database membatalkan seluruh import, bukan
 *   menyisakan sebagian. Kupon kosong dibuat di memori tanpa query.
 */
class ImportPesertaService
{
    /**
     * Jumlah baris per query INSERT.
     */
    public const UKURAN_BATCH = 500;

    private PesertaModel $model;

    public function __construct(?PesertaModel $model = null)
    {
        $this->model = $model ?? model(PesertaModel::class);
    }

    /**
     * @return array{imported: int, failed: int, errors: list<string>}
     *
     * @throws Throwable bila berkas tidak bisa dibaca sebagai XLSX/XLS/CSV
     */
    public function import(string $path, ?int $adminId = null): array
    {
        $rows = $this->baca($path);

        $kuponTerpakai = [];

        foreach ($this->model->select('kupon_undian')->where('kupon_undian IS NOT NULL')->findAll() as $p) {
            $kuponTerpakai[strtoupper($p['kupon_undian'])] = true;
        }

        $validasi = Services::validation(null, false);
        $aturan   = PesertaModel::aturanForm();
        $failed   = 0;
        $errors   = [];
        $meta     = json_encode([
            'imported'    => true,
            'imported_by' => $adminId,
            'imported_at' => date('Y-m-d H:i:s'),
        ]);

        $baru = [];

        foreach ($rows as $index => $row) {
            // Baris pertama = judul kolom
            if ($index === 0) {
                continue;
            }

            $nomor = $index + 1; // nomor baris di Excel
            $nilai = array_map(
                static fn ($v): string => trim((string) $v),
                array_slice(array_pad($row, 3, null), 0, 3),
            );

            // Baris kosong (sering tersisa di akhir sheet Excel) tidak dihitung gagal
            if (implode('', $nilai) === '') {
                continue;
            }

            $data = ['nama' => $nilai[0], 'kontak' => $nilai[1], 'kupon_undian' => $nilai[2]];

            if (! $validasi->reset()->setRules($aturan)->run($data)) {
                $failed++;
                $errors[] = "Baris {$nomor}: " . implode(' ', $validasi->getErrors());

                continue;
            }

            $kunci = strtoupper($data['kupon_undian']);
            if ($kunci !== '' && isset($kuponTerpakai[$kunci])) {
                $failed++;
                $errors[] = "Baris {$nomor}: Kupon undian '{$data['kupon_undian']}' sudah digunakan";

                continue;
            }

            if ($kunci !== '') {
                $kuponTerpakai[$kunci] = true;
            }

            $baru[] = [
                'nama'          => $data['nama'],
                'kontak'        => $data['kontak'] !== '' ? $data['kontak'] : null,
                'kupon_undian'  => $kunci !== '' ? $data['kupon_undian'] : PesertaModel::kuponUnik($kuponTerpakai),
                'external_code' => PesertaModel::kodeEksternal(),
                'meta'          => $meta,
                'aktif'         => 1,
            ];
        }

        if ($baru !== []) {
            try {
                $this->simpan($baru);
            } catch (Throwable $e) {
                log_message('error', 'Import peserta gagal disimpan: {msg}', ['msg' => $e->getMessage()]);

                return [
                    'imported' => 0,
                    'failed'   => $failed + count($baru),
                    'errors'   => [...$errors, 'Gagal menyimpan ke database — tidak ada peserta yang diimpor.'],
                ];
            }
        }

        return ['imported' => count($baru), 'failed' => $failed, 'errors' => $errors];
    }

    /**
     * @param list<array<string, mixed>> $baris
     *
     * @throws Throwable seluruh baris dibatalkan bila satu batch gagal
     */
    private function simpan(array $baris): void
    {
        $db = $this->model->db;
        $db->transBegin();

        try {
            // DBDebug mati (production) → insertBatch mengembalikan false, bukan exception
            if ($this->model->insertBatch($baris, null, self::UKURAN_BATCH) === false) {
                throw new RuntimeException('insertBatch gagal: ' . json_encode($db->error()));
            }
        } catch (Throwable $e) {
            $db->transRollback();

            throw $e;
        }

        $db->transCommit();
    }

    /**
     * Semua baris sheet pertama sebagai array nilai mentah.
     *
     * @return list<list<mixed>> indeks 0 = baris 1
     */
    public function baca(string $path): array
    {
        $reader = IOFactory::createReaderForFile($path, [IOFactory::READER_XLSX, IOFactory::READER_XLS, IOFactory::READER_CSV]);
        $reader->setReadDataOnly(true);

        if ($reader instanceof CsvReader) {
            // CSV dari Excel Windows sering ber-encoding CP1252, bukan UTF-8
            $reader->setInputEncoding(CsvReader::GUESS_ENCODING);
            $reader->setFallbackEncoding('CP1252');
        }

        $spreadsheet = $reader->load($path);

        try {
            return $spreadsheet->getSheet(0)->toArray(null, true, false, false);
        } finally {
            $spreadsheet->disconnectWorksheets();
        }
    }
}
