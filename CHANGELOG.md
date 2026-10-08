# Changelog

Semua perubahan penting Sistem Undian dicatat di sini. Format mengikuti
[Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/); belum ada rilis bertag, jadi
entri dikelompokkan per tanggal & PR. Rincian butir (`B-`, `S-`, `O-`, `D-`, `K-`) ada di
[`docs/TAHAPAN_PERBAIKAN.md`](docs/TAHAPAN_PERBAIKAN.md) dan checklist di [`PROGRESS.md`](PROGRESS.md).

Setiap PR yang mengubah perilaku aplikasi menambah baris di bagian **Belum dirilis**.

## [Belum dirilis]

### Ditambahkan
- **Modul Preset Tampilan** (`/preset`, menu akun → Data master): daftar preset dengan warna tema &
  jumlah pemakaian (hadiah, acara, kali mengundi), tambah/edit dengan pratinjau layar 3D langsung
  (hadiah contoh, rasio layar acara aktif), duplikat, jadikan/lepas default (selalu hanya satu),
  hapus (hadiah/acara pemakainya kembali otomatis). Audit `TAMBAH_/EDIT_/HAPUS_/DUPLIKAT_PRESET`,
  `DEFAULT_PRESET`, `LEPAS_DEFAULT_PRESET`.
- Pilihan **preset tampilan per hadiah** di form tambah/edit hadiah (kolom `hadiah.preset_id` sudah ada,
  tetapi tidak punya isian).
- Pengaturan **volume suara** di kontrol tampilan (Persiapan Undian & form Preset).
- CI GitHub Actions (`.github/workflows/ci.yml`): `php -l`, `composer audit`, `composer cs`,
  PHPUnit dengan MySQL 8.4 di PHP 8.2 & 8.3, build CSS + vendor lokal harus sama dengan yang
  di-commit, `npm audit` dependensi runtime.
- Feature test `tests/database/AlurAdminTest.php` lewat HTTP (route → filter → controller → DB):
  login gagal/berhasil, 18 halaman admin terbuka, CRUD peserta/hadiah/ronde, isolasi acara, alur
  undian persiapan → start → stop → batal → undi ulang → export, kunci undian per acara.
- `Tests\Support\ButuhMysql`: test DB yang di-skip kini menampilkan cara menjalankannya;
  env `UNDIAN_TEST_DB_WAJIB=1` mengubah skip menjadi gagal (dipakai CI).
- `CHANGELOG.md` ini.

### Diubah
- Kontrol tampilan Persiapan Undian & form Preset memakai komponen bersama
  (`undian/_opsi_tampilan.php` + `assets/js/undian/opsi-tampilan.js`); kelas `.pick`, `.swatch`,
  `.preview-frame` pindah ke `ui.css`.
- Config preset yang disimpan (form Preset & "Simpan sebagai preset") disaring di server lewat
  `PresetModel::rapikanConfig()` — hanya opsi UI yang sah (`PresetModel::OPSI_UI`); nama preset unik.

### Diperbaiki
- Menyimpan form edit hadiah selalu mengosongkan `hadiah.preset_id` (controller membaca isian yang
  tidak ada di form) — preset per hadiah tidak pernah bisa bertahan.
- "Simpan sebagai preset" di Persiapan kini memakai preset dasar yang dipilih dari server, bukan
  salinan config di browser.
- Test `PemenangBulkTest` & `PesertaCrudTest` gagal pada sebagian urutan acak (`--order-by=random`)
  karena service `security` bersama masih memegang hash CSRF dari test login — kini dibuat ulang per test.
  Dua assertion juga bergantung pada urutan baris tanpa `ORDER BY` (gagal di MySQL 8.4 CI) — kini `orderBy('id')`.
- `composer install` gagal di PHP 8.2 (padahal `composer.json` mensyaratkan `^8.2`): lock memuat
  `maennchen/zipstream-php` 3.2.2 yang butuh PHP 8.3. Kini `config.platform.php = 8.2.0` sehingga lock
  diresolusi untuk PHP 8.2 (zipstream 3.1.2) — ditemukan CI.
- Test `KeamananTest` bisa gagal bila test lain lebih dulu membuat service `loginThrottle`
  (memegang cache lama) — service kini dibuat ulang per test.

## 2026-10-08 — Tahap 7 Optimasi ([#11](https://github.com/arumiforge/undian/pull/11))

### Diubah
- Import peserta `insertBatch` per 500 baris dalam satu transaksi; kupon dibuat di memori (O-03).
- `Pemenang::bulkAction` memakai 3 query tetap; batal massal mengisi kolom pembatalan (O-02).
- Controller memakai `initController()` + `model()` + `$this->db`; service lewat `Config\Services` (O-01).
- `alert/confirm/prompt` bawaan browser → `showToast()`, `konfirmasi()`, `mintaTeks()` (SweetAlert2).
- Babylon.js, GSAP, Howler dikelola lewat `package.json` (`public/assets/vendor/`).
- Cache config & FileLocator otomatis di production (`Config\Optimize`); deploy
  `composer --no-dev --optimize-autoloader`; panduan OPcache.
- `composer cs`/`cs-fix` = php-cs-fixer dengan CodeIgniter4 coding standard.

## 2026-10-08 — Tahap 5 Bug CRUD ([#10](https://github.com/arumiforge/undian/pull/10))

### Diperbaiki
- Import peserta XLS/CSV (titik koma, encoding), validasi baris = form, kupon kembar di berkas;
  catatan template tidak lagi ikut terimpor; kupon `RCK-XXXXX` lolos validasi form (B-21).
- Hapus massal peserta & hadiah melewati yang sudah menang, menghapus berkas, dicatat di audit (B-22).
- Export lewat `Response` (`unduhSpreadsheet()`), header keamanan ikut terkirim (B-23).
- Path upload relatif + helper `upload_url()` + migrasi `UrlUploadRelatif`; `undian:fix-urls` (B-24).
- Timeout sesi dari `Config\Undian::$sessionTimeout` (B-27).

## 2026-10-08 — Tahap 6 Pengamanan ([#9](https://github.com/arumiforge/undian/pull/9))

### Keamanan
- CSRF global (mode sesi) + `csrf.js`; filter `secureheaders` aktif.
- Login: regenerate sesi & token CSRF, `LoginThrottle` (5 gagal / 10 menit per IP).
- Logout hanya `POST`.
- `UploadService` untuk semua unggahan — validasi berkas opsional yang selama ini terlewati
  (`permit_empty`) kini berlaku.

## 2026-10-08 — Lisensi ([#8](https://github.com/arumiforge/undian/pull/8))

### Diubah
- `LICENSE` proprietary; `THIRD_PARTY_NOTICES.md` untuk pustaka & template.

## 2026-10-08 — Pembersihan repo ([#7](https://github.com/arumiforge/undian/pull/7)) & checklist ([#6](https://github.com/arumiforge/undian/pull/6))

### Dihapus
- Kode & aset tak terpakai (controller `Home`/`Preset`, `tokenHelper`, `custom.css`, vendor
  `confetti`/`howler.spatial`, test contoh bawaan).

### Ditambahkan
- `PROGRESS.md` (checklist tahap).

## 2026-10-08 — UI Midone & penyeragaman halaman ([#4](https://github.com/arumiforge/undian/pull/4), [#5](https://github.com/arumiforge/undian/pull/5))

### Diubah
- Panel admin pindah dari Tailwind Play CDN ke build lokal bertema Midone Enigma; semua CDN
  diganti aset lokal berversi pin.
- Semua halaman admin memakai layout bersama `layout/admin` & komponen `ui.css`.

### Diperbaiki
- Hadiah tanpa template gagal disimpan; upload gambar di edit hadiah 404 (B-17); validasi klien
  menempel ke form navbar; tanggal "01/01/1970".

## 2026-10-08 — Perombakan multi-acara ([#3](https://github.com/arumiforge/undian/pull/3))

### Ditambahkan
- Tabel `acara` (tempat, rasio layar/videotron), data per acara (`AcaraScoped`).
- Layar undian 3D Babylon.js berbasis unit panggung, halaman Persiapan Undian, 6 tema.
- Migrasi idempoten, `php spark undian:install|admin:password|undian:reset|undian:backup`.
- Skrip deploy Laragon (`install.bat`, `update.bat`, `menu.bat`).

### Diperbaiki
- Bug kritis alur undian B-01…B-11: pemenang ditentukan server dalam satu transaksi, kuota,
  pra-pemenang, lock per acara, undi ulang pemenang tidak hadir.

## 2026-10-04 — Environment & CodeIgniter 4.7 ([#1](https://github.com/arumiforge/undian/pull/1), [#2](https://github.com/arumiforge/undian/pull/2))

### Diubah
- Baseline skema, `.gitignore` (vendor/sesi/log keluar dari git), rencana tahapan.
- Environment Laragon + Nginx; CodeIgniter 4.7.4 lewat Composer.
