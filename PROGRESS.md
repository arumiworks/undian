# PROGRESS — Checklist Tahap Sistem Undian

Satu tempat untuk melihat **apa yang sudah selesai dan apa berikutnya**. Rincian masalah
(ID `B-`, `S-`, `O-`, `D-`, `K-`) ada di [`docs/TAHAPAN_PERBAIKAN.md`](docs/TAHAPAN_PERBAIKAN.md)
§2; rincian desain di [`docs/perombakan/`](docs/perombakan/01-ANALISIS.md).

Legenda: `[x]` selesai & terverifikasi di kode · `[ ]` belum · *(catatan)* = sebagian / perlu uji.
Status terakhir diperiksa langsung di kode: **2026-10-09** (setelah PR #23, UAT & UAT ulang).

> **Aturan:** setiap PR yang menyelesaikan butir di bawah ikut mencentang butirnya di file ini
> dan menambah satu baris di [Riwayat](#riwayat). Jangan mencentang tanpa memeriksa kode.

---

## Ringkasan

| Tahap | Status |
|---|---|
| 0 — Persiapan & baseline | ✅ selesai |
| 1 — Environment Laragon + Nginx | ✅ selesai — uji nyata di Laragon lulus (UAT 2026-10-09) |
| 2 — CodeIgniter 4.7 via Composer | ✅ selesai |
| 3 — Skema database & migrasi | ✅ selesai |
| 4 — Bug kritis alur undian | ✅ selesai |
| P — Perombakan multi-acara & layar 3D | ✅ selesai (PR #3) |
| UI-1 — Panel admin Midone, tanpa CDN | ✅ selesai (PR #4) |
| UI-2 — Penyeragaman semua halaman | ✅ selesai (PR #5) |
| C — Pembersihan repo & koreksi dokumen | ✅ selesai (PR #7) |
| 5 — Bug modul CRUD & routing | ✅ selesai (PR #10) |
| 6 — Pengamanan | ✅ selesai (PR #9) |
| 7 — Optimasi kode & performa | ✅ selesai (PR #11) |
| 8 — Testing, QA & dokumentasi | ✅ selesai — otomatis (PR #12) + UAT di Laragon lulus 2026-10-09 |
| R — Perubahan layar undian & data (Dokumen 5) | ✅ selesai (PR #17–#19), lulus UAT; K-19…K-27 disetujui |
| L — Rewrite penuh Laravel 13 + React 19 | 🚧 L1 kerangka — Laravel di `laravel/`, Docker Compose, CI4 tetap jalan |

---

## Tahap 0 — Persiapan & baseline ✅

- [x] Dump skema awal → `docs/schema-baseline.sql`
- [x] `.gitignore` diperbaiki; `vendor/`, sesi, log dikeluarkan dari git (S-02)
- [x] Rencana tahapan & keputusan K-01…K-14 → `docs/TAHAPAN_PERBAIKAN.md` (K-15…K-18 di Dokumen 1 §5)

## Tahap 1 — Environment Laragon + Nginx ✅

- [x] Konfigurasi vhost `docs/laragon/undian.test.conf` (Nginx), blok eksekusi PHP di `/uploads` (PR #2)
- [x] Template `env` dirapikan; `php spark undian:fix-urls` untuk URL gambar lama (PR #2)
- [x] Skrip `deploy/laragon/install.bat`, `update.bat`, `menu.bat` + Dokumen 3 (PR #3)
- [x] **Uji nyata di Laragon (Windows, PHP 8.3, MySQL 8.4.3)** — instal bersih + update dari versi lama → daftar periksa [`docs/UAT.md`](docs/UAT.md) bagian A–B — **lulus 2026-10-09** (semua pemeriksaan OK, laporan pengguna)

## Tahap 2 — CodeIgniter 4.7.4 via Composer ✅

- [x] CI 4.7.4 lewat Composer, folder `system/` manual dihapus
- [x] Dependency dirapikan; skrip `composer test` / `test-coverage` / `cs-fix`

## Tahap 3 — Skema database & migrasi ✅

- [x] 3 migrasi idempoten (base tables, `acara`, pembatalan pemenang + index) (B-25); kolom `hadiah_templates.is_active`/`category` ikut dimigrasi (B-12)
- [x] Kompatibel MySQL 8 / MariaDB: tanpa trigger/view/`DEFINER` (D-01)
- [x] Kolom pembatalan `alasan_batal`, `dibatalkan_at`, `dibatalkan_by` (D-03)
- [x] Index gabungan pemenang/pra-pemenang/peserta (D-08, O-05); InnoDB utf8mb4 (D-07)
- [x] `php spark undian:install [--demo]`; `InitialSeeder` diganti `DemoSeeder` (B-26)

## Tahap 4 — Bug kritis alur undian ✅

- [x] B-01…B-11 (endpoint, indeks acak, kuota, pra-pemenang, preset, lock, sesi, payload)
- [x] Lock undian per acara, token sesi 128-bit
- [x] Undi ulang pemenang tidak hadir (K-10, K-11)
- [x] Test: `tests/unit/AcakPemenangTest.php`, `tests/database/UndianServiceTest.php`

## Perombakan P — Multi-acara & layar 3D ✅ (PR #3)

- [x] Tabel `acara` + `AcaraScoped` + pemilih acara aktif
- [x] Spesifikasi layar & rasio (monitor/proyektor/videotron), uji layar
- [x] Layar undian 3D Babylon.js, halaman Persiapan Undian, 6 tema, offline
- [x] Perintah `admin:password`, `undian:reset`, `undian:backup`

## UI-1 — Panel admin Midone, tanpa CDN ✅ (PR #4)

- [x] Audit keamanan template Midone (Dokumen 4 §3)
- [x] Tailwind 3.4 (kini 4.3, PR #16) build lokal (`resources/midone`) → `public/assets/css/admin.css` (O-08)
- [x] Semua library admin lokal & dipin (Font Awesome, SweetAlert2, jQuery, Select2, Flatpickr, Alpine)
- [x] Navbar Enigma, menu mobile, login baru
- [x] `CLAUDE.md` sebagai memori proyek

## UI-2 — Penyeragaman semua halaman ✅ (PR #5)

- [x] Layout bersama `layout/admin` + komponen `ui.css` + `showToast()` global
- [x] Semua halaman admin memakai layout (dashboard, acara, persiapan, peserta, hadiah, ronde, pra-pemenang, pemenang, brand, template)
- [x] Hadiah tanpa template bisa disimpan (`template_id` kosong → `NULL`)
- [x] Upload di edit hadiah memakai route yang benar (B-17)
- [x] Validasi klien tidak lagi menempel ke form navbar

## C — Pembersihan repo & koreksi dokumen ✅ (PR #7)

- [x] Hapus kode mati: `Home` + `welcome_message`, controller `Preset` (tanpa route & view, B-16),
      `Dashboard::lihatRingkasan` + `getHadiahDetail/getRondeDetail` (B-19), `tokenHelper.php` (B-29)
- [x] Hapus aset tak dimuat: `custom.css`, `vendor/confetti.browser.min.js`, `vendor/plugins/howler.spatial.js`
- [x] Hapus `docs/catatan-desain/` (catatan CSS layar lama, K-14) & `docs/SETUP_LARAGON.md` (rujukan ke Dokumen 3)
- [x] Hapus test contoh bawaan CodeIgniter (`Example*`, `tests/README.md`)
- [x] `CLAUDE.md`: tabel per acara vs global, vendor manual, cara menjalankan test DB
- [x] Gambar/suara lama di `public/uploads/` (±17 MB, tidak dirujuk kode) **tetap disimpan** — diputuskan pengguna 2026-10-08 (lihat [Keputusan](#keputusan))
- [x] Lisensi: `LICENSE` proprietary, `composer.json` `"license": "proprietary"`, `THIRD_PARTY_NOTICES.md` (PR #8)

---

## Tahap 5 — Bug modul CRUD & routing ✅ (PR #10)

Sudah sebelumnya: B-12…B-20 *(B-16: modul Preset lama dihapus, UI baru di backlog)*, B-25, B-26, B-28, B-29.

- [x] **B-21** Import peserta → `App\Services\ImportPesertaService`: jenis berkas dikenali dari isi lewat
      `IOFactory::createReaderForFile` (dibatasi XLSX/XLS/CSV; `.xls` kini terbaca), CSV koma/titik koma
      otomatis + tebak encoding, baris divalidasi dengan `PesertaModel::aturanForm()` (sama dengan form
      tambah), kupon kembar di DB **atau** di berkas yang sama ditolak per baris, baris kosong dilewati.
      **Bug ikut ditemukan:** catatan di template import (baris 5–7) ikut terimpor sebagai peserta → kini
      di sheet `Petunjuk`; aturan kupon form `alpha_numeric` menolak format `RCK-XXXXX` miliknya sendiri →
      `alpha_dash`, maks. 20. Route mati `peserta/import-csv` (method tidak ada) dihapus.
- [x] **B-22** `Peserta::bulkDelete`: hanya acara aktif, peserta yang sudah menang dilewati (dilaporkan),
      avatar dihapus, audit `HAPUS_PESERTA_MASSAL`. Sama untuk `Hadiah::bulkDelete` (dulu menghapus hadiah
      berpemenang & membiarkan gambarnya) → audit `HAPUS_HADIAH_MASSAL`
- [x] **B-23** 5 export (`Pemenang` ×2, `Peserta` ×2, `PraPemenang` ×1) → `BaseController::unduhSpreadsheet()`
      (`$this->response->download()`); filter `after` (secureheaders) kini ikut berjalan
- [x] **B-24** DB menyimpan path relatif `uploads/<folder>/<nama>`; view/JSON memakai helper `upload_url()`
      (autoload) yang juga mengarahkan URL absolut lama ke baseURL sekarang. Migrasi `UrlUploadRelatif`
      mengubah data lama; `undian:fix-urls` kini melakukan hal yang sama (tanpa `--from/--to`)
- [x] **B-27** Timeout sesi dari `Config\Undian::$sessionTimeout` (`.env`: `undian.sessionTimeout`, 0 = ikut `session.expiration`)
- [x] **B-29** `app/Helpers/tokenHelper.php` dihapus (PR #7)
- [x] *(UI)* Query DB di view `hadiah/edit` (`$winnerCount`) & `hadiahtemplate/edit` (`$usedCount`) pindah ke controller
- [x] Kode mati `Dashboard::lihatRingkasan` & controller `Preset` dihapus (PR #7)

Kriteria selesai: semua tombol aksi di navbar & halaman lolos smoke test, log bebas `CRITICAL`.
Diuji 2026-10-08 (MariaDB 10.11, `php spark serve`): 14 halaman admin 200, 5 export (header keamanan ada),
import `.xls`/CSV titik koma, upload gambar hadiah/template/avatar (DB relatif, tampil), bulk delete
peserta & hadiah, `undian:fix-urls`, layar undian; tanpa error JS/request eksternal di 1440 & 390 px.
Test: `tests/database/PesertaCrudTest.php` (8), tambahan di `UploadServiceTest` & `KeamananTest` — 50/50 lulus.

## Tahap 6 — Pengamanan ✅ (PR #9)

Sudah sebelumnya: S-02 (sesi/log keluar dari git), S-03 (`api/stats` di dalam filter `auth`),
S-05 (`env` tanpa kunci contoh; `install.bat` menjalankan `key:generate`), S-06 (`json_encode`
di view memakai `JSON_HEX_*`; tidak ada echo mentah di dalam `<script>`), S-08 (`DBDebug` mati
di production).

- [x] **S-01** Filter `csrf` global aktif (`Config\Filters`), mode `session`, `regenerate = false`
      (token tetap per sesi agar AJAX berulang di satu halaman tidak gagal; diganti saat login).
      Token di `<meta name="csrf-hash">` (`layout/head_assets`) + `public/assets/js/csrf.js` yang
      menambah header `X-CSRF-TOKEN` ke setiap `fetch()` non-GET. Cek palsu
      `validate(['csrf_test_name' => 'required'])` di `Pemenang` dihapus (token dibuang filter
      setelah diverifikasi → cek itu justru selalu gagal). Diuji E2E: peserta, ronde, hadiah,
      template, pra-pemenang, pemenang, brand, acara, import, layar undian start/stop.
- [x] **S-04** `session()->regenerate(true)` + token CSRF baru setelah login; `LoginThrottle`
      (5 gagal / 10 menit per IP, cache) + waktu respons username-tak-ada disamakan
- [x] **S-07** `App\Services\UploadService`: aturan seragam `uploaded|max_size|is_image|mime_in|ext_in|max_dims`,
      nama acak + ekstensi dari MIME hasil deteksi, hapus berkas lama hanya di dalam `public/uploads`.
      **Bug ditemukan:** aturan lama `permit_empty|uploaded[...]` / `if_exist` membuat validasi
      berkas di form tambah hadiah/template/peserta **terlewati seluruhnya** (berkas `.php`
      berkedok `.png` bisa masuk) — kini ditolak.
- [x] **S-09** Logout lewat `POST /logout` + CSRF (form di navbar & menu mobile); `GET /logout` → 404
- [x] Filter `secureheaders` aktif (X-Frame-Options SAMEORIGIN, nosniff, Referrer-Policy …);
      cookie sesi sudah `httponly` + `SameSite=Lax` (`Config\Cookie`, dicek di browser)
- [x] `composer audit`: bersih · `npm audit --omit=dev`: 0 · dev deps: 8 advisory
      `braces`/`postcss-selector-parser` (build-time, tunggu migrasi Tailwind 4) — 2026-10-08

Kriteria selesai: semua form & AJAX tetap jalan dengan CSRF aktif; POST tanpa token → 403
(`tests/feature/KeamananTest.php`). Pesan CSRF berbahasa Indonesia (`app/Language/id/Security.php`);
di production form tanpa token diarahkan balik dengan flash `error`.

## Tahap 7 — Optimasi kode & performa ✅ (PR #11)

Sudah: O-04 (query eligibility `NOT EXISTS`), O-05 (index), O-06 (UploadService), O-07 (JS layar dipecah), O-08 (aset lokal), O-09.

- [x] **O-01** Semua controller: `initController()` + `model()` (instance bersama), `$this->db` di
      `BaseController` (tak ada lagi `Database::connect()` per method). `Config\Services`: `undian`,
      `upload`, `importPeserta`, `resetData` (bukan `reset` — bentrok `BaseService::reset()`),
      `loginThrottle`. Karena model kini dibagikan, `semuaAcara()` hanya berlaku untuk **satu query**.
- [x] **O-02** `Pemenang::bulkAction`: 3 query berapa pun jumlah id (SELECT `whereIn` + nama untuk audit,
      UPDATE `whereIn`, audit `insertBatch`). **Ikut diperbaiki:** batal massal kini mengisi
      `alasan_batal`/`dibatalkan_at`/`dibatalkan_by` (dulu hanya `dibatalkan`), aksi tak dikenal ditolak.
- [x] **O-03** `ImportPesertaService`: `insertBatch` per 500 baris dalam satu transaksi (galat DB
      membatalkan seluruh import, bukan menyisakan sebagian); kupon & kode eksternal dibuat di memori.
      Insert tunggal: 10 kandidat kupon dicek dengan satu query `whereIn`. 5.000 baris = 10 INSERT, ±1 detik.
- [x] **O-06** `UploadService` tunggal untuk Hadiah/HadiahTemplate/Peserta (PR #9) + path relatif (B-24, PR #10)
- [x] Produksi: cache config & FileLocator CodeIgniter aktif otomatis untuk request web saat
      `CI_ENVIRONMENT = production` (`app/Config/Optimize.php` — setara `spark optimize` tanpa mengubah
      berkas ter-commit; CLI sengaja tanpa cache agar `migrate` tidak memakai daftar berkas basi);
      `install.bat`/`update.bat` → `composer install --no-dev --optimize-autoloader`; panduan OPcache
      di Dokumen 3 §5.5. `composer cs` / `cs-fix` kini php-cs-fixer + CodeIgniter4 coding standard
      (dulu memanggil `phpcs`/`phpcbf` tanpa konfigurasi), aturan risky dimatikan; kode dirapikan.
- [x] *(UI)* `alert()`/`confirm()`/`prompt()` → `showToast()` + helper global `konfirmasi()` /
      `mintaTeks()` (SweetAlert2, `admin.js`) di 10 view + `persiapan.js`. Fungsi mati di
      `peserta/index` dihapus; bulk delete hadiah tidak lagi menghilangkan kartu hadiah berpemenang
      yang dilewati server (`deleted_ids`).
- [x] Babylon.js 9.27.0, GSAP 3.13.0, Howler 2.2.4 di `package.json` + `copy-vendor.mjs` → `vendor/babylon/`,
      `vendor/gsap/`, `vendor/howler/`. Babylon & GSAP identik byte dengan sebelumnya; howler lama ternyata
      `src/howler.core.js` tanpa minify → kini `dist/howler.core.min.js` (API sama, tanpa plugin spatial).

Kriteria selesai: query bulk pemenang tetap (tidak naik per id), import 5.000 baris < 10 detik —
`tests/database/PemenangBulkTest.php`, `PesertaCrudTest::testImport5000BarisDenganInsertBatch`.
Diuji 2026-10-08 (MariaDB 10.11, `php spark serve`, development & production): 14 halaman admin 200
di 1440 & 390 px tanpa error JS/request eksternal/dialog bawaan browser; dialog SweetAlert2 hapus/batal
(alasan wajib & opsional), batal massal, layar undian start → stop (3 pemenang tersimpan). 60/60 test lulus.

## Tahap 8 — Testing, QA & dokumentasi ✅

Sudah: unit test pengacakan & rasio, test integrasi `UndianService` (MySQL), README aplikasi,
dokumen 01–04, `CLAUDE.md`, file ini.

- [x] Feature test (`FeatureTestTrait`) lewat HTTP — `tests/database/AlurAdminTest.php` (9 test):
      login gagal (audit `LOGIN_GAGAL`) lalu berhasil (`redirect_url`, token CSRF baru, acara aktif
      otomatis), redirect ke login tanpa sesi, 18 halaman admin 200, CRUD peserta (validasi, kupon
      kembar, edit, toggle, hapus) + isolasi acara lain, CRUD hadiah (hadiah berpemenang tak bisa
      dihapus), CRUD ronde (ubah status lewat JSON seperti `fetch` halaman, ronde terbuka tak bisa
      dihapus), alur undian persiapan → info → layar → start → stop (token salah ditolak) → kuota
      penuh → batal (kolom pembatalan) → undi ulang 1 slot → daftar & export pemenang, kunci undian
      per acara + lepas paksa. Ditambah `KeamananTest` & `PesertaCrudTest` yang sudah ada.
- [x] Test DB tidak lagi di-skip diam-diam: `Tests\Support\ButuhMysql` menampilkan perintah untuk
      menjalankannya, dan env `UNDIAN_TEST_DB_WAJIB=1` mengubah skip menjadi **gagal** (dipakai CI).
      **Ikut diperbaiki:** `KeamananTest` gagal bila test lain lebih dulu membuat service bersama
      `loginThrottle` (memegang cache lama) → dibuat ulang per test. 69/69 lulus (MariaDB 10.11,
      juga `--order-by=random`)
- [x] CI GitHub Actions `.github/workflows/ci.yml`: job `php` (PHP 8.2 & 8.3, MySQL 8.4 service) —
      `php -l` semua berkas, `composer audit`, `composer cs`, PHPUnit lengkap; job `aset` — `npm ci`,
      `npm run build`, gagal bila `public/assets` (admin.css + vendor) berbeda dari yang di-commit,
      `npm audit --omit=dev --audit-level=high`. **Run pertama menemukan:** `composer.lock` tidak bisa
      dipasang di PHP 8.2 (zipstream 3.2.2 butuh 8.3) → `config.platform.php = 8.2.0`, zipstream 3.1.2
- [x] `CHANGELOG.md` (Keep a Changelog, per tanggal & PR; PR baru menambah baris di *Belum dirilis*)
- [x] **UAT** satu acara penuh di Laragon: import peserta → hadiah/ronde → pra-pemenang → undian di layar acara → batal & undi ulang → export pemenang → daftar periksa [`docs/UAT.md`](docs/UAT.md) bagian C–K (termasuk fps perayaan, layar publik LAN, keputusan K-19…K-27) — **lulus 2026-10-09**, K-19…K-27 disetujui

Kriteria selesai: semua test hijau, UAT disetujui pengguna.

---

## Batch R — Perubahan layar undian & data (Dokumen 5) ✅

Rencana lengkap, kondisi kode sekarang, dan kriteria terima per butir:
[`docs/perombakan/05-RENCANA-PERUBAHAN-LAYAR.md`](docs/perombakan/05-RENCANA-PERUBAHAN-LAYAR.md).
Keputusan K-19…K-27 (Dokumen 5 §8): **usulan bawaan disetujui pengguna** saat UAT 2026-10-09.

**PR R-A — Data & admin**
- [x] R-01 Pemenang berstatus dibatalkan bisa dihapus (satuan, massal, "hapus semua yang dibatalkan") + audit salinan data (PR #18;
      hapus permanen K-20, audit `HAPUS_PEMENANG_BATAL`/`BULK_HAPUS_PEMENANG_BATAL` berisi `salinan`; pemenang aktif ditolak)
- [x] R-02 Kode eksternal peserta dihapus dari UI, import, export, pencarian & format tampil (kolom DB disimpan dulu, K-21) (PR #18;
      import kini mengenali kolom dari judul — template lama & hasil export bisa diimpor; format `external` → `nama`, migrasi 000011)
- [x] R-03 Uji layar: keterangan "lingkaran harus bulat… Tekan F = fullscreen" dihapus (PR #18; tombol F ikut dihapus, K-22)

**PR R-B — Tampilan dasar layar**
- [x] R-04 Kotak jumlah pemenang di kanan atas dihapus (PR #18)
- [x] R-05 Teks ronde · acara · kota di atas judul hadiah dihapus (PR #18)
- [x] R-06 Teks status ("Siap diundi", dst.) pindah dari panggung ke panel operator (`#opStatus`, ikut tersembunyi dengan `H`) (PR #18)
- [x] R-07 Nomor urut/nomor peserta & teks kupon kedua dihapus dari kotak — satu baris sesuai format tampil; siaran layar publik ikut tanpa teks kedua (PR #18)
- [x] R-08 Kotak polos & diam: tanpa bingkai/glow kotak, kilap, border, rotasi, goyang; sudut 12 unit panggung (`box.radius`, K-26) (PR #18)
- [x] R-09 Acak = nama berganti di tempat (UV atlas melompat tiap 60–90 ms per kotak) (PR #18)
- [x] R-10 Tanpa flip; efek hanya pada teks: `punch` (bawaan, K-23) / `shine` / `fade` (`animation.textEffect`) (PR #18)
- [x] R-11 Ukuran & jarak kotak: `layout.sizeMode` auto/manual, `boxW`, `boxH`, `gapX`, `gapY`; `gridCols` 0 = otomatis (`autoGrid` digabung); peringatan "kotak diperkecil" (PR #18)
- [x] R-12 Latar kotak putih polos / gambar (profil upload `kotak`, `POST preset/upload-kotak`, saran ukuran); aturan `rapikanConfig` `hex` & `upload:<folder>` (PR #18)
- [x] R-13 Tema warna dihapus (`scene.theme` keluar dari `OPSI_UI`, nilai lama dibuang `tanpaKunciLama()`; `tema.js` → `opsi-layar.js`, satu palet bawaan) (PR #18)
- [x] R-14 Suara putaran (tick + start) berhenti pada frame yang sama dengan nama pemenang tampil / batal / tutup tab; buka 1-1: tick lanjut setelah ±0,6 s (K-24) (PR #18)
- [x] R-15 Hitung mundur 3-2-1 dengan lapisan gelap 72 % + `backdrop-filter: blur` (PR #18)

**PR R-C — Alur layar baru**
- [x] R-16 Tahapan intro (hadiah besar di tengah) → siap (foto & judul kiri atas, kotak kosong) → 3-2-1 → acak (PR #19): `POST start`
      di awal hitung mundur (gagal → kembali ke siap + toast), `R` undi lagi ke tahap siap, opsi `animation.intro`, tombol utama
      panel mengikuti tahap; pratinjau iframe memutar tahap 1→6 (K-27)
- [x] R-17 Animasi tanda tanya 3D di kotak kosong — "?" berputar/berdenyut di bidang kecil di depan kotak yang tetap diam, tanpa pass glow (PR #19)
- [x] R-18 Stop otomatis satu per satu (tombol `O`, jeda `animation.autoStopDelay`, preset `animation.stopMode` manual/otomatis/semua);
      server tetap menentukan semua pemenang sekali; tick ulang setelah reveal bisa dimatikan (`sound.tickUlang`, K-24) (PR #19)
- [x] R-19 Gladi/preview undian di layar sebenarnya — `POST undian/gladi` → `UndianService::gladi()` memakai `pilihPemenang()` yang sama
      dengan `draw()` tanpa menyimpan/lock/siaran (audit `UNDIAN_GLADI`); layar `?gladi=1` dengan badge GLADI & panel jingga (K-25);
      tombol Gladi di Persiapan. Test: `tests/database/GladiUndianTest.php` (PR #19)

**PR R-D — Visual panggung**
- [x] R-20 Gambar latar layar per acara (+ latar per hadiah) — data/admin/layar publik (PR #17) + render di scene (PR #19): tekstur
      cover + penggelap `scene.bgDim` (`gambarLatar()`), dimuat sebelum boot (`UndianScene3D.muatLatar`), gagal → gradien; pratinjau ikut
- [x] R-21 Ukuran gambar yang disarankan + validasi rasio terhadap layar acara (PR #17): `AcaraModel::ukuranLatarDisarankan()`,
      aturan `rasio_layar` (> 3 % ditolak dengan saran ukuran, di bawah minimal → peringatan), cek di browser (`latar-layar.js`),
      peringatan saat rasio acara diubah, saran ukuran gambar hadiah. Test: `LatarLayarTest`, `UkuranLatarTest`
- [x] R-22 Sinar panggung realistis (PR #19): kepala lampu moving-head di tepi atas (±40 % terpotong) + lens flare, berkas Gaussian
      additive di belakang kotak + debu, sapuan tak serempak, perayaan lebih cepat & berganti warna; 16:9 → 6 lampu, 3:1 → 10
- [x] R-23 Kembang api & confetti 4 sisi (PR #19): confetti SPS (atas, meriam sudut bawah, sisi kiri/kanan, bawah tengah; 3 gelombang;
      ≤ 2.500 keping; persegi/pita/lingkaran), 18–24 kembang api dengan roket/crossette/sparkle, semburan kecil kiri-kanan saat buka
      satu-satu, jumlah partikel adaptif dari fps (`undianScene.statFps`). *Target ≥ 50 fps (`undianScene.statFps`) lulus UAT di Laragon 2026-10-09 (`docs/UAT.md` F6).*
- [x] R-24 Bersihkan opsi lama (PR #18/#19): `scene.theme`/`styling.theme`/`autoGrid` dibuang `tanpaKunciLama()`, format `external` →
      `nama` (`NILAI_LAMA`, migrasi 000011), profil upload `hadiah_bg` dihapus, reset `--uploads` mencakup `latar/` & `kotak/`;
      `PresetConfigTest` diperluas

---

## Backlog di luar tahap

- [x] Modul Preset dengan UI lengkap (PR #13): `Preset` controller + `preset/index|form`, pratinjau layar
      (`preset/pratinjau`, hadiah contoh), duplikat, default tunggal, hapus; preset per hadiah di form hadiah
      (dulu `preset_id` hilang setiap edit); kontrol tampilan bersama dengan Persiapan; config disaring
      `PresetModel::rapikanConfig()`. Test: `tests/database/PresetTest.php`, `tests/unit/PresetConfigTest.php`
- [x] D-02 Tabel/view lama `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view
      `v_winner_statistics` (+ trigger `before_pemenang_insert`, D-01) dihapus di DB hasil upgrade — migrasi
      `000005_HapusTabelLama` (PR #15); `update.bat` backup (mysqldump) sebelum `migrate`, isi tabel lama yang
      tidak kosong juga disimpan ke `writable/backups/d02-tabel-lama-*.json` (K-12)
- [x] D-04 `pemenang.verified_by` INT + FK `admin` ON DELETE SET NULL, FK `pemenang.ronde_id → ronde` ON DELETE
      SET NULL (000006) · D-05 unique `pra_pemenang(peserta_id, hadiah_id, ronde_id)`, kembar lama dibuang,
      simpan/batch-add menolak kembar dengan pesan rapi (000007) · D-06 kolom `admin.role` (`superadmin`|`admin`),
      role di sesi, `admin:password --role` (000008) — PR #15. **Bug ikut ditemukan (PR #16):** penghapusan kembar
      lewat self-join `<=>` di MySQL 8.4 melewatkan sebagian baris → migrasi 000007 gagal di DB berisi kembar;
      kini dicari di PHP. Test: `tests/database/SkemaD02D06Test.php`
- [x] Layar publik read-only untuk layar kedua (PR #16): `/tayang/{token}` tanpa login (token 128-bit per acara
      `acara.token_layar`, aktif/buat ulang/nonaktif di Persiapan Undian), status siaran `undian_siaran`
      (menunggu/siap/mengundi/pemenang/batal) dari `SiaranService`; polling 1 dtk + ETag/304 (bukan SSE);
      tampilan 2D mandiri (DOM + GSAP + kanvas), indikator koneksi; pemenang hanya setelah tersimpan & dibuka
      operator. Test: `tests/database/LayarPublikTest.php`. *(Akses dari perangkat lain di LAN lulus UAT di Laragon 2026-10-09 — `docs/UAT.md` G3, Dokumen 3 §7.5.)*
- [x] Rekaman hasil (PNG per hadiah) & export PDF pemenang per acara (PR #16): PDF dompdf 3 (`pemenang/export-pdf`,
      filter sama dengan Excel, per hadiah, kop acara, nomor halaman, kontak disamarkan, `?kontak=1` arsip panitia)
      + kartu PNG 16:9/1:1 digambar di browser (`pemenang/hasil/<id>`, `assets/js/kartu-hasil.js`).
      Test: `tests/database/PemenangRekapTest.php`, `tests/unit/RekapHasilTest.php`
- [x] Migrasi Tailwind 4 (menutup advisory dev `braces`/`postcss-selector-parser`) (PR #16): Tailwind CSS 4.3.3 via
      `@tailwindcss/postcss` + `postcss-cli` 12 (Node 22+), konfigurasi `@theme` di CSS (palet hex v3, tanpa
      `tailwind.config.js`), tanpa cascade layer, kompat v3 (`compat-v3*.css`: border, placeholder, ring, `space-*`,
      `divide-*`); ganti nama kelas v4 di 19 view; `npm audit` (termasuk dev) 0 kerentanan; dibandingkan piksel
      30 halaman × 1440/390 px — tampilan sama. *(CLI `@tailwindcss/cli` tidak dipakai: masih membawa `braces`.)*

---

## Perbaikan kecil di luar tahap

- [x] AJAX setelah sesi habis menerima 401 JSON `sesiHabis` (bukan redirect 302 berisi HTML login → galat generik) — halaman admin
      memberi tahu lalu membuka login; layar undian tidak pindah halaman dan sesinya dijaga hidup selama terbuka (PR #20).
      Test: `tests/feature/KeamananTest.php`
- [x] Pembersihan skema setelah UAT (PR #22, migrasi 000013): kolom `peserta.external_code` dihapus (K-21; nilai lama dibackup ke
      `writable/backups/k21-external-code-*.json`), FK `pemenang.dibatalkan_by → admin` ON DELETE SET NULL, FK
      `pra_pemenang.ronde_id → ronde` ON DELETE CASCADE (NULL = berlaku semua ronde, jadi tidak boleh SET NULL; baris yatim
      dibackup lalu dihapus). Test: `tests/database/SkemaK21Test.php`. **UAT ulang A–J di Laragon setelah `update.bat`: lulus.**

## Perapian dokumen & rilis 1.0.0 (2026-10-09)

- [x] Samakan catatan yang belum diperbarui dengan hasil UAT 2026-10-09 (PR #25): Tahap 1, 2 & 8 di
      `docs/TAHAPAN_PERBAIKAN.md` §6, catatan fps R-23 (UAT F6) & akses LAN layar publik (UAT G3) di file ini,
      catatan "belum diuji" di Dokumen 4 §6–§7
- [x] Rilis 1.0.0: `CHANGELOG.md` *Belum dirilis* → `[1.0.0] — 2026-10-09` (PR #24)
- [ ] Tag `v1.0.0` di commit merge PR #25 (`1477434`) — dibuat pengguna (GitHub → Releases → *Draft a new release*, atau
      `git tag -a v1.0.0 1477434 && git push origin v1.0.0`); sesi Claude tidak diizinkan mem-push tag

---

## Permintaan pengguna 2026-10-09 — layar, judul hadiah, efek, admin & export

- [x] Gambar hadiah di layar (setelah kotak nama tampil) sedikit lebih kecil; gambar + nama hadiah turun sedikit (area kotak ikut turun)
- [x] Gambar hadiah polos — tanpa latar kaca/bayangan
- [x] Judul hadiah: warna, ukuran, jenis font (preset/Persiapan); atau gambar judul per hadiah dengan batas ukuran ideal (migrasi 000014)
- [x] Mode ukuran kotak "Rasio terkunci" (bentuk + lebar & tinggi saling mengikuti)
- [x] Animasi nama pemenang berulang (denyut/kilau/melayang/pendar)
- [x] Efek pemenang baru di Babylon.js: koin emas 3D, air mancur partikel GPU, cincin cahaya, mode Mega — Babylon sudah mesin WebGL 3D
  proyek, jadi three.js tidak ditambahkan (dua mesin WebGL = beban GPU ganda di laptop operator)
- [x] Dashboard: tombol ganda dihapus; panel admin selebar layar
- [x] Login: panel kiri tidak lagi menabrak formulir
- [x] Logo situs & favicon → logo Apple (ikon Font Awesome; dipakai karena acara privat & non-komersial — lihat *Keputusan*)
- [x] Export: CSV dihapus; PDF → mPDF (GPL — lihat `THIRD_PARTY_NOTICES.md`); Excel diperbaiki (`EksporExcelService`, PhpSpreadsheet 5.10 tetap
  dipakai — pustaka spreadsheet PHP terlengkap); menu export, tipe kontak/kupon, zona waktu, filter pra-pemenang `__belum__`
- [ ] Uji di Laragon: `update.bat` (migrasi 000014 + `composer install`), layar undian di videotron, buka Excel/PDF hasil export

## Rewrite L — Laravel + React

Permintaan pengguna 2026-12-28: rewrite penuh ke Laravel + React. Keputusan stack
dan Docker ada di [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md).
Aplikasi CodeIgniter yang sedang jalan **tidak diubah** sampai tahap potong.

- [x] Pasang skill proyek: `deslop-ui`, `bahasa-indonesia-plain`
- [x] Pasang sumber Shadcn Studio di `resources/shadcnstudio/` (tanpa preview/video)
- [x] Tulis rencana rewrite Laravel 13 + React 19 + Inertia
- [x] Scaffold Laravel 13 + Inertia + React 19 di `laravel/` (Vite, TypeScript, Tailwind 4, shadcn/ui, pnpm)
- [x] Docker Compose VPS: FrankenPHP 1.14.3 + PHP 8.6, MySQL 9.7, Redis 8.12, Gotenberg 9; port host hanya `app`
- [x] GitHub CI memakai runner dan action terbaru; job aset CodeIgniter memakai Node 26
- [x] Renovate untuk pembaruan dependensi
- [ ] Auth sesi, layout admin, pemilih acara
- [ ] CRUD acara, peserta, hadiah, ronde, pra-pemenang, brand, template, preset
- [ ] Mesin undian (lock, CSPRNG, gladi, siaran) + layar 3D Three.js
- [ ] Layar publik `/tayang/{token}`
- [ ] Export Excel/PDF Gotenberg, kartu hasil, unggah gambar
- [ ] Potong: CI4 dimatikan setelah UAT rewrite lulus

## Keputusan

| Topik | Fakta | Pilihan |
|---|---|---|
| `public/uploads/` lama (30 berkas, ±17 MB) | Tidak dirujuk kode maupun `DemoSeeder`; 10 berkas latar 958 KB identik isinya. Menghapusnya dari git ikut menghapusnya di laptop operator saat `update.bat`. | **Dibiarkan** (2026-10-08, menguatkan K-03b) |
| Lisensi repo | `LICENSE` lama = MIT bawaan appstarter CodeIgniter, `composer.json` `"MIT"` — bertentangan dengan repo private & turunan Midone komersial. | **Proprietary** (2026-10-08); teks MIT CodeIgniter dipindah ke `THIRD_PARTY_NOTICES.md` |
| mPDF (GPL-2.0-only) & logo Apple | mPDF menggantikan dompdf (LGPL) dan logo situs = ikon apple Font Awesome (PR #27). GPL baru mewajibkan sumber terbuka bila aplikasi didistribusikan; logo Apple merek dagang Apple Inc. | **Dipakai** (2026-10-10, keputusan pengguna): aplikasi tidak dijual/diserahkan ke klien, acara selalu privat & non-komersial. Tinjau ulang bila hal itu berubah |
| Shadcn Studio di repo privat | Zip berisi komponen, blok, dan tema. Lisensi: MIT + Commons Clause; konten premium butuh lisensi berbayar. Repo undian privat. | **Dipasang sebagai sumber rewrite** (2026-12-28). Tidak diterbitkan ulang sebagai pustaka. |

---

## Riwayat

| Tanggal | PR | Isi |
|---|---|---|
| 2026-12-28 | (PR ini) | Perbaikan CI: pasang pnpm sebelum cache `setup-node` di job aset Laravel |
| 2026-12-28 | [#2](https://github.com/arumiworks/undian/pull/2) | L1 rewrite: Laravel 13 + Inertia + React di `laravel/`, Docker Compose FrankenPHP, CI Node 26. CI4 4.7.7 dan FPDI 2.6.12 agar audit Composer lulus. GitHub CI ke Ubuntu 26.04 dan action terbaru. Renovate untuk dependensi |
| 2026-12-28 | — | Permintaan pengguna: pasang skill UI/bahasa + Shadcn Studio, tulis rencana rewrite penuh Laravel + React. Tanpa preview/video. Aplikasi CI4 belum diubah |
| 2026-10-10 | (PR ini) | Keputusan pengguna: mPDF (GPL) & logo Apple tetap dipakai — aplikasi tidak didistribusikan, acara privat & non-komersial |
| 2026-10-09 | (PR ini) | Permintaan pengguna: header & judul hadiah (font/warna/ukuran/gambar), mode kotak rasio, animasi nama berulang, efek koin/air mancur/cincin/mega, admin full width, login, logo, export (mPDF, Excel, tanpa CSV) |
| 2026-10-09 | [#24](https://github.com/arumiforge/undian/pull/24), [#25](https://github.com/arumiforge/undian/pull/25) | Rilis 1.0.0 di `CHANGELOG.md` (#24, tag `v1.0.0`); perapian dokumen setelah UAT (#25): Tahap 1/2/8 di `TAHAPAN_PERBAIKAN.md` §6, catatan fps R-23 & LAN layar publik, "belum diuji" Dokumen 4 |
| 2026-10-09 | [#23](https://github.com/arumiforge/undian/pull/23) | UAT ulang A–J di Laragon setelah migrasi 000013 (`update.bat`): semua OK |
| 2026-10-09 | [#22](https://github.com/arumiforge/undian/pull/22) | Pembersihan skema setelah UAT: hapus `peserta.external_code` (K-21), FK `pemenang.dibatalkan_by` & `pra_pemenang.ronde_id` — migrasi 000013 |
| 2026-10-09 | [#21](https://github.com/arumiforge/undian/pull/21) | UAT di Laragon lulus (semua pemeriksaan `docs/UAT.md` OK); keputusan K-19…K-27 disetujui; Tahap 1 & 8 ditutup |
| 2026-10-09 | [#20](https://github.com/arumiforge/undian/pull/20) | Sesi habis pada AJAX → 401 JSON + pemberitahuan & arah ke login (layar undian: pesan tanpa pindah halaman + jaga sesi); daftar periksa UAT `docs/UAT.md` |
| 2026-10-09 | [#19](https://github.com/arumiforge/undian/pull/19) | Batch R-C: alur intro → siap → 3-2-1 → acak, "?" 3D, stop otomatis 1-1, gladi tanpa simpan (R-16…R-19). Batch R-D visual: latar gambar di scene, sinar panggung dengan kepala lampu, perayaan 4 sisi + kembang api roket, sisa R-24; perbaikan `sparkleTex` terbuang `disposeOnStop` |
| 2026-10-09 | [#18](https://github.com/arumiforge/undian/pull/18) | Batch R R-B: tampilan dasar layar undian R-04…R-15 (kotak polos & diam, nama berganti di tempat, efek teks, ukuran/jarak kotak, latar kotak gambar, tema dihapus, suara berhenti seketika, hitung mundur gelap+blur). Batch R PR R-A: hapus permanen pemenang batal (K-20), kode eksternal dihapus dari UI/import/export/format tampil (K-21, migrasi 000011, import mengenali kolom dari judul), uji layar tanpa keterangan & tombol F (K-22); perbaikan XSS tersimpan (nama peserta di modal verifikasi & judul dialog) |
| 2026-10-09 | [#17](https://github.com/arumiforge/undian/pull/17) | Batch R-D (server/admin): latar layar per acara/hadiah + ukuran disarankan & validasi rasio (R-20 sebagian, R-21) — migrasi 000012 |
| 2026-10-08 | [#16](https://github.com/arumiforge/undian/pull/16) | Backlog: export PDF pemenang (dompdf 3) & kartu hasil PNG per hadiah; migrasi Tailwind CSS 4.3 (`npm audit` dev bersih, tampilan identik); layar publik read-only `/tayang/{token}` (migrasi 000010); perbaikan migrasi D-05 di MySQL 8.4; dokumen untuk PR #15 |
| 2026-10-08 | [#15](https://github.com/arumiforge/undian/pull/15) | Backlog skema: hapus tabel/view/trigger lama (D-02/K-12), `verified_by` INT + FK admin & FK ronde (D-04), unique pra-pemenang (D-05), `admin.role` (D-06) — migrasi 000005–000008 |
| 2026-10-08 | [#14](https://github.com/arumiforge/undian/pull/14) | Rencana Batch R: Dokumen 5 `05-RENCANA-PERUBAHAN-LAYAR.md` (R-01…R-24, keputusan K-19…K-27), checklist Batch R |
| 2026-10-08 | [#13](https://github.com/arumiforge/undian/pull/13) | Backlog: modul Preset Tampilan (CRUD, pratinjau, duplikat, default), preset per hadiah, kontrol tampilan bersama, config preset disaring di server; perbaikan test bergantung urutan (`security`) |
| 2026-10-08 | [#12](https://github.com/arumiforge/undian/pull/12) | Tahap 8 (bagian otomatis): feature test HTTP login/CRUD/alur undian (`AlurAdminTest`), test DB wajib di CI (`ButuhMysql`, `UNDIAN_TEST_DB_WAJIB`), CI GitHub Actions, `CHANGELOG.md`; sisa UAT |
| 2026-10-08 | [#11](https://github.com/arumiforge/undian/pull/11) | Tahap 7: import `insertBatch` (O-03), `bulkAction` tanpa N+1 (O-02), `initController`/`model()`/`Config\Services` (O-01), dialog SweetAlert2 menggantikan `alert/confirm/prompt`, vendor layar lewat `package.json`, cache config production + OPcache, `composer cs-fix` |
| 2026-10-08 | [#10](https://github.com/arumiforge/undian/pull/10) | Tahap 5: import peserta XLS/CSV + validasi baris (B-21), bulk delete peserta & hadiah aman (B-22), export lewat Response (B-23), path upload relatif + `upload_url()` + migrasi (B-24), timeout sesi dari config (B-27), query view → controller |
| 2026-10-08 | [#9](https://github.com/arumiforge/undian/pull/9) | Tahap 6 pengamanan: CSRF global + `csrf.js`, regenerate sesi & throttle login, `UploadService` (validasi upload yang selama ini terlewati), logout POST, `secureheaders`, audit dependensi |
| 2026-10-08 | [#8](https://github.com/arumiforge/undian/pull/8) | Lisensi proprietary + `THIRD_PARTY_NOTICES.md`; keputusan `public/uploads/` lama |
| 2026-10-08 | [#7](https://github.com/arumiforge/undian/pull/7) | Pembersihan repo, koreksi `CLAUDE.md`/`PROGRESS.md` |
| 2026-10-08 | [#6](https://github.com/arumiforge/undian/pull/6) | `PROGRESS.md` (checklist tahap), `CLAUDE.md` diperbarui |
| 2026-10-08 | [#5](https://github.com/arumiforge/undian/pull/5) | UI-2 penyeragaman halaman, B-17, fix `template_id` |
| 2026-10-08 | [#4](https://github.com/arumiforge/undian/pull/4) | UI-1 Midone lokal + audit template, `CLAUDE.md` |
| 2026-10-08 | [#3](https://github.com/arumiforge/undian/pull/3) | Perombakan multi-acara, layar 3D, Tahap 3 & 4 |
| — | [#2](https://github.com/arumiforge/undian/pull/2) | Tahap 1 (Laragon + Nginx) & Tahap 2 (CodeIgniter 4.7.4 via Composer) |
| — | [#1](https://github.com/arumiforge/undian/pull/1) | Tahap 0 — baseline, `.gitignore`, rencana |
