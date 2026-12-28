# Changelog

All notable changes to Sistem Undian are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/lang/id/); each release is tagged `vX.Y.Z`. Entries before
1.0.0 are grouped by date & PR. Item details (`B-`, `S-`, `O-`, `D-`, `K-`) are in
[`docs/TAHAPAN_PERBAIKAN.md`](docs/TAHAPAN_PERBAIKAN.md) and the checklist is in [`PROGRESS.md`](PROGRESS.md).

Every PR that changes application behavior adds a line in the **Unreleased** section.

## [Unreleased]

### Added
- Repository documentation is in English. User-facing UI copy and URLs stay Indonesian.
- Laravel rewrite screens that were still in English (password reset, settings, passkeys, two-factor)
  now use Indonesian copy. Settings URLs are `/pengaturan/...`; password reset and two-factor
  challenge URLs are Indonesian as well.
- Sign-in, home, and sign-out URLs are Indonesian: `/masuk`, `/beranda`, and `/keluar`.
  Old paths `/login`, `/dashboard`, and `/logout` redirect to those URLs.
- Master-data URLs are Indonesian: `/merek` and `/templat-hadiah`. Old `/brand` and `/hadiahtemplate` paths redirect.
- Renovate to update Composer, npm/pnpm, Docker image, and GitHub Actions dependencies.
- Rewrite scaffold in `laravel/`: Laravel 13, Inertia 3, React 19, operator login, health check.
  Docker Compose for VPS (FrankenPHP 1.14.3 + PHP 8.6, MySQL 9.7, Redis 8.12, Gotenberg 9).
- Project skills `deslop-ui` and `bahasa-indonesia-plain`, Shadcn Studio sources in `resources/shadcnstudio/`,
  and a full rewrite plan to Laravel 13 + React 19 (`docs/rewrite/`).
- **Prize title on the screen can be configured** in preset/Persiapan: font family (9 local fonts — new: Anton, Oswald, Playfair Display,
  Poppins, Cinzel), solid color or gold gradient, and size 50–200%.
- **Per-prize title image** (prize form) that fully replaces the prize name text. Ideal limits: landscape transparent PNG,
  recommended 2400×600 px (4:1), ratio 1.5:1–10:1 (outside that rejected), width < 1200 px accepted with a warning, max. 5 MB.
  Migration 000014 (`hadiah.judul_gambar_url`).
- **Box size mode "Rasio terkunci"**: choose a shape (1:1, 4:3, 16:9, 2:1, 3:1 … 6:1 or custom); width & height follow each other.
- **Winner-name animation that keeps running** after the reveal effect: pulse, repeating shine, float, or glow.
- **New celebration effects (Babylon.js/WebGL)**: 3D gold coin rain, GPU particle fountain (tens of thousands of particles; CPU fallback),
  light-ring wave, and **Mega** mode (all effects at once).
- Winner Excel export contains sheets Semua Pemenang, Ringkasan per hadiah, and one sheet per prize; autofilter,
  frozen column headers, ready to print A4.

### Changed
- Admin menu and page title "Dashboard" is now "Beranda". Sign-in form labels use "Nama pengguna" and "Kata sandi". The account menu says "Keluar". Brand and template labels are "Merek" and "Templat".
- GitHub CI uses the Ubuntu 26.04 runner and the latest actions. The CodeIgniter asset job uses Node 26.
- Prize image on the draw screen without glass background/shadow, slightly smaller, and the image + prize name move down a little after
  the name boxes appear.
- Admin panel full width; site logo & favicon replaced with the Apple logo (Font Awesome icon).
- PDF export uses **mPDF** (replacing dompdf); Excel export uses one shared sheet builder for Pemenang, Peserta, Pra-Pemenang.

### Removed
- Winner CSV export (route `pemenang/export-csv` & its button). Peserta import from CSV is still supported.

### Fixed
- The Laravel asset job in GitHub CI installs pnpm before `setup-node` uses the pnpm cache.
- CodeIgniter 4 raised from 4.7.4 to 4.7.7 and FPDI from 2.6.8 to 2.6.12 so `composer audit` passes. Draw behavior unchanged.
- The Export menu on the Pemenang page used `href="#"` + `location.href`, which could cancel the download — now a normal link.
- Contacts & coupons in Excel no longer become numbers (leading 0 lost / scientific notation); win time is a real Excel date
  with no timezone shift; Excel titles no longer always say "RUCIKA".
- Pra-pemenang export with round filter "Belum ditentukan" was empty.
- Left panel of the login page collided with the form at widths 1280–1500 px; duplicate "Tambah Hadiah"/"Mulai Undian" buttons on the dashboard.

## [1.0.0] — 2026-10-09

First numbered release after the multi-event rework and Batch R (new draw screen, background, rehearsal, public screen); this
section covers changes since Stage 8 (#12). **Laragon UAT passed 2026-10-09** — all `docs/UAT.md` checks OK; decisions K-19…K-27 approved.

### Added
- FK `pemenang.dibatalkan_by → admin` (ON DELETE SET NULL) and `pra_pemenang.ronde_id → ronde` (ON DELETE CASCADE); pra-pemenang
  whose round no longer exists backed up then deleted (migration 000013).
- UAT checklist `docs/UAT.md` (clean install, update from an old version, full event flow, public screen, export, session, decisions K-19…K-27).
- **New draw-screen flow** (R-16): intro (large prize image & name in the center) → siap (title to top-left, empty boxes with an
  animated 3D "?", R-17) → 3-2-1 countdown → acak → buka → rayakan; `R` draw again. Preset option "Tampilkan intro hadiah".
- **Automatic stop one by one** (`O` key, delay configurable; preset "Perilaku tombol Stop" manual/automatic/all) — the server
  still decides all winners at once (R-18). Repeat tick after each winner can be turned off (K-24).
- **Draw rehearsal** (Gladi button on Persiapan): the real screen with real participant names, winners shown but **not saved**
  — no lock, quota/winners/public-screen broadcast unchanged; "GLADI" badge on stage (R-19, K-25).
- **Event/prize background image shown on the 3D stage** (cover, dimmer "Redupkan latar"), loaded before the screen is ready; load failure →
  default gradient (R-20).
- **Realistic stage lights**: lamp head clipped at the top edge, lens flare, soft light beam with dust, unsynchronized sweep;
  faster & colored during celebration (R-22).
- **Celebration from 4 sides**: confetti from the top, bottom corners, left-right & bottom center (3 waves, up to 2,500 pieces), 18–24
  fireworks with rockets & crossettes; reveal one by one = small left-right bursts; particle count adapts to fps (R-23).
- Name-box size & spacing configurable (automatic/manual, stage units) and box background plain white or **image** (upload in
  Preset/Persiapan, with a size suggestion); winner-name effects `punch`/`shine`/`fade`; "Redupkan latar" slider. (R-11, R-12, R-10)
- Winners with cancelled status can be **permanently deleted**: per row, bulk (action bar), and "Hapus yang dibatalkan" (active
  acara, following prize/round filters). Active winners rejected; a data copy stored in the audit log (`HAPUS_PEMENANG_BATAL` /
  `BULK_HAPUS_PEMENANG_BATAL`). (R-01)
- Peserta import recognizes columns from their headers (Nama/Kontak/Kupon); other columns ignored, so old templates and Peserta
  export results can be imported. (R-02)
- **Draw-screen background per acara** (Acara form → "Latar Layar": upload, replace, delete, preview matching screen ratio), overridden by
  per-prize background; the public screen also shows the background with a dimmer (preset option `scene.bgDim`, default 30%). (R-20 partial)
- **Recommended background image size** from the acara videotron resolution/size; uploads with a ratio difference > 3% rejected with a
  size suggestion, images below the minimum size accepted with a warning; warning if the acara ratio is changed after a background
  was uploaded. (R-21)
- **Read-only public screen for a second display**: `/tayang/{token}` can be opened without login on another monitor/laptop/videotron
  and follows the draw (menunggu → siap → mengundi → pemenang/batal). Random token URL per acara, enabled/regenerated/disabled
  from Persiapan Undian (audit `LAYAR_PUBLIK_*`). Winners appear only after they are saved and revealed by the
  operator. 1-second polling with ETag/304, connection indicator, no external requests. Migration `000010_LayarPublik`
  (`acara.token_layar`, table `undian_siaran`). Access from other devices on the LAN: Document 3 §7.5.
- **Winner PDF export** now works (dompdf 3, LGPL): grouped per prize, header with acara name/venue/date
  + logo, page numbers, signature column; contacts masked (Export menu → "PDF + kontak lengkap"
  for the committee archive). Same filters as Excel/CSV export; audit `EXPORT_PEMENANG_PDF`.
- **Result recording**: PNG card per prize (16:9 or 1:1) containing acara, prize, round, and active winners —
  "Rekaman Hasil per Hadiah" box on the Pemenang page and a button on the per-prize page; created in the browser
  without internet, many winners automatically split across several images. No contacts.
- New dependencies: `dompdf/dompdf` ^3 plus php-font-lib, php-svg-lib, masterminds/html5,
  sabberworm/php-css-parser (see `THIRD_PARTY_NOTICES.md`).
- Column `admin.role` (`superadmin`|`admin`); existing admins become `superadmin`, role stored in session
  at login; `php spark admin:password --role`, first account automatically `superadmin`, `--list` shows
  the role (D-06).
- Unique `pra_pemenang(peserta_id, hadiah_id, ronde_id)` (D-05) and FK `pemenang.ronde_id → ronde`,
  `pemenang.verified_by → admin` (ON DELETE SET NULL, D-04).
- **Display Preset module** (`/preset`, account menu → Master data): preset list with theme colors &
  usage counts (prizes, events, draw times), add/edit with live 3D screen preview
  (sample prize, active acara screen ratio), duplicate, set/unset default (always only one),
  delete (prizes/events that used it revert automatically). Audit `TAMBAH_/EDIT_/HAPUS_/DUPLIKAT_PRESET`,
  `DEFAULT_PRESET`, `LEPAS_DEFAULT_PRESET`.
- **Per-prize display preset** choice on the add/edit prize form (column `hadiah.preset_id` already existed,
  but had no input).
- **Sound volume** setting in display controls (Persiapan Undian & Preset form).
- GitHub Actions CI (`.github/workflows/ci.yml`): `php -l`, `composer audit`, `composer cs`,
  PHPUnit with MySQL 8.4 on PHP 8.2 & 8.3, CSS + local vendor build must match what is
  committed, `npm audit` of runtime dependencies.
- Feature tests `tests/database/AlurAdminTest.php` over HTTP (route → filter → controller → DB):
  login fail/success, 18 admin pages open, Peserta/Hadiah/Ronde CRUD, acara isolation, draw
  flow preparation → start → stop → cancel → redraw → export, draw lock per acara.
- `Tests\Support\ButuhMysql`: skipped DB tests now show how to run them;
  env `UNDIAN_TEST_DB_WAJIB=1` turns skip into fail (used by CI).
- This `CHANGELOG.md`.

### Changed
- **Draw screen** (Batch R, R-04…R-15): stage shows only prize image & name + name boxes — winner count, round/event/city,
  number & status text removed (status in the operator panel). Name boxes plain & still (corner radius 12, can be 0); while shuffling, names
  change in place; winner names appear without flip with text effects. Spin sound stops immediately when a winner appears/is cancelled.
  3-2-1 countdown with dark background + blur. Public screen also without a second text line.
- Participant external code is no longer generated, shown, searched, or exported; winner & pra-pemenang export show Kupon
  Undian. DB column `peserta.external_code` still stored (K-21). Display format "Kode eksternal" removed — old presets automatically
  use "Nama" (migration 000011). (R-02)
- Screen test: calibration caption & F shortcut removed; fullscreen via browser F11. (R-03)
- Per-prize background uses upload profile `latar` (no longer resized to 1920 px; stored in `uploads/latar/`) and is validated
  against the active acara screen.
- Admin panel CSS build moved to **Tailwind CSS 4.3.3** (`@tailwindcss/postcss`, Node 22+); configuration in CSS
  (`resources/midone/src/css/tailwind/theme.css`), `tailwind.config.js` removed. Appearance unchanged (pixel-tested).
  Class names changed in views: `shadow-sm`→`shadow-xs`, `shadow`→`shadow-sm`, `rounded-sm`→`rounded-xs`,
  `rounded`→`rounded-sm`, `outline-none`→`outline-hidden`, `backdrop-blur`→`backdrop-blur-sm`,
  `bg-gradient-to-*`→`bg-linear-to-*`. Admin panel needs Chrome/Edge 111+, Safari 16.4+, Firefox 128+.
- `pemenang.verified_by` is now INT holding `admin.id` (formerly VARCHAR); invalid old values become NULL (D-04).
- Bulk add of pra-pemenang skips inactive participants / from another acara and duplicate ids, with a count report.
- Persiapan Undian display controls & Preset form use shared components
  (`undian/_opsi_tampilan.php` + `assets/js/undian/opsi-tampilan.js`); classes `.pick`, `.swatch`,
  `.preview-frame` moved to `ui.css`.
- Saved preset config (Preset form & "Simpan sebagai preset") is filtered on the server via
  `PresetModel::rapikanConfig()` — only valid UI options (`PresetModel::OPSI_UI`); preset names unique.

### Security
- **Stored XSS** from participant names (e.g. import results): winner verification modal (list, per prize, per round) and the latest
  pra-pemenang entries list put raw name/prize/round/token into `innerHTML`, and dialog titles of `konfirmasi()`/`mintaTeks()`
  were rendered by SweetAlert2 as HTML. Now escaped (`escHtml()` global in `admin.js`, dialog titles via `titleText`).
- Dev advisories `braces`/`micromatch`/`postcss-selector-parser` (CSS build) closed by the Tailwind 4 migration —
  `npm audit` including dev: 0 vulnerabilities.

### Removed
- Column `peserta.external_code` (unused since R-02; K-21). Non-empty old values saved to
  `writable/backups/k21-external-code-*.json` before deletion (in addition to the `update.bat` backup). Migration 000013.
- Old upload profile `hadiah_bg` (prize background uses profile `latar`); `undian:reset --uploads` also empties
  `uploads/latar` & `uploads/kotak` (R-24).
- Draw-screen **color theme** choice (`scene.theme`, `tema.js`); old presets still readable (theme value ignored, `autoGrid` →
  `gridCols` 0). (R-13)
- Tables `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view
  `v_winner_statistics`, and trigger `before_pemenang_insert` in upgraded databases (D-02/K-12); non-empty table
  contents backed up to `writable/backups/d02-tabel-lama-*.json`.

### Fixed
- **Session expired while using admin pages**: AJAX requests (save, delete, verify, statistics, etc.) used to receive the
  login page (302 redirect) so only a generic error appeared; now the server answers 401 JSON and the page shows "Sesi telah
  berakhir" then opens the login page. Expired security token (e.g. after logging in again in another tab) → message "muat ulang
  halaman". The draw screen does not navigate away in front of the audience — it shows a message to log in again in another tab — and the admin session is kept
  alive while the draw screen is open.
- Draw screen: after the first winner sparkle, star particles & later effects (including fireworks) never appeared —
  the shared particle texture was disposed by `disposeOnStop`.
- Text format in boxes now follows display choices changed on the screen (previously only from the preset).
- Pemenang page: the "Menampilkan … dari N" count now counts all filtered rows (including cancelled ones).
- D-05 migration failed ("Duplicate entry") on MySQL 8.4 if duplicate pra-pemenang existed: self-join `<=>` to
  find duplicate rows skipped some rows on MySQL 8.4 — now found in PHP from sorted data.
- Duplicate pra-pemenang (including two concurrent requests) rejected with a clean message, not database error 1062.
- Saving the prize edit form always cleared `hadiah.preset_id` (the controller read a field that
  was not on the form) — per-prize preset could never persist.
- "Simpan sebagai preset" on Persiapan now uses the base preset chosen from the server, not a
  config copy in the browser.
- Tests `PemenangBulkTest` & `PesertaCrudTest` failed on some random orders (`--order-by=random`)
  because the shared `security` service still held the CSRF hash from the login test — now recreated per test.
  Two assertions also depended on row order without `ORDER BY` (failed on MySQL 8.4 CI) — now `orderBy('id')`.
- `composer install` failed on PHP 8.2 (even though `composer.json` requires `^8.2`): the lock contained
  `maennchen/zipstream-php` 3.2.2 which needs PHP 8.3. Now `config.platform.php = 8.2.0` so the lock
  is resolved for PHP 8.2 (zipstream 3.1.2) — found by CI.
- Test `KeamananTest` could fail if another test created the `loginThrottle` service first
  (holding an old cache) — the service is now recreated per test.

## 2026-10-08 — Stage 7 Optimization ([#11](https://github.com/arumiforge/undian/pull/11))

### Changed
- Peserta import `insertBatch` per 500 rows in one transaction; coupons generated in memory (O-03).
- `Pemenang::bulkAction` uses 3 fixed queries; bulk cancel fills cancellation columns (O-02).
- Controllers use `initController()` + `model()` + `$this->db`; services via `Config\Services` (O-01).
- Browser built-in `alert/confirm/prompt` → `showToast()`, `konfirmasi()`, `mintaTeks()` (SweetAlert2).
- Babylon.js, GSAP, Howler managed via `package.json` (`public/assets/vendor/`).
- Automatic config & FileLocator cache in production (`Config\Optimize`); deploy
  `composer --no-dev --optimize-autoloader`; OPcache guide.
- `composer cs`/`cs-fix` = php-cs-fixer with CodeIgniter4 coding standard.

## 2026-10-08 — Stage 5 CRUD bugs ([#10](https://github.com/arumiforge/undian/pull/10))

### Fixed
- Peserta import XLS/CSV (semicolon, encoding), row validation = form, duplicate coupons in the file;
  template notes no longer imported; coupon `RCK-XXXXX` passes form validation (B-21).
- Bulk delete of Peserta & Hadiah skips those who already won, deletes files, recorded in audit (B-22).
- Export via `Response` (`unduhSpreadsheet()`), security headers now sent (B-23).
- Relative upload path + helper `upload_url()` + migration `UrlUploadRelatif`; `undian:fix-urls` (B-24).
- Session timeout from `Config\Undian::$sessionTimeout` (B-27).

## 2026-10-08 — Stage 6 Security ([#9](https://github.com/arumiforge/undian/pull/9))

### Security
- Global CSRF (session mode) + `csrf.js`; `secureheaders` filter on.
- Login: regenerate session & CSRF token, `LoginThrottle` (5 failures / 10 minutes per IP).
- Logout `POST` only.
- `UploadService` for all uploads — optional file validation that had been skipped
  (`permit_empty`) now applies.

## 2026-10-08 — License ([#8](https://github.com/arumiforge/undian/pull/8))

### Changed
- Proprietary `LICENSE`; `THIRD_PARTY_NOTICES.md` for libraries & templates.

## 2026-10-08 — Repo cleanup ([#7](https://github.com/arumiforge/undian/pull/7)) & checklist ([#6](https://github.com/arumiforge/undian/pull/6))

### Removed
- Unused code & assets (controllers `Home`/`Preset`, `tokenHelper`, `custom.css`, vendor
  `confetti`/`howler.spatial`, bundled sample tests).

### Added
- `PROGRESS.md` (stage checklist).

## 2026-10-08 — Midone UI & page standardization ([#4](https://github.com/arumiforge/undian/pull/4), [#5](https://github.com/arumiforge/undian/pull/5))

### Changed
- Admin panel moved from Tailwind Play CDN to a local build themed Midone Enigma; all CDNs
  replaced with pinned local assets.
- All admin pages use shared layout `layout/admin` & `ui.css` components.

### Fixed
- Prize without a template failed to save; image upload on prize edit 404 (B-17); client validation
  attaching to the navbar form; date "01/01/1970".

## 2026-10-08 — Multi-event rework ([#3](https://github.com/arumiforge/undian/pull/3))

### Added
- Table `acara` (venue, screen/videotron ratio), per-acara data (`AcaraScoped`).
- 3D Babylon.js draw screen based on stage units, Persiapan Undian page, 6 themes.
- Idempotent migrations, `php spark undian:install|admin:password|undian:reset|undian:backup`.
- Laragon deploy scripts (`install.bat`, `update.bat`, `menu.bat`).

### Fixed
- Critical draw-flow bugs B-01…B-11: winners decided by the server in one transaction, quota,
  pra-pemenang, lock per acara, redraw for absent winners.

## 2026-10-04 — Environment & CodeIgniter 4.7 ([#1](https://github.com/arumiforge/undian/pull/1), [#2](https://github.com/arumiforge/undian/pull/2))

### Changed
- Schema baseline, `.gitignore` (vendor/session/log out of git), stage plan.
- Laragon + Nginx environment; CodeIgniter 4.7.4 via Composer.

[Unreleased]: https://github.com/arumiforge/undian/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/arumiforge/undian/releases/tag/v1.0.0
