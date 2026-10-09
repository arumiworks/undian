# Dokumen 4 — UI Panel Admin dari Template Midone

> [1. Analisis](01-ANALISIS.md) · [2. Desain Perombakan](02-DESAIN-PEROMBAKAN.md) · [3. Deploy Laragon](03-DEPLOY-LARAGON.md) · **4. UI Midone** · [5. Rencana Perubahan Layar](05-RENCANA-PERUBAHAN-LAYAR.md)

Dokumen ini mencatat (1) audit keamanan template **Midone – jQuery Tailwind HTML Admin
Template** (LEFT4CODE) yang diunggah sebagai `Midone_Tailwind.zip`, (2) bagian yang
diambil dan yang dibuang, dan (3) perubahan panel admin.

---

## 1. Ringkasan

| | Sebelum | Sesudah |
|---|---|---|
| CSS admin | `cdn.tailwindcss.com` (Play CDN, dikompilasi di browser, bukan untuk produksi) | `public/assets/css/admin.css` hasil build Tailwind 3.4 (± 55 KB); sejak §8 Tailwind 4.3 (± 91 KB) |
| Font | Google Fonts | Inter lokal (`public/assets/fonts`) |
| Ikon & library | Font Awesome, SweetAlert2 `@11`, Alpine `@3.x.x`, Flatpickr (tanpa versi), jQuery, Select2, GSAP, Howler, Confetti dari 4 CDN | lokal di `public/assets/vendor/`, versi dipin di `resources/midone/package.json` |
| Navigasi | navbar putih + bar bawah mobile + footer berisi tautan pribadi | top bar + top menu gaya Midone *Enigma*, menu geser mobile, footer ringkas |
| Login | kartu ungu "glass" | tata letak login Midone (ilustrasi + formulir) |
| Internet saat acara | wajib untuk halaman admin | **tidak perlu** — seluruh aplikasi jalan offline (menutup roadmap O-08) |

Sumber turunan Midone yang dibersihkan: [`resources/midone/`](../../resources/midone/README.md).

---

## 2. Isi arsip yang diaudit

| Folder | Isi | Diambil? |
|---|---|---|
| `Source/*.html` | 877 halaman demo (4 tema × 3 layout × ±73 halaman) | Tidak — hanya pola markup top menu, mobile menu, login |
| `Source/src/css` | Tailwind entry, komponen dasar, CSS tema, CSS vendor | Sebagian (lihat §4), ditulis ulang |
| `Source/src/js` | pembungkus vendor, komponen chart, loader peta, tabulator | Tidak |
| `Source/src/images` | 49 foto contoh (`fakers/`), ilustrasi SVG, logo | Hanya `illustration.svg` (login) |
| `Source/tailwind.config.js`, `postcss.config.js`, `esbuild.config.js`, `package.json` | konfigurasi build | Token warna & plugin saja |
| `Documentation/` | dokumentasi HTML + bundle JS 1,7 MB | Tidak |
| `Design File/Midone.xd` | file desain Adobe XD (5 MB) | Tidak |

Metode audit: pencarian pola statis (grep) di seluruh 1.121 berkas — `eval`, `new Function`,
`atob`, `fromCharCode`, `document.write`, `XMLHttpRequest`/`fetch`/`sendBeacon`/`WebSocket`,
`child_process`, `postinstall`, URL eksternal, `<script>` inline, `<iframe>`, isi SVG
(`<script>`, `on*=`, `foreignObject`, tautan eksternal), jenis berkas (PHP/shell/exe/bat/.htaccess),
plus pembacaan manual berkas build dan JS sumber.

---

## 3. Temuan

Tingkat keyakinan menunjukkan seberapa yakin temuan itu benar **berdasarkan audit statis**;
bukan analisis dinamis.

| # | Temuan | Lokasi | Risiko | Keyakinan | Tindakan |
|---|---|---|---|---|---|
| T-01 | Loader peta mengambil data dari host pihak ketiga tak dikenal `https://dummy-wrvf.vercel.app/location.json` setiap kali halaman dashboard dibuka | `src/js/components/base/leaflet-map-loader.js` (dipakai 49 halaman) | Sedang — isi host bisa diganti kapan saja oleh pemiliknya; membocorkan IP/Referer pengguna; bukan bagian dari library resmi | Tinggi | **Tidak diambil** |
| T-02 | API key Thunderforest milik pihak lain ditanam di HTML (`data-api-key="1e86fd…"`) | 49 halaman dashboard | Sedang — kredensial bocor; memakainya melanggar ketentuan layanan dan request ke tile server melacak pengguna | Tinggi | **Tidak diambil** |
| T-03 | Tabel demo memuat data dari `https://dummy-data.left4code.com` | `src/js/pages/tabulator.js` | Rendah — permintaan ke server penjual template | Tinggi | **Tidak diambil** |
| T-04 | Font Roboto dimuat dari `fonts.gstatic.com` | `src/css/fonts/_roboto.css` | Rendah — privasi & aplikasi gagal tampil benar tanpa internet | Tinggi | Diganti Inter lokal |
| T-05 | Dependensi usang/berkerentanan di `package.json`: `xlsx@^0.18.5` (advisory publik prototype pollution & ReDoS; SheetJS tidak lagi rilis di npm), `axios@^1.1.2` (beberapa advisory diperbaiki di 1.6+), `dropzone@6.0.0-beta`, `ckeditor5@35` | `Source/package.json` | Sedang bila dipakai | Sedang (versi tepat bergantung lockfile yang tidak disertakan) | **Tidak diambil**; library yang dipakai dipin ulang & `npm audit --omit=dev` = 0 |
| T-06 | Tautan pemasaran ThemeForest di semua 877 halaman, email selebriti palsu (`…@left4code.com`), 49 foto contoh, meta `csrf-token` statis peninggalan Laravel | HTML demo | Rendah — sampah/konten pihak ketiga | Tinggi | **Tidak diambil** |
| T-07 | 19 berkas `.DS_Store` | seluruh arsip | Rendah — metadata macOS | Tinggi | **Tidak diambil** |
| T-08 | `eval(` di `Documentation/dist/js/app.js` | 2 kemunculan | Tidak ada — keduanya di dalam komentar | Tinggi | Tidak relevan (folder tidak dipakai) |

Tidak ditemukan: berkas PHP/shell/biner, `<script>` inline di HTML demo, iframe, kode
ter-obfuscate di `src/`, skrip `postinstall`, atau akses jaringan di `esbuild.config.js`.

**Keterbatasan audit.** (1) Statis saja, tanpa menjalankan halaman di sandbox jaringan.
(2) `node_modules`/`dist` template tidak ada di arsip, jadi library vendor versi template
tidak diaudit — library yang dipakai di sini diambil ulang dari npm dengan versi dipin.
(3) Bundle `Documentation/dist/js/app.js` (1,7 MB) hanya dipindai pola, tidak dibaca
penuh; tidak dipakai. (4) File `.xd` biner tidak diperiksa isinya.

### 3.1 Temuan di kode proyek sendiri (ikut dibersihkan)

| # | Temuan | Tindakan |
|---|---|---|
| P-01 | Animasi logo GSAP di navbar memanggil `gsap` global, padahal sebagian besar halaman tidak memuat GSAP → `ReferenceError` di konsol; animasi berulang tanpa henti | Dihapus (navbar baru tanpa animasi JS) |
| P-02 | Footer (`navbar/mobile.php`) memuat nomor WhatsApp & akun Instagram/Facebook pribadi, nomor telepon yang label & tautannya berbeda, tautan "Bootstrap Docs" (proyek tidak memakai Bootstrap), jam sesi palsu "00:00", dan `fetch('/api/stats')` di setiap halaman | Diganti footer ringkas |
| P-03 | `layout/admin_header.php` & `admin_footer.php` tidak dipakai, berisi notifikasi dummy & CDN | Dihapus |
| P-04 | Pesan flash di login dicetak tanpa `esc()` | Di-escape |
| P-05 | `breadcrumb.php` mencetak label/URL tanpa escape | Di-escape |
| P-06 | Versi CDN mengambang (`sweetalert2@11`, `alpinejs@3.x.x`, `flatpickr` tanpa versi) → kode yang dijalankan bisa berubah tanpa sepengetahuan | Dipin & lokal |
| P-07 | Dashboard memuat GSAP, Howler, Confetti tanpa memakainya | Dihapus dari dashboard |
| P-08 | Label menu tidak jelas (`W`, `Win`) | `Pra-Pemenang`, `Pemenang` |

Catatan SweetAlert2: beberapa rilis lama 11.x (2022) memuat kode "protestware" yang aktif
di domain `.ru/.su/.by/.рф`. Versi yang dipin (11.26.25) sudah diperiksa — penanda kode
tersebut tidak ditemukan.

---

## 4. Yang diambil dari Midone

| Dari template | Menjadi | Perubahan |
|---|---|---|
| Token warna di `tailwind.config.js` (tema default Enigma: `blue-800/900`) | `resources/midone/tailwind.config.js` (sejak §8: `src/css/base/_tema.css` + `src/css/tailwind/theme.css`) | hanya `:root`; dark mode & tema 1–4 tidak dibawa; forms plugin strategi `class` |
| `_box.css`, `_image-fit.css`, `_zoom-in.css`, `_scrollbar-hidden.css` | `src/css/base/` | disederhanakan |
| `themes/enigma/top-nav.css` | `src/css/themes/enigma/top-nav.css` | ditulis ulang tanpa `@left4code/tw-starter`, tanpa loop `postcss-advanced-variables`; animasi masuk CSS murni + `prefers-reduced-motion` |
| Markup mobile menu (simplebar + jQuery-like `dom.js`) | `navbar/navbar.php` + `public/assets/js/admin.js` | vanilla JS, tanpa simplebar/lucide/tailwind-merge |
| Halaman login Enigma | `auth/login.php` | ilustrasi SVG lokal |

Ikon tetap Font Awesome (bukan Lucide seperti Midone) agar ±1.000 ikon di halaman lama tidak
perlu diganti.

---

## 5. Dampak & risiko perubahan

- **Kelas Tailwind baru wajib build ulang** (`cd resources/midone && npm run build:css`).
  Dengan CDN, kelas apa pun langsung jalan; sekarang tidak. Ini risiko regresi terbesar —
  dicatat di `CLAUDE.md` dan README.
- Urutan cascade dijaga sama dengan CDN (CSS dimuat sebelum `</head>`, setelah `<style>` halaman).
  Selisih kecil tetap mungkin karena Play CDN memakai Tailwind versi terbaru saat dimuat,
  sedangkan build dipin ke 3.4.19 (sejak §8: 4.3.3).
- ~~Halaman lama tetap memakai gaya masing-masing di dalam konten.~~ Sudah diseragamkan — lihat §7.
- Tidak ada perubahan controller, route, model, atau layar undian 3D.

---

## 6. Verifikasi

Dijalankan 2026-10-08 di container Linux (PHP 8.3, **MariaDB 10.11**, bukan MySQL 8.4),
`php spark undian:install --demo`, lalu Chromium headless (Playwright):

| Cek | Hasil |
|---|---|
| `php -l` view yang diubah | tanpa error |
| Login (desktop 1440 px & ponsel 390 px), validasi kosong/pendek, password salah | tampil; pesan `errors` & `error` muncul |
| 23 halaman admin (dashboard, acara + tambah/edit, peserta + tambah/edit, hadiah + tambah/edit, ronde + tambah/edit, pra-pemenang + tambah, pemenang + by-hadiah/by-ronde, undian, brand + tambah, hadiahtemplate + tambah) × 2 lebar layar | HTTP 200 |
| Request ke host selain server lokal | **0** |
| Error JavaScript / `console.error` | **0** |
| Menu mobile, dropdown akun, pemilih acara (tutup saat klik di luar), Select2, Flatpickr | berfungsi |
| `npm audit --omit=dev` | 0 kerentanan |

Belum diuji: Laragon/Nginx di Windows, MySQL 8.4, browser selain Chromium, alur simpan/hapus
tiap form (hanya tampilan yang diuji), dan layar undian 3D (tidak diubah). Perbandingan
piksel-per-piksel dengan tampilan lama (CDN) tidak dilakukan — selisih kecil di isi
halaman mungkin ada. *(Terjawab: Laragon/Nginx di Windows, MySQL 8.4, alur simpan/hapus dan layar
undian 3D lulus UAT di Laragon 2026-10-09 — [`docs/UAT.md`](../UAT.md).)*

---

## 7. Tahap 2 — penyeragaman semua halaman

Semua halaman admin kini memakai **satu layout** (`app/Views/layout/admin.php`) dan komponen
gaya Midone di `resources/midone/src/css/components/ui.css`. Aturan pakai ada di
[`CLAUDE.md`](../../CLAUDE.md#aturan-ui-panel-admin).

### 7.1 Yang diseragamkan

| Unsur | Sebelum | Sesudah |
|---|---|---|
| Kerangka halaman | 22 view HTML mandiri, tiap halaman memuat `<head>`, navbar, footer, CSS sendiri | `extend('layout/admin')` + section `styles` / `content` / `scripts` |
| Navbar Brand & Template Hadiah | navbar lama "Sistem Undian Rucika" sendiri | navbar bersama; tautan di menu akun → **Data master** (juga di menu mobile) |
| Header halaman | `text-3xl`/`text-4xl`, ikon & hero gradien berbeda-beda | `.page-header` (judul, keterangan, tombol aksi kanan) + breadcrumb seragam |
| Tombol utama | gradien indigo→ungu, hijau, biru acak | `.btn-primary` (biru Enigma) + varian `outline`, `danger`, dll. |
| Kartu statistik | gradien warna-warni, pil kecil, kotak putih — beda tiap halaman | `.report-box` (ikon bulat, angka, label) |
| Form | border/padding/fokus berbeda, toggle kustom | `.form-label` / `.form-control` / `.form-select` / `.form-switch`, `.form-actions` |
| Tabel | header gradien ungu, padding berbeda | `.table` (header slate, hover) dalam `.box` |
| Status | warna bebas per halaman | `.badge-*` (success, danger, warning, primary, secondary) |
| Pesan flash | 6 gaya berbeda, sebagian tanpa escape | satu partial `layout/flash` (di-escape) |
| Toast & modal | 3 implementasi toast, overlay modal berbeda | `showToast()` global + `.modal-*` |
| Pager | CSS pager disalin di halaman | gaya global untuk pager CodeIgniter |

### 7.2 Bug yang ikut diperbaiki (ditemukan saat uji fungsi)

| Bug | Dampak | Perbaikan |
|---|---|---|
| `template_id` kosong disimpan sebagai `''` | **tambah/ubah hadiah tanpa template selalu gagal** (foreign key / integer kosong di MySQL/MariaDB) | `Hadiah::simpan/update`: kosong → `NULL` |
| Upload gambar/background di halaman edit hadiah memanggil `hadiah/uploadGambar/…` | selalu 404 (route sebenarnya `upload-gambar` / `upload-bg`) | URL diperbaiki |
| Skrip validasi memakai `document.querySelector('form')` | sejak navbar memuat form pemilih acara, validasi klien menempel ke form yang salah (hadiah, brand, template) | form diberi `id` |
| Batas ukuran file di klien `2*10240*10240` | cek "20 MB" sebenarnya ±200 MB | `20*1024*1024` / `50*1024*1024`, sama dengan server |
| `<script>` pembuka gambar di dalam loop dashboard | listener dipasang berulang per hadiah | dipasang sekali |
| Gambar hadiah kosong di dashboard | ikon gambar rusak | placeholder ikon |
| `updated_at` kosong | tampil "01/01/1970" | tampil "-" |
| Breadcrumb Ronde/Edit didefinisikan tapi tak tampil | — | tampil lewat layout |

### 7.3 Verifikasi tahap 2

Lingkungan sama dengan §6 (PHP 8.3, MariaDB 10.11, Chromium/Playwright).

- 23 halaman admin × lebar 1440 px dan 6 halaman × 390 px: HTTP 200, **0 request eksternal,
  0 error JS**, tanpa scroll horizontal di ponsel.
- Uji fungsi otomatis (29 cek, semua lulus setelah perbaikan §7.2): tambah/edit ronde & ubah status
  (AJAX); tambah/edit/cari peserta, bar aksi massal, modal import; validasi klien, tambah/edit
  hadiah, saklar & badge pratinjau, upload gambar, bar hapus massal; tambah pra-pemenang (Select2),
  modal statistik; modal verifikasi & menu export pemenang; tambah brand, slug & tambah template;
  simpan acara, dropdown reset; persiapan undian (pilih hadiah+ronde → pratinjau iframe & tombol
  mulai aktif); menu akun → Data master.
- Uji hapus: ronde (modal konfirmasi; ronde *dibuka* ditolak server sesuai aturan, setelah ditutup
  terhapus), peserta (hapus massal SweetAlert2), hadiah (`confirm()`).
- Belum diuji: Laragon/Windows & MySQL 8.4, import Excel, export PDF/Excel, layar undian 3D
  (tidak diubah). *(Terjawab: semuanya lulus UAT di Laragon 2026-10-09 — [`docs/UAT.md`](../UAT.md) A–J.)*

---

## 8. Migrasi Tailwind CSS 4 (2026-10-08)

Tujuan: menutup advisory dev `braces` / `postcss-selector-parser` yang ikut `tailwindcss@3.4.x`
tanpa mengubah tampilan. Hasil: `npm audit` (termasuk dev) **0 kerentanan**.

| | Tailwind 3 | Tailwind 4 |
|---|---|---|
| Versi | `tailwindcss` 3.4.19 + `@tailwindcss/forms` 0.5.10 | `tailwindcss` / `@tailwindcss/postcss` **4.3.3** + `@tailwindcss/forms` 0.5.11 |
| Pipeline | `postcss-cli` 11 + `postcss-import` + `tailwindcss/nesting` + `autoprefixer` + `cssnano` | `postcss-cli` 12 + `@tailwindcss/postcss` (import, nesting, prefix & minify oleh Lightning CSS) |
| Konfigurasi | `tailwind.config.js` | CSS: `src/css/tailwind/theme.css` (`@theme`), `@source`, `@plugin` di `src/css/app.css` |
| Kelas dinamis | `safelist` | `@source inline("…")` |
| Node | 18+ | **22+** |

Keputusan:

- **`@theme` di CSS, bukan `@config`.** Konfigurasinya kecil (warna, font, forms) sehingga mudah
  dikonversi; `@config` akan membawa API JS v3 (`tailwindcss/lib/util/color`) yang tidak ada di v4.
  Palet warna sengaja memakai **nilai hex Tailwind 3** (bukan oklch v4) agar warna identik.
  Warna Midone tetap berupa variabel `R G B` di `:root` (`base/_tema.css`) karena CSS di view
  memakai `rgb(var(--color-primary) / .2)`; utilitas membacanya lewat `@theme inline reference`.
- **`@tailwindcss/postcss`, bukan `@tailwindcss/cli`.** CLI 4.3.3 mengunci `@parcel/watcher@2.5.1`
  → `micromatch` → `braces` (advisory high tanpa perbaikan), jadi tidak menutup advisory.
  Nama skrip npm (`build`, `build:css`, `watch`, `vendor`) tidak berubah; CI tidak perlu diubah.
- **Tanpa cascade layer.** Preflight, komponen, dan utilitas diimpor tanpa `@layer` sehingga
  urutan & spesifisitas sama dengan v3. Dengan layer, CSS vendor (Font Awesome, Select2,
  Flatpickr, SweetAlert2) dan `<style>` di view akan selalu menang atas utilitas Tailwind.
- **Perilaku v3 dipertahankan** (`src/css/tailwind/compat-v3*.css`): warna border bawaan,
  warna placeholder, kursor tombol, `ring` 3 px, `space-x/y-*` cara v3 (utilitas tambahan
  bernama sama), koreksi `divide-*` untuk elemen tak tampil di akhir kontainer. `.btn:hover`
  meredupkan warna 90% kini ditulis per varian (v4 tidak memakai `--tw-bg-opacity`).
  `.form-select` menyalin gaya dasar plugin forms (utilitas `form-select` plugin tidak dibangun
  agar tidak menimpa komponen).
- `hover:` mengikuti v4 (hanya pada perangkat ber-hover); di laptop operator tidak berbeda.

Kelas yang diganti nama di view (19 berkas): `shadow-sm`→`shadow-xs`, `shadow`→`shadow-sm`,
`rounded-sm`→`rounded-xs`, `rounded`→`rounded-sm`, `focus:outline-none`→`focus:outline-hidden`,
`backdrop-blur`→`backdrop-blur-sm`, `bg-gradient-to-{b,br}`→`bg-linear-to-{b,br}`.

**Kompatibilitas browser:** Tailwind 4 butuh **Chrome/Edge 111+, Safari 16.4+, Firefox 128+**.
Laptop operator (Windows + Laragon) memakai Chrome/Edge terbaru — aman. Browser lebih lama
(mis. Windows 7 dengan Chrome 109) tidak didukung untuk panel admin.

Verifikasi (PHP 8.3, MariaDB 10.11, Chromium 141 headless/Playwright): 30 halaman (login,
dashboard, acara + tambah/edit + uji layar, persiapan undian, peserta/hadiah/ronde/brand/template
hadiah/preset + tambah/edit, pra-pemenang + tambah, pemenang + per hadiah/per ronde) × 1440 px
& 390 px, ditambah menu mobile terbuka, dropdown akun, fokus input, dialog SweetAlert2, dan 10
keadaan hover — dibandingkan piksel dengan build v3: **tidak ada perbedaan > 15/255 selain data
(log aktivitas dashboard), 1 piksel antialias logo, dan ikon datalist bawaan Chrome mobile**;
0 request eksternal, 0 error JS.

