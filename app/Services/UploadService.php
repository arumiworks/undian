<?php

namespace App\Services;

use CodeIgniter\HTTP\Files\UploadedFile;
use CodeIgniter\HTTP\IncomingRequest;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;
use InvalidArgumentException;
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
 *   $url = $upload->simpan($this->request->getFile('gambar'), 'hadiah');
 *   $upload->hapus($lama['gambar_url']);
 *
 * Catatan: `permit_empty`/`if_exist` TIDAK boleh dipakai untuk field berkas —
 * keduanya memeriksa data POST (bukan `$_FILES`) sehingga seluruh aturan
 * berkas ikut terlewati. Untuk field opsional pakai `aturanOpsional()`.
 *
 * URL yang dikembalikan masih absolut (`base_url(...)`), sama seperti data
 * lama; penyimpanan path relatif menyusul di B-24.
 */
class UploadService
{
    /** Tipe gambar yang diterima (deteksi isi berkas, bukan ekstensi nama). */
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
        'avatar' => [
            'folder' => 'avatars', 'label' => 'Foto', 'max_kb' => 2048, 'max_px' => 4000, 'lebar' => 400, 'kualitas' => 90,
        ],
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

    /** True bila pengguna memilih berkas (berhasil atau gagal diunggah). */
    public static function adaBerkas(?UploadedFile $file): bool
    {
        return $file !== null && $file->getError() !== UPLOAD_ERR_NO_FILE;
    }

    /**
     * Pindahkan berkas yang SUDAH lolos validasi ke folder profil, perkecil
     * bila perlu, lalu kembalikan URL-nya.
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

        return base_url('uploads/' . $p['folder'] . '/' . $nama);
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
