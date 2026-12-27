# Changelog

Semua perubahan penting Sistem Undian dicatat di sini. Format mengikuti
[Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan versi mengikuti
[Semantic Versioning](https://semver.org/lang/id/); setiap rilis diberi tag `vX.Y.Z`. Entri sebelum
1.0.0 dikelompokkan per tanggal & PR. Rincian butir (`B-`, `S-`, `O-`, `D-`, `K-`) ada di
[`docs/TAHAPAN_PERBAIKAN.md`](docs/TAHAPAN_PERBAIKAN.md) dan checklist di [`PROGRESS.md`](PROGRESS.md).

Setiap PR yang mengubah perilaku aplikasi menambah baris di bagian **Belum dirilis**.

## [Belum dirilis]

### Ditambahkan
- Renovate untuk memperbarui dependensi Composer, npm/pnpm, image Docker, dan GitHub Actions.
- Kerangka rewrite di `laravel/`: Laravel 13, Inertia 3, React 19, login operator, health check.
  Docker Compose untuk VPS (FrankenPHP 1.14.3 + PHP 8.6, MySQL 9.7, Redis 8.12, Gotenberg 9).
- Skill proyek `deslop-ui` dan `bahasa-indonesia-plain`, sumber Shadcn Studio di `resources/shadcnstudio/`,
  serta rencana rewrite penuh ke Laravel 13 + React 19 (`docs/rewrite/`).
- **Judul hadiah di layar bisa diatur** di preset/Persiapan: jenis font (9 font lokal — baru: Anton, Oswald, Playfair Display,
  Poppins, Cinzel), warna polos atau gradien emas, dan ukuran 50–200 %.
- **Gambar judul per hadiah** (form hadiah) yang menggantikan teks nama hadiah sepenuhnya. Batas ideal: PNG transparan mendatar,
  disarankan 2400×600 px (4:1), rasio 1,5:1–10:1 (di luar itu ditolak), lebar < 1200 px diterima dengan peringatan, maks. 5 MB.
  Migrasi 000014 (`hadiah.judul_gambar_url`).
- **Mode ukuran kotak "Rasio terkunci"**: pilih bentuk (1:1, 4:3, 16:9, 2:1, 3:1 … 6:1 atau kustom); lebar & tinggi saling mengikuti.
- **Animasi nama pemenang yang terus berjalan** setelah efek tampil: berdenyut, kilau berulang, melayang, atau berpendar.
- **Efek perayaan baru (Babylon.js/WebGL)**: hujan koin emas 3D, air mancur partikel GPU (puluhan ribu partikel; cadangan CPU),
  gelombang cincin cahaya, dan mode **Mega** (semua efek sekaligus).
- Export Excel pemenang berisi lembar Semua Pemenang, Ringkasan per hadiah, dan satu lembar per hadiah; filter otomatis,
  judul kolom dibekukan, siap cetak A4.

### Diubah
- GitHub CI memakai runner Ubuntu 26.04 dan action terbaru. Job aset CodeIgniter memakai Node 26.
- Gambar hadiah di layar undian tanpa latar kaca/bayangan, sedikit lebih kecil, dan gambar + nama hadiah turun sedikit setelah
  kotak nama tampil.
- Panel admin selebar layar (full width); logo situs & favicon diganti logo Apple (ikon Font Awesome).
- Export PDF memakai **mPDF** (menggantikan dompdf); export Excel memakai satu pembuat lembar bersama untuk Pemenang, Peserta, Pra-Pemenang.

### Dihapus
- Export CSV pemenang (route `pemenang/export-csv` & tombolnya). Import peserta dari CSV tetap didukung.

### Diperbaiki
- Job aset Laravel di GitHub CI memasang pnpm sebelum `setup-node` memakai cache pnpm.
- CodeIgniter 4 dinaikkan dari 4.7.4 ke 4.7.7 dan FPDI dari 2.6.8 ke 2.6.12 agar `composer audit` lulus. Perilaku undian tidak diubah.
- Menu Export di halaman Pemenang memakai `href="#"` + `location.href` yang bisa membatalkan unduhan — kini tautan biasa.
- Kontak & kupon di Excel tidak lagi berubah menjadi angka (0 di depan hilang / notasi ilmiah); waktu menang jadi tanggal Excel
  asli tanpa pergeseran zona waktu; judul Excel tidak lagi bertuliskan "RUCIKA" tetap.
- Export pra-pemenang dengan filter ronde "Belum ditentukan" kosong.
- Panel kiri halaman login menabrak formulir di lebar 1280–1500 px; tombol "Tambah Hadiah"/"Mulai Undian" ganda di dashboard.

## [1.0.0] — 2026-10-09

Rilis bernomor pertama setelah perombakan multi-acara dan Batch R (layar undian baru, latar, gladi, layar publik); bagian
ini memuat perubahan sejak Tahap 8 (#12). **UAT di Laragon lulus 2026-10-09** — semua pemeriksaan `docs/UAT.md` OK; keputusan K-19…K-27 disetujui.

### Ditambahkan
- FK `pemenang.dibatalkan_by → admin` (ON DELETE SET NULL) dan `pra_pemenang.ronde_id → ronde` (ON DELETE CASCADE); pra-pemenang
  yang rondenya sudah tidak ada dibackup lalu dihapus (migrasi 000013).
- Daftar periksa UAT `docs/UAT.md` (instal bersih, update dari versi lama, alur acara penuh, layar publik, export, sesi, keputusan K-19…K-27).
- **Alur layar undian baru** (R-16): intro (gambar & nama hadiah besar di tengah) → siap (judul ke kiri atas, kotak kosong berisi
  "?" 3D beranimasi, R-17) → hitung mundur 3-2-1 → acak → buka → rayakan; `R` undi lagi. Opsi preset "Tampilkan intro hadiah".
- **Stop otomatis satu per satu** (tombol `O`, jeda bisa diatur; preset "Perilaku tombol Stop" manual/otomatis/semua) — server
  tetap menentukan semua pemenang sekali (R-18). Tick ulang setelah tiap pemenang bisa dimatikan (K-24).
- **Gladi undian** (tombol Gladi di Persiapan): layar sebenarnya dengan nama peserta asli, pemenang tampil tetapi **tidak disimpan**
  — tanpa lock, kuota/pemenang/siaran layar publik tidak berubah; badge "GLADI" di panggung (R-19, K-25).
- **Gambar latar acara/hadiah tampil di panggung 3D** (cover, penggelap "Redupkan latar"), dimuat sebelum layar siap; gagal dimuat →
  gradien bawaan (R-20).
- **Sinar panggung realistis**: kepala lampu terpotong di tepi atas, lens flare, berkas cahaya lembut dengan debu, sapuan tak
  serempak; saat perayaan lebih cepat & berwarna (R-22).
- **Perayaan dari 4 sisi**: confetti dari atas, sudut bawah, kiri-kanan & bawah tengah (3 gelombang, hingga 2.500 keping), 18–24
  kembang api dengan roket & crossette; buka satu per satu = semburan kecil kiri-kanan; jumlah partikel menyesuaikan fps (R-23).
- Ukuran & jarak kotak nama bisa diatur (otomatis/manual, unit panggung) dan latar kotak putih polos atau **gambar** (unggah di
  Preset/Persiapan, dengan saran ukuran); efek nama pemenang `punch`/`shine`/`fade`; slider "Redupkan latar". (R-11, R-12, R-10)
- Pemenang berstatus dibatalkan bisa **dihapus permanen**: per baris, massal (bar aksi), dan "Hapus yang dibatalkan" (acara aktif,
  mengikuti filter hadiah/ronde). Pemenang aktif ditolak; salinan data tersimpan di log audit (`HAPUS_PEMENANG_BATAL` /
  `BULK_HAPUS_PEMENANG_BATAL`). (R-01)
- Import peserta mengenali kolom dari judulnya (Nama/Kontak/Kupon); kolom lain diabaikan, sehingga template lama dan hasil export
  peserta bisa diimpor. (R-02)
- **Latar layar undian per acara** (form Acara → "Latar Layar": unggah, ganti, hapus, pratinjau sesuai rasio layar), ditimpa latar
  per hadiah; layar publik ikut menampilkan latar dengan penggelap (opsi preset `scene.bgDim`, bawaan 30 %). (R-20 sebagian)
- **Ukuran gambar latar yang disarankan** dari resolusi/ukuran videotron acara; unggahan dengan rasio berbeda > 3 % ditolak dengan
  saran ukuran, gambar di bawah ukuran minimal diterima dengan peringatan; peringatan bila rasio acara diubah setelah latar
  diunggah. (R-21)
- **Layar publik read-only untuk layar kedua**: `/tayang/{token}` bisa dibuka tanpa login di monitor/laptop/videotron lain
  dan mengikuti undian (menunggu → siap → mengundi → pemenang/batal). URL bertoken acak per acara, diaktifkan/dibuat
  ulang/dinonaktifkan dari Persiapan Undian (audit `LAYAR_PUBLIK_*`). Pemenang hanya tampil setelah tersimpan dan dibuka
  operator. Polling 1 detik dengan ETag/304, indikator koneksi, tanpa request eksternal. Migrasi `000010_LayarPublik`
  (`acara.token_layar`, tabel `undian_siaran`). Akses dari perangkat lain di LAN: Dokumen 3 §7.5.
- **Export PDF pemenang** kini berfungsi (dompdf 3, LGPL): dikelompokkan per hadiah, kop nama/tempat/tanggal
  acara + logo, nomor halaman, kolom tanda tangan; kontak disamarkan (menu Export → "PDF + kontak lengkap"
  untuk arsip panitia). Filter sama dengan export Excel/CSV; audit `EXPORT_PEMENANG_PDF`.
- **Rekaman hasil**: kartu PNG per hadiah (16:9 atau 1:1) berisi acara, hadiah, ronde, dan pemenang aktif —
  kotak "Rekaman Hasil per Hadiah" di halaman Pemenang dan tombol di halaman per hadiah; dibuat di browser
  tanpa internet, banyak pemenang otomatis dibagi beberapa gambar. Tanpa kontak.
- Dependensi baru: `dompdf/dompdf` ^3 beserta php-font-lib, php-svg-lib, masterminds/html5,
  sabberworm/php-css-parser (lihat `THIRD_PARTY_NOTICES.md`).
- Kolom `admin.role` (`superadmin`|`admin`); admin yang sudah ada menjadi `superadmin`, peran disimpan di sesi
  saat login; `php spark admin:password --role`, akun pertama otomatis `superadmin`, `--list` menampilkan
  peran (D-06).
- Unique `pra_pemenang(peserta_id, hadiah_id, ronde_id)` (D-05) dan FK `pemenang.ronde_id → ronde`,
  `pemenang.verified_by → admin` (ON DELETE SET NULL, D-04).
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
- **Layar undian** (Batch R, R-04…R-15): panggung hanya gambar & nama hadiah + kotak nama — jumlah pemenang, ronde/acara/kota,
  nomor & teks status dihapus (status di panel operator). Kotak nama polos & diam (sudut membulat 12, bisa 0); saat mengacak nama
  berganti di tempat; nama pemenang tampil tanpa flip dengan efek teks. Suara putaran berhenti seketika saat pemenang tampil/batal.
  Hitung mundur 3-2-1 dengan latar gelap + blur. Layar publik ikut tanpa teks kedua.
- Kode eksternal peserta tidak lagi dibuat, ditampilkan, dicari, atau diekspor; export pemenang & pra-pemenang menampilkan Kupon
  Undian. Kolom DB `peserta.external_code` masih disimpan (K-21). Format tampil "Kode eksternal" dihapus — preset lama otomatis
  memakai "Nama" (migrasi 000011). (R-02)
- Uji layar: keterangan kalibrasi & pintasan F dihapus; layar penuh lewat F11 browser. (R-03)
- Latar per hadiah memakai profil unggahan `latar` (tidak lagi diperkecil ke 1920 px; disimpan di `uploads/latar/`) dan divalidasi
  terhadap layar acara aktif.
- Build CSS panel admin pindah ke **Tailwind CSS 4.3.3** (`@tailwindcss/postcss`, Node 22+); konfigurasi di CSS
  (`resources/midone/src/css/tailwind/theme.css`), `tailwind.config.js` dihapus. Tampilan tidak berubah (diuji
  piksel). Kelas berganti nama di view: `shadow-sm`→`shadow-xs`, `shadow`→`shadow-sm`, `rounded-sm`→`rounded-xs`,
  `rounded`→`rounded-sm`, `outline-none`→`outline-hidden`, `backdrop-blur`→`backdrop-blur-sm`,
  `bg-gradient-to-*`→`bg-linear-to-*`. Panel admin butuh Chrome/Edge 111+, Safari 16.4+, Firefox 128+.
- `pemenang.verified_by` kini INT berisi `admin.id` (dulu VARCHAR); nilai lama tidak valid menjadi NULL (D-04).
- Tambah pra-pemenang massal melewati peserta tidak aktif / dari acara lain dan id ganda, dengan laporan jumlahnya.
- Kontrol tampilan Persiapan Undian & form Preset memakai komponen bersama
  (`undian/_opsi_tampilan.php` + `assets/js/undian/opsi-tampilan.js`); kelas `.pick`, `.swatch`,
  `.preview-frame` pindah ke `ui.css`.
- Config preset yang disimpan (form Preset & "Simpan sebagai preset") disaring di server lewat
  `PresetModel::rapikanConfig()` — hanya opsi UI yang sah (`PresetModel::OPSI_UI`); nama preset unik.

### Keamanan
- **XSS tersimpan** dari nama peserta (mis. hasil import): modal verifikasi pemenang (daftar, per hadiah, per ronde) dan daftar
  entri terbaru pra-pemenang memasukkan nama/hadiah/ronde/token mentah ke `innerHTML`, dan judul dialog `konfirmasi()`/`mintaTeks()`
  dirender SweetAlert2 sebagai HTML. Kini di-escape (`escHtml()` global di `admin.js`, judul dialog lewat `titleText`).
- Advisory dev `braces`/`micromatch`/`postcss-selector-parser` (build CSS) tertutup oleh migrasi Tailwind 4 —
  `npm audit` termasuk dev: 0 kerentanan.

### Dihapus
- Kolom `peserta.external_code` (tidak dipakai sejak R-02; K-21). Nilai lama yang tidak kosong disimpan ke
  `writable/backups/k21-external-code-*.json` sebelum dihapus (selain backup `update.bat`). Migrasi 000013.
- Profil unggahan lama `hadiah_bg` (latar hadiah memakai profil `latar`); `undian:reset --uploads` ikut mengosongkan
  `uploads/latar` & `uploads/kotak` (R-24).
- Pilihan **tema warna** layar undian (`scene.theme`, `tema.js`); preset lama tetap terbaca (nilai tema diabaikan, `autoGrid` →
  `gridCols` 0). (R-13)
- Tabel `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view
  `v_winner_statistics`, dan trigger `before_pemenang_insert` di database hasil upgrade (D-02/K-12); isi tabel
  yang tidak kosong dibackup ke `writable/backups/d02-tabel-lama-*.json`.

### Diperbaiki
- **Sesi habis saat memakai halaman admin**: permintaan AJAX (simpan, hapus, verifikasi, statistik, dll.) dulu menerima halaman
  login (redirect 302) sehingga hanya muncul galat generik; kini server menjawab 401 JSON dan halaman menampilkan "Sesi telah
  berakhir" lalu membuka halaman login. Token keamanan kedaluwarsa (mis. setelah login ulang di tab lain) → pesan "muat ulang
  halaman". Layar undian tidak pindah halaman di depan penonton — tampil pesan login ulang di tab lain — dan sesi admin dijaga
  tetap hidup selama layar undian terbuka.
- Layar undian: setelah percikan pemenang pertama, partikel bintang & efek berikutnya (termasuk kembang api) tidak pernah tampil —
  tekstur partikel bersama ikut terbuang oleh `disposeOnStop`.
- Format teks di kotak kini ikut pilihan tampilan yang diubah di layar (sebelumnya hanya dari preset).
- Halaman Pemenang: jumlah "Menampilkan … dari N" kini menghitung semua baris terfilter (termasuk yang dibatalkan).
- Migrasi D-05 gagal ("Duplicate entry") di MySQL 8.4 bila ada pra-pemenang kembar: self-join `<=>` untuk
  mencari baris kembar melewatkan sebagian baris di MySQL 8.4 — kini dicari di PHP dari data terurut.
- Pra-pemenang kembar (termasuk dua permintaan bersamaan) ditolak dengan pesan rapi, bukan error database 1062.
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

[Belum dirilis]: https://github.com/arumiforge/undian/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/arumiforge/undian/releases/tag/v1.0.0
