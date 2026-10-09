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
 * - Hanya sheet pertama; baris 1 = judul kolom. Kolom dikenali dari judulnya
 *   (Nama / Kontak / Kupon, lihat JUDUL_KOLOM); kolom lain — mis. "Kode
 *   Eksternal" dari template/export lama (R-02), "No", "Status" — diabaikan.
 *   Bila judul "Nama" tidak ditemukan, dipakai urutan lama: A nama, B kontak,
 *   C kupon.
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

    /**
     * Judul kolom (sudah dinormalkan, lihat normalkanJudul()) => field peserta.
     *
     * @var array<string, string>
     */
    public const JUDUL_KOLOM = [
        'nama'         => 'nama',
        'nama peserta' => 'nama',
        'name'         => 'nama',
        'kontak'       => 'kontak',
        'no hp'        => 'kontak',
        'telepon'      => 'kontak',
        'email'        => 'kontak',
        'kupon'        => 'kupon_undian',
        'kupon undian' => 'kupon_undian',
        'nomor kupon'  => 'kupon_undian',
        'no kupon'     => 'kupon_undian',
        'kode kupon'   => 'kupon_undian',
    ];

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

        $baru  = [];
        $kolom = self::petaKolom($rows[0] ?? []);

        foreach ($rows as $index => $row) {
            // Baris pertama = judul kolom
            if ($index === 0) {
                continue;
            }

            $nomor = $index + 1; // nomor baris di Excel
            $data  = [];

            foreach ($kolom as $field => $i) {
                $data[$field] = $i === null ? '' : trim((string) ($row[$i] ?? ''));
            }

            // Baris kosong (sering tersisa di akhir sheet Excel) tidak dihitung gagal
            if (implode('', $data) === '') {
                continue;
            }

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
                'nama'         => $data['nama'],
                'kontak'       => $data['kontak'] !== '' ? $data['kontak'] : null,
                'kupon_undian' => $kunci !== '' ? $data['kupon_undian'] : PesertaModel::kuponUnik($kuponTerpakai),
                'meta'         => $meta,
                'aktif'        => 1,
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
     * Indeks kolom tiap field dari baris judul. Judul "Nama" wajib untuk
     * pemetaan per judul; tanpa itu dipakai urutan lama A/B/C.
     *
     * @param list<mixed> $judul baris 1
     *
     * @return array{nama: int|null, kontak: int|null, kupon_undian: int|null}
     */
    public static function petaKolom(array $judul): array
    {
        $peta = ['nama' => null, 'kontak' => null, 'kupon_undian' => null];

        foreach (array_values($judul) as $i => $teks) {
            $field = self::JUDUL_KOLOM[self::normalkanJudul((string) $teks)] ?? null;
            if ($field !== null && $peta[$field] === null) {
                $peta[$field] = $i;
            }
        }

        return $peta['nama'] === null ? ['nama' => 0, 'kontak' => 1, 'kupon_undian' => 2] : $peta;
    }

    /**
     * "Kupon Undian (Opsional)" → "kupon undian", "Nama*" → "nama", "No. HP" → "no hp".
     */
    private static function normalkanJudul(string $teks): string
    {
        $teks = mb_strtolower(trim($teks));
        $teks = (string) preg_replace('/\(.*?\)/u', ' ', $teks);
        $teks = (string) preg_replace('/[^\p{L}\p{N}]+/u', ' ', $teks);

        return trim($teks);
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
