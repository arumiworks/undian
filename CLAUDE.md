# CLAUDE.md — memori proyek Sistem Undian

Konteks singkat untuk asisten AI (dan developer baru). Baca ini dulu, lalu dokumen di
`docs/perombakan/` untuk detail. Bahasa proyek: **Indonesia** (kode, komentar, commit, UI).

## Apa ini

Aplikasi undian (lucky draw) untuk acara: kelola peserta, hadiah, ronde, pra-pemenang,
lalu tampilkan undian 3D di monitor/proyektor/videotron. Dipakai offline di laptop
operator (Laragon, Windows) yang tersambung ke layar acara.

Stack: CodeIgniter 4.7 · PHP 8.2+ · MySQL 8.4 (MariaDB 10.11 juga jalan) · Tailwind 3.4
(build lokal, tema Midone *Enigma*) · Babylon.js 9.27 · GSAP · Howler.
Repo **private** (`arumiforge/undian`), branch utama `main`.

## Peta kode

| Lokasi | Isi |
|---|---|
| `app/Controllers/` | `Auth`, `Dashboard`, `Acara`, `Peserta`, `Hadiah`, `Ronde`, `PraPemenang`, `Pemenang`, `Undian`, `Brand`, `HadiahTemplate`, `Preset`, `Api/Stats` |
| `app/Services/UndianService.php` | inti undian: lock per acara, `draw()` dalam satu transaksi, CSPRNG + Fisher–Yates |
| `app/Services/ResetService.php` | reset data (scope `hasil`/`data`/`semua`, per acara) |
| `app/Models/Traits/AcaraScoped.php` | filter otomatis `acara_id` = acara aktif (find/update/delete/insert); `->semuaAcara()` untuk melewati |
| `app/Helpers/acara_helper.php` | `acara_aktif()`, `acara_aktif_id()`, `set_acara_aktif()`, `pastikan_acara_aktif()`, `filter_acara($builder)` |
| `app/Commands/` | `undian:install`, `admin:password`, `undian:reset`, `undian:backup`, `undian:fix-urls` |
| `app/Database/Migrations/` | 3 migrasi idempoten (base tables, acara, pembatalan pemenang + index) |
| `app/Views/` | view PHP mandiri per halaman (belum memakai `extend()`); partial bersama di `layout/` & `navbar/` |
| `public/assets/js/undian/` | layar undian 3D: `scene3d.js`, `layar.js`, `stage.js`, `tema.js`, `persiapan.js` |
| `resources/midone/` | sumber CSS admin (turunan Midone yang dibersihkan) + skrip salin vendor |
| `deploy/laragon/` | `install.bat`, `update.bat`, `menu.bat` |
| `tests/unit`, `tests/database` | PHPUnit (DB test butuh MySQL) |

## Aturan domain (jangan dilanggar)

1. **Server yang menentukan pemenang.** Browser hanya menerima sampel nama untuk animasi;
   hasil diambil sekali lewat `POST /undian/stop` dan disimpan dalam satu transaksi.
2. **Semua data terikat acara** (`acara_id`). Model peserta/hadiah/ronde/pra_pemenang/pemenang
   memakai `AcaraScoped`; query builder manual wajib `filter_acara()`.
3. **Lock undian per acara** (`undian_lock`), token 128-bit di sesi; `stop`/`release-lock`
   wajib membawa token yang sama.
4. **Layar undian & panel admin harus jalan tanpa internet.** Jangan tambah CDN, Google Fonts,
   atau request eksternal. Library baru → `resources/midone/package.json` (versi dipin) +
   `scripts/copy-vendor.mjs` → `public/assets/vendor/`.
5. Tata letak layar memakai unit panggung (rasio acara), bukan piksel layar.

## Aturan UI panel admin

- Setiap halaman admin: `<?= view('layout/head_assets', ['libs' => [...]]) ?>` tepat sebelum
  `</head>`, `<?= view('navbar/navbar', ['activePage' => '...']) ?>` di awal `<body>`,
  `<?= view('navbar/mobile') ?>` (footer) di akhir. `libs`: `jquery`, `select2`, `sweetalert2`,
  `flatpickr`, `alpine`, `gsap`.
- **Setelah menambah/mengubah kelas Tailwind di view atau JS: `cd resources/midone && npm run build:css`**
  lalu commit `public/assets/css/admin.css`. Tanpa build, kelas baru tidak berlaku.
  Kelas yang dirangkai dinamis (`` `bg-${x}-100` ``) → tambahkan ke `safelist`.
- Komponen gaya Midone: `.box`, `.top-bar`, `.top-menu`, `.top-dropdown`, `.mobile-menu__*`;
  warna `primary`, `theme-1`, `theme-2`, `success`, `warning`, `danger`, dll.
- Escape semua output (`esc()`); jangan echo flashdata/input mentah.
- Ikon: Font Awesome 6 (lokal). Font: Inter lokal (`public/assets/fonts/fonts.css`).

## Perintah

```bash
composer install                     # (pakai --no-dev bila hanya menjalankan app)
php spark undian:install --demo      # DB + migrasi + admin + data contoh
php spark serve                      # dev server http://localhost:8080
vendor/bin/phpunit                   # test (butuh dev deps)
cd resources/midone && npm ci && npm run build   # CSS admin + vendor lokal
```

Dokumen: [01 Analisis](docs/perombakan/01-ANALISIS.md) ·
[02 Desain](docs/perombakan/02-DESAIN-PEROMBAKAN.md) ·
[03 Deploy Laragon](docs/perombakan/03-DEPLOY-LARAGON.md) ·
[04 UI Midone + audit template](docs/perombakan/04-UI-MIDONE.md) ·
[Tahapan perbaikan](docs/TAHAPAN_PERBAIKAN.md).

## Status & riwayat (terbaru di atas)

- **2026-10-08 — UI Midone.** Panel admin pindah dari Tailwind Play CDN ke build lokal bertema
  Midone Enigma: navbar top-bar/top-menu, menu mobile geser, footer ringkas, login baru; semua
  CDN (Tailwind, Google Fonts, Font Awesome, SweetAlert2, jQuery, Select2, Flatpickr, Alpine)
  diganti aset lokal berversi pin. Template Midone diaudit — data/API key pihak ketiga, font
  eksternal, dependensi rawan, dan konten demo **tidak** dibawa (Dokumen 4). Template asli
  (877 halaman demo, .xd) tidak disimpan di repo.
- **2026-10-08 — Perombakan multi-acara** (PR #3): tabel `acara`, rasio layar, layar undian 3D
  Babylon.js, halaman persiapan, perintah `spark`, deploy Laragon.
- **Tahap 1–2**: environment Laragon + Nginx, CodeIgniter 4.7.4 via Composer.

## Pekerjaan lanjutan yang diketahui

- CSRF global belum aktif (`app/Config/Filters.php`), throttle login, logout via POST.
- View admin masih HTML mandiri berisi `<style>` sendiri; penyeragaman ke komponen Midone
  (`.box`, form, tabel) dan layout `extend()` bisa bertahap.
- Controller merujuk view yang belum ada: `dashboard/ringkasan`, `preset/*`.
- Dev deps Tailwind 3 punya advisory `braces`/`postcss-selector-parser` (build-time saja);
  solusi penuh = migrasi Tailwind 4.
