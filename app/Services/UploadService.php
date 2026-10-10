<?php

namespace App\Services;

use App\Models\AcaraModel;
use Closure;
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
        // Latar layar undian per acara & per hadiah (R-20/R-21): ukuran videotron bisa
        // sangat lebar (3:1, 4K) → tidak diperkecil di bawah lebar target acara (simpan()).
        // Menggantikan profil lama `hadiah_bg` (diperkecil ke 1920 px; berkas lama di
        // uploads/hadiah_bg/ tetap terbaca lewat path di DB).
        'latar' => [
            'folder' => 'latar', 'label' => 'Latar', 'max_kb' => 51200, 'max_px' => 16384, 'lebar' => 3840, 'kualitas' => 90,
        ],
        'hadiah' => [
            'folder' => 'hadiah', 'label' => 'Gambar', 'max_kb' => 20480, 'max_px' => 6000, 'lebar' => 800, 'kualitas' => 90,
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
        // Gambar judul hadiah (pengganti teks nama hadiah di layar undian) — PNG transparan paling rapi.
        // Batas ideal lihat JUDUL; disimpan selebar 2400 px (tajam di 4K, ringan dimuat).
        'judul' => [
            'folder' => 'judul', 'label' => 'Gambar judul', 'max_kb' => 5120, 'max_px' => 6000, 'lebar' => 2400, 'kualitas' => 90,
        ],
        'avatar' => [
            'folder' => 'avatars', 'label' => 'Foto', 'max_kb' => 2048, 'max_px' => 4000, 'lebar' => 400, 'kualitas' => 90,
        ],
    ];

    /**
     * Ukuran ideal gambar judul hadiah: banner mendatar. Rasio di luar rentang ditolak
     * (gambar tegak akan tampak sangat kecil di baris judul); di bawah lebar minimal
     * tetap diterima dengan peringatan. Cermin di `hadiah/edit.php` & `hadiah/tambah.php` (JS).
     */
    public const JUDUL = [
        'rasio_min'  => 1.5,   // 3:2
        'rasio_maks' => 10.0,  // 10:1
        'lebar_min'  => 1200,  // px
        'disarankan' => [2400, 600], // 4:1
    ];

    /**
     * Tabel => kolom DB yang menyimpan path unggahan.
     */
    public const KOLOM_DB = [
        'acara'            => ['bg_layar_url'],
        'hadiah'           => ['gambar_url', 'bg_image_url', 'judul_gambar_url'],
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
     * Aturan berkas latar layar (profil `latar`) + aturan `rasio_layar` (R-21): rasio
     * gambar yang menyimpang > 3 % dari rasio layar acara ditolak dengan pesan berisi
     * ukuran yang disarankan. Gambar di bawah ukuran minimal tetap diterima —
     * peringatannya lewat `peringatanLatar()`.
     *
     * @param array<string, mixed>|null $acara acara tujuan (data form / acara aktif)
     *
     * @return array<string, array{label: string, rules: array<string, Closure|string>|list<Closure|string>, errors: array<string, string>}>
     */
    public function aturanLatar(string $field, ?array $acara): array
    {
        $aturan = $this->aturan($field, 'latar');
        $saran  = AcaraModel::ukuranLatarDisarankan($acara);

        $aturan[$field]['rules'] = explode('|', $aturan[$field]['rules']);

        $aturan[$field]['rules']['rasio_layar'] = static function ($value, array $data, ?string &$error = null) use ($field, $saran): bool {
            $file   = service('request')->getFile($field);
            $ukuran = $file !== null && $file->getTempName() !== '' ? @getimagesize($file->getTempName()) : false;
            if ($ukuran === false) {
                return false;
            }

            $hasil = self::periksaLatar((int) $ukuran[0], (int) $ukuran[1], $saran);
            if ($hasil['status'] === 'rasio') {
                $error = $hasil['pesan'];

                return false;
            }

            return true;
        };
        $aturan[$field]['errors']['rasio_layar'] = 'Ukuran latar tidak dapat dibaca.';

        return $aturan;
    }

    /**
     * Aturan berkas gambar judul hadiah (profil `judul`) + aturan `rasio_judul`:
     * rasio harus di antara JUDUL rasio_min…rasio_maks (banner mendatar).
     *
     * @return array<string, array{label: string, rules: array<int|string, Closure|string>, errors: array<string, string>}>
     */
    public function aturanJudul(string $field): array
    {
        $aturan                  = $this->aturan($field, 'judul');
        $aturan[$field]['rules'] = explode('|', $aturan[$field]['rules']);

        $aturan[$field]['rules']['rasio_judul'] = static function ($value, array $data, ?string &$error = null) use ($field): bool {
            $file   = service('request')->getFile($field);
            $ukuran = $file !== null && $file->getTempName() !== '' ? @getimagesize($file->getTempName()) : false;
            if ($ukuran === false) {
                return false;
            }

            $hasil = self::periksaJudul((int) $ukuran[0], (int) $ukuran[1]);
            if ($hasil['status'] === 'rasio') {
                $error = $hasil['pesan'];

                return false;
            }

            return true;
        };
        $aturan[$field]['errors']['rasio_judul'] = 'Ukuran gambar judul tidak dapat dibaca.';

        return $aturan;
    }

    /**
     * @return array<string, array{label: string, rules: array<int|string, Closure|string>, errors: array<string, string>}>
     */
    public function aturanJudulOpsional(IncomingRequest $request, string $field): array
    {
        return self::adaBerkas($request->getFile($field)) ? $this->aturanJudul($field) : [];
    }

    /**
     * Periksa ukuran gambar judul terhadap JUDUL: `rasio` = ditolak, `kecil` = diterima
     * dengan peringatan, `ok`.
     *
     * @return array{status: 'kecil'|'ok'|'rasio', pesan: string|null}
     */
    public static function periksaJudul(int $w, int $h): array
    {
        $j     = self::JUDUL;
        $saran = sprintf('Disarankan %d×%d px (4:1), PNG berlatar transparan.', $j['disarankan'][0], $j['disarankan'][1]);

        if ($w <= 0 || $h <= 0) {
            return ['status' => 'rasio', 'pesan' => 'Ukuran gambar judul tidak dapat dibaca.'];
        }

        $rasio = $w / $h;
        if ($rasio < $j['rasio_min'] || $rasio > $j['rasio_maks']) {
            return ['status' => 'rasio', 'pesan' => sprintf(
                'Gambar judul %d×%d (rasio %s:1) harus mendatar, rasio antara 1,5:1 dan 10:1. %s',
                $w,
                $h,
                number_format($rasio, 2, ',', ''),
                $saran,
            )];
        }

        if ($w < $j['lebar_min']) {
            return ['status' => 'kecil', 'pesan' => sprintf(
                'Gambar judul %d×%d px lebih kecil dari lebar minimal %d px — bisa tampak buram di layar besar. %s',
                $w,
                $h,
                $j['lebar_min'],
                $saran,
            )];
        }

        return ['status' => 'ok', 'pesan' => null];
    }

    /**
     * Peringatan (bukan penolakan) untuk gambar judul yang lolos validasi tetapi kecil.
     */
    public function peringatanJudul(UploadedFile $file): ?string
    {
        $ukuran = @getimagesize($file->hasMoved() ? '' : $file->getTempName());
        if ($ukuran === false) {
            return null;
        }

        $hasil = self::periksaJudul((int) $ukuran[0], (int) $ukuran[1]);

        return $hasil['status'] === 'kecil' ? $hasil['pesan'] : null;
    }

    /**
     * `aturanLatar()` untuk field opsional (kosong bila tidak ada berkas dipilih).
     *
     * @param array<string, mixed>|null $acara
     *
     * @return array<string, array{label: string, rules: array<int|string, Closure|string>, errors: array<string, string>}>
     */
    public function aturanLatarOpsional(IncomingRequest $request, string $field, ?array $acara): array
    {
        return self::adaBerkas($request->getFile($field)) ? $this->aturanLatar($field, $acara) : [];
    }

    /**
     * Bandingkan ukuran gambar latar w×h dengan layar acara (`AcaraModel::ukuranLatarDisarankan()`).
     * Logika & pesan yang sama ada di `public/assets/js/latar-layar.js` (cek sebelum unggah).
     *
     * @param array{rasio: array{0: float, 1: float}, label: string, nilai: float, minimal: array{0: int, 1: int}, disarankan: array{0: int, 1: int}, sumber: string} $saran
     *
     * @return array{status: 'kecil'|'ok'|'rasio', pesan: string|null}
     */
    public static function periksaLatar(int $w, int $h, array $saran): array
    {
        if ($w <= 0 || $h <= 0) {
            return ['status' => 'rasio', 'pesan' => 'Ukuran gambar latar tidak dapat dibaca.'];
        }

        $ukuran        = static fn (array $u): string => $u[0] . '×' . $u[1];
        [$minW, $minH] = $saran['minimal'];
        $saranTeks     = $saran['disarankan'] !== $saran['minimal'] ? ' (disarankan ' . $ukuran($saran['disarankan']) . ' px)' : '';

        if (abs(($w / $h) / $saran['nilai'] - 1) > AcaraModel::TOLERANSI_RASIO) {
            $rasioGambar = AcaraModel::labelRasio(...AcaraModel::sederhanakan($w, $h));

            return ['status' => 'rasio', 'pesan' => sprintf(
                'Gambar %d×%d (%s) tidak cocok untuk layar %s. Gunakan %s px atau lebih besar%s.',
                $w,
                $h,
                $rasioGambar,
                $saran['label'],
                $ukuran($saran['minimal']),
                $saranTeks,
            )];
        }

        if ($w * 1.01 < $minW || $h * 1.01 < $minH) {
            return ['status' => 'kecil', 'pesan' => sprintf(
                'Latar %d×%d px lebih kecil dari minimal %s px untuk layar %s — gambar akan tampak buram%s.',
                $w,
                $h,
                $ukuran($saran['minimal']),
                $saran['label'],
                $saranTeks !== '' ? '. Disarankan ' . $ukuran($saran['disarankan']) . ' px' : '',
            )];
        }

        return ['status' => 'ok', 'pesan' => null];
    }

    /**
     * Peringatan (bukan penolakan) untuk berkas latar yang lolos validasi tetapi
     * di bawah ukuran minimal layar acara; null bila ukurannya cukup.
     *
     * @param array<string, mixed>|null $acara
     */
    public function peringatanLatar(UploadedFile $file, ?array $acara): ?string
    {
        $ukuran = @getimagesize($file->hasMoved() ? '' : $file->getTempName());
        if ($ukuran === false) {
            return null;
        }

        $hasil = self::periksaLatar((int) $ukuran[0], (int) $ukuran[1], AcaraModel::ukuranLatarDisarankan($acara));

        return $hasil['status'] === 'kecil' ? $hasil['pesan'] : null;
    }

    /**
     * Ukuran & kecocokan latar yang SUDAH tersimpan terhadap layar acara (mis. setelah
     * rasio acara diubah). Null bila tidak ada latar / berkas tidak ditemukan.
     *
     * @param array<string, mixed>|null $acara
     *
     * @return array{lebar: int, tinggi: int, status: 'kecil'|'ok'|'rasio', pesan: string|null}|null
     */
    public function periksaLatarTersimpan(?string $path, ?array $acara): ?array
    {
        $full   = $this->pathDariUrl($path);
        $ukuran = $full !== null ? @getimagesize($full) : false;
        if ($ukuran === false) {
            return null;
        }

        return ['lebar' => (int) $ukuran[0], 'tinggi' => (int) $ukuran[1]]
            + self::periksaLatar((int) $ukuran[0], (int) $ukuran[1], AcaraModel::ukuranLatarDisarankan($acara));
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
     *
     * `$lebarTarget` (opsional, mis. lebar latar yang disarankan untuk layar acara):
     * gambar tidak diperkecil di bawah lebar ini walau melebihi `lebar` profil.
     * Gambar selalu disimpan ulang (metadata EXIF ikut terbuang), kecuali terlalu
     * besar untuk batas memori PHP — berkas asli dipakai apa adanya & dicatat di log.
     */
    public function simpan(UploadedFile $file, string $profil, ?int $lebarTarget = null): string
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

        $ukuran = @getimagesize($dir . $nama);
        if ($ukuran !== false && ! self::cukupMemori((int) $ukuran[0], (int) $ukuran[1])) {
            log_message('warning', 'Gambar {file} ({w}×{h}) terlalu besar untuk diproses ulang dengan memory_limit sekarang; disimpan apa adanya.', [
                'file' => $nama, 'w' => $ukuran[0], 'h' => $ukuran[1],
            ]);

            return 'uploads/' . $p['folder'] . '/' . $nama;
        }

        try {
            $manager = new ImageManager(new Driver());
            $image   = $manager->read($dir . $nama);
            $image->scaleDown(width: max($p['lebar'], (int) $lebarTarget));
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
     * Perkiraan kasar apakah GD sanggup membuka & menyimpan ulang gambar w×h
     * (±4 byte/piksel, dua salinan saat diperkecil) dengan sisa memory_limit.
     */
    private static function cukupMemori(int $w, int $h): bool
    {
        $batas = trim((string) ini_get('memory_limit'));
        if ($batas === '' || $batas === '-1') {
            return true;
        }

        $angka = (int) $batas;
        $batas = match (strtolower(substr($batas, -1))) {
            'g'     => $angka * 1024 ** 3,
            'm'     => $angka * 1024 ** 2,
            'k'     => $angka * 1024,
            default => $angka,
        };

        return $w * $h * 4 * 2 + 16 * 1024 ** 2 <= $batas - memory_get_usage();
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
