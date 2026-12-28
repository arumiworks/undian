# Document 4 — Admin Panel UI from the Midone Template

> [1. Analysis](01-ANALISIS.md) · [2. Overhaul Design](02-DESAIN-PEROMBAKAN.md) · [3. Laragon Deploy](03-DEPLOY-LARAGON.md) · **4. Midone UI** · [5. Screen Change Plan](05-RENCANA-PERUBAHAN-LAYAR.md)

This document records (1) a security audit of the **Midone – jQuery Tailwind HTML Admin
Template** (LEFT4CODE) uploaded as `Midone_Tailwind.zip`, (2) what was taken and what was
discarded, and (3) the admin panel changes.

---

## 1. Summary

| | Before | After |
|---|---|---|
| Admin CSS | `cdn.tailwindcss.com` (Play CDN, compiled in the browser, not for production) | `public/assets/css/admin.css` from a Tailwind 3.4 build (± 55 KB); since §8, Tailwind 4.3 (± 91 KB) |
| Font | Google Fonts | local Inter (`public/assets/fonts`) |
| Icons & libraries | Font Awesome, SweetAlert2 `@11`, Alpine `@3.x.x`, Flatpickr (unversioned), jQuery, Select2, GSAP, Howler, Confetti from 4 CDNs | local in `public/assets/vendor/`, versions pinned in `resources/midone/package.json` |
| Navigation | white navbar + mobile bottom bar + footer with personal links | Midone *Enigma*-style top bar + top menu, mobile slide menu, compact footer |
| Login | purple "glass" card | Midone login layout (illustration + form) |
| Internet during the acara | required for admin pages | **not needed** — the whole app runs offline (closes roadmap O-08) |

Cleaned Midone derivative source: [`resources/midone/`](../../resources/midone/README.md).

---

## 2. Archive contents that were audited

| Folder | Contents | Taken? |
|---|---|---|
| `Source/*.html` | 877 demo pages (4 themes × 3 layouts × ±73 pages) | No — only the top-menu, mobile-menu, and login markup patterns |
| `Source/src/css` | Tailwind entry, base components, theme CSS, vendor CSS | Partial (see §4), rewritten |
| `Source/src/js` | vendor wrappers, chart components, map loader, tabulator | No |
| `Source/src/images` | 49 sample photos (`fakers/`), SVG illustrations, logo | Only `illustration.svg` (login) |
| `Source/tailwind.config.js`, `postcss.config.js`, `esbuild.config.js`, `package.json` | build config | Color tokens & plugin only |
| `Documentation/` | HTML docs + 1.7 MB JS bundle | No |
| `Design File/Midone.xd` | Adobe XD design file (5 MB) | No |

Audit method: static pattern search (grep) across all 1,121 files — `eval`, `new Function`,
`atob`, `fromCharCode`, `document.write`, `XMLHttpRequest`/`fetch`/`sendBeacon`/`WebSocket`,
`child_process`, `postinstall`, external URLs, inline `<script>`, `<iframe>`, SVG contents
(`<script>`, `on*=`, `foreignObject`, external links), file types (PHP/shell/exe/bat/.htaccess),
plus a manual read of the build files and source JS.

---

## 3. Findings

The confidence level shows how sure we are that the finding is correct **based on the static audit**;
this is not a dynamic analysis.

| # | Finding | Location | Risk | Confidence | Action |
|---|---|---|---|---|---|
| T-01 | Map loader fetches data from an unknown third-party host `https://dummy-wrvf.vercel.app/location.json` every time the dashboard page is opened | `src/js/components/base/leaflet-map-loader.js` (used on 49 pages) | Medium — the host contents can be changed at any time by its owner; leaks user IP/Referer; not part of an official library | High | **Not taken** |
| T-02 | Another party's Thunderforest API key embedded in HTML (`data-api-key="1e86fd…"`) | 49 dashboard pages | Medium — leaked credential; using it violates the terms of service, and requests to the tile server track users | High | **Not taken** |
| T-03 | Demo tables load data from `https://dummy-data.left4code.com` | `src/js/pages/tabulator.js` | Low — request to the template vendor's server | High | **Not taken** |
| T-04 | Roboto font loaded from `fonts.gstatic.com` | `src/css/fonts/_roboto.css` | Low — privacy, and the app fails to display correctly without internet | High | Replaced with local Inter |
| T-05 | Outdated/vulnerable dependencies in `package.json`: `xlsx@^0.18.5` (public advisory for prototype pollution & ReDoS; SheetJS no longer publishes on npm), `axios@^1.1.2` (several advisories fixed in 1.6+), `dropzone@6.0.0-beta`, `ckeditor5@35` | `Source/package.json` | Medium if used | Medium (exact versions depend on a lockfile that was not included) | **Not taken**; libraries that are used were re-pinned & `npm audit --omit=dev` = 0 |
| T-06 | ThemeForest marketing links on all 877 pages, fake celebrity emails (`…@left4code.com`), 49 sample photos, leftover static Laravel `csrf-token` meta | Demo HTML | Low — junk/third-party content | High | **Not taken** |
| T-07 | 19 `.DS_Store` files | entire archive | Low — macOS metadata | High | **Not taken** |
| T-08 | `eval(` in `Documentation/dist/js/app.js` | 2 occurrences | None — both are inside comments | High | Not relevant (folder unused) |

Not found: PHP/shell/binary files, inline `<script>` in demo HTML, iframes, obfuscated code
in `src/`, `postinstall` scripts, or network access in `esbuild.config.js`.

**Audit limitations.** (1) Static only, without running pages in a network sandbox.
(2) The template's `node_modules`/`dist` were not in the archive, so vendor libraries at the template
versions were not audited — libraries used here were fetched again from npm with pinned versions.
(3) The `Documentation/dist/js/app.js` bundle (1.7 MB) was only pattern-scanned, not read
in full; unused. (4) The binary `.xd` file contents were not inspected.

### 3.1 Findings in the project's own code (cleaned up as well)

| # | Finding | Action |
|---|---|---|
| P-01 | GSAP logo animation in the navbar called global `gsap`, while most pages do not load GSAP → `ReferenceError` in the console; animation looped without stopping | Removed (new navbar has no JS animation) |
| P-02 | Footer (`navbar/mobile.php`) loaded a personal WhatsApp number & Instagram/Facebook accounts, a phone number whose label & link differed, a "Bootstrap Docs" link (the project does not use Bootstrap), a fake session clock "00:00", and `fetch('/api/stats')` on every page | Replaced with a compact footer |
| P-03 | `layout/admin_header.php` & `admin_footer.php` unused, contained dummy notifications & CDN | Deleted |
| P-04 | Flash messages on login printed without `esc()` | Escaped |
| P-05 | `breadcrumb.php` printed label/URL without escaping | Escaped |
| P-06 | Floating CDN versions (`sweetalert2@11`, `alpinejs@3.x.x`, unversioned `flatpickr`) → the code that runs could change without notice | Pinned & local |
| P-07 | Dashboard loaded GSAP, Howler, Confetti without using them | Removed from dashboard |
| P-08 | Unclear menu labels (`W`, `Win`) | `Pra-Pemenang`, `Pemenang` |

SweetAlert2 note: some older 11.x releases (2022) contained "protestware" that activates
on `.ru/.su/.by/.рф` domains. The pinned version (11.26.25) was checked — those code
markers were not found.

---

## 4. What was taken from Midone

| From the template | Became | Changes |
|---|---|---|
| Color tokens in `tailwind.config.js` (default Enigma theme: `blue-800/900`) | `resources/midone/tailwind.config.js` (since §8: `src/css/base/_tema.css` + `src/css/tailwind/theme.css`) | `:root` only; dark mode & themes 1–4 not carried over; forms plugin `class` strategy |
| `_box.css`, `_image-fit.css`, `_zoom-in.css`, `_scrollbar-hidden.css` | `src/css/base/` | simplified |
| `themes/enigma/top-nav.css` | `src/css/themes/enigma/top-nav.css` | rewritten without `@left4code/tw-starter`, without the `postcss-advanced-variables` loop; CSS-only enter animation + `prefers-reduced-motion` |
| Mobile menu markup (simplebar + jQuery-like `dom.js`) | `navbar/navbar.php` + `public/assets/js/admin.js` | vanilla JS, without simplebar/lucide/tailwind-merge |
| Enigma login page | `auth/login.php` | local SVG illustration |

Icons remain Font Awesome (not Lucide as in Midone) so ±1,000 icons on old pages did not
need to be replaced.

---

## 5. Impact & risk of the change

- **New Tailwind classes require a rebuild** (`cd resources/midone && npm run build:css`).
  With the CDN, any class worked immediately; now it does not. This is the largest regression
  risk — recorded in `CLAUDE.md` and the README.
- Cascade order is kept the same as the CDN (CSS loaded before `</head>`, after page `<style>`).
  Small differences are still possible because Play CDN used the latest Tailwind at load time,
  while the build is pinned to 3.4.19 (since §8: 4.3.3).
- ~~Old pages still used their own styles inside the content.~~ Already unified — see §7.
- No changes to controllers, routes, models, or the 3D undian screen.

---

## 6. Verification

Run 2026-10-08 in a Linux container (PHP 8.3, **MariaDB 10.11**, not MySQL 8.4),
`php spark undian:install --demo`, then headless Chromium (Playwright):

| Check | Result |
|---|---|
| `php -l` on changed views | no errors |
| Login (desktop 1440 px & phone 390 px), empty/short validation, wrong password | displayed; `errors` & `error` messages appear |
| 23 admin pages (dashboard, acara + add/edit, peserta + add/edit, hadiah + add/edit, ronde + add/edit, pra-pemenang + add, pemenang + by-hadiah/by-ronde, undian, brand + add, hadiahtemplate + add) × 2 screen widths | HTTP 200 |
| Requests to hosts other than the local server | **0** |
| JavaScript errors / `console.error` | **0** |
| Mobile menu, account dropdown, acara picker (closes on outside click), Select2, Flatpickr | working |
| `npm audit --omit=dev` | 0 vulnerabilities |

Not yet tested: Laragon/Nginx on Windows, MySQL 8.4, browsers other than Chromium, save/delete
flows for each form (only display was tested), and the 3D undian screen (unchanged). Pixel-by-pixel
comparison with the old (CDN) display was not done — small differences in page
content may exist. *(Answered: Laragon/Nginx on Windows, MySQL 8.4, save/delete flows and the 3D
undian screen passed UAT on Laragon 2026-10-09 — [`docs/UAT.md`](../UAT.md).)*

---

## 7. Stage 2 — unifying all pages

All admin pages now use **one layout** (`app/Views/layout/admin.php`) and Midone-style
components in `resources/midone/src/css/components/ui.css`. Usage rules are in
[`CLAUDE.md`](../../CLAUDE.md#admin-panel-ui-rules).

### 7.1 What was unified

| Element | Before | After |
|---|---|---|
| Page frame | 22 standalone HTML views, each page loading its own `<head>`, navbar, footer, CSS | `extend('layout/admin')` + `styles` / `content` / `scripts` sections |
| Brand & Hadiah Template navbar | own old "Sistem Undian Rucika" navbar | shared navbar; links in the account menu → **Data master** (also in the mobile menu) |
| Page header | `text-3xl`/`text-4xl`, differing icons & gradient heroes | `.page-header` (title, description, right-side action buttons) + uniform breadcrumb |
| Primary buttons | indigo→purple gradient, random green, blue | `.btn-primary` (Enigma blue) + `outline`, `danger`, etc. variants |
| Stat cards | colorful gradients, small pills, white boxes — different on each page | `.report-box` (round icon, number, label) |
| Forms | differing border/padding/focus, custom toggles | `.form-label` / `.form-control` / `.form-select` / `.form-switch`, `.form-actions` |
| Tables | purple gradient header, differing padding | `.table` (slate header, hover) inside `.box` |
| Status | free colors per page | `.badge-*` (success, danger, warning, primary, secondary) |
| Flash messages | 6 different styles, some unescaped | one `layout/flash` partial (escaped) |
| Toast & modal | 3 toast implementations, differing modal overlays | global `showToast()` + `.modal-*` |
| Pager | pager CSS copied on pages | global styles for the CodeIgniter pager |

### 7.2 Bugs fixed along the way (found during functional testing)

| Bug | Impact | Fix |
|---|---|---|
| Empty `template_id` saved as `''` | **adding/editing a hadiah without a template always failed** (foreign key / empty integer on MySQL/MariaDB) | `Hadiah::simpan/update`: empty → `NULL` |
| Image/background upload on the hadiah edit page called `hadiah/uploadGambar/…` | always 404 (actual routes `upload-gambar` / `upload-bg`) | URL fixed |
| Validation script used `document.querySelector('form')` | since the navbar includes the acara picker form, client validation attached to the wrong form (hadiah, brand, template) | forms given an `id` |
| Client file-size limit `2*10240*10240` | the "20 MB" check was actually ±200 MB | `20*1024*1024` / `50*1024*1024`, matching the server |
| Image-open `<script>` inside the dashboard loop | listener attached repeatedly per hadiah | attached once |
| Empty hadiah image on the dashboard | broken image icon | icon placeholder |
| Empty `updated_at` | displayed "01/01/1970" | displayed "-" |
| Ronde/Edit breadcrumb defined but not shown | — | shown via the layout |

### 7.3 Stage 2 verification

Same environment as §6 (PHP 8.3, MariaDB 10.11, Chromium/Playwright).

- 23 admin pages × 1440 px width and 6 pages × 390 px: HTTP 200, **0 external requests,
  0 JS errors**, no horizontal scroll on phone.
- Automated functional tests (29 checks, all passing after the §7.2 fixes): add/edit ronde & change status
  (AJAX); add/edit/search peserta, bulk action bar, import modal; client validation, add/edit
  hadiah, preview switch & badge, image upload, bulk-delete bar; add pra-pemenang (Select2),
  stats modal; verification modal & pemenang export menu; add brand, slug & add template;
  save acara, reset dropdown; undian preparation (pick hadiah+ronde → iframe preview & start
  button enabled); account menu → Data master.
- Delete tests: ronde (confirm modal; an *opened* ronde is rejected by the server per the rules, after it is closed
  it is deleted), peserta (SweetAlert2 bulk delete), hadiah (`confirm()`).
- Not yet tested: Laragon/Windows & MySQL 8.4, Excel import, PDF/Excel export, 3D undian screen
  (unchanged). *(Answered: all of these passed UAT on Laragon 2026-10-09 — [`docs/UAT.md`](../UAT.md) A–J.)*

---

## 8. Tailwind CSS 4 migration (2026-10-08)

Goal: close the `braces` / `postcss-selector-parser` dev advisories that come with `tailwindcss@3.4.x`
without changing the look. Result: `npm audit` (including dev) **0 vulnerabilities**.

| | Tailwind 3 | Tailwind 4 |
|---|---|---|
| Version | `tailwindcss` 3.4.19 + `@tailwindcss/forms` 0.5.10 | `tailwindcss` / `@tailwindcss/postcss` **4.3.3** + `@tailwindcss/forms` 0.5.11 |
| Pipeline | `postcss-cli` 11 + `postcss-import` + `tailwindcss/nesting` + `autoprefixer` + `cssnano` | `postcss-cli` 12 + `@tailwindcss/postcss` (import, nesting, prefix & minify by Lightning CSS) |
| Config | `tailwind.config.js` | CSS: `src/css/tailwind/theme.css` (`@theme`), `@source`, `@plugin` in `src/css/app.css` |
| Dynamic classes | `safelist` | `@source inline("…")` |
| Node | 18+ | **22+** |

Decisions:

- **`@theme` in CSS, not `@config`.** The config is small (colors, fonts, forms) so it is easy
  to convert; `@config` would pull in the v3 JS API (`tailwindcss/lib/util/color`) which does not exist in v4.
  The color palette deliberately uses **Tailwind 3 hex values** (not v4 oklch) so colors stay identical.
  Midone colors remain `R G B` variables on `:root` (`base/_tema.css`) because CSS in views
  uses `rgb(var(--color-primary) / .2)`; utilities read them via `@theme inline reference`.
- **`@tailwindcss/postcss`, not `@tailwindcss/cli`.** CLI 4.3.3 pins `@parcel/watcher@2.5.1`
  → `micromatch` → `braces` (high advisory with no fix), so it would not close the advisory.
  npm script names (`build`, `build:css`, `watch`, `vendor`) are unchanged; CI does not need changes.
- **No cascade layers.** Preflight, components, and utilities are imported without `@layer` so
  order & specificity match v3. With layers, vendor CSS (Font Awesome, Select2,
  Flatpickr, SweetAlert2) and `<style>` in views would always win over Tailwind utilities.
- **v3 behavior kept** (`src/css/tailwind/compat-v3*.css`): default border color,
  placeholder color, button cursor, 3 px `ring`, v3-style `space-x/y-*` (extra utilities
  with the same names), `divide-*` correction for non-displayed elements at the end of a container. `.btn:hover`
  dimming the color to 90% is now written per variant (v4 does not use `--tw-bg-opacity`).
  `.form-select` copies the forms plugin base styles (the plugin `form-select` utility is not built
  so it does not override the component).
- `hover:` follows v4 (only on hover-capable devices); no difference on the operator laptop.

Classes renamed in views (19 files): `shadow-sm`→`shadow-xs`, `shadow`→`shadow-sm`,
`rounded-sm`→`rounded-xs`, `rounded`→`rounded-sm`, `focus:outline-none`→`focus:outline-hidden`,
`backdrop-blur`→`backdrop-blur-sm`, `bg-gradient-to-{b,br}`→`bg-linear-to-{b,br}`.

**Browser compatibility:** Tailwind 4 needs **Chrome/Edge 111+, Safari 16.4+, Firefox 128+**.
The operator laptop (Windows + Laragon) uses the latest Chrome/Edge — safe. Older browsers
(e.g. Windows 7 with Chrome 109) are not supported for the admin panel.

Verification (PHP 8.3, MariaDB 10.11, headless Chromium 141/Playwright): 30 pages (login,
dashboard, acara + add/edit + screen test, undian preparation, peserta/hadiah/ronde/brand/hadiah
template/preset + add/edit, pra-pemenang + add, pemenang + by hadiah/by ronde) × 1440 px
& 390 px, plus open mobile menu, account dropdown, input focus, SweetAlert2 dialog, and 10
hover states — compared pixel-by-pixel with the v3 build: **no difference > 15/255 besides data
(dashboard activity log), 1 antialiased logo pixel, and Chrome mobile's native datalist icon**;
0 external requests, 0 JS errors.
