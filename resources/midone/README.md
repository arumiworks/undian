# UI panel admin (turunan Midone)

Sumber CSS panel admin Sistem Undian. Diturunkan dari template **Midone – jQuery
Tailwind HTML Admin Template** (LEFT4CODE, ThemeForest item 26366820, tema
*Enigma*), lalu dibersihkan. Hanya bagian yang dipakai yang disimpan di sini;
halaman demo, gambar contoh, file desain (.xd), dan dependensi yang tidak
dipakai **tidak** dibawa. Hasil audit: [docs/perombakan/04-UI-MIDONE.md](../../docs/perombakan/04-UI-MIDONE.md).

> Lisensi Midone adalah lisensi komersial ThemeForest (bukan open source).
> Repo ini private; jangan publikasikan folder ini atau hasil turunannya
> tanpa memeriksa ketentuan lisensi yang dibeli.

## Isi

| Berkas | Fungsi |
|---|---|
| `postcss.config.js` | build lewat `@tailwindcss/postcss` (import, nesting, prefix & minify ditangani Tailwind) |
| `src/css/app.css` | entry: preflight → base → komponen → utilitas; daftar `@source` (berkas yang dipindai) & plugin forms |
| `src/css/tailwind/theme.css` | `@theme`: palet warna Tailwind 3 (hex), token Midone (`primary`, `theme-1/2`, `success`, …), font Inter lokal |
| `src/css/tailwind/compat-v3*.css` | perilaku Tailwind 3 yang berubah di v4 (warna border, placeholder, kursor tombol, `space-*`, `divide-*`) |
| `src/css/base/` | `_tema.css` (warna tema `:root`), `box`, `image-fit`, `zoom-in`, `scrollbar-hidden`, global |
| `src/css/themes/enigma/top-nav.css` | top bar bertumpuk + top menu (ditulis ulang tanpa `@left4code/tw-starter`) |
| `src/css/components/mobile-menu.css` | menu geser mobile |
| `scripts/copy-vendor.mjs` | salin library (versi dipin) ke `public/assets/vendor/` |

Hasil build (di-commit agar Laragon tidak butuh Node):

- `public/assets/css/admin.css`
- `public/assets/vendor/{fontawesome,sweetalert2,jquery,select2,flatpickr,alpinejs}/`

`public/assets/js/admin.js` (menu mobile & dropdown) ditulis langsung, tanpa build.

## Build

Butuh **Node 22+** (`postcss-cli` 12). Tailwind CSS **4.3.3** (dipin persis).

```bash
cd resources/midone
npm ci
npm run build        # CSS + salin vendor
npm run build:css    # hanya CSS
npm run watch        # CSS, mode pantau saat mengedit view
```

**Wajib build ulang CSS setiap kali menambah kelas Tailwind baru di view
(`app/Views/**/*.php`) atau `public/assets/js/**`.** Tailwind hanya
menghasilkan kelas yang ditemukan saat build; kelas baru yang belum di-build
tidak akan berpengaruh. Berkas yang dipindai diatur dengan `@source` di `src/css/app.css`
(`app/Views`, `app/Helpers`, `public/assets/js`). Kelas yang dirangkai di JavaScript (mis.
`` `bg-${warna}-100` ``) tidak terdeteksi — daftarkan lengkap dengan
`@source inline("bg-red-100 bg-lime-100");` di `src/css/app.css` (pengganti `safelist` v3).
`npm run watch` membangun ulang saat view yang sudah ada diubah; setelah menambah **berkas**
baru, jalankan ulang `watch` atau `npm run build:css`.

## Memakai di view

Halaman admin meng-`extend` layout `app/Views/layout/admin.php`; contoh lengkap dan daftar
komponen ada di [`CLAUDE.md`](../../CLAUDE.md#aturan-ui-panel-admin). Layout memanggil
`layout/head_assets` (CSS, font, ikon, library opsional lewat `$this->setVar('libs', [...])`).

Komponen ada di `src/css/components/ui.css` (tombol, form, tabel, badge, alert, kartu
statistik, modal, empty state, pager CodeIgniter, tema SweetAlert2) dan
`src/css/themes/enigma/top-nav.css` (navbar). Komponen ditulis sebagai CSS biasa (tanpa
`@layer`) sehingga selalu ikut terbangun; `@apply` hanya boleh memakai utilitas Tailwind, bukan
kelas komponen lain (dasar `.box` dipakai bersama `.report-box`/`.modal-box` lewat selektor di
`base/_box.css`).

Ganti warna tema: ubah nilai `:root` di `src/css/base/_tema.css` (format `R G B`; lihat juga tema
`theme-1` s.d. `theme-4` di template asli), lalu `npm run build:css`.

## Tailwind 4 — catatan migrasi dari v3

Dimigrasikan dari Tailwind 3.4.19 dengan tampilan dipertahankan (dibandingkan piksel per
piksel di 1440 px & 390 px, semua halaman admin). Hal yang perlu diketahui saat menulis kelas:

- **Browser minimum:** Chrome/Edge 111+, Safari 16.4+, Firefox 128+ (Tailwind 4 memakai
  `@property`, `color-mix()`, cascade layer untuk variabel). Laptop operator (Windows +
  Laragon) memakai Chrome/Edge terbaru — aman; browser lama akan menampilkan panel tanpa
  sebagian warna transparan/bayangan.
- **Nama kelas yang berganti di v4** (pakai nama baru): `shadow-sm` → `shadow-xs`,
  `shadow` → `shadow-sm`, `rounded-sm` → `rounded-xs`, `rounded` → `rounded-sm`,
  `blur-sm` → `blur-xs`, `blur`/`backdrop-blur` → `blur-sm`/`backdrop-blur-sm`,
  `drop-shadow-sm` → `drop-shadow-xs`, `outline-none` → `outline-hidden`,
  `ring` → `ring-3`, `bg-gradient-to-*` → `bg-linear-to-*`, `flex-shrink-*`/`flex-grow-*` →
  `shrink-*`/`grow-*`, `bg-opacity-*` dkk. → `bg-black/50`, `bg-[--x]` → `bg-(--x)`.
  `shadow-sm`, `rounded-sm`, `blur-sm` **tetap ada tetapi ukurannya berbeda** dari v3.
- **Palet warna = palet v3 (hex)**, bukan oklch v4 (`src/css/tailwind/theme.css`); gradien
  baru diinterpolasi di oklab (`bg-linear-to-*`, beda tipis dari v3 sRGB; tambahkan `/srgb`
  bila perlu sama persis).
- **Dipertahankan seperti v3** (`compat-v3*.css`): warna border bawaan `gray-200`, placeholder
  `gray-400`, kursor pointer di tombol, `ring` 3 px biru, dan `space-x/y-*` (margin-top di anak
  kedua dst. — jadi `csrf_field()` tetap aman di akhir form `space-y-*`, dan margin anak seperti
  `.form-actions` tetap kalah). `divide-x/y-*` memakai cara v4 + koreksi elemen tak tampil di akhir.
- `hover:` di v4 hanya aktif pada perangkat yang mendukung hover (`@media (hover: hover)`) —
  di ponsel/tablet tidak ada lagi efek hover yang "menempel" setelah disentuh. Di laptop sama.
- Di `@apply` dalam komponen, hindari `leading-*` bila view mungkin menimpa ukuran teks
  dengan `text-*`: di v4 `leading-*` menang atas line-height bawaan `text-*` (tulis
  `line-height` biasa, lihat `.report-box__value`).
- Tanpa cascade layer: komponen & utilitas sengaja tidak dibungkus `@layer` agar CSS vendor
  (Font Awesome, Select2, Flatpickr, SweetAlert2) dan `<style>` di view bersaing dengan
  spesifisitas seperti di v3. Jangan menambah `@layer components` di berkas CSS ini.

## Catatan keamanan dependensi

`npm audit` (termasuk dev) → **0 kerentanan** (per 2026-10-08). Advisory `braces` /
`postcss-selector-parser` dari `tailwindcss@3.4.x` hilang setelah migrasi ke Tailwind 4.

Catatan: build memakai `@tailwindcss/postcss` + `postcss-cli`, **bukan** `@tailwindcss/cli` —
`@tailwindcss/cli@4.3.3` mengunci `@parcel/watcher@2.5.1` yang masih membawa
`micromatch` → `braces` (advisory high, belum ada versi perbaikan).
