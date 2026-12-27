# CLAUDE.md — memori proyek Sistem Undian

Konteks singkat untuk asisten AI (dan developer baru). Baca ini dulu, lalu
**[`PROGRESS.md`](PROGRESS.md)** (checklist tahap: apa yang selesai & berikutnya), lalu dokumen di
`docs/perombakan/` untuk detail. Bahasa proyek: **Indonesia** (kode, komentar, commit, UI).

## Apa ini

Aplikasi undian (lucky draw) untuk acara: kelola peserta, hadiah, ronde, pra-pemenang,
lalu tampilkan undian 3D di monitor/proyektor/videotron. Dipakai offline di laptop
operator (Laragon, Windows) yang tersambung ke layar acara.

Stack: CodeIgniter 4.7 · PHP 8.2+ · MySQL 8.4 (MariaDB 10.11 juga jalan) · Tailwind 4.3
(build lokal `@tailwindcss/postcss`, Node 22+, tema Midone *Enigma*) · Babylon.js 9.27.0 · GSAP 3.13.0 · Howler 2.2.4.
Repo **private** (`arumiworks/undian`), branch utama `main`. Lisensi **proprietary** ([`LICENSE`](LICENSE));
lisensi pustaka & template di [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) — perbarui saat menambah/naik versi library.

Rewrite penuh ke Laravel 13 + Inertia + React 19 dikerjakan di `laravel/` (2026-12-28).
Deploy rewrite: Docker di VPS, server FrankenPHP. Aplikasi yang jalan masih CodeIgniter 4.
Rencana: [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md). Docker: [`docs/rewrite/03-DOCKER.md`](docs/rewrite/03-DOCKER.md).
Skill UI: `.cursor/skills/deslop-ui`, `.cursor/skills/bahasa-indonesia-plain`. Sumber blok:
`resources/shadcnstudio/`. Jangan mematikan CI4 sebelum tahap potong.

## Peta kode

| Lokasi | Isi |
|---|---|
| `app/Config/Routes.php` | semua route ditulis eksplisit (`autoRoute` mati); halaman admin di grup `['filter' => 'auth']` (`app/Filters/AuthFilter.php`) |
| `app/Controllers/` | `Auth`, `Dashboard`, `Acara`, `Peserta`, `Hadiah`, `Ronde`, `PraPemenang`, `Pemenang`, `Undian`, `Preset`, `Brand`, `HadiahTemplate`, `Api/Stats` |
| `app/Services/UndianService.php` | inti undian: lock per acara, `draw()` dalam satu transaksi, CSPRNG + Fisher–Yates |
| `app/Config/Services.php` | service aplikasi: `service('undian')`, `upload`, `importPeserta`, `resetData`, `loginThrottle` — pakai ini di controller, bukan `new ...Service()` |
| `app/Services/ResetService.php` | reset data (scope `hasil`/`data`/`semua`, per acara) |
| `app/Services/UploadService.php` | **semua** unggahan gambar: aturan validasi (`aturan()`/`aturanOpsional()`), `simpan()` (→ path relatif `uploads/...`), `hapus()`, `relatifkanDatabase()`; profil `latar` (layar acara/hadiah; `hadiah_bg` dihapus R-24) & `kotak` (gambar kotak nama — path di config preset `box.bgImage`, bukan kolom DB; `POST preset/upload-kotak`) |
| `app/Services/ImportPesertaService.php` | import peserta XLSX/XLS/CSV (jenis dari isi berkas), validasi baris = `PesertaModel::aturanForm()`, simpan `insertBatch` per 500 dalam satu transaksi |
| `app/Config/Undian.php` | pengaturan aplikasi (`sessionTimeout`); timpa lewat `.env` `undian.*` |
| `app/Config/Optimize.php` | cache config & FileLocator otomatis untuk web saat `production` (setara `spark optimize`); ubah `.env` di production → `php spark cache:clear` |
| `app/Services/LoginThrottle.php` | batas login gagal (5×/10 menit per IP, cache) — buka kunci: `php spark cache:clear` |
| `app/Models/Traits/AcaraScoped.php` | filter otomatis `acara_id` = acara aktif (find/update/delete/insert); `->semuaAcara()` melewati filter untuk **satu query** saja |
| `app/Helpers/acara_helper.php` | `acara_aktif()`, `acara_aktif_id()`, `set_acara_aktif()`, `pastikan_acara_aktif()`, `filter_acara($builder)` |
| `app/Helpers/upload_helper.php` | `upload_url($path)` — URL lengkap berkas unggahan dari nilai DB (autoload bersama `acara`) |
| `app/Commands/` | `undian:install`, `admin:password`, `undian:reset`, `undian:backup`, `undian:fix-urls` |
| `app/Database/Migrations/` | 13 migrasi idempoten (+ 000014 gambar judul hadiah) (base tables, acara, pembatalan pemenang + index, URL upload relatif, hapus tabel lama D-02, `verified_by`/FK ronde, unique pra-pemenang, `admin.role`, layar publik 000010, format tampil tanpa kode eksternal 000011, latar layar 000012, pembersihan skema K-21 000013); migrasi baru memakai trait `App\Database\InfoSkema` |
| `app/Services/SiaranService.php` | siaran layar publik (`service('siaran')`): token `acara.token_layar`, status `undian_siaran` (menunggu/siap/mengundi/pemenang/batal), `payload()`, `configTampilan()` (opsi tampilan dinormalkan di server); diperbarui `UndianService` (start, draw **setelah commit**, cancel, `lepasKunciPaksa`) |
| `app/Controllers/Tayang.php` · `tayang/layar.php` · `assets/js/undian/tayang.js` | layar publik read-only `GET /tayang/{token}` (+ `/status` JSON, ETag/304, `no-store`), tanpa login/sesi (CSRF `except tayang/*`); 2D mandiri (hanya `stage.js` + GSAP), tidak memakai scene3d/tema |
| `app/Controllers/LayarPublik.php` | aktif/buat ulang/nonaktif token (`POST acara/layar-publik/{id}[/cabut]`), `POST undian/tayang` (aksi `siap`/`buka` dari layar operator) |
| `app/Services/RekapHasilService.php` | `service('rekapHasil')`: export PDF pemenang (**mPDF** — `whitelistStreamWrappers` kosong = tanpa jaringan/berkas, font DejaVu, gambar via `gambarPdf()` data URI yang ditulis **tanpa** `esc()` setelah dicek polanya (mPDF tidak membaca entitas di `src`), kaki halaman `<htmlpagefooter>` `{PAGENO}/{nbpg}`, temp `writable/cache/mpdf`), `kelompokkanPerHadiah()`, `samarkanKontak()`; template `app/Views/pemenang/pdf.php` (CSS sederhana: kelas, tanpa selektor `>`) |
| `app/Services/EksporExcelService.php` | `service('eksporExcel')`: semua export Excel (Pemenang, Peserta, Pra-Pemenang) — `buku()` + `lembar()` (judul, header dibekukan, filter otomatis, belang via conditional formatting, cetak A4); jenis kolom `teks` (kontak/kupon — 0 di depan aman), `angka`, `waktu`/`tanggal` (tanggal Excel asli, jam dinding — jangan `PHPToExcel()` yang menggeser zona waktu); `tanpaJudul` untuk berkas yang diimpor ulang (export peserta) |
| `public/assets/js/judul-hadiah.js` | cek gambar judul hadiah sebelum unggah (cermin `UploadService::JUDUL`/`periksaJudul()`: rasio 1,5:1–10:1 ditolak di luar itu, lebar < 1200 px = peringatan, disarankan 2400×600); kolom `hadiah.judul_gambar_url` (migrasi 000014, profil upload `judul`) menggantikan teks judul di layar |
| `public/assets/js/latar-layar.js` | cek ukuran/rasio latar sebelum unggah (cermin `AcaraModel::ukuranLatarDisarankan()` + `UploadService::periksaLatar()`; pesan identik) |
| `public/assets/js/kartu-hasil.js` | kartu hasil PNG per hadiah digambar di `<canvas>` dari `GET pemenang/hasil/<id>` (tombol `data-kartu-hasil="<url>"`); API `KartuHasil.unduh(url, rasio)` |
| `app/Views/` | halaman admin `extend('layout/admin')`; partial bersama di `layout/` (`admin`, `head_assets`, `flash`) & `navbar/` |
| `public/assets/js/undian/` | layar undian 3D: `scene3d.js` (kotak = node diam `box` + `label`; acak = UV atlas melompat; efek teks), `layar.js` (state `idle → starting → spinning → drawing → revealing → done`, status di panel operator), `stage.js` (`bestGrid()`/`manualGrid()`), `opsi-layar.js` (`UndianOpsi.baca()`: config preset → opsi layar, satu palet bawaan; tema warna dihapus); tahap layar intro → siap → hitung → acak → buka → rayakan (R-16), gladi `?gladi=1`; `scene3d.js` juga latar gambar/gradien, lampu panggung, perayaan 4 sisi (R-20/22/23), `persiapan.js`, `opsi-tampilan.js` (kontrol tampilan bersama Persiapan & Preset, markup `undian/_opsi_tampilan.php`) |
| `app/Models/PresetModel.php` | preset tampilan (global; judul hadiah `typography.titleFont/titleStyle/titleColor/titleScale`, font dari `FONT_JUDUL`; `layout.sizeMode` `rasio` = tinggi = `boxW / boxAspect`; `animation.textLoop`; efek `koin`/`airmancur`/`mega`): `getDefaultConfig()`, `rapikanConfig()` — **semua** config preset yang disimpan lewat sini (hanya kunci `OPSI_UI`), `jadikanDefault()` (satu default), urutan pakai di `UndianService::resolvePreset()`; jenis aturan `hex` & `upload:<folder>`; `tanpaKunciLama()` (buang `scene.theme`, `autoGrid` → `gridCols` 0) & `NILAI_LAMA` dipanggil di `rapikanConfig()` |
| `resources/midone/` | sumber CSS admin (turunan Midone; Tailwind 4 lewat `@tailwindcss/postcss`, Node 22+: tema `@theme` di `src/css/tailwind/theme.css`, warna `:root` di `src/css/base/_tema.css`, `@source`/`@plugin` di `src/css/app.css`, perilaku v3 di `compat-v3*.css`) + skrip salin vendor |
| `resources/shadcnstudio/` | sumber blok/komponen/tema Shadcn Studio untuk rewrite React; jangan di-import runtime |
| `.cursor/skills/` | skill proyek: `deslop-ui`, `bahasa-indonesia-plain`, `rewrite-laravel-react` |
| `docs/rewrite/` | rencana rewrite Laravel + React dan katalog UI |
| `deploy/laragon/` | `install.bat`, `update.bat`, `menu.bat` |
| `public/assets/sounds/*.mp3` | suara layar; nama file dirangkai di `layar.js` (`CFG.sounds + n + '.mp3'`) — grep nama file tidak akan menemukannya |
| `public/uploads/` | unggahan runtime (hadiah, template, avatar); isi lama dari server asal **sengaja tetap di-commit** — jangan dihapus (keputusan pengguna, K-03b) |
| `public/assets/js/csrf.js` | menambah header `X-CSRF-TOKEN` ke setiap `fetch()` non-GET dan `X-Requested-With` ke semua `fetch()` se-origin; jawaban 401 `sesiHabis` → toast lalu ke `/login` (dimuat `layout/head_assets`) |
| `app/Filters/ResponsAjax.php` · `CsrfAplikasi.php` | permintaan AJAX/JSON yang ditolak `auth`/`csrf` menerima JSON `{success:false, message, sesiHabis, login}` — 401 sesi habis, 403 token tidak berlaku — bukan redirect 302 |
| `tests/unit`, `tests/feature`, `tests/database` | PHPUnit (DB test butuh MySQL, lihat *Perintah*); feature test HTTP alur admin di `tests/database/AlurAdminTest.php`; test DB panggil `$this->butuhMysql()` (`tests/_support/ButuhMysql.php`) |
| `.github/workflows/ci.yml` | CI: `php -l`, `composer audit`, `composer cs`, PHPUnit + MySQL 8.4 (PHP 8.2/8.3), `public/assets` harus sama dengan hasil `npm run build` (Node 26, Ubuntu 26.04) |
| `renovate.json` · `.github/workflows/renovate.yml` | Renovate memperbarui dependensi Composer, npm/pnpm, Docker, dan GitHub Actions |
| `CHANGELOG.md` | riwayat perubahan — PR yang mengubah perilaku menambah baris di *Belum dirilis* |

## Aturan domain (jangan dilanggar)

1. **Server yang menentukan pemenang.** Browser hanya menerima sampel nama untuk animasi;
   hasil diambil sekali lewat `POST /undian/stop` dan disimpan dalam satu transaksi.
2. **Data acara terikat `acara_id`**: tabel `peserta`, `hadiah`, `ronde`, `pra_pemenang`, `pemenang`
   (modelnya memakai `AcaraScoped`; query builder manual wajib `filter_acara()`).
   Data master **global** (tanpa `acara_id`): `brands`, `hadiah_templates`, `presets`
   (+ `preset_assets`, `preset_usage`), `admin`, `audit_log`.
3. **Lock undian per acara** (`undian_lock`), token 128-bit di sesi; `stop`/`release-lock`
   wajib membawa token yang sama.
4. **Layar undian & panel admin harus jalan tanpa internet.** Jangan tambah CDN, Google Fonts,
   atau request eksternal. Library baru → `resources/midone/package.json` (versi dipin) +
   `scripts/copy-vendor.mjs` → `public/assets/vendor/` (termasuk `babylon/`, `gsap/`, `howler/` layar undian).
5. Tata letak layar memakai unit panggung (rasio acara), bukan piksel layar.
6. **CSRF aktif global** (mode sesi, token tetap per sesi). Form POST wajib `csrf_field()`;
   `fetch()` di halaman ber-layout dapat header token otomatis dari `csrf.js`. `XMLHttpRequest`/
   `sendBeacon` & halaman di luar layout (layar undian) → kirim `csrf_token()`/`csrf_hash()` sendiri.
   Jangan cek `csrf_test_name` di controller — filter membuang token dari POST setelah verifikasi.
   Route yang mengubah data **tidak boleh** `GET`.
7. **Upload gambar hanya lewat `UploadService`.** Jangan pakai `permit_empty`/`if_exist` untuk
   field berkas — keduanya membaca POST, bukan `$_FILES`, sehingga seluruh aturan berkas terlewati.
   DB menyimpan **path relatif** (`uploads/hadiah/x.jpg`); tampilkan selalu lewat `upload_url()`
   (view, JSON, layar) — jangan `base_url()` saat menyimpan, jangan echo kolom `*_url` mentah.
   Latar layar (acara & hadiah) lewat `aturanLatar()` + profil `latar` dengan acara tujuan; urutan pakai
   latar hadiah → latar acara → gradien (`AcaraModel::latarLayar()`, K-19).
8. **Unduhan (export Excel/PDF; export CSV dihapus) lewat Response**: `return $this->unduhSpreadsheet($ss, $nama)` (XLSX, lembar dari `service('eksporExcel')`) /
   `return $this->unduhPdf(service('rekapHasil')->pdf($html), $nama)` (`BaseController`). Jangan `header()` + `exit`.
   Gambar di HTML PDF = data URI dari `gambarPdf()` (bukan URL). Dokumen cetak/tempel menyamarkan kontak (`samarkanKontak()`).
9. **Pra-pemenang lewat `PraPemenangModel::tambah()`** (null = sudah ada; unique `peserta+hadiah+ronde`).
   `verified_by`/`dibatalkan_by` = `admin.id` (int). Peran admin: `admin.role` ∈ `AdminModel::ROLES`, di sesi `session('role')`.
   SQL migrasi harus jalan di MySQL 8.4 **dan** MariaDB — hindari self-join `<=>` untuk mencari baris kembar (MySQL 8.4 melewatkan baris).
10. **Layar publik `/tayang/{token}` hanya GET & read-only**, tanpa sesi; token acak per acara (bukan id), salah → 404.
   Siaran hanya memuat data yang juga tampil di layar operator: pemenang masuk `undian_siaran` **setelah** `draw()` commit
   dan dikirim hanya yang sudah dibuka (`aksi=buka`). Layar operator (termasuk rombakan Batch R) wajib memanggil
   `siarkan({aksi:'siap'})` saat layar hadiah dibuka dan `siarkan({aksi:'buka', dibuka:n})` tiap pemenang ke-n tampil
   (juga stop otomatis R-18); pratinjau/gladi tidak menyiarkan. Polling, bukan SSE (`spark serve`/PHP-FPM menahan worker per koneksi).
11. **Pemenang aktif tidak pernah dihapus**; hanya yang `dibatalkan = 1` boleh dihapus permanen (`Pemenang::hapus`/`hapusDibatalkan`/
   bulk `hapus`), dengan salinan baris di `audit_log`. Kolom `peserta.external_code` sudah dihapus (R-02, K-21, migrasi 000013).
   `pra_pemenang.ronde_id` NULL = berlaku di **semua** ronde → FK ke `ronde` sengaja CASCADE (bukan SET NULL). Nilai config preset yang dihapus dipetakan lewat `PresetModel::NILAI_LAMA`.
12. **Gladi tidak pernah menulis** `pemenang`/lock/kuota/siaran: `UndianService::gladi()` memakai `pilihPemenang()` yang sama dengan
   `draw()` tetapi tanpa INSERT/lock/`SiaranService` (hanya audit `UNDIAN_GLADI`). Logika pemilihan pemenang hanya di `pilihPemenang()`.

## Aturan UI panel admin

Semua halaman admin memakai layout bersama `app/Views/layout/admin.php` (navbar, breadcrumb,
flash, footer, toast). Kerangka halaman baru:

```php
<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'peserta') ?>                 // kunci menu aktif
<?php $this->setVar('libs', ['sweetalert2']) ?>                 // opsional: jquery, select2, sweetalert2, flatpickr, alpine, gsap
<?php $this->setVar('breadcrumb', [['label' => 'Dashboard', 'url' => base_url('dashboard')], ['label' => 'Peserta', 'url' => null]]) ?>

<?= $this->section('styles') ?> … <?= $this->endSection() ?>   // opsional, masuk <head>
<?= $this->section('content') ?>
<div class="page-header">
    <div><h2 class="page-title">Judul</h2><p class="page-subtitle">Keterangan</p></div>
    <div class="page-actions"><a class="btn btn-primary" …>Aksi</a></div>
</div>
<div class="box"> <div class="box-header">…</div> <div class="box-body">…</div> </div>
<?= $this->endSection() ?>
<?= $this->section('scripts') ?> <script>…</script> <?= $this->endSection() ?>
```

- **Jangan** menulis `<html>`, navbar, footer, atau blok flash sendiri — layout sudah
  menampilkan flash `success`/`error`/`warning`/`info`/`errors` dan `toast`.
- Komponen (didefinisikan di `resources/midone/src/css/components/ui.css`):
  `.box` `.box-header` `.box-body` `.section-title` · `.btn` + `btn-primary|secondary|success|warning|pending|danger|light|outline-primary|outline-secondary|outline-danger`, `btn-sm|lg` ·
  `.form-label` `.form-control` `.form-select` `.form-check` `.form-switch` `.form-help` `.form-error` `.form-actions` `.upload-zone` ·
  `.table` `.table-hover` `.table-wrap` · `.badge` + `badge-primary|secondary|success|warning|pending|danger` ·
  `.alert` + `alert-primary|success|warning|danger|info` · `.report-box` (+ `__icon|__value|__label`) ·
  `.empty-state` · `.modal-backdrop` `.modal-box` `.modal-header|body|footer` · `.action-link`.
- Warna: `primary`, `theme-1/2`, `success`, `warning`, `pending`, `danger`, `info`; netral pakai
  `slate-*` (bukan `gray-*`). Hindari gradien ungu/indigo lama.
- Notifikasi JS: `showToast(pesan, 'success'|'error'|'warning'|'info')` (global dari `admin.js`).
- **Jangan** `alert()`/`confirm()`/`prompt()` bawaan browser. Pakai `await konfirmasi(pesan, { judul, tombol, bahaya })`
  (→ boolean) dan `await mintaTeks(judul, { pesan, placeholder, wajib })` (→ string, `null` = batal) dari `admin.js`;
  keduanya SweetAlert2 → tambahkan `'sweetalert2'` ke `$libs` halaman.
- Controller: inisialisasi di `initController()` (panggil `parent::initController()` dulu) dengan `model(X::class)`
  / `service('…')`; koneksi DB = `$this->db` (`BaseController`), jangan `\Config\Database::connect()` per method.
- Jangan pakai `document.querySelector('form')` — navbar berisi form pemilih acara; beri `id` pada form.
- Taruh `<?= csrf_field() ?>` di akhir form yang memakai `space-y-*`. AJAX: cukup `fetch()` biasa
  (token otomatis); untuk `FormData`/XHR manual pakai `csrf.name`/`csrf.hash` (global dari `csrf.js`).
- Form berbagi markup tambah/edit → partial `_form.php` (contoh: `brand/_form.php`).
- **Setelah menambah/mengubah kelas Tailwind di view atau JS: `cd resources/midone && npm run build:css`**
  lalu commit `public/assets/css/admin.css`. Tanpa build, kelas baru tidak berlaku.
  Kelas yang dirangkai dinamis (`` `bg-${x}-100` ``) → daftarkan lengkap dengan
  `@source inline("bg-red-100 bg-lime-100")` di `resources/midone/src/css/app.css` (pengganti `safelist`).
- Tailwind 4: pakai nama kelas v4 — `shadow-xs` (dulu `shadow-sm`), `shadow-sm` (dulu `shadow`),
  `rounded-xs`/`rounded-sm` (dulu `rounded-sm`/`rounded`), `outline-hidden` (dulu `outline-none`),
  `bg-linear-to-*` (dulu `bg-gradient-to-*`), `ring-3` (dulu `ring`). Di CSS sumber jangan pakai
  `@layer` (CSS vendor & `<style>` view akan selalu menang), `@apply` hanya untuk utilitas. Browser minimum
  Chrome/Edge 111, Safari 16.4, Firefox 128.
- Escape semua output (`esc()`, konteks `'attr'`/`'js'` bila perlu); jangan echo flashdata/input mentah.
  Di JS: data dari server yang masuk `innerHTML`/template literal **wajib** `escHtml()` (global `admin.js`), atau pakai
  `textContent`; judul SweetAlert2 lewat `titleText` (opsi `title` dirender sebagai HTML).
- Ikon: Font Awesome 6 (lokal). Font: Inter lokal (`public/assets/fonts/fonts.css`).
- Halaman di luar layout: `auth/login.php` (layout login sendiri), `undian/layar.php` &
  `acara/uji_layar.php` (layar panggung penuh).

## Perintah

```bash
composer install                     # (pakai --no-dev bila hanya menjalankan app; lock diresolusi untuk PHP 8.2 lewat config.platform)
php spark undian:install --demo      # DB + migrasi + admin + data contoh
php spark serve                      # dev server http://localhost:8080
composer test                        # PHPUnit (butuh dev deps: composer install tanpa --no-dev)
composer cs-fix                      # rapikan gaya kode (php-cs-fixer, CodeIgniter4 standard; `composer cs` = cek saja)
# Test DB (tests/database) di-skip (dengan pesan) kecuali koneksi MySQL diberikan;
# UNDIAN_TEST_DB_WAJIB=1 → skip jadi gagal (CI memakainya):
env database.tests.DBDriver=MySQLi database.tests.hostname=localhost database.tests.database=tests \
    database.tests.username=tests_user database.tests.password= database.tests.DBPrefix= \
    UNDIAN_TEST_DB_WAJIB=1 vendor/bin/phpunit
cd resources/midone && npm ci && npm run build   # CSS admin + vendor lokal (Node 22+)
```

Dokumen: [01 Analisis](docs/perombakan/01-ANALISIS.md) ·
[02 Desain](docs/perombakan/02-DESAIN-PEROMBAKAN.md) ·
[03 Deploy Laragon](docs/perombakan/03-DEPLOY-LARAGON.md) ·
[04 UI Midone + audit template](docs/perombakan/04-UI-MIDONE.md) ·
[05 Rencana perubahan layar (Batch R)](docs/perombakan/05-RENCANA-PERUBAHAN-LAYAR.md) ·
[Daftar periksa UAT](docs/UAT.md) ·
[Tahapan perbaikan](docs/TAHAPAN_PERBAIKAN.md) (daftar temuan `B-/S-/O-/D-` & keputusan `K-`).

## Cara kerja (alur PR)

1. Ambil butir dari [`PROGRESS.md`](PROGRESS.md) — semua tahap (0–8), backlog, dan Batch R selesai; UAT di Laragon lulus
   2026-10-09. Pekerjaan baru: permintaan pengguna → tambahkan dulu ke `PROGRESS.md` (bagian baru) sebelum dikerjakan.
2. Periksa kodenya dulu; status di dokumen bisa tertinggal dari kode.
3. Kerjakan di branch fitur, PR ke `main`. Pesan commit berbahasa Indonesia (`feat:`, `fix:`,
   `docs:`, `chore:`).
4. Di PR yang sama: centang butir di `PROGRESS.md`, tambah baris *Riwayat*, tambah baris di
   `CHANGELOG.md` (*Belum dirilis*), dan perbarui bagian *Status* di bawah bila ada perubahan arsitektur/aturan.
5. Uji minimal: `vendor/bin/phpunit` (lengkap dengan MySQL bila menyentuh controller/model/DB), `php -l`
   berkas yang diubah, `composer cs`; untuk UI cek halaman di 1440 px & 390 px tanpa request eksternal dan
   tanpa error JS. CI (GitHub Actions) harus hijau sebelum merge.

## Status & riwayat (terbaru di atas)

- **2026-12-28 — Bahan rewrite Laravel + React**: skill `deslop-ui` & `bahasa-indonesia-plain`, sumber
  Shadcn Studio di `resources/shadcnstudio/`, rencana [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md).
  Aplikasi CI4 belum diubah. Remote git: `arumiworks/undian`.
- **2026-10-09 — Layar, judul hadiah, efek & export (permintaan pengguna)**: header hadiah tanpa latar kaca, gambar 80 % & turun
  `--header-turun` (area kotak ikut turun, `cardArea()`); judul: font (9 font lokal, 5 baru @fontsource OFL), warna polos/gradien,
  skala, atau **gambar judul per hadiah** (`hadiah.judul_gambar_url`, migrasi 000014, endpoint `hadiah/upload-judul`/`hapus-judul`);
  mode kotak `rasio` (lebar & tinggi terkunci, `boxAspect` 1–6); `animation.textLoop` (denyut/kilau/melayang/pendar, `tickUlang()`);
  efek Babylon baru: koin emas 3D (SPS + `DirectionalLight` khusus), air mancur `GPUParticleSystem` (cadangan CPU), cincin cahaya,
  `mega` = semua (`pakaiEfek()`). Admin selebar layar, login 2 kolom grid (bukan lapisan fixed), tombol ganda dashboard dihapus,
  logo = ikon apple Font Awesome (`assets/logo/logo.svg` + `logo.png`/`favicon.ico` hasil render). Export: CSV dihapus, PDF dompdf → **mPDF**
  (GPL — lihat `THIRD_PARTY_NOTICES.md`), Excel lewat `EksporExcelService`; menu export tidak lagi `href="#"`; filter pra-pemenang `__belum__`.
- **2026-10-09 — Rilis 1.0.0 & perapian dokumen setelah UAT** (PR #24, #25): catatan "menunggu uji"/"ikut UAT" di `PROGRESS.md`,
  `docs/TAHAPAN_PERBAIKAN.md` §6 (Tahap 1/2/8 dicentang) dan Dokumen 4 disamakan dengan hasil UAT 2026-10-09.
  Rilis 1.0.0: `CHANGELOG.md` → `[1.0.0] — 2026-10-09` (#24), tag `v1.0.0` di `1477434` dibuat pengguna (sesi Claude tidak bisa push tag); rilis berikutnya memindahkan *Belum dirilis* ke versi baru + tag `vX.Y.Z`.
- **2026-10-09 — Pembersihan skema setelah UAT** (PR #22): migrasi 000013 menghapus `peserta.external_code` (K-21; nilai lama
  dibackup ke `writable/backups/k21-external-code-*.json` + mysqldump `update.bat`), FK `pemenang.dibatalkan_by → admin`
  (SET NULL) dan `pra_pemenang.ronde_id → ronde` (CASCADE — NULL berarti semua ronde; baris yatim dibackup lalu dihapus).
  UAT ulang A–J di Laragon setelah `update.bat`: semua OK (PR #23).
- **2026-10-09 — UAT lulus** (PR #21): pengguna menjalankan `docs/UAT.md` di Laragon — semua pemeriksaan OK; keputusan
  K-19…K-27 (Dokumen 5 §8) disetujui. Tahap 1 & 8 ditutup; semua butir `PROGRESS.md` selesai.
- **2026-10-09 — Sesi habis pada AJAX** (PR #20): AuthFilter & filter `csrf` (`CsrfAplikasi`) menjawab AJAX/JSON dengan 401
  `sesiHabis` / 403 JSON (`ResponsAjax`), halaman biasa tetap redirect ke login. `csrf.js` menandai semua `fetch()` se-origin
  (`X-Requested-With`) dan mengarahkan ke login saat `sesiHabis`. Layar undian **tidak** pindah halaman (tampil di depan penonton):
  pesan "login ulang di tab lain", plus `jagaSesi()` GET `undian/status` tiap 5 menit selama layar terbuka.
- **2026-10-09 — Batch R alur & visual (R-C, R-D visual)** (PR #19): `layar.js` tahap intro → siap (GSAP FLIP judul) → hitung mundur
  (`POST start` di awal) → acak → buka → rayakan; stop otomatis `O` (`animation.stopMode`/`autoStopDelay`), `sound.tickUlang`; gladi
  `POST undian/gladi` (`UndianService::gladi()` + `pilihPemenang()` bersama `draw()`). `scene3d.js`: "?" di bidang `tanya` (tanpa glow);
  latar `UndianScene3D.muatLatar(CFG.latar)` → `gambarLatar()`; lampu `buildSinar()` (z di belakang kotak, `toWorldAt()`); perayaan
  `confetti()`/`fireworksShow()`/`semburanSisi()`, jumlah adaptif `faktorPartikel()` + `scene.statFps`, jam efek `tEfek` (dt ≤ 0,1 s).
  Sistem partikel efek dibuang lewat `buangSetelahSelesai()` — **jangan** `disposeOnStop` (ikut membuang `sparkleTex` bersama).
- **2026-10-09 — Batch R tampilan dasar (R-B)** (PR #18): kotak nama = node diam `box` (latar polos/gambar, satu tekstur) + `label`
  (teks); mengacak = UV atlas melompat, pemenang tanpa flip dengan efek teks (glow hanya untuk label); ukuran kotak dalam unit
  panggung (`layout.sizeMode/boxW/boxH/gapX/gapY`, `UndianStage.manualGrid`); status hanya di panel operator; siaran layar publik
  tanpa teks kedua; `tema.js` → `opsi-layar.js`. Test upload: CI 4.7 membaca berkas dari `service('superglobals')->setFilesArray()`,
  dan `simpan()` perlu tiruan (`move_uploaded_file` tidak jalan di CLI).
- **2026-10-09 — Batch R PR R-A** (PR #18): hapus permanen pemenang batal (satuan/massal/semua per filter, audit `salinan`, K-20);
  kode eksternal peserta dihapus dari UI/import/export/pencarian/format tampil (kolom DB tetap, K-21) — import memetakan kolom dari
  judul (`ImportPesertaService::JUDUL_KOLOM`, tanpa judul dikenal = urutan A/B/C); `PresetModel::NILAI_LAMA` (`external`→`nama`) +
  migrasi 000011; uji layar tanpa keterangan & tombol F (K-22). Ikut diperbaiki: XSS tersimpan di modal verifikasi & judul dialog
  (`escHtml()`, `titleText`). Di test: jangan beri helper nama `post()`/`get()` — menimpa `FeatureTestTrait`.
- **2026-10-09 — Latar layar (Batch R, R-D server)** (PR #17): `acara.bg_layar_url` (migrasi 000012, ikut `KOLOM_DB`); latar =
  latar hadiah → latar acara → gradien (K-19), dikirim sebagai `UNDIAN.latar` & payload layar publik `latar`; profil upload `latar`
  (50 MB, 16384 px, `simpan()` menerima lebar target); aturan `rasio_layar` (`aturanLatar()`): rasio > 3 % ditolak dengan saran
  ukuran, di bawah minimal → flash `warning`. Test upload HTTP: timpa `is_uploaded_file`/`move_uploaded_file` di namespace
  `CodeIgniter\HTTP\Files` + `service('superglobals')->setFilesArray()` (lihat `LatarLayarTest`).
- **2026-10-08 — Layar publik read-only** (PR #16, backlog): `/tayang/{token}` tanpa login untuk layar kedua; `SiaranService` +
  tabel `undian_siaran` + `acara.token_layar` (migrasi 000010); polling + ETag/304 (bukan SSE); CSRF dikecualikan `tayang/*`
  agar polling tidak membuat sesi; kotak kendali di Persiapan Undian; akses LAN di Dokumen 3 §7.5.
- **2026-10-08 — Migrasi Tailwind 4** (PR #16, backlog): Tailwind CSS 4.3.3 lewat `@tailwindcss/postcss` + `postcss-cli` 12
  (Node 22+); `tailwind.config.js` → `@theme` di `src/css/tailwind/theme.css` (palet hex v3 agar warna identik); tanpa
  cascade layer; `compat-v3*.css` mempertahankan perilaku v3 (border, placeholder, ring, `space-*`, `divide-*`). Kelas v4
  berganti nama di 19 view. `npm audit` (termasuk dev) 0. Diuji piksel 30 halaman × 1440/390 px terhadap build v3.
- **2026-10-08 — Export PDF & kartu hasil PNG** (PR #16, backlog): `Pemenang::exportPdf()` (dompdf 3, per hadiah,
  kontak disamarkan, `?kontak=1`), `Pemenang::hasilHadiah()` JSON + `kartu-hasil.js`, `BaseController::unduhPdf()`.
  `acara_aktif()` punya cache statis per proses yang bisa basi di test → kop dokumen membaca acara dari DB.
  Perbaikan migrasi D-05 di MySQL 8.4 (PR #15 sudah merge tanpa perbaikan ini).
- **2026-10-08 — Skema D-02/D-04/D-05/D-06** (PR #15): migrasi 000005–000008; FK ronde & `verified_by`
  ON DELETE SET NULL (hapus acara men-CASCADE ronde+pemenang tanpa urutan pasti).
  Worktree: jangan symlink `vendor/` — classmap Composer memakai realpath sehingga kelas `App\…` dimuat dari checkout asal.
- **2026-10-08 — Modul Preset** (PR #13, backlog): halaman `/preset` (CRUD, pratinjau layar dengan hadiah
  contoh lewat `undian/layar` + `preview => true`, duplikat, default tunggal); preset per hadiah di form
  hadiah; kontrol tampilan bersama Persiapan/Preset; config preset disaring `PresetModel::rapikanConfig()`.
  Test DB yang memakai CSRF wajib `Services::resetSingle('security')` di `setUp()` (hash CSRF ditahan service).
- **2026-10-08 — Tahap 8 bagian otomatis** (PR #12): feature test HTTP `AlurAdminTest` (login, 18 halaman,
  CRUD peserta/hadiah/ronde, isolasi acara, alur undian start → stop → batal → undi ulang → export, lock);
  test DB tidak lagi di-skip diam-diam (`ButuhMysql`, `UNDIAN_TEST_DB_WAJIB=1` di CI); CI GitHub Actions
  (lint, audit, cs, PHPUnit + MySQL 8.4, cek aset ter-build); `CHANGELOG.md`. Service bersama
  (`loginThrottle`, `security`) memegang dependensi saat dibuat → di test, `Services::resetSingle()` setelah
  `injectMock()`. Sisa Tahap 8: UAT di Laragon.
- **2026-10-08 — Tahap 7 Optimasi** (PR #11): import `insertBatch` per 500 dalam transaksi + kupon di
  memori (O-03); `Pemenang::bulkAction` 3 query tetap, batal massal mengisi kolom pembatalan (O-02);
  controller `initController()` + `model()` + `$this->db`, service di `Config\Services`, `semuaAcara()`
  satu query (O-01). `alert/confirm/prompt` → `showToast`/`konfirmasi`/`mintaTeks` (SweetAlert2).
  Babylon/GSAP/Howler lewat `package.json` (`vendor/gsap/`, `vendor/howler/`). Cache config production
  otomatis (`Config\Optimize`), deploy `composer --no-dev --optimize-autoloader`, panduan OPcache.
  `composer cs-fix` = php-cs-fixer CodeIgniter4 (risky mati), kode dirapikan.
- **2026-10-08 — Tahap 5 Bug CRUD** (PR #10): `ImportPesertaService` (XLS terbaca, CSV `;`, validasi
  baris sama dengan form, kupon kembar dalam berkas; catatan template tidak lagi ikut terimpor; kupon
  `RCK-XXXXX` kini lolos validasi form). Bulk delete peserta & hadiah melewati yang sudah menang +
  hapus berkas + audit. Export lewat `unduhSpreadsheet()`. Path upload relatif + `upload_url()` +
  migrasi `UrlUploadRelatif`; `undian:fix-urls` kini mengubah URL absolut → relatif. Timeout sesi dari
  `Config\Undian`. Query di view `hadiah/edit` & `hadiahtemplate/edit` pindah ke controller.
- **2026-10-08 — Tahap 6 Pengamanan** (PR #9): filter `csrf` (mode `session`, tanpa regenerate per
  request) & `secureheaders` aktif global; `csrf.js` + meta token di layout; cek palsu
  `csrf_test_name` di `Pemenang` dihapus. Login: `session()->regenerate(true)`, token CSRF baru,
  `LoginThrottle`. Logout hanya `POST`. `UploadService` menggantikan kode upload di Hadiah,
  HadiahTemplate, Peserta — validasi berkas opsional yang selama ini terlewati (`permit_empty`) kini
  berlaku. Pesan CSRF bahasa Indonesia di `app/Language/id/Security.php`. `admin.css` di-build ulang
  (kelas dari berkas yang dihapus PR #7 ikut hilang).
- **2026-10-08 — Lisensi** (PR #8): `LICENSE` diganti proprietary (sebelumnya MIT bawaan appstarter),
  `composer.json` `"license": "proprietary"`, `THIRD_PARTY_NOTICES.md` (catatan: GSAP memakai
  *GSAP Standard License*, bukan MIT). Berkas lama `public/uploads/` diputuskan tetap disimpan.
- **2026-10-08 — Pembersihan repo** (PR #7): hapus berkas tak terpakai (controller `Home` &
  `Preset`, `welcome_message`, `tokenHelper`, `Dashboard::lihatRingkasan`, `custom.css`, vendor
  `confetti`/`howler.spatial`, `docs/catatan-desain/`, test contoh bawaan CI); `CLAUDE.md` &
  `PROGRESS.md` dikoreksi (tabel global vs per acara, vendor manual, S-05/S-06 ternyata selesai).
- **2026-10-08 — Checklist tahap** (PR #6): `PROGRESS.md` dibuat dari pemeriksaan kode langsung;
  `docs/TAHAPAN_PERBAIKAN.md` §6 kini merujuk ke sana.
- **2026-10-08 — Penyeragaman halaman** (PR #5). Semua halaman admin (dashboard, acara, peserta, hadiah,
  ronde, pra-pemenang, pemenang, brand, template hadiah, persiapan undian) memakai layout bersama
  & komponen Midone; navbar lama di brand/template dihapus (keduanya kini di menu akun → Data
  master). Ikut diperbaiki: form hadiah tanpa template gagal simpan (`template_id` kosong),
  upload gambar di edit hadiah 404, validasi klien yang menempel ke form navbar, dashboard tanpa
  gambar, tanggal "01/01/1970".
- **2026-10-08 — UI Midone** (PR #4). Panel admin pindah dari Tailwind Play CDN ke build lokal bertema
  Midone Enigma: navbar top-bar/top-menu, menu mobile geser, footer ringkas, login baru; semua
  CDN (Tailwind, Google Fonts, Font Awesome, SweetAlert2, jQuery, Select2, Flatpickr, Alpine)
  diganti aset lokal berversi pin. Template Midone diaudit — data/API key pihak ketiga, font
  eksternal, dependensi rawan, dan konten demo **tidak** dibawa (Dokumen 4). Template asli
  (877 halaman demo, .xd) tidak disimpan di repo.
- **2026-10-08 — Perombakan multi-acara** (PR #3): tabel `acara`, rasio layar, layar undian 3D
  Babylon.js, halaman persiapan, perintah `spark`, deploy Laragon.
- **Tahap 1–2** (PR #2): environment Laragon + Nginx, CodeIgniter 4.7.4 via Composer.
- **Tahap 0** (PR #1): baseline skema, `.gitignore`, rencana tahapan.

## Pekerjaan lanjutan yang diketahui

Daftar lengkap & status per butir: [`PROGRESS.md`](PROGRESS.md). Yang paling penting:

- Rewrite L: scaffold Laravel 13 + React 19 belum dimulai. Keputusan terbuka ada di
  [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md). Aplikasi CI4 tetap yang dipakai acara.
- UAT di Laragon lulus 2026-10-09 (semua pemeriksaan [`docs/UAT.md`](docs/UAT.md) OK); ulangi
  daftar periksa itu sebelum acara besar atau setelah pembaruan.
