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
| `tailwind.config.js` | token warna Midone (`primary`, `theme-1/2`, `success`, …) sebagai CSS variable, font Inter lokal, safelist kelas dinamis |
| `src/css/app.css` | entry: base → komponen → utilitas |
| `src/css/base/` | `box`, `image-fit`, `zoom-in`, `scrollbar-hidden`, global |
| `src/css/themes/enigma/top-nav.css` | top bar bertumpuk + top menu (ditulis ulang tanpa `@left4code/tw-starter`) |
| `src/css/components/mobile-menu.css` | menu geser mobile |
| `scripts/copy-vendor.mjs` | salin library (versi dipin) ke `public/assets/vendor/` |

Hasil build (di-commit agar Laragon tidak butuh Node):

- `public/assets/css/admin.css`
- `public/assets/vendor/{fontawesome,sweetalert2,jquery,select2,flatpickr,alpinejs}/`

`public/assets/js/admin.js` (menu mobile & dropdown) ditulis langsung, tanpa build.

## Build

Butuh Node 18+.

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
tidak akan berpengaruh. Kelas yang dirangkai di JavaScript (mis.
`` `bg-${warna}-100` ``) harus ditambahkan ke `safelist` di `tailwind.config.js`.

## Memakai di view

```php
<head>
    ...
    <style>/* style khusus halaman */</style>
    <?= view('layout/head_assets', ['libs' => ['sweetalert2']]) ?>
</head>
<body class="bg-gray-50">
<?= view('navbar/navbar', ['activePage' => 'peserta']) ?>
...
<?= view('navbar/mobile') ?>   <!-- footer -->
</body>
```

`libs` opsional: `jquery`, `select2`, `sweetalert2`, `flatpickr`, `alpine`, `gsap`.
Panggil `head_assets` tepat sebelum `</head>` supaya utilitas Tailwind dimuat
setelah `<style>` halaman (urutan cascade sama seperti saat memakai Tailwind CDN).

Kelas komponen Midone yang tersedia: `.box`, `.image-fit`, `.zoom-in`,
`.scrollbar-hidden`, `.top-bar`, `.top-nav`, `.top-menu`, `.top-menu--active`,
`.top-menu--cta`, `.top-dropdown`, `.mobile-menu__*`, warna `bg-primary`,
`text-theme-1`, `from-theme-1 to-theme-2`, dll. Plugin `@tailwindcss/forms`
memakai strategi kelas: tambahkan `form-input`, `form-select`,
`form-checkbox` bila ingin gaya form bawaan.

Ganti warna tema: ubah nilai `:root` di `tailwind.config.js` (lihat juga tema
`theme-1` s.d. `theme-4` di template asli), lalu `npm run build:css`.

## Catatan keamanan dependensi

`npm audit --omit=dev` → 0 kerentanan untuk library yang dikirim ke browser.
`npm audit` (dev) melaporkan `braces` / `postcss-selector-parser` lewat
`tailwindcss@3.4.x`; hanya dipakai saat build lokal terhadap berkas proyek
sendiri. Perbaikannya baru ada di Tailwind v4 (perubahan besar) — ditunda.
