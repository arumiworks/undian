# PROGRESS — Checklist Tahap Sistem Undian

Satu tempat untuk melihat **apa yang sudah selesai dan apa berikutnya**. Rincian masalah
(ID `B-`, `S-`, `O-`, `D-`, `K-`) ada di [`docs/TAHAPAN_PERBAIKAN.md`](docs/TAHAPAN_PERBAIKAN.md)
§2; rincian desain di [`docs/perombakan/`](docs/perombakan/01-ANALISIS.md).

Legenda: `[x]` selesai & terverifikasi di kode · `[ ]` belum · *(catatan)* = sebagian / perlu uji.
Status terakhir diperiksa langsung di kode: **2026-10-08** (setelah PR #5).

> **Aturan:** setiap PR yang menyelesaikan butir di bawah ikut mencentang butirnya di file ini
> dan menambah satu baris di [Riwayat](#riwayat). Jangan mencentang tanpa memeriksa kode.

---

## Ringkasan

| Tahap | Status |
|---|---|
| 0 — Persiapan & baseline | ✅ selesai |
| 1 — Environment Laragon + Nginx | 🟡 implementasi selesai, **uji di Laragon belum** |
| 2 — CodeIgniter 4.7 via Composer | ✅ selesai *(uji di Laragon ikut Tahap 1)* |
| 3 — Skema database & migrasi | ✅ selesai |
| 4 — Bug kritis alur undian | ✅ selesai |
| P — Perombakan multi-acara & layar 3D | ✅ selesai (PR #3) |
| UI-1 — Panel admin Midone, tanpa CDN | ✅ selesai (PR #4) |
| UI-2 — Penyeragaman semua halaman | ✅ selesai (PR #5) |
| 5 — Bug modul CRUD & routing | 🟡 sebagian (sisa 8 butir) |
| 6 — Pengamanan | 🟡 sebagian (sisa 7 butir) — **tahap berikutnya yang disarankan** |
| 7 — Optimasi kode & performa | 🟡 sebagian (sisa 6 butir) |
| 8 — Testing, QA & dokumentasi | 🟡 sebagian (sisa 4 butir) |

---

## Tahap 0 — Persiapan & baseline ✅

- [x] Dump skema awal → `docs/schema-baseline.sql`
- [x] `.gitignore` diperbaiki; `vendor/`, sesi, log dikeluarkan dari git (S-02)
- [x] Rencana tahapan & keputusan K-01…K-14 → `docs/TAHAPAN_PERBAIKAN.md` (K-15…K-18 di Dokumen 1 §5)

## Tahap 1 — Environment Laragon + Nginx 🟡

- [x] Konfigurasi vhost `docs/laragon/undian.test.conf` (Nginx), blok eksekusi PHP di `/uploads` (PR #2)
- [x] Template `env` dirapikan; `php spark undian:fix-urls` untuk URL gambar lama (PR #2)
- [x] Skrip `deploy/laragon/install.bat`, `update.bat`, `menu.bat` + Dokumen 3 (PR #3)
- [ ] **Uji nyata di Laragon (Windows, PHP 8.3, MySQL 8.4.3)** — instal bersih + update dari versi lama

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
- [x] Tailwind 3.4 build lokal (`resources/midone`) → `public/assets/css/admin.css` (O-08)
- [x] Semua library admin lokal & dipin (Font Awesome, SweetAlert2, jQuery, Select2, Flatpickr, Alpine)
- [x] Navbar Enigma, menu mobile, login baru
- [x] `CLAUDE.md` sebagai memori proyek

## UI-2 — Penyeragaman semua halaman ✅ (PR #5)

- [x] Layout bersama `layout/admin` + komponen `ui.css` + `showToast()` global
- [x] Semua halaman admin memakai layout (dashboard, acara, persiapan, peserta, hadiah, ronde, pra-pemenang, pemenang, brand, template)
- [x] Hadiah tanpa template bisa disimpan (`template_id` kosong → `NULL`)
- [x] Upload di edit hadiah memakai route yang benar (B-17)
- [x] Validasi klien tidak lagi menempel ke form navbar

---

## Tahap 5 — Bug modul CRUD & routing 🟡

Sudah: B-13, B-14, B-15, B-16 *(sementara: route preset dihapus)*, B-17, B-18, B-19, B-20, B-25, B-26, B-28.

- [ ] **B-21** Import peserta: `.xls` dibaca reader Xlsx → pakai `IOFactory::createReaderForFile`; validasi baris sama dengan form (`Peserta::import`)
- [ ] **B-22** `Peserta::bulkDelete`: tolak peserta yang sudah menang, hapus avatar, catat audit (sekarang langsung `delete()`)
- [ ] **B-23** Export memakai `header()` + `exit` (5 tempat: `Pemenang` ×2, `Peserta` ×2, `PraPemenang` ×1) → `$this->response->download()`
- [ ] **B-24** URL upload disimpan absolut → simpan path relatif + `UploadService` (ikut O-06)
- [ ] **B-27** Timeout sesi di-hardcode `1800` di `AuthFilter` → ambil dari config
- [ ] **B-29** `app/Helpers/tokenHelper.php` tidak dimuat & duplikat → hapus
- [ ] *(UI)* Pindahkan query DB dari view `hadiah/edit` & `hadiahtemplate/edit` ke controller
- [ ] Kode mati: `Dashboard::ringkasan` & `Preset::*` me-render view yang tidak ada (tanpa route) → hapus atau buat modul

Kriteria selesai: semua tombol aksi di navbar & halaman lolos smoke test, log bebas `CRITICAL`.

## Tahap 6 — Pengamanan 🟡 ← berikutnya

Sudah: S-02 (sesi/log keluar dari git), S-03 (`api/stats` di dalam filter `auth`),
S-06 untuk layar baru (`json_encode` dengan `JSON_HEX_*`), S-08 (`DBDebug` mati di production).

- [ ] **S-01** Aktifkan filter `csrf` global; satu helper JS untuk header `X-CSRF-TOKEN` di semua `fetch()`; uji semua AJAX (ronde, peserta, hadiah, pemenang, pra-pemenang)
- [ ] **S-04** `session()->regenerate(true)` setelah login + throttle percobaan login
- [ ] **S-05** `php spark key:generate` saat instalasi (`encryption.key` di `.env` masih kosong) — bisa masuk `undian:install`
- [ ] **S-07** Validasi upload seragam (`is_image`, `mime_in`, `max_size`, `max_dims`) lewat `UploadService`
- [ ] **S-09** Logout lewat `POST` (sekarang `GET /logout`)
- [ ] Aktifkan filter `secureheaders`; cookie `httponly` + `samesite=Lax`
- [ ] `composer audit` + `npm audit --omit=dev` di `resources/midone` sebelum rilis

Kriteria selesai: semua form & AJAX tetap jalan dengan CSRF aktif; POST tanpa token → 403.

## Tahap 7 — Optimasi kode & performa 🟡

Sudah: O-04 (query eligibility `NOT EXISTS`), O-05 (index), O-07 (JS layar dipecah), O-08 (aset lokal), O-09.

- [ ] **O-01** Model di `initController()` / `model()`; `UndianService` di `Config\Services`
- [ ] **O-02** Sisa N+1: `Dashboard::getHadiahDetail/getRondeDetail`, `Pemenang::bulkAction`
- [ ] **O-03** Import peserta `insertBatch` per 500 baris dalam transaksi; generator kupon tanpa query per percobaan
- [ ] **O-06** `UploadService` tunggal untuk Hadiah/HadiahTemplate/Peserta
- [ ] `php spark optimize` + OPcache untuk produksi; rapikan gaya kode (`composer cs-fix`)
- [ ] *(UI)* Ganti `alert()`/`confirm()` bawaan browser dengan `showToast()` / SweetAlert2

Kriteria selesai: query dashboard/undian berkurang (Debug Toolbar), import 5.000 baris < 10 detik.

## Tahap 8 — Testing, QA & dokumentasi 🟡

Sudah: unit test pengacakan & rasio, test integrasi `UndianService` (MySQL), README aplikasi,
dokumen 01–04, `CLAUDE.md`, file ini.

- [ ] Feature test (`FeatureTestTrait`): login, CRUD peserta/hadiah/ronde, alur undian
- [ ] CI GitHub Actions: `php -l`, PHPUnit, build CSS (cek `admin.css` sudah ter-build)
- [ ] `CHANGELOG.md`
- [ ] **UAT** satu acara penuh di Laragon: import peserta → hadiah/ronde → pra-pemenang → undian di layar acara → batal & undi ulang → export pemenang

Kriteria selesai: semua test hijau, UAT disetujui pengguna.

---

## Backlog di luar tahap

- [ ] Modul Preset dengan UI lengkap (B-16 permanen; sekarang preset dibuat dari Persiapan)
- [ ] D-04 `pemenang.verified_by` int + FK ronde · D-05 unique `pra_pemenang(peserta_id, hadiah_id, ronde_id)` · D-06 kolom `admin.role`
- [ ] Layar publik read-only untuk layar kedua (polling/SSE)
- [ ] Rekaman hasil (PNG per hadiah) & export PDF pemenang per acara
- [ ] Migrasi Tailwind 4 (menutup advisory dev `braces`/`postcss-selector-parser`)

---

## Riwayat

| Tanggal | PR | Isi |
|---|---|---|
| 2026-10-08 | [#6](https://github.com/arumiforge/undian/pull/6) | `PROGRESS.md` (checklist tahap), `CLAUDE.md` diperbarui |
| 2026-10-08 | [#5](https://github.com/arumiforge/undian/pull/5) | UI-2 penyeragaman halaman, B-17, fix `template_id` |
| 2026-10-08 | [#4](https://github.com/arumiforge/undian/pull/4) | UI-1 Midone lokal + audit template, `CLAUDE.md` |
| 2026-10-08 | [#3](https://github.com/arumiforge/undian/pull/3) | Perombakan multi-acara, layar 3D, Tahap 3 & 4 |
| — | [#2](https://github.com/arumiforge/undian/pull/2) | Tahap 1 (Laragon + Nginx) & Tahap 2 (CodeIgniter 4.7.4 via Composer) |
| — | [#1](https://github.com/arumiforge/undian/pull/1) | Tahap 0 — baseline, `.gitignore`, rencana |
