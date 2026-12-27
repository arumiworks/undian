# Komponen Pihak Ketiga

Sistem Undian bersifat proprietary (lihat [`LICENSE`](LICENSE)). Komponen di bawah ini
**bukan** milik pemegang hak cipta Sistem Undian dan tetap tunduk pada lisensinya
masing-masing. Versi dan lisensi diperiksa dari berkas/paket itu sendiri pada 2026-10-08.

## Disertakan di repositori (`public/assets/`, `resources/midone/`)

| Komponen | Versi | Lisensi | Lokasi | Sumber lisensi |
|---|---|---|---|---|
| Babylon.js | 9.27.0 | Apache-2.0 | `public/assets/vendor/babylon/` | `LICENSE.md` di folder yang sama |
| GSAP | 3.13.0 | **GSAP Standard License** (bukan open source; bebas biaya) | `public/assets/vendor/gsap/` | header berkas → https://gsap.com/standard-license |
| howler.js (build core) | 2.2.4 | MIT | `public/assets/vendor/howler/` | `LICENSE.md` di folder yang sama |
| Font Awesome Free | 6.7.2 | ikon CC BY 4.0 · font SIL OFL 1.1 · kode MIT | `public/assets/vendor/fontawesome/` | `LICENSE.txt` |
| jQuery | 3.7.1 | MIT | `public/assets/vendor/jquery/` | `LICENSE.txt` |
| Select2 | 4.1.0-rc.0 | MIT | `public/assets/vendor/select2/` | `LICENSE.md` |
| SweetAlert2 | 11.26.25 | MIT | `public/assets/vendor/sweetalert2/` | `LICENSE` |
| flatpickr | 4.6.13 | MIT | `public/assets/vendor/flatpickr/` | `LICENSE.md` |
| Alpine.js | 3.14.9 | MIT | `public/assets/vendor/alpinejs/` | `package.json` paket npm |
| Inter, Montserrat, Orbitron, Bebas Neue | subset latin | SIL OFL 1.1 | `public/assets/fonts/` | Google Fonts |
| Anton, Oswald, Playfair Display, Poppins (800), Cinzel | @fontsource 5.3.0, subset latin | SIL OFL 1.1 | `public/assets/fonts/` | npm `@fontsource/*` (font judul hadiah) |
| Template **Midone** (LEFT4CODE, ThemeForest 26366820, tema Enigma) | — | **Lisensi komersial ThemeForest** | turunan di `resources/midone/` → `public/assets/css/admin.css`, `public/assets/images/midone/` | [`resources/midone/README.md`](resources/midone/README.md) |
| **Shadcn Studio** (komponen, blok, tema) | salinan zip 2026-12-28 | MIT + Commons Clause (gratis); konten premium butuh lisensi berbayar | `resources/shadcnstudio/` | https://shadcnstudio.com/license · [`resources/shadcnstudio/README.md`](resources/shadcnstudio/README.md) |
| Three.js | 0.188.0 | MIT | `laravel/package.json` (rewrite) | https://github.com/mrdoob/three.js |
| Hugeicons React + core free | 1.1.11 / 4.5.1 | MIT | `laravel/package.json` (rewrite) | https://hugeicons.com |
| Gotenberg | 9 | MIT | image Docker `gotenberg/gotenberg:9` | https://gotenberg.dev |

Catatan Midone: hak pakai mengikuti lisensi ThemeForest yang dibeli pemilik proyek.
Turunannya tidak boleh dipublikasikan atau dibagikan di luar ketentuan lisensi tersebut.

Catatan Shadcn Studio: sumber di `resources/shadcnstudio/` hanya untuk membangun aplikasi undian
di repo privat. Jangan menjual atau menerbitkan ulang komponen, tema, atau turunannya sebagai
pustaka/starter kit. Konten premium hanya boleh dipakai jika pemilik proyek memegang lisensi
yang sah.

## Dipasang lewat Composer/npm (tidak di-commit)

| Komponen | Versi | Lisensi |
|---|---|---|
| CodeIgniter 4 (`codeigniter4/framework`) | 4.7.7 | MIT |
| PhpSpreadsheet (`phpoffice/phpspreadsheet`) | 5.10.0 | MIT |
| Intervention Image (`intervention/image`) | 3.11.9 | MIT |
| laminas-escaper | ^2.18 | BSD-3-Clause |
| mPDF (`mpdf/mpdf`, export PDF pemenang) | 8.3.1 | **GPL-2.0-only** (lihat catatan) |
| FPDI (`setasign/fpdi`, dependensi mPDF) | 2.6.12 | MIT |
| DeepCopy (`myclabs/deep-copy`, dependensi mPDF) | 1.14.0 | MIT |
| random_compat (`paragonie/random_compat`, dependensi mPDF) | 9.99.100 | MIT |
| `psr/http-message`, `mpdf/psr-http-message-shim`, `mpdf/psr-log-aware-trait` (dependensi mPDF) | 2.0 / 2.0.1 / 3.0.0 | MIT |
| Font DejaVu (dibawa mPDF, `vendor/mpdf/mpdf/ttfonts/`) | — | Bitstream Vera / DejaVu (bebas pakai & sebar) |
| Tailwind CSS + `@tailwindcss/postcss` (build saja) | 4.3.3 | MIT |
| `@tailwindcss/forms` (build saja) | 0.5.11 | MIT |

Catatan mPDF (GPL-2.0-only): mPDF menggantikan dompdf (LGPL) atas permintaan pengguna (PR #27). GPL tidak
membatasi pemakaian sendiri; kewajiban membuka kode sumber baru berlaku bila aplikasi **didistribusikan**.
**Keputusan pengguna 2026-10-10:** aplikasi tidak dijual/diserahkan ke klien dan acara selalu privat &
non-komersial → mPDF tetap dipakai. Bila suatu saat aplikasi akan didistribusikan, minta pendapat hukum atau
kembali ke dompdf (cukup `RekapHasilService::pdf()` + template `pemenang/pdf.php`). mPDF dipasang lewat Composer
di `vendor/` tanpa diubah; jangan menyalin kodenya ke `app/`.

Logo situs (`public/assets/logo/logo.svg`, `logo.png`, `favicon.ico`) = ikon "apple" Font Awesome Free 6.7.2
(CC BY 4.0). Logo Apple adalah merek dagang Apple Inc.; dipakai karena acara privat & non-komersial
(keputusan pengguna 2026-10-10).

Daftar lengkap termasuk dependensi tidak langsung: `composer licenses` (PHP) dan
`resources/midone/package-lock.json` (npm).

## Kerangka aplikasi CodeIgniter (appstarter)

Berkas kerangka berikut diturunkan dari CodeIgniter 4 appstarter dan tetap membawa lisensi
MIT-nya: `spark`, `preload.php`, `public/index.php`, `public/.htaccess`, `app/Config/*`
(selain penyesuaian proyek), `app/Views/errors/*`, `app/Common.php`, `phpunit.dist.xml`.

```text
The MIT License (MIT)

Copyright (c) 2014-2019 British Columbia Institute of Technology
Copyright (c) 2019-present CodeIgniter Foundation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
