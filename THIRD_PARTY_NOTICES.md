# Third-Party Components

Sistem Undian is proprietary (see [`LICENSE`](LICENSE)). The components below
are **not** owned by the Sistem Undian copyright holder and remain subject to
their respective licenses. Versions and licenses were checked from the files/packages
themselves on 2026-10-08.

## Included in the repository (`public/assets/`, `resources/midone/`)

| Component | Version | License | Location | License source |
|---|---|---|---|---|
| Babylon.js | 9.27.0 | Apache-2.0 | `public/assets/vendor/babylon/` | `LICENSE.md` in the same folder |
| GSAP | 3.13.0 | **GSAP Standard License** (not open source; free of charge) | `public/assets/vendor/gsap/` | file header → https://gsap.com/standard-license |
| howler.js (core build) | 2.2.4 | MIT | `public/assets/vendor/howler/` | `LICENSE.md` in the same folder |
| Font Awesome Free | 6.7.2 | icons CC BY 4.0 · font SIL OFL 1.1 · code MIT | `public/assets/vendor/fontawesome/` | `LICENSE.txt` |
| jQuery | 3.7.1 | MIT | `public/assets/vendor/jquery/` | `LICENSE.txt` |
| Select2 | 4.1.0-rc.0 | MIT | `public/assets/vendor/select2/` | `LICENSE.md` |
| SweetAlert2 | 11.26.25 | MIT | `public/assets/vendor/sweetalert2/` | `LICENSE` |
| flatpickr | 4.6.13 | MIT | `public/assets/vendor/flatpickr/` | `LICENSE.md` |
| Alpine.js | 3.14.9 | MIT | `public/assets/vendor/alpinejs/` | npm package `package.json` |
| Inter, Montserrat, Orbitron, Bebas Neue | latin subset | SIL OFL 1.1 | `public/assets/fonts/` | Google Fonts |
| Anton, Oswald, Playfair Display, Poppins (800), Cinzel | @fontsource 5.3.0, latin subset | SIL OFL 1.1 | `public/assets/fonts/` | npm `@fontsource/*` (prize title fonts) |
| **Midone** template (LEFT4CODE, ThemeForest 26366820, Enigma theme) | — | **ThemeForest commercial license** | derived in `resources/midone/` → `public/assets/css/admin.css`, `public/assets/images/midone/` | [`resources/midone/README.md`](resources/midone/README.md) |
| **Shadcn Studio** (components, blocks, themes) | zip copy 2026-12-28 | MIT + Commons Clause (free); premium content requires a paid license | `resources/shadcnstudio/` | https://shadcnstudio.com/license · [`resources/shadcnstudio/README.md`](resources/shadcnstudio/README.md) |
| Three.js | 0.188.0 | MIT | `laravel/package.json` (rewrite) | https://github.com/mrdoob/three.js |
| Hugeicons React + core free | 1.1.11 / 4.5.1 | MIT | `laravel/package.json` (rewrite) | https://hugeicons.com |
| Gotenberg | 9 | MIT | Docker image `gotenberg/gotenberg:9` | https://gotenberg.dev |

Midone note: usage rights follow the ThemeForest license purchased by the project owner.
Derivatives must not be published or shared outside the terms of that license.

Shadcn Studio note: the source in `resources/shadcnstudio/` is only for building the lucky-draw application
in the private repo. Do not sell or republish the components, themes, or derivatives as a
library/starter kit. Premium content may only be used if the project owner holds a valid
license.

## Installed via Composer/npm (not committed)

| Component | Version | License |
|---|---|---|
| CodeIgniter 4 (`codeigniter4/framework`) | 4.7.7 | MIT |
| PhpSpreadsheet (`phpoffice/phpspreadsheet`) | 5.10.0 | MIT |
| Intervention Image (`intervention/image`) | 3.11.9 | MIT |
| laminas-escaper | ^2.18 | BSD-3-Clause |
| mPDF (`mpdf/mpdf`, winner PDF export) | 8.3.1 | **GPL-2.0-only** (see note) |
| FPDI (`setasign/fpdi`, mPDF dependency) | 2.6.12 | MIT |
| DeepCopy (`myclabs/deep-copy`, mPDF dependency) | 1.14.0 | MIT |
| random_compat (`paragonie/random_compat`, mPDF dependency) | 9.99.100 | MIT |
| `psr/http-message`, `mpdf/psr-http-message-shim`, `mpdf/psr-log-aware-trait` (mPDF dependencies) | 2.0 / 2.0.1 / 3.0.0 | MIT |
| DejaVu font (bundled with mPDF, `vendor/mpdf/mpdf/ttfonts/`) | — | Bitstream Vera / DejaVu (free to use & distribute) |
| Tailwind CSS + `@tailwindcss/postcss` (build only) | 4.3.3 | MIT |
| `@tailwindcss/forms` (build only) | 0.5.11 | MIT |

mPDF note (GPL-2.0-only): mPDF replaced dompdf (LGPL) at the user's request (PR #27). GPL does not
restrict private use; the obligation to open source code only applies if the application is **distributed**.
**User decision 2026-10-10:** the application is not sold/handed over to clients and events are always private &
non-commercial → mPDF remains in use. If the application is ever to be distributed, seek legal advice or
return to dompdf (only `RekapHasilService::pdf()` + template `pemenang/pdf.php`). mPDF is installed via Composer
in `vendor/` without modification; do not copy its code into `app/`.

Site logo (`public/assets/logo/logo.svg`, `logo.png`, `favicon.ico`) = Font Awesome Free 6.7.2 "apple" icon
(CC BY 4.0). The Apple logo is a trademark of Apple Inc.; it is used because events are private & non-commercial
(user decision 2026-10-10).

Full list including indirect dependencies: `composer licenses` (PHP) and
`resources/midone/package-lock.json` (npm).

## CodeIgniter application skeleton (appstarter)

The following skeleton files are derived from the CodeIgniter 4 appstarter and still carry its
MIT license: `spark`, `preload.php`, `public/index.php`, `public/.htaccess`, `app/Config/*`
(except project adjustments), `app/Views/errors/*`, `app/Common.php`, `phpunit.dist.xml`.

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
