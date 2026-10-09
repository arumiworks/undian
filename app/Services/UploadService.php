<?php

namespace App\Services;

use CodeIgniter\Database\BaseConnection;
use CodeIgniter\HTTP\Files\UploadedFile;
use CodeIgniter\HTTP\IncomingRequest;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;
use InvalidArgumentException;
use RuntimeException;
use Throwable;

/**
 * Satu pintu untuk unggahan gambar (S-07): aturan validasi seragam,
 * pemindahan ke `public/uploads/<folder>/` dengan nama acak, pengecilan
 * ukuran, dan penghapusan berkas lama.
 *
 * Pemakaian di controller:
 *
 *   $upload = new UploadService();
 *   $rules += $upload->aturanOpsional($this->request, 'gambar', 'hadiah');  // field boleh kosong
 *   $rules += $upload->aturan('gambar', 'hadiah');                          // field wajib
 *   …validate…
 *   $path = $upload->simpan($this->request->getFile('gambar'), 'hadiah');  // 'uploads/hadiah/…'
 *   $upload->hapus($lama['gambar_url']);
 *
 * Di view/JSON: `upload_url($row['gambar_url'])` (helper `upload`).
 *
 * Catatan: `permit_empty`/`if_exist` TIDAK boleh dipakai untuk field berkas —
 * keduanya memeriksa data POST (bukan `$_FILES`) sehingga seluruh aturan
 * berkas ikut terlewati. Untuk field opsional pakai `aturanOpsional()`.
 *
 * DB menyimpan path relatif terhadap `public/` (B-24), mis. `uploads/hadiah/abc.jpg`,
 * agar aplikasi bisa pindah host/folder tanpa merusak gambar. URL absolut lama
 * diubah oleh migrasi `UrlUploadRelatif` / `php spark undian:fix-urls`.
 */
class UploadService
{
    /**
     * Tipe gambar yang diterima (deteksi isi berkas, bukan ekstensi nama).
     */
    public const MIME = ['image/jpeg', 'image/png'];

    /**
     * Profil per jenis unggahan.
     *  - folder  : sub-folder di public/uploads
     *  - label   : dipakai di pesan galat
     *  - max_kb  : batas ukuran berkas (KB)
     *  - max_px  : batas lebar & tinggi asli (px) — mencegah gambar raksasa menghabiskan memori GD
     *  - lebar   : lebar maksimal setelah disimpan (diperkecil bila lebih besar)
     *  - kualitas: kualitas simpan (JPEG)
     */
    public const PROFIL = [
        'hadiah' => [
            'folder' => 'hadiah', 'label' => 'Gambar', 'max_kb' => 20480, 'max_px' => 6000, 'lebar' => 800, 'kualitas' => 90,
        ],
        'hadiah_bg' => [
            'folder' => 'hadiah_bg', 'label' => 'Background', 'max_kb' => 51200, 'max_px' => 8000, 'lebar' => 1920, 'kualitas' => 85,
        ],
        'template' => [
            'folder' => 'template_hadiah', 'label' => 'Gambar', 'max_kb' => 20480, 'max_px' => 6000, 'lebar' => 800, 'kualitas' => 90,
        ],
        'template_bg' => [
            'folder' => 'template_hadiah_bg', 'label' => 'Background', 'max_kb' => 51200, 'max_px' => 8000, 'lebar' => 1920, 'kualitas' => 85,
        ],
        // Latar kotak nama layar undian (R-12) — dipilih di form Preset; path disimpan di config preset
        // (`box.bgImage`), bukan di kolom tabel. Lebar 2400 px = 2× kotak terlebar yang lazim (tajam di 4K).
        'kotak' => [
            'folder' => 'kotak', 'label' => 'Gambar kotak', 'max_kb' => 5120, 'max_px' => 4000, 'lebar' => 2400, 'kualitas' => 90,
        ],
        'avatar' => [
            'folder' => 'avatars', 'label' => 'Foto', 'max_kb' => 2048, 'max_px' => 4000, 'lebar' => 400, 'kualitas' => 90,
        ],
    ];

    /**
     * Tabel => kolom DB yang menyimpan path unggahan.
     */
    public const KOLOM_DB = [
        'hadiah'           => ['gambar_url', 'bg_image_url'],
        'hadiah_templates' => ['image_url', 'bg_image_url'],
        'peserta'          => ['avatar_url'],
        'preset_assets'    => ['url'],
    ];

    private string $uploadRoot;

    public function __construct(?string $uploadRoot = null)
    {
        $this->uploadRoot = rtrim($uploadRoot ?? FCPATH . 'uploads', '/\\') . DIRECTORY_SEPARATOR;
    }

    /**
     * Aturan validasi untuk field berkas yang wajib diisi.
     *
     * @return array<string, array{label: string, rules: string, errors: array<string, string>}>
     */
    public function aturan(string $field, string $profil): array
    {
        $p     = $this->profil($profil);
        $label = $p['label'];
        $mb    = rtrim(rtrim(number_format($p['max_kb'] / 1024, 1, '.', ''), '0'), '.');
        $px    = $p['max_px'];

        return [$field => [
            'label' => $label,
            'rules' => implode('|', [
                "uploaded[{$field}]",
                "max_size[{$field},{$p['max_kb']}]",
                "is_image[{$field}]",
                "mime_in[{$field}," . implode(',', self::MIME) . ']',
                "ext_in[{$field},jpg,jpeg,png]",
                "max_dims[{$field},{$px},{$px}]",
            ]),
            'errors' => [
                'uploaded' => "{$label} gagal diunggah (belum dipilih, rusak, atau melebihi batas server).",
                'max_size' => "Ukuran {$label} maksimal {$mb} MB.",
                'is_image' => "{$label} harus berupa berkas gambar.",
                'mime_in'  => "Format {$label} harus JPG atau PNG.",
                'ext_in'   => "Ekstensi {$label} harus .jpg, .jpeg, atau .png.",
                'max_dims' => "Dimensi {$label} maksimal {$px}×{$px} piksel.",
            ],
        ]];
    }

    /**
     * Aturan untuk field berkas opsional: kosong bila tidak ada berkas yang
     * dipilih, aturan lengkap bila ada (termasuk unggahan yang gagal).
     *
     * @return array<string, array{label: string, rules: string, errors: array<string, string>}>
     */
    public function aturanOpsional(IncomingRequest $request, string $field, string $profil): array
    {
        return self::adaBerkas($request->getFile($field)) ? $this->aturan($field, $profil) : [];
    }

    /**
     * True bila pengguna memilih berkas (berhasil atau gagal diunggah).
     */
    public static function adaBerkas(?UploadedFile $file): bool
    {
        return $file !== null && $file->getError() !== UPLOAD_ERR_NO_FILE;
    }

    /**
     * Pindahkan berkas yang SUDAH lolos validasi ke folder profil, perkecil
     * bila perlu, lalu kembalikan path relatifnya (`uploads/<folder>/<nama>`)
     * untuk disimpan di DB.
     */
    public function simpan(UploadedFile $file, string $profil): string
    {
        $p = $this->profil($profil);

        if (! $file->isValid() || $file->hasMoved() || ! in_array($file->getMimeType(), self::MIME, true)) {
            throw new InvalidArgumentException('Berkas unggahan tidak valid.');
        }

        $dir = $this->uploadRoot . $p['folder'] . DIRECTORY_SEPARATOR;
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        // Ekstensi diambil dari MIME hasil deteksi isi, bukan dari nama berkas klien.
        $nama = bin2hex(random_bytes(16)) . ($file->getMimeType() === 'image/png' ? '.png' : '.jpg');
        $file->move($dir, $nama);

        try {
            $manager = new ImageManager(new Driver());
            $image   = $manager->read($dir . $nama);
            $image->scaleDown(width: $p['lebar']);
            $image->save($dir . $nama, quality: $p['kualitas']);
        } catch (Throwable $e) {
            log_message('error', 'Gagal memperkecil gambar {file}: {msg}', ['file' => $nama, 'msg' => $e->getMessage()]);
        }

        return 'uploads/' . $p['folder'] . '/' . $nama;
    }

    /**
     * Hapus berkas unggahan berdasarkan URL/path yang tersimpan di DB.
     * Hanya berkas di dalam public/uploads yang boleh dihapus.
     */
    public function hapus(?string $url): bool
    {
        $path = $this->pathDariUrl($url);

        return $path !== null && @unlink($path);
    }

    /**
     * Ubah nilai tersimpan menjadi path relatif `uploads/...` bila menunjuk ke
     * folder upload (URL absolut dari host mana pun, `/folder/public/uploads/...`,
     * atau sudah relatif). Nilai lain (URL luar) dikembalikan apa adanya; kosong → null.
     */
    public static function relatifkan(?string $url): ?string
    {
        $url = trim((string) $url);
        if ($url === '') {
            return null;
        }

        if (str_starts_with($url, 'uploads/')) {
            return $url;
        }

        $path = (string) parse_url($url, PHP_URL_PATH);
        $pos  = strpos($path, '/uploads/');

        return $pos === false ? $url : substr($path, $pos + 1);
    }

    /**
     * Ubah semua URL upload absolut di DB (KOLOM_DB) menjadi path relatif `uploads/...`.
     * Aman dijalankan berulang. Dipakai migrasi `UrlUploadRelatif` & `undian:fix-urls`.
     *
     * @return array<string, int|null> "tabel.kolom" => jumlah baris (null = tabel/kolom tidak ada)
     */
    public static function relatifkanDatabase(BaseConnection $db, bool $dryRun = false): array
    {
        $hasil = [];

        $db->transStart();

        foreach (self::KOLOM_DB as $table => $columns) {
            foreach ($columns as $column) {
                $kunci = "{$table}.{$column}";

                if (! $db->tableExists($table) || ! $db->fieldExists($column, $table)) {
                    $hasil[$kunci] = null;

                    continue;
                }

                $rows = $db->table($table)
                    ->select("id, {$column}")
                    ->like($column, '/uploads/', 'both', null, true)
                    ->notLike($column, 'uploads/', 'after', null, true)
                    ->get()
                    ->getResultArray();

                $jumlah = 0;

                foreach ($rows as $row) {
                    $baru = self::relatifkan($row[$column]);
                    if ($baru === null || $baru === $row[$column]) {
                        continue;
                    }

                    $jumlah++;
                    if (! $dryRun) {
                        $db->table($table)->where('id', $row['id'])->update([$column => $baru]);
                    }
                }

                $hasil[$kunci] = $jumlah;
            }
        }

        $db->transComplete();

        if ($db->transStatus() === false) {
            throw new RuntimeException('Gagal mengubah URL upload, semua perubahan dibatalkan.');
        }

        return $hasil;
    }

    /**
     * Ubah URL tersimpan (absolut dari base_url mana pun, atau relatif)
     * menjadi path berkas di dalam folder upload; null bila bukan berkas atau di luar folder itu.
     */
    public function pathDariUrl(?string $url): ?string
    {
        if ($url === null || trim($url) === '') {
            return null;
        }

        $path = '/' . ltrim((string) parse_url($url, PHP_URL_PATH), '/');
        $pos  = strpos($path, '/uploads/');
        if ($pos === false) {
            return null;
        }

        $relatif = rawurldecode(substr($path, $pos + strlen('/uploads/')));
        $root    = realpath($this->uploadRoot);
        $full    = realpath($this->uploadRoot . str_replace('/', DIRECTORY_SEPARATOR, $relatif));

        if ($root === false || $full === false || ! is_file($full) || ! str_starts_with($full, $root . DIRECTORY_SEPARATOR)) {
            return null;
        }

        return $full;
    }

    /**
     * @return array{folder: string, label: string, max_kb: int, max_px: int, lebar: int, kualitas: int}
     */
    private function profil(string $profil): array
    {
        if (! isset(self::PROFIL[$profil])) {
            throw new InvalidArgumentException("Profil upload tidak dikenal: {$profil}");
        }

        return self::PROFIL[$profil];
    }
}
