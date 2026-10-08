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

Halaman admin meng-`extend` layout `app/Views/layout/admin.php`; contoh lengkap dan daftar
komponen ada di [`CLAUDE.md`](../../CLAUDE.md#aturan-ui-panel-admin). Layout memanggil
`layout/head_assets` (CSS, font, ikon, library opsional lewat `$this->setVar('libs', [...])`).

Komponen ada di `src/css/components/ui.css` (tombol, form, tabel, badge, alert, kartu
statistik, modal, empty state, pager CodeIgniter, tema SweetAlert2) dan
`src/css/themes/enigma/top-nav.css` (navbar). Kelas komponen ikut di-purge bila tidak dipakai di
view — kecuali yang sengaja ditulis di luar `@layer` (pager & SweetAlert2, karena markup-nya
berasal dari vendor).

Ganti warna tema: ubah nilai `:root` di `tailwind.config.js` (lihat juga tema
`theme-1` s.d. `theme-4` di template asli), lalu `npm run build:css`.

## Catatan keamanan dependensi

`npm audit --omit=dev` → 0 kerentanan untuk library yang dikirim ke browser.
`npm audit` (dev) melaporkan `braces` / `postcss-selector-parser` lewat
`tailwindcss@3.4.x`; hanya dipakai saat build lokal terhadap berkas proyek
sendiri. Perbaikannya baru ada di Tailwind v4 (perubahan besar) — ditunda.
