# Rencana Tahapan Perbaikan — Sistem Undian (arumiforge/undian)

> **Update 2026-10-08 — Perombakan multi-acara & layar 3D:** Tahap 3 (migrasi) dan Tahap 4 (alur undian) selesai, ditambah fitur acara/tempat + spesifikasi layar, layar undian Babylon.js berbasis rasio, perintah `php spark` (install, admin:password, undian:reset, undian:backup) dan skrip deploy Laragon. Lihat [`docs/perombakan/`](perombakan/01-ANALISIS.md) (Analisis · Desain · Deploy). Keputusan baru K-15 s.d. K-18 dicatat di Dokumen 1 §5.
>
> Status: **Rencana disetujui. Tahap 0 selesai (PR arumiforge/undian#1), Tahap 1 sedang direview, Tahap 2 selesai diimplementasikan (branch `claude/tahap-2-ci47-composer`).** Semua keputusan dicatat di bagian 5.
> Dokumen ini dibuat sebelum perubahan kode apa pun. Setiap tahap baru dikerjakan setelah tahap sebelumnya selesai dan disetujui.
> Tanggal analisis: 2026-10-04 · Basis commit: `d156228` (initial commit) · PR: arumiforge/undian#1

---

## Daftar Isi

1. [Ringkasan Kondisi Saat Ini](#1-ringkasan-kondisi-saat-ini)
2. [Temuan Analisis](#2-temuan-analisis)
3. [Prinsip Eksekusi](#3-prinsip-eksekusi)
4. [Tahapan Kerja](#4-tahapan-kerja)
   - [Tahap 0 — Persiapan & Baseline](#tahap-0--persiapan--baseline)
   - [Tahap 1 — Environment Laragon + Nginx](#tahap-1--environment-laragon--nginx)
   - [Tahap 2 — Update CodeIgniter & Dependency Composer](#tahap-2--update-codeigniter--dependency-composer)
   - [Tahap 3 — Skema Database & Migrasi](#tahap-3--skema-database--migrasi)
   - [Tahap 4 — Perbaikan Bug Kritis Alur Undian](#tahap-4--perbaikan-bug-kritis-alur-undian)
   - [Tahap 5 — Perbaikan Bug Modul CRUD & Routing](#tahap-5--perbaikan-bug-modul-crud--routing)
   - [Tahap 6 — Pengamanan (Security Hardening)](#tahap-6--pengamanan-security-hardening)
   - [Tahap 7 — Optimasi Kode & Performa](#tahap-7--optimasi-kode--performa)
   - [Tahap 8 — Testing, QA & Dokumentasi](#tahap-8--testing-qa--dokumentasi)
5. [Keputusan](#5-keputusan)
6. [Checklist Progres](#6-checklist-progres)

---

## 1. Ringkasan Kondisi Saat Ini

| Aspek | Kondisi |
|---|---|
| Framework | CodeIgniter **4.6.3**, disalin manual di folder `system/` (bukan lewat Composer) → **Tahap 2: 4.7.4 via Composer** |
| Versi CI terbaru | **4.7.4** (Juli 2026, butuh PHP ^8.2). Jalur 4.6.x terakhir: 4.6.5 |
| PHP | `composer.json` minta `^8.1` (PHP 8.1 sudah EOL sejak 31 Des 2025) |
| Server sebelumnya | XAMPP/Apache (`C:\xampp\htdocs\undian`, baseURL `http://localhost/undian/public/`) |
| Target | **Laragon + Nginx** |
| Database | `rucika_undian` di **MariaDB 10.4** (XAMPP). Skema aktual: [`docs/schema-baseline.sql`](schema-baseline.sql) (struktur saja, tanpa data) |
| Konfigurasi env | Hanya ada file template `env` (konvensi CI4), tidak pernah disalin menjadi `.env` → setting di dalamnya **tidak pernah dibaca**. Yang dipakai adalah default di `app/Config/*.php` |
| Skema DB | Hanya 1 migrasi (presets/brands); tabel inti (admin, peserta, hadiah, ronde, pemenang, pra_pemenang, audit_log, draw_lock) tidak punya migrasi. Dump struktur kini ada di `docs/schema-baseline.sql` |
| Git hygiene | Awalnya tanpa `.gitignore`; `vendor/` (64 MB), 111 file sesi, dan log ikut ter-commit → **diperbaiki di Tahap 0** |
| Test | Hanya contoh bawaan CI (`tests/unit/HealthTest.php`, dll.) |
| Frontend | Tailwind via CDN (`cdn.tailwindcss.com`, 36 view), GSAP/Howler/Confetti campuran CDN + lokal |

Outdated dependency (hasil `composer outdated --direct`):

| Paket | Terpasang | Terbaru | Catatan |
|---|---|---|---|
| phpoffice/phpspreadsheet | 5.0.0 | 5.10.0 | minor, aman di-update |
| intervention/image | 3.11.4 | 4.3.3 | **major**, API berubah → evaluasi |
| laminas/laminas-escaper | 2.17.0 | 2.18.0 | minor |
| ramsey/uuid | 4.9.0 | 4.9.4 | tidak dipakai di `app/` |
| monolog/monolog | 2.10.0 | 3.12.1 | tidak dipakai di `app/` |
| vlucas/phpdotenv | 5.6.2 | 5.7.0 | tidak dipakai (CI punya DotEnv sendiri) |
| fakerphp/faker | 1.24.1 | — | ada di `require` (harusnya `require-dev`), tidak dipakai |
| phpunit/phpunit | 11.5.35 | 12.5.37 | major, opsional |
| squizlabs/php_codesniffer | 3.13.2 | 4.0.4 | major, opsional |
| predis/predis | 3.2.0 | 3.6.1 | dev, tidak dipakai |

---

## 2. Temuan Analisis

Tingkat keparahan: 🔴 Kritis · 🟠 Tinggi · 🟡 Sedang · ⚪ Rendah

### 2.1 Bug Alur Undian (inti aplikasi)

| ID | Sev | Lokasi | Masalah |
|---|---|---|---|
| B-01 | 🔴 | `public/assets/js/modules/lottery-controller.js:137,205,236,370` | Layar fullscreen memanggil `/undian/getCandidates`, `/stopOne`, `/stopAll`, `/releaseLock` (camelCase), padahal route terdaftar `get-candidates`, `stop-one`, `stop-all`, `release-lock`. `autoRoute=false` → **404, undian tidak bisa dihentikan/diumumkan**. |
| B-02 | 🔴 | `app/Services/UndianService.php:426-433, 680-698` | `array_filter()` mempertahankan key asli → indeks bolong. `acakPemenang()` memakai `random_int(0, count-1)` sebagai key → bisa mengambil key yang tidak ada → pemenang `null` → insert gagal diam-diam / jumlah pemenang kurang. |
| B-03 | 🔴 | `UndianService::executeDrawWithAnimation` | Tidak memperhitungkan pemenang yang sudah ada: setiap undian selalu menarik `jumlah_default` lagi → **kuota hadiah bisa terlampaui** bila undian diulang. |
| B-04 | 🟠 | `UndianService::prosesPreselected` | Pra-pemenang tidak dicek terhadap aturan `bolehMenangLebihDariSatu` / sudah menang; tidak ditandai "terpakai" → bisa terpilih ulang di undian berikutnya. |
| B-05 | 🟠 | `Undian::start` + `UndianService::startUndian` | `preset_id` tidak pernah dimuat ke service (`currentPreset` = null) → format tampilan (`displayFormat`), animasi, dan `preset_usage` dari preset **diabaikan** saat undian berjalan. |
| B-06 | 🟠 | `UndianService::acquireLock` | Lock tidak atomik (SELECT lalu UPDATE, tanpa `FOR UPDATE`/kondisi). Dua request bersamaan bisa sama-sama dapat lock → undian ganda. `releaseLock` bisa dipanggil siapa saja tanpa cek pemilik. |
| B-07 | 🟠 | `UndianService.php:505-509` | Komentar "update preset usage count" tetapi yang di-increment kolom `version` → versi preset rusak semantiknya. |
| B-08 | 🟡 | `Undian::getCandidates:190` | Prioritas ke `session('undian_session')` lama, bukan parameter GET → kandidat bisa dari hadiah/ronde sesi sebelumnya. |
| B-09 | 🟡 | `UndianService::getAnimationCandidates` | Memuat **semua** peserta eligible ke memori, digandakan, dikirim seluruhnya ke browser, dan 200 kandidat disimpan ke `audit_log` setiap start. |
| B-10 | 🟡 | `UndianService::ambilKandidatEligible` | Parameter `$rondeId` diabaikan (aturan per-ronde tidak diterapkan) — perlu konfirmasi aturan bisnis. |
| B-11 | 🟡 | `app/Views/undian/wizard.php:1606,1820,2037,2130` | Fetch ke `/undian/clonePreset`, `/undian/uploadSound`, `/undian/savePreset` (route sebenarnya `clone-preset`, `save-preset`, `uploadSound` tidak ada) dan memakai path absolut `/undian/...` (rusak bila app di sub-folder). |
| B-12 | ✅ | `Undian::index:47-52` | ~~Kolom `hadiah_templates.is_active` & `category` tidak ada~~ — **ternyata ada di DB** (lihat dump). Masalahnya hanya migrasinya belum ada → ditangani di Tahap 3. |

### 2.2 Bug Modul Lain & Routing

| ID | Sev | Lokasi | Masalah |
|---|---|---|---|
| B-13 | 🟠 | `app/Controllers/Hadiah.php:441` | `getMethod() !== 'post'` — sejak CI 4.5 `getMethod()` mengembalikan huruf besar (`POST`) → bulk delete hadiah **selalu 403**. |
| B-14 | 🟠 | `app/Config/Routes.php:51` | Route `hadiah/hadiah/bulk-delete` (prefix ganda); JS memanggil `hadiah/bulk-delete` → 404. |
| B-15 | 🟠 | `Routes.php:54-56,153-212,216-225` | Route ke controller/method yang **tidak ada**: `Templates`, `Reports`, `Settings`, `Audit`, `Api`, `Api\PesertaApi`, `Api\HadiahApi`, `Api\RondeApi`, `Api\UndianApi`, `PublicDisplay`, `Dev`, `Hadiah::uploadImage/applyTemplate/byRonde`. |
| B-16 | 🟠 | `app/Controllers/Preset.php` | Semua view `preset/*` **tidak ada** → modul Preset error. `is_super_admin` tidak pernah di-set di sesi → `setDefault` selalu ditolak. |
| B-17 | 🟠 | `app/Views/hadiah/edit.php:847-848` | Upload memanggil `hadiah/uploadGambar/` & `hadiah/uploadBackground/` (route: `upload-gambar`, `upload-bg`). |
| B-18 | 🟡 | `Dashboard.php:38` | `getAllWithDetails(10)` mengirim int sebagai array filter → warning + mengambil **semua** pemenang (tanpa limit). |
| B-19 | 🟡 | `Dashboard::lihatRingkasan:58` | View `dashboard/ringkasan` tidak ada. |
| B-20 | 🟡 | `app/Controllers/Api/Stats.php` | `countAll()` mengabaikan `where`; kolom `ronde.aktif` tidak ada (ronde memakai `status`). |
| B-21 | ✅ | `Peserta::import:357` | File `.xls` dibaca dengan reader Xlsx → gagal. Kupon impor tidak divalidasi seperti form. |
| B-22 | ✅ | `Peserta::bulkDelete` | Tidak mengecek peserta yang sudah menang (berbeda dgn `hapus()`), avatar tidak dihapus, tanpa audit log. |
| B-23 | ✅ | `Peserta`, `Pemenang`, `PraPemenang` (5 tempat) | Export memakai `header()` + `exit` → melewati Response/filter CI, sesi tidak tertutup rapi. |
| B-24 | ✅ | Upload di `Hadiah`, `HadiahTemplate`, `Peserta` | URL **absolut** (`base_url(...)`) disimpan di DB, penghapusan file memakai `str_replace(base_url(), ...)`. Pindah ke `http://undian.test` → gambar lama **rusak** & file lama tidak terhapus. |
| B-25 | 🟡 | `app/Database/Migrations/2025-08-30-183450_CreateUsersTable.php` | Nama file `CreateUsersTable` tapi class `CreatePresetsTemplates` → `php spark migrate` gagal. Kolom yang ada di DB nyata (`presets.is_default`, `animation_config`, `sound_config`, `ui_config`, `keyboard_shortcuts`, `hadiah_templates.category/tags/is_active`) tidak ada di migrasi. |
| B-26 | ⚪ | `composer.json` `post-create-project-cmd` | Memanggil seeder `InitialSeeder` yang tidak ada. |
| B-27 | ✅ | `AuthFilter.php:27` | Timeout sesi di-hardcode 1800 detik, mengabaikan setting `admin.sessionTimeout`. |
| B-28 | ⚪ | `app/Views/Auth/login.php` vs `view('auth/login')` | Beda huruf besar/kecil folder — aman di Windows, rusak di Linux. |
| B-29 | ⚪ | `app/Helpers/tokenHelper.php` | Tidak pernah dimuat (nama tidak sesuai konvensi `*_helper.php`), duplikat logika `UndianService` → dead code. |

### 2.3 Keamanan

| ID | Sev | Masalah |
|---|---|---|
| S-01 | 🔴 | Filter **CSRF global nonaktif** (`app/Config/Filters.php`). Cek `validate(['csrf_test_name' => 'required'])` di `Pemenang` hanya formalitas. |
| S-02 | 🔴 | File sesi (`writable/session/*`) dan log ter-commit ke git → potensi kebocoran data sesi/PII. |
| S-03 | 🟠 | `GET api/stats` berada **di luar** filter `auth` → statistik bisa diakses publik. |
| S-04 | 🟠 | Login tanpa `session()->regenerate()` (session fixation) dan tanpa pembatasan percobaan (setting `admin.maxLoginAttempts` tidak dipakai). |
| S-05 | 🟠 | `encryption.key` contoh lemah (`hex2bin:1234…`) di file `env`. |
| S-06 | 🟡 | `json_encode($hadiah/$preset)` di dalam `<script>` (`layar_fullscreen.php:666-669`) tanpa `JSON_HEX_TAG` → XSS bila nama hadiah berisi `</script>`. |
| S-07 | 🟡 | Upload hanya divalidasi sebagian (`HadiahTemplate`, endpoint `upload-*`); `Preset::import` cek ekstensi dari nama file. |
| S-08 | 🟡 | `DBDebug = true` di `app/Config/Database.php` (default dipakai karena `.env` tidak terbaca). |
| S-09 | ⚪ | Route `GET /logout` tanpa CSRF (bisa logout paksa via link). |

### 2.4 Kualitas Kode & Performa

| ID | Masalah |
|---|---|
| O-01 | Model & `Database::connect()` dibuat di `__construct()` setiap controller; sebaiknya `initController()` / `model()` / service. |
| O-02 | N+1 query: `prosesPreselected` (find per baris), `executeDrawWithAnimation` (find per pemenang), `Dashboard::getHadiahDetail/getRondeDetail`, `Pemenang::bulkAction`. |
| O-03 | Import peserta: 1–2 query cek + 1 insert per baris, tanpa transaksi/batch. `generateUniqueKupon` query per percobaan. |
| O-04 | `countEligibleCandidates` & `ambilKandidatEligible` duplikat logika; `whereNotIn` subquery → bisa diganti `NOT EXISTS` + index. |
| O-05 | Index gabungan belum ada: `pemenang(hadiah_id, dibatalkan)`, `pemenang(peserta_id, dibatalkan)`, `pra_pemenang(hadiah_id, ronde_id)` (lihat D-08). |
| O-06 | Logika upload/resize gambar diduplikasi di `Hadiah` dan `HadiahTemplate` (8 blok hampir identik). |
| O-07 | `wizard.php` (2151 baris) & `layar_fullscreen.php` (1155 baris) mencampur HTML+CSS+JS besar; JS ganda (`undian.js` vs `modules/lottery-controller.js`). |
| O-08 | Tailwind Play CDN (`cdn.tailwindcss.com`) tidak untuk produksi & butuh internet saat acara undian. |
| O-09 | `app/Views/undian/add/*.css|*.txt` berisi file catatan/backup di folder Views. |

### 2.5 Temuan dari Skema Database (`docs/schema-baseline.sql`)

| ID | Sev | Masalah |
|---|---|---|
| D-01 | 🟠 | Server asal **MariaDB 10.4**, target Laragon **MySQL 8.4.3**. Perlu uji import: `CHECK (json_valid(...))`, trigger `before_pemenang_insert`, view `v_winner_statistics` ber-`DEFINER=root@localhost`. MySQL 8 juga mengaktifkan `ONLY_FULL_GROUP_BY` secara default → query `GROUP BY` dengan kolom non-agregat (mis. `PemenangModel::getStatistics` per ronde via `LEFT JOIN`) harus diuji. |
| D-02 | 🟡 | Tabel/view tidak dipakai kode sama sekali: `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, `v_winner_statistics`. |
| D-03 | 🟠 | `pemenang` tidak punya kolom alasan & waktu pembatalan (`alasan_batal`, `dibatalkan_at`, `dibatalkan_by`) → dibutuhkan untuk alur **undi ulang pemenang tidak hadir** (K-10). Kode mengirim `updated_at` yang kolomnya tidak ada (diabaikan diam-diam). |
| D-04 | 🟡 | `pemenang.verified_by` bertipe `varchar(50)` padahal diisi `admin_id` (int); tidak ada FK `pemenang.ronde_id → ronde`. |
| D-05 | 🟡 | `pra_pemenang` tanpa unique `(peserta_id, hadiah_id, ronde_id)` → duplikasi mungkin; belum ada index gabungan `(hadiah_id, ronde_id)`. |
| D-06 | 🟡 | `admin` tidak punya kolom `role` → pengecekan `is_super_admin` di Preset tidak pernah bisa terpenuhi. |
| D-07 | ⚪ | Tabel `hadiah_templates`, `presets`, `preset_assets`, `preset_usage`, `undian_presets` dibuat tanpa `ENGINE`/charset eksplisit (`) ;`) → bergantung default server. |
| D-08 | ⚪ | Index `pemenang` masih per kolom (`hadiah_id`, `dibatalkan`, …). Query eligibility akan lebih cepat dengan index gabungan `(hadiah_id, dibatalkan)` dan `(peserta_id, dibatalkan)`. `peserta.kupon_undian` **sudah** unique. |

---

## 3. Prinsip Eksekusi

1. **Satu tahap = satu (atau beberapa) commit kecil** di branch kerja, dengan pesan commit yang jelas. Tidak mencampur upgrade framework dengan perbaikan bug.
2. **Backup dulu**: dump database (`mysqldump`) + salin `public/uploads` sebelum Tahap 1, 3, dan 4.
3. **Setiap tahap punya kriteria selesai** yang diverifikasi (manual di Laragon + test otomatis bila ada).
4. **Tidak mengubah perilaku bisnis tanpa konfirmasi** (lihat bagian 5) — terutama aturan kuota, pra-pemenang, dan per-ronde.
5. Urutan disusun agar: aplikasi bisa jalan di Laragon dulu (baseline) → framework diperbarui → skema dirapikan → bug diperbaiki di atas fondasi final → hardening → optimasi.

---

## 4. Tahapan Kerja

### Tahap 0 — Persiapan & Baseline

**Tujuan:** repositori bersih, ada salinan skema DB nyata sebagai acuan, dan risiko kebocoran data dihentikan.

Langkah:
1. ✅ Dump skema DB disimpan di `docs/schema-baseline.sql` (struktur saja, tanpa data).
2. ✅ Tambah `.gitignore` standar CI4: `vendor/`, `.env`, `writable/cache/*`, `writable/logs/*`, `writable/session/*`, `writable/uploads/*`, `writable/debugbar/*` (`index.html` & `.htaccess` tetap di-commit).
3. ✅ Hapus dari index git (file di disk tetap ada): `vendor/`, `writable/session/*`, `writable/logs/*.log`. Setelah pull, jalankan `composer install` untuk membuat ulang `vendor/`.
4. ⏳ Pindahkan `app/Views/undian/add/*` (file catatan) ke `docs/` atau hapus — menunggu konfirmasi.
5. ⏳ Pertahankan `env` sebagai template (konvensi CI4), bersihkan nilai contoh yang menyesatkan (mis. `encryption.key`, `session.savePath`) — dikerjakan bersama Tahap 1.
6. ⏳ Catat baseline: daftar halaman yang bisa dibuka/error saat ini (smoke test manual di Laragon).

Kriteria selesai: `git status` bersih, tidak ada file sesi/log di repo, `docs/schema-baseline.sql` tersedia.

---

### Tahap 1 — Environment Laragon + Nginx

**Tujuan:** aplikasi berjalan di Laragon (Nginx + PHP 8.3.28 CGI + MySQL 8.4.3) dengan domain `http://undian.test`.

> **Hasil implementasi:** `docs/laragon/undian.test.conf`, template `env` dirapikan, default `app/Config/App.php` & `Database.php`, command `php spark undian:fix-urls`, dan panduan `docs/SETUP_LARAGON.md`.
> Diuji di lingkungan CI (Linux, PHP 8.3, MySQL 8.0 dengan `ONLY_FULL_GROUP_BY`): import `docs/schema-baseline.sql` berhasil (termasuk trigger & view), login berhasil, dan menu dashboard, peserta, hadiah, ronde, pemenang, pra-pemenang, undian, brand, template hadiah merespons 200. Uji akhir di Laragon Windows tetap perlu dilakukan pengguna.
> Catatan: di Linux halaman `/login` error 500 karena B-28 (folder `Views/Auth` vs `view('auth/login')`). Tidak berdampak di Windows; diperbaiki di Tahap 5.

Langkah:
1. **Laragon**: PHP yang dipakai **8.3.28 NTS x64** (memenuhi syarat CI 4.7) dengan ekstensi `intl`, `mbstring`, `gd`, `mysqli`, `fileinfo`, `zip`, `curl`. Menu: *Laragon → PHP → Extensions*. (Log lama menunjukkan error `Class "Locale" not found` = `intl` belum aktif.)
2. **Virtual host Nginx** — file `C:\laragon\etc\nginx\sites-enabled\undian.test.conf` (contoh akan disertakan sebagai `docs/laragon/undian.test.conf`):
   ```nginx
   server {
       listen 80;
       server_name undian.test *.undian.test;
       root "C:/laragon/www/undian/public";   # WAJIB ke folder public
       index index.php index.html;
       charset utf-8;
       client_max_body_size 64M;               # import Excel & upload gambar

       location / {
           try_files $uri $uri/ /index.php$is_args$args;
       }

       location ~ \.php$ {
           include snippets/fastcgi-php.conf;
           fastcgi_pass php_upstream;            # upstream bawaan Laragon
       }

       location ~* \.(?:css|js|jpg|jpeg|png|gif|svg|ico|woff2?|mp3|wav)$ {
           expires 7d;
           access_log off;
           try_files $uri =404;
       }

       location ~ /\.(?!well-known) { deny all; }
       location ^~ /uploads/ { location ~ \.php$ { deny all; } }
   }
   ```
   - Hapus/nonaktifkan `auto.undian.test.conf` buatan Laragon bila root-nya bukan `public/`.
   - `.htaccess` tidak berlaku di Nginx; aturan rewrite-nya sudah digantikan `try_files`.
3. **File `.env`** (disalin dari template `env`, tidak di-commit):
   ```ini
   CI_ENVIRONMENT = development
   app.baseURL = 'http://undian.test/'
   app.indexPage = ''
   app.appTimezone = 'Asia/Jakarta'
   app.defaultLocale = 'id'
   database.default.hostname = 127.0.0.1
   database.default.database = rucika_undian
   database.default.username = root
   database.default.password =
   database.default.DBDriver = MySQLi
   database.default.charset = utf8mb4
   database.default.DBCollat = utf8mb4_general_ci
   # encryption.key → isi via: php spark key:generate
   ```
   - Jangan isi `session.savePath` (nilai lama `writable/session` relatif terhadap `public/`, salah) → biarkan default `WRITEPATH . 'session'`.
   - Key yang tidak dikenal CI4 (`app.CSRFRegenerate`, `upload.*`, `draw.*`, `admin.*`) dihapus dari template; nilainya akan dipindah ke class Config `app/Config/Undian.php` saat dipakai (Tahap 5, B-27).
   - Pengaturan `security.*` (nama token CSRF) sengaja **tidak** diubah sekarang karena `Pemenang.php` dan `lottery-controller.js` memakai nama default `csrf_test_name`; diseragamkan di Tahap 6.
4. Ubah default di `app/Config/App.php`: `baseURL = 'http://undian.test/'`, `indexPage = ''`, `appTimezone = 'Asia/Jakarta'`, `defaultLocale = 'id'`, `supportedLocales = ['id', 'en']`; `Database.php`: host `127.0.0.1`, `DBDebug` mati di production (fallback bila `.env` hilang).
   - ⚠️ Sebelumnya aplikasi berjalan dengan zona waktu **UTC** (setting `Asia/Jakarta` tidak pernah terbaca), jadi waktu data lama yang ditulis aplikasi selisih 7 jam dari data baru.
5. **Migrasi URL gambar di DB** (berkaitan B-24): command `php spark undian:fix-urls [--from ...] [--to ...] [--dry-run]` mengganti prefix `http://localhost/undian/public/` → baseURL baru (`http://undian.test/`) pada kolom `hadiah.gambar_url`, `hadiah.bg_image_url`, `hadiah_templates.image_url`, `hadiah_templates.bg_image_url`, `peserta.avatar_url`, `preset_assets.url`, dalam satu transaksi. URL tetap absolut agar view yang ada langsung berfungsi; konversi ke path relatif + `base_url()` di view dilakukan di Tahap 5.
6. Pastikan folder `writable/` dapat ditulis oleh proses PHP.
7. Tambah `docs/SETUP_LARAGON.md` berisi langkah instalasi lengkap (clone, `composer install`, `.env`, import DB, vhost, fix URL, troubleshooting).

Kriteria selesai: `http://undian.test/login` tampil, login berhasil, CSS/JS/gambar termuat, tidak ada error di `writable/logs`.

---

### Tahap 2 — Update CodeIgniter & Dependency Composer

**Tujuan:** framework dikelola Composer, versi terbaru dan didukung, dependency tidak terpakai dibuang.

> **Hasil implementasi (branch `claude/tahap-2-ci47-composer`):**
> - **CodeIgniter 4.7.4** dari paket `codeigniter4/framework ^4.7`. Folder `system/` dihapus (sebelum dihapus dicek: isinya identik dengan rilis resmi 4.6.3, tidak ada modifikasi lokal). `Paths::$systemDirectory` → `vendor/codeigniter4/framework/system`. PHP minimal `^8.2` (juga di `public/index.php` & `spark`).
> - **Dihapus:** `monolog/monolog`, `ramsey/uuid`, `vlucas/phpdotenv` (grep: tidak dipakai di `app/`, `tests/`, `public/`), `predis/predis` (dev; `PredisHandler` di `Config/Cache.php` hanya referensi class bawaan CI).
> - **Dipindah:** `fakerphp/faker` → `require-dev`.
> - **Versi akhir:** phpspreadsheet 5.10.0, laminas-escaper 2.18.0, intervention/image 3.11.9 (tetap v3, K-05), psr/log 3.0.2; dev: PHPUnit 11.5.56, coding-standard 1.9.2, php-cs-fixer 3.95.27, kint 6.1.0, cs-config 3.29.0, php_codesniffer 3.13.6, vfsstream 1.6.12.
> - **Ditambah:** `ext-gd`, `ext-fileinfo`, `ext-zip` di `require`; `autoload-dev` `Tests\Support\`.
> - **Script composer:** `post-create-project-cmd` tidak lagi memanggil seeder `InitialSeeder` (B-26; seeder dibuat di Tahap 3). `composer test` = `phpunit --no-coverage` (config bawaan CI gagal bila tidak ada Xdebug/PCOV), laporan coverage lewat `composer test-coverage`.
> - **File proyek** disinkronkan dengan appstarter 4.7.4 memakai 3-way merge (proyek ↔ 4.6.3 ↔ 4.7.4), kustomisasi `App`, `Database`, `Filters` (alias `auth`), `Logger`, `Routes` tetap utuh. Config baru `Hostnames.php`, `WorkerMode.php`; kunci `synchronous` grup DB `tests` (4.6.4); `Migrations::$lock`, `Routing::$useControllerAttributes`, `Encryption::$previousKeys`, dll. mengikuti default 4.7.4. `phpunit.xml.dist` → `phpunit.dist.xml` (bootstrap dari `vendor/`).
> - **Breaking change 4.7** (regex_match `{{ }}`, validasi primary key di Model, Entity, method deprecated yang dihapus, `random_string` basic/md5/sha1, `Session::stop()`) dicek dengan grep di `app/`: **tidak ada kode yang terdampak**, jadi tidak ada perubahan kode aplikasi di tahap ini.
> - **Hasil uji** (Linux, PHP 8.3, MySQL 8.0, dump `docs/schema-baseline.sql`): `composer validate` OK, `composer audit` tanpa advisory, `php spark --version` = 4.7.4, `php spark list` memuat `undian:fix-urls`, `php spark routes` jalan, `composer test` 5/5 lulus. Login + dashboard, peserta, hadiah, ronde, pemenang, pra-pemenang, undian, brand, template hadiah = 200 (sama dengan baseline), juga halaman edit, export Excel peserta, `undian/get-candidates`, dan simpan peserta (POST). Semua route GET tanpa parameter diuji: error yang tersisa hanya bug lama yang sudah tercatat (B-15, B-16, B-19, B-28) — tidak ada error baru di `writable/logs`.
> - `README.md` (README bawaan CI, masih menyebut PHP 8.1) dibiarkan; diganti di Tahap 8.

Langkah:
1. Ubah struktur ke model **appstarter**: tambahkan `"codeigniter4/framework": "^4.7"` ke `require`, hapus folder `system/` dari repo, ubah autoload (hapus `"CodeIgniter\\": "system/"`), sesuaikan `app/Config/Paths.php` → `$systemDirectory = __DIR__ . '/../../vendor/codeigniter4/framework/system'`.
2. Naikkan `"php": "^8.2"` (syarat CI 4.7).
3. Ikuti panduan upgrade resmi **4.6.3 → 4.6.5 → 4.7.x** (user guide: *Upgrading From a Previous Version*): bandingkan setiap file `app/Config/*.php`, `public/index.php`, `spark`, `preload.php` dengan versi di `vendor/codeigniter4/framework/app/` dan terapkan perubahan.
4. Bersihkan `require`:
   - Hapus: `monolog/monolog`, `ramsey/uuid`, `vlucas/phpdotenv` (tidak dipakai).
   - Pindahkan `fakerphp/faker` ke `require-dev` (untuk seeder).
   - Update: `phpoffice/phpspreadsheet ^5.10`, `laminas/laminas-escaper ^2.18`.
   - `intervention/image`: tetap `^3.11` (update minor) di tahap ini; migrasi ke v4 diputuskan terpisah (K-05).
   - Tambah eksplisit `ext-gd`, `ext-fileinfo`, `ext-zip` (dipakai upload & PhpSpreadsheet).
5. Bersihkan `require-dev`: hapus `predis/predis` (tidak dipakai); update `codeigniter/coding-standard`, `friendsofphp/php-cs-fixer`, `kint-php/kint`. PHPUnit tetap 11.x (12 opsional).
6. Perbaiki script composer: hapus `db:seed InitialSeeder` atau buat seedernya (Tahap 3).
7. `composer update` → commit `composer.lock`, jalankan `composer audit`.
8. Smoke test seluruh menu.

Kriteria selesai: `php spark --version` = 4.7.x, `composer audit` bersih, `composer validate` OK, semua halaman yang berjalan di baseline tetap berjalan.

Risiko: perubahan perilaku framework (mis. `getMethod()` huruf besar sudah terjadi sejak 4.5). Rollback: revert commit + `composer install`.

---

### Tahap 3 — Skema Database & Migrasi

**Tujuan:** database dapat dibangun ulang dari nol dengan `php spark migrate --all` + seeder, sesuai skema nyata.

Langkah:
1. Dari `docs/schema-baseline.sql`, buat **migrasi baseline** untuk tabel inti: `admin`, `peserta`, `hadiah`, `ronde`, `pemenang`, `pra_pemenang`, `audit_log`, `draw_lock`, `brands`, `presets`, `preset_assets`, `preset_usage`, `hadiah_templates` (dengan `createTable(..., true)` agar aman di DB yang sudah ada). Trigger `before_pemenang_insert` dibuang (nilai default `animation_data` sudah diisi aplikasi); view `v_winner_statistics` dibuat ulang tanpa `DEFINER` atau dihapus (D-01, D-02).
2. Perbaiki migrasi presets: samakan nama file & class, pisahkan `ALTER hadiah` ke migrasi tersendiri yang idempoten (cek `fieldExists`).
3. Migrasi perubahan skema baru: `pemenang.alasan_batal`, `dibatalkan_at`, `dibatalkan_by`, `updated_at` (D-03); ubah `pemenang.verified_by` ke `int` + FK ke `admin` (D-04); unique `pra_pemenang(peserta_id, hadiah_id, ronde_id)` (D-05); `admin.role` (D-06); seragamkan `ENGINE=InnoDB`/`utf8mb4` (D-07).
   Tabel tak terpakai (`animation_presets`, `background_presets`, `sound_effects`, `undian_presets`) dibiarkan dulu, dihapus setelah konfirmasi (K-12).
4. Tambah index gabungan (D-08 / O-05).
5. Seeder: `AdminSeeder` (admin awal, password dari input/ENV), `DrawLockSeeder` (baris id=1), `DemoSeeder` (faker, hanya development).
6. **Data contoh & gambar mockup**: gambar di `public/uploads/` tetap di-commit sebagai referensi. `DemoSeeder` (development saja) mengisi peserta, hadiah, ronde, brand, template hadiah, dan preset contoh; hadiah/template yang belum punya gambar diberi **gambar mockup** tambahan (PNG sederhana bertema hadiah: TV, smartphone, kulkas, voucher, dll.) di `public/uploads/contoh/`, sehingga aplikasi langsung "berisi" setelah instalasi.
7. Uji di **MySQL 8.4.3**: DB kosong → `migrate --all` + `db:seed` → aplikasi jalan; DB lama (hasil import dump MariaDB) → migrasi baru tidak merusak data.

Kriteria selesai: instalasi bersih berjalan tanpa import SQL manual; `php spark migrate:status` semua hijau.

---

### Tahap 4 — Perbaikan Bug Kritis Alur Undian

**Tujuan:** proses undian benar, adil, tidak ganda, dan sesuai preset.

Langkah (urut prioritas):
1. **B-01** Samakan endpoint JS fullscreen dengan route (`get-candidates`, `stop-one`, `stop-all`, `release-lock`). Pilih satu JS controller (`modules/lottery-controller.js`) dan tandai `undian.js` sebagai legacy/hapus (K-07).
2. **B-02** Reindex kandidat (`array_values`) dan ganti algoritma pengacakan dengan partial Fisher–Yates berbasis `random_int` (O(k), tanpa `array_splice`).
3. **B-03** Hitung `sisaKuota = jumlah_default − pemenang aktif (dibatalkan = 0)`; bila kuota penuh, undian ditolak dengan pesan jelas.
4. **Undi ulang pemenang tidak hadir (K-10)**: tombol "Tidak hadir / Undi ulang" di daftar pemenang → pemenang dibatalkan dengan `alasan_batal = 'tidak hadir'` (tercatat di audit log) → slot kembali ke sisa kuota → undian dijalankan lagi hanya untuk slot tersebut. Peserta yang dibatalkan karena tidak hadir **tetap boleh ikut** undi ulang untuk hadiah yang sama (K-11).
5. **B-04** Pra-pemenang disaring dengan aturan hadiah yang sama seperti peserta acak (K-02): bila `bolehMenangLebihDariSatu = 0` dan peserta sudah menang hadiah lain → dilewati; bila `bolehMenangLagiSamaPrize = 0` dan sudah menang hadiah ini → dilewati. Pra-pemenang yang sudah keluar tidak terpilih lagi untuk hadiah/ronde yang sama.
6. **B-05** `start()` memuat preset (pakai `initializeWithPreset`), simpan `preset_id` di sesi undian, `executeDraw` memuat ulang preset dari sesi.
7. **B-06** Lock atomik: `UPDATE draw_lock SET is_locked=1, locked_by=?, locked_at=NOW() WHERE id=1 AND (is_locked=0 OR locked_at < NOW() - INTERVAL 5 MINUTE)` lalu cek `affectedRows()`; `releaseLock` hanya oleh pemilik. Seluruh draw dalam satu transaksi dengan `SELECT ... FOR UPDATE` pada data hadiah.
8. **B-07** Hentikan increment `version` saat undian (penggunaan dihitung dari `preset_usage`).
9. **B-08** `getCandidates` memprioritaskan parameter request, validasi numeric.
10. **B-09** Batasi kandidat animasi (mis. sample acak 200 via SQL), hilangkan `candidatePool` dari audit log.
11. **B-10** Sesuaikan dengan keputusan K-04.
12. **B-11** Perbaiki endpoint wizard (`save-preset`, `clone-preset`), gunakan `base_url()` dari config JS, hapus/implement `uploadSound`.
13. Pakai `$this->db->transException(true)` (CI ≥ 4.3) agar error DB benar-benar me-rollback.

Kriteria selesai (diuji manual + unit test service):
- Undian "stop satu" dan "stop semua" berjalan dari layar fullscreen tanpa 404.
- Jumlah pemenang tidak pernah melebihi kuota; tidak ada pemenang `null`.
- Pemenang tidak hadir bisa dibatalkan lalu diundi ulang hanya untuk slot yang kosong.
- Dua tab menjalankan undian bersamaan → hanya satu yang mendapat lock.
- Format tampilan sesuai preset yang dipilih.

---

### Tahap 5 — Perbaikan Bug Modul CRUD & Routing

**Tujuan:** semua menu admin berfungsi, tidak ada route mati.

Langkah:
1. **B-15** Rapikan `Routes.php`: hapus route ke controller yang tidak ada (atau tandai TODO terpisah bila fitur memang direncanakan — K-08); kelompokkan `hadiahtemplate` dalam `group`.
2. **B-13 / B-14** Perbaiki pengecekan method (`$this->request->is('post')`) dan route `hadiah/bulk-delete`.
3. **B-16** Buat view `preset/index|create|edit` atau sembunyikan modul Preset sampai siap (K-08); definisikan peran super admin (kolom `admin.role`) atau hapus pengecekan `is_super_admin`.
4. **B-17** Perbaiki URL upload di `hadiah/edit.php`.
5. **B-18 / B-19 / B-20** Dashboard: pakai `getLatest(10)`, buat view ringkasan atau hapus route, perbaiki `Api\Stats`.
6. **B-21 / B-22** Import pakai `IOFactory::createReaderForFile`, validasi baris dengan rules yang sama dengan form; bulk delete peserta cek pemenang + hapus avatar + audit.
7. **B-23** Export memakai `$this->response->download()` / `setBody()` dengan file sementara, bukan `exit`.
8. **B-24** Simpan path relatif upload; buat helper/library `UploadService` (validasi, simpan, resize, hapus) dipakai Hadiah/HadiahTemplate/Peserta.
9. **B-27 / B-28 / B-29** Timeout sesi dari config, samakan nama folder view (`auth/`), hapus atau perbaiki `tokenHelper`.

Kriteria selesai: semua link di navbar & tombol aksi diuji (checklist smoke test), log bebas `CRITICAL`.

---

### Tahap 6 — Pengamanan (Security Hardening)

**Tujuan:** menutup celah yang ditemukan tanpa merusak AJAX yang ada.

Langkah:
1. **S-01** Aktifkan filter `csrf` global (`'csrf' => ['except' => []]`), seragamkan nama token; tambah header `X-CSRF-TOKEN` di semua `fetch()` (helper JS tunggal yang membaca meta tag `csrf`), perbarui token setelah respons bila `regenerate=true`. Hapus cek palsu `csrf_test_name`.
2. **S-03** Pindahkan `api/stats` ke dalam group `auth`.
3. **S-04** `session()->regenerate(true)` setelah login; throttle login (`Throttler` CI4 per IP+username); logout via `POST`.
4. **S-05** Generate `encryption.key` baru via `php spark key:generate` (hanya di `.env`).
5. **S-06** `json_encode(..., JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT)` untuk data di `<script>`; audit `esc()` di view.
6. **S-07** Validasi upload seragam (`is_image`, `mime_in`, `max_size`, `max_dims`), nama acak, blok eksekusi PHP di `/uploads` (sudah di config Nginx Tahap 1).
7. Aktifkan `secureheaders` global; `DBDebug=false` di production; `Cookie` `httponly` & `samesite=Lax`.
8. Jalankan `composer audit` dan review manual.

Kriteria selesai: semua form & AJAX tetap jalan dengan CSRF aktif; request POST tanpa token ditolak 403.

---

### Tahap 7 — Optimasi Kode & Performa

**Tujuan:** kode lebih ringkas/terawat, query lebih efisien, siap dipakai offline saat acara.

Langkah:
1. **O-01** Inisialisasi model di `initController()` / `model()`; `UndianService` didaftarkan di `Config\Services`.
2. **O-02 / O-03** Hilangkan N+1 (join/`whereIn`), import peserta dengan `insertBatch` per 500 baris dalam transaksi, generator kupon tanpa query per percobaan (cek massal).
3. **O-04** Satu query builder eligibility dipakai untuk count & fetch, `NOT EXISTS`.
4. **O-06** `UploadService` (dibuat di Tahap 5) dipakai semua controller.
5. **O-07** Pecah JS inline `wizard.php` & `layar_fullscreen.php` ke `public/assets/js/`, hapus duplikasi `undian.js`.
6. **O-08** Ganti Tailwind Play CDN dengan build CSS statis (Tailwind CLI standalone, tanpa Node) dan simpan library (GSAP, Howler, SweetAlert2, Alpine, confetti) lokal di `public/assets/vendor` → aplikasi bisa jalan **tanpa internet** saat undian.
7. Terapkan `php spark optimize` (config & locator cache) untuk production, OPcache aktif di Laragon.
8. Rapikan kode dengan `composer cs-fix` (coding standard CodeIgniter).

Kriteria selesai: jumlah query halaman dashboard/undian berkurang (dicek via Debug Toolbar), import 5.000 baris < 10 detik, halaman undian tampil normal tanpa koneksi internet.

---

### Tahap 8 — Testing, QA & Dokumentasi

**Tujuan:** perubahan terverifikasi dan mudah dirawat.

Langkah:
1. Unit test `UndianService`: pengacakan (tidak ada duplikat, jumlah tepat), kuota, pra-pemenang, aturan menang ganda, lock.
2. Feature test (`FeatureTestTrait`) untuk login, CRUD peserta/hadiah/ronde, alur undian (SQLite3 in-memory atau MySQL test DB).
3. Konfigurasi `phpunit.xml.dist` + `composer test`; opsional GitHub Actions (lint + test).
4. Update `README.md` (deskripsi aplikasi, bukan README bawaan CI) + `docs/perombakan/03-DEPLOY-LARAGON.md` (menggantikan `docs/SETUP_LARAGON.md`) + `CHANGELOG.md`.
5. UAT bersama pengguna: simulasi satu acara undian penuh (import peserta → set hadiah/ronde → pra-pemenang → undian → export pemenang).

Kriteria selesai: semua test hijau, UAT disetujui.

---

## 5. Keputusan

### 5.1 Sudah diputuskan

| ID | Keputusan |
|---|---|
| K-01 | PHP di Laragon: **8.3.28 NTS x64** (`php-8.3.28-nts-Win32-vs16-x64`). CI 4.7 didukung. |
| K-02 | Pra-pemenang setelah keluar sebagai pemenang **boleh/tidak boleh menang lagi tergantung peraturan hadiah** → memakai flag `bolehMenangLebihDariSatu` dan `bolehMenangLagiSamaPrize` yang sama dengan peserta acak. |
| K-03 | `vendor/` **tidak di-commit** → `.gitignore` diperbaiki dan `vendor/` dikeluarkan dari git (Tahap 0). |
| K-06 | Kolom `category`/`is_active` template hadiah **sudah ada di DB** → dipertahankan, cukup dibuatkan migrasi. |
| K-09 | Nama database `rucika_undian` (sesuai dump). |
| K-10 | **Undi ulang boleh** walau kuota sudah penuh, **bila pemenang tidak hadir**: pemenang dibatalkan (alasan tercatat) lalu slot yang kosong diundi ulang. |
| K-03b | Semua gambar di `public/uploads/` **boleh di-commit** sebagai referensi/contoh. Ditambah gambar mockup agar data contoh lengkap (Tahap 3). |
| K-09b | Domain lokal: **`undian.test`**. |
| K-11 | Peserta yang dibatalkan karena tidak hadir **boleh ikut** undi ulang hadiah yang sama. |
| K-13 | Database di Laragon: **MySQL 8.4.3**. |
| K-04 | Aturan per ronde: apakah peserta yang sudah menang di ronde lain boleh ikut ronde berikutnya? → **Mengikuti flag hadiah saja (perilaku sekarang)** (default) |
| K-05 | Upgrade `intervention/image` ke v4 sekarang atau nanti? → **Nanti (tetap v3, update minor)** (default) |
| K-07 | `public/assets/js/undian.js` masih dipakai halaman lain? → **Tidak — dihapus setelah verifikasi** (default) |
| K-08 | Modul yang route-nya ada tapi belum dibuat (Preset UI, Reports, Settings, Audit, PublicDisplay, API): dibuat atau dihapus routenya? → **Hapus route dulu; fitur dibuat sebagai pekerjaan terpisah** (default) |
| K-12 | Tabel tak terpakai (`animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view `v_winner_statistics`) dihapus? → **Dihapus setelah backup** (default) |
| K-14 | Isi `app/Views/undian/add/*` (file catatan CSS/TXT) masih diperlukan? → **Pindahkan ke `docs/catatan-desain/`** (default) — *2026-10-08: dihapus (PR #7), tetap ada di riwayat git* |

### 5.2 Masih perlu dikonfirmasi

Tidak ada — semua keputusan mengikuti jawaban pengguna atau usulan default.

---

## 6. Checklist Progres

> **Checklist rinci per butir kini ada di [`PROGRESS.md`](../PROGRESS.md)** (diperiksa langsung di
> kode, 2026-10-08). Daftar di bawah hanya ringkasan; bila berbeda, `PROGRESS.md` yang berlaku.

- [x] Tahap 0 — Persiapan & Baseline *(dump skema, `.gitignore`, `vendor/`/sesi/log keluar dari git; poin 4 & 6 digabung ke tahap berikutnya)*
- [x] Tahap 1 — Environment Laragon + Nginx *(lulus UAT di Laragon 2026-10-09 (`docs/UAT.md`))*
- [x] Tahap 2 — Update CodeIgniter & Dependency Composer *(CI 4.7.4 via Composer, dependency dirapikan; lulus UAT di Laragon 2026-10-09 (`docs/UAT.md`))*
- [x] Tahap 3 — Skema Database & Migrasi *(3 migrasi idempoten + tabel `acara`, `undian:install`, `DemoSeeder` — lihat `docs/perombakan/02-DESAIN-PEROMBAKAN.md` §2)*
- [x] Tahap 4 — Perbaikan Bug Kritis Alur Undian *(B-01–B-11, lock per acara, undi ulang — Dokumen 2 §3 & §7)*
- [x] Tahap 5 — Perbaikan Bug Modul CRUD & Routing *(B-12–B-29 selesai; status rinci di `PROGRESS.md`)*
- [x] Tahap 6 — Pengamanan *(selesai PR #9; status rinci di `PROGRESS.md`)*
- [x] Tahap 7 — Optimasi Kode & Performa *(selesai PR #11; status rinci di `PROGRESS.md`)*
- [x] Tahap 8 — Testing, QA & Dokumentasi *(bagian otomatis selesai PR #12: feature test, CI GitHub Actions, `CHANGELOG.md`; lulus UAT di Laragon 2026-10-09 (`docs/UAT.md`))*
