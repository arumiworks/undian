# CLAUDE.md — Sistem Undian project memory

Short context for AI assistants (and new developers). Read this first, then
**[`PROGRESS.md`](PROGRESS.md)** (stage checklist: what is done & what is next), then the documents in
`docs/perombakan/` for detail. Language: write all repository documentation in English. User-facing UI/UX copy on application pages is Indonesian. User-facing URLs stay Indonesian (`/acara`, `/peserta`, `/hadiah`, `/ronde`, `/undian`, `/pengaturan`, `/tayang/{token}`, `/masuk`, `/beranda`, `/keluar`, `/merek`, `/templat-hadiah`). Existing code identifiers and Indonesian commit messages may stay.

## What this is

A lucky-draw application for events: manage Peserta (participants), Hadiah (prizes), Ronde (rounds), and pra-pemenang (pre-selected winners),
then show a 3D Undian (draw) on a monitor/projector/videotron (LED video wall). Used offline on the
operator laptop (Laragon, Windows) connected to the event screen.

Stack: CodeIgniter 4.7 · PHP 8.2+ · MySQL 8.4 (MariaDB 10.11 also works) · Tailwind 4.3
(local build `@tailwindcss/postcss`, Node 22+, Midone *Enigma* theme) · Babylon.js 9.27.0 · GSAP 3.13.0 · Howler 2.2.4.
Repo **private** (`arumiworks/undian`), main branch `main`. License **proprietary** ([`LICENSE`](LICENSE));
library & template licenses in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) — update when adding/upgrading a library.

A full rewrite to Laravel 13 + Inertia + React 19 is being done in `laravel/` (2026-12-28).
Rewrite deploy: Docker on a VPS, FrankenPHP server. The running application is still CodeIgniter 4.
Plan: [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md). Docker: [`docs/rewrite/03-DOCKER.md`](docs/rewrite/03-DOCKER.md).
UI skills: `.cursor/skills/deslop-ui`, `.cursor/skills/bahasa-indonesia-plain`. Block sources:
`resources/shadcnstudio/`. Do not shut down CI4 before the cutover stage.

## Code map

| Location | Contents |
|---|---|
| `app/Config/Routes.php` | all routes written explicitly (`autoRoute` off); admin pages in group `['filter' => 'auth']` (`app/Filters/AuthFilter.php`) |
| `app/Controllers/` | `Auth`, `Dashboard`, `Acara`, `Peserta`, `Hadiah`, `Ronde`, `PraPemenang`, `Pemenang`, `Undian`, `Preset`, `Brand`, `HadiahTemplate`, `Api/Stats` |
| `app/Services/UndianService.php` | draw core: lock per acara, `draw()` in one transaction, CSPRNG + Fisher–Yates |
| `app/Config/Services.php` | application services: `service('undian')`, `upload`, `importPeserta`, `resetData`, `loginThrottle` — use these in controllers, not `new ...Service()` |
| `app/Services/ResetService.php` | data reset (scope `hasil`/`data`/`semua`, per acara) |
| `app/Services/UploadService.php` | **all** image uploads: validation rules (`aturan()`/`aturanOpsional()`), `simpan()` (→ relative path `uploads/...`), `hapus()`, `relatifkanDatabase()`; profile `latar` (acara/hadiah screen; `hadiah_bg` removed in R-24) & `kotak` (name-box image — path in preset config `box.bgImage`, not a DB column; `POST preset/upload-kotak`) |
| `app/Services/ImportPesertaService.php` | Peserta import XLSX/XLS/CSV (type from file contents), row validation = `PesertaModel::aturanForm()`, save `insertBatch` per 500 in one transaction |
| `app/Config/Undian.php` | application settings (`sessionTimeout`); override via `.env` `undian.*` |
| `app/Config/Optimize.php` | automatic config & FileLocator cache for web when `production` (equivalent to `spark optimize`); change `.env` in production → `php spark cache:clear` |
| `app/Services/LoginThrottle.php` | failed-login limit (5×/10 minutes per IP, cache) — unlock: `php spark cache:clear` |
| `app/Models/Traits/AcaraScoped.php` | automatic filter `acara_id` = active acara (find/update/delete/insert); `->semuaAcara()` bypasses the filter for **one query** only |
| `app/Helpers/acara_helper.php` | `acara_aktif()`, `acara_aktif_id()`, `set_acara_aktif()`, `pastikan_acara_aktif()`, `filter_acara($builder)` |
| `app/Helpers/upload_helper.php` | `upload_url($path)` — full URL of an uploaded file from the DB value (autoloaded together with `acara`) |
| `app/Commands/` | `undian:install`, `admin:password`, `undian:reset`, `undian:backup`, `undian:fix-urls` |
| `app/Database/Migrations/` | 13 idempotent migrations (+ 000014 prize title image) (base tables, acara, winner cancellation + index, relative upload URLs, drop old tables D-02, `verified_by`/ronde FK, unique pra-pemenang, `admin.role`, public screen 000010, display format without external code 000011, screen background 000012, schema cleanup K-21 000013); new migrations use trait `App\Database\InfoSkema` |
| `app/Services/SiaranService.php` | public-screen broadcast (`service('siaran')`): token `acara.token_layar`, status `undian_siaran` (menunggu/siap/mengundi/pemenang/batal), `payload()`, `configTampilan()` (display options normalized on the server); updated by `UndianService` (start, draw **after commit**, cancel, `lepasKunciPaksa`) |
| `app/Controllers/Tayang.php` · `tayang/layar.php` · `assets/js/undian/tayang.js` | read-only public screen `GET /tayang/{token}` (+ `/status` JSON, ETag/304, `no-store`), no login/session (CSRF `except tayang/*`); standalone 2D (only `stage.js` + GSAP), does not use scene3d/theme |
| `app/Controllers/LayarPublik.php` | enable/regenerate/disable token (`POST acara/layar-publik/{id}[/cabut]`), `POST undian/tayang` (actions `siap`/`buka` from the operator screen) |
| `app/Services/RekapHasilService.php` | `service('rekapHasil')`: winner PDF export (**mPDF** — empty `whitelistStreamWrappers` = no network/files, DejaVu font, images via `gambarPdf()` data URI written **without** `esc()` after the pattern is checked (mPDF does not read entities in `src`), page footer `<htmlpagefooter>` `{PAGENO}/{nbpg}`, temp `writable/cache/mpdf`), `kelompokkanPerHadiah()`, `samarkanKontak()`; template `app/Views/pemenang/pdf.php` (simple CSS: classes, no `>` selectors) |
| `app/Services/EksporExcelService.php` | `service('eksporExcel')`: all Excel exports (Pemenang, Peserta, Pra-Pemenang) — `buku()` + `lembar()` (title, frozen header, autofilter, zebra via conditional formatting, A4 print); column types `teks` (contact/coupon — leading 0 is safe), `angka`, `waktu`/`tanggal` (real Excel dates, wall-clock time — do not use `PHPToExcel()` which shifts timezone); `tanpaJudul` for files that will be re-imported (Peserta export) |
| `public/assets/js/judul-hadiah.js` | check prize title image before upload (mirror of `UploadService::JUDUL`/`periksaJudul()`: ratio 1.5:1–10:1 rejected outside that, width < 1200 px = warning, recommended 2400×600); column `hadiah.judul_gambar_url` (migration 000014, upload profile `judul`) replaces title text on the screen |
| `public/assets/js/latar-layar.js` | check background size/ratio before upload (mirror of `AcaraModel::ukuranLatarDisarankan()` + `UploadService::periksaLatar()`; identical messages) |
| `public/assets/js/kartu-hasil.js` | PNG result card per prize drawn on `<canvas>` from `GET pemenang/hasil/<id>` (button `data-kartu-hasil="<url>"`); API `KartuHasil.unduh(url, rasio)` |
| `app/Views/` | admin pages `extend('layout/admin')`; shared partials in `layout/` (`admin`, `head_assets`, `flash`) & `navbar/` |
| `public/assets/js/undian/` | 3D draw screen: `scene3d.js` (box = static node `box` + `label`; shuffle = jumping UV atlas; text effects), `layar.js` (state `idle → starting → spinning → drawing → revealing → done`, status in the operator panel), `stage.js` (`bestGrid()`/`manualGrid()`), `opsi-layar.js` (`UndianOpsi.baca()`: preset config → screen options, one default palette; color themes removed); screen stages intro → siap → hitung → acak → buka → rayakan (R-16), rehearsal `?gladi=1`; `scene3d.js` also image/gradient background, stage lights, 4-side celebration (R-20/22/23), `persiapan.js`, `opsi-tampilan.js` (shared display controls for Persiapan & Preset, markup `undian/_opsi_tampilan.php`) |
| `app/Models/PresetModel.php` | display presets (global; prize title `typography.titleFont/titleStyle/titleColor/titleScale`, fonts from `FONT_JUDUL`; `layout.sizeMode` `rasio` = height = `boxW / boxAspect`; `animation.textLoop`; effects `koin`/`airmancur`/`mega`): `getDefaultConfig()`, `rapikanConfig()` — **all** saved preset config goes through here (only `OPSI_UI` keys), `jadikanDefault()` (one default), usage order in `UndianService::resolvePreset()`; rule types `hex` & `upload:<folder>`; `tanpaKunciLama()` (drop `scene.theme`, `autoGrid` → `gridCols` 0) & `NILAI_LAMA` called in `rapikanConfig()` |
| `resources/midone/` | admin CSS source (Midone derivative; Tailwind 4 via `@tailwindcss/postcss`, Node 22+: `@theme` in `src/css/tailwind/theme.css`, `:root` colors in `src/css/base/_tema.css`, `@source`/`@plugin` in `src/css/app.css`, v3 behavior in `compat-v3*.css`) + vendor copy script |
| `resources/shadcnstudio/` | Shadcn Studio block/component/theme sources for the React rewrite; do not import at runtime |
| `.cursor/skills/` | project skills: `deslop-ui`, `bahasa-indonesia-plain`, `rewrite-laravel-react` |
| `docs/rewrite/` | Laravel + React rewrite plan and UI catalog |
| `deploy/laragon/` | `install.bat`, `update.bat`, `menu.bat` |
| `public/assets/sounds/*.mp3` | screen sounds; file names are assembled in `layar.js` (`CFG.sounds + n + '.mp3'`) — grepping the file name will not find them |
| `public/uploads/` | runtime uploads (prizes, templates, avatars); old files from the original server **intentionally stay committed** — do not delete (user decision, K-03b) |
| `public/assets/js/csrf.js` | adds header `X-CSRF-TOKEN` to every non-GET `fetch()` and `X-Requested-With` to all same-origin `fetch()`; 401 `sesiHabis` → toast then go to `/masuk` (loaded by `layout/head_assets`) |
| `app/Filters/ResponsAjax.php` · `CsrfAplikasi.php` | AJAX/JSON requests rejected by `auth`/`csrf` receive JSON `{success:false, message, sesiHabis, login}` — 401 session expired, 403 token invalid — not a 302 redirect |
| `tests/unit`, `tests/feature`, `tests/database` | PHPUnit (DB tests need MySQL, see *Commands*); HTTP feature tests for admin flow in `tests/database/AlurAdminTest.php`; DB tests call `$this->butuhMysql()` (`tests/_support/ButuhMysql.php`) |
| `.github/workflows/ci.yml` | CI: `php -l`, `composer audit`, `composer cs`, PHPUnit + MySQL 8.4 (PHP 8.2/8.3), `public/assets` must match the result of `npm run build` (Node 26, Ubuntu 26.04) |
| `renovate.json` · `.github/workflows/renovate.yml` | Renovate updates Composer, npm/pnpm, Docker, and GitHub Actions dependencies |
| `CHANGELOG.md` | change history — a PR that changes behavior adds a line under *Unreleased* |

## Domain rules (do not violate)

1. **The server decides the winners.** The browser only receives name samples for animation;
   the result is fetched once via `POST /undian/stop` and stored in one transaction.
2. **Event data is bound to `acara_id`**: tables `peserta`, `hadiah`, `ronde`, `pra_pemenang`, `pemenang`
   (their models use `AcaraScoped`; manual query builder must use `filter_acara()`).
   **Global** master data (no `acara_id`): `brands`, `hadiah_templates`, `presets`
   (+ `preset_assets`, `preset_usage`), `admin`, `audit_log`.
3. **Draw lock per acara** (`undian_lock`), 128-bit token in the session; `stop`/`release-lock`
   must carry the same token.
4. **The draw screen & admin panel must work without internet.** Do not add a CDN, Google Fonts,
   or external requests. New library → `resources/midone/package.json` (pinned version) +
   `scripts/copy-vendor.mjs` → `public/assets/vendor/` (including `babylon/`, `gsap/`, `howler/` for the draw screen).
5. Screen layout uses stage units (event aspect ratio), not screen pixels.
6. **CSRF is on globally** (session mode, token stays the same per session). POST forms must use `csrf_field()`;
   `fetch()` on layout pages gets the token header automatically from `csrf.js`. `XMLHttpRequest`/
   `sendBeacon` & pages outside the layout (draw screen) → send `csrf_token()`/`csrf_hash()` yourself.
   Do not check `csrf_test_name` in a controller — the filter strips the token from POST after verification.
   Routes that change data **must not** be `GET`.
7. **Image upload only through `UploadService`.** Do not use `permit_empty`/`if_exist` for
   file fields — both read POST, not `$_FILES`, so all file rules are skipped.
   The DB stores a **relative path** (`uploads/hadiah/x.jpg`); always display via `upload_url()`
   (view, JSON, screen) — do not use `base_url()` when saving, do not echo raw `*_url` columns.
   Screen backgrounds (acara & hadiah) go through `aturanLatar()` + profile `latar` with the target acara; usage order
   prize background → event background → gradient (`AcaraModel::latarLayar()`, K-19).
8. **Downloads (Excel/PDF export; CSV export removed) go through Response**: `return $this->unduhSpreadsheet($ss, $nama)` (XLSX, sheets from `service('eksporExcel')`) /
   `return $this->unduhPdf(service('rekapHasil')->pdf($html), $nama)` (`BaseController`). Do not use `header()` + `exit`.
   Images in PDF HTML = data URI from `gambarPdf()` (not a URL). Print/paste documents mask contacts (`samarkanKontak()`).
9. **Pra-pemenang through `PraPemenangModel::tambah()`** (null = already exists; unique `peserta+hadiah+ronde`).
   `verified_by`/`dibatalkan_by` = `admin.id` (int). Admin roles: `admin.role` ∈ `AdminModel::ROLES`, in session `session('role')`.
   Migration SQL must run on MySQL 8.4 **and** MariaDB — avoid self-join `<=>` to find duplicate rows (MySQL 8.4 skips rows).
10. **Public screen `/tayang/{token}` is GET & read-only only**, no session; random token per acara (not an id), wrong token → 404.
   The broadcast only contains data that also appears on the operator screen: winners enter `undian_siaran` **after** `draw()` commit
   and only those already revealed are sent (`aksi=buka`). The operator screen (including Batch R rework) must call
   `siarkan({aksi:'siap'})` when the prize screen opens and `siarkan({aksi:'buka', dibuka:n})` each time winner n is shown
   (also automatic stop R-18); preview/rehearsal does not broadcast. Polling, not SSE (`spark serve`/PHP-FPM holds a worker per connection).
11. **Active winners are never deleted**; only those with `dibatalkan = 1` may be permanently deleted (`Pemenang::hapus`/`hapusDibatalkan`/
   bulk `hapus`), with a row copy in `audit_log`. Column `peserta.external_code` has already been dropped (R-02, K-21, migration 000013).
   `pra_pemenang.ronde_id` NULL = applies to **all** rounds → FK to `ronde` is intentionally CASCADE (not SET NULL). Removed preset config values are mapped via `PresetModel::NILAI_LAMA`.
12. **Rehearsal never writes** `pemenang`/lock/quota/broadcast: `UndianService::gladi()` uses the same `pilihPemenang()` as
   `draw()` but without INSERT/lock/`SiaranService` (only audit `UNDIAN_GLADI`). Winner selection logic lives only in `pilihPemenang()`.

## Admin panel UI rules

All admin pages use the shared layout `app/Views/layout/admin.php` (navbar, breadcrumb,
flash, footer, toast). New page skeleton:

```php
<?= $this->extend('layout/admin') ?>
<?php $this->setVar('activePage', 'peserta') ?>                 // active menu key
<?php $this->setVar('libs', ['sweetalert2']) ?>                 // optional: jquery, select2, sweetalert2, flatpickr, alpine, gsap
<?php $this->setVar('breadcrumb', [['label' => 'Beranda', 'url' => base_url('beranda')], ['label' => 'Peserta', 'url' => null]]) ?>

<?= $this->section('styles') ?> … <?= $this->endSection() ?>   // optional, goes in <head>
<?= $this->section('content') ?>
<div class="page-header">
    <div><h2 class="page-title">Judul</h2><p class="page-subtitle">Keterangan</p></div>
    <div class="page-actions"><a class="btn btn-primary" …>Aksi</a></div>
</div>
<div class="box"> <div class="box-header">…</div> <div class="box-body">…</div> </div>
<?= $this->endSection() ?>
<?= $this->section('scripts') ?> <script>…</script> <?= $this->endSection() ?>
```

- **Do not** write `<html>`, navbar, footer, or a flash block yourself — the layout already
  shows flash `success`/`error`/`warning`/`info`/`errors` and `toast`.
- Components (defined in `resources/midone/src/css/components/ui.css`):
  `.box` `.box-header` `.box-body` `.section-title` · `.btn` + `btn-primary|secondary|success|warning|pending|danger|light|outline-primary|outline-secondary|outline-danger`, `btn-sm|lg` ·
  `.form-label` `.form-control` `.form-select` `.form-check` `.form-switch` `.form-help` `.form-error` `.form-actions` `.upload-zone` ·
  `.table` `.table-hover` `.table-wrap` · `.badge` + `badge-primary|secondary|success|warning|pending|danger` ·
  `.alert` + `alert-primary|success|warning|danger|info` · `.report-box` (+ `__icon|__value|__label`) ·
  `.empty-state` · `.modal-backdrop` `.modal-box` `.modal-header|body|footer` · `.action-link`.
- Colors: `primary`, `theme-1/2`, `success`, `warning`, `pending`, `danger`, `info`; neutrals use
  `slate-*` (not `gray-*`). Avoid the old purple/indigo gradients.
- JS notifications: `showToast(pesan, 'success'|'error'|'warning'|'info')` (global from `admin.js`).
- **Do not** use the browser’s built-in `alert()`/`confirm()`/`prompt()`. Use `await konfirmasi(pesan, { judul, tombol, bahaya })`
  (→ boolean) and `await mintaTeks(judul, { pesan, placeholder, wajib })` (→ string, `null` = cancel) from `admin.js`;
  both are SweetAlert2 → add `'sweetalert2'` to the page `$libs`.
- Controllers: initialize in `initController()` (call `parent::initController()` first) with `model(X::class)`
  / `service('…')`; DB connection = `$this->db` (`BaseController`), do not call `\Config\Database::connect()` per method.
- Do not use `document.querySelector('form')` — the navbar contains an acara picker form; give the form an `id`.
- Put `<?= csrf_field() ?>` at the end of forms that use `space-y-*`. AJAX: a normal `fetch()` is enough
  (token automatic); for manual `FormData`/XHR use `csrf.name`/`csrf.hash` (globals from `csrf.js`).
- Forms that share add/edit markup → partial `_form.php` (example: `brand/_form.php`).
- **After adding/changing Tailwind classes in a view or JS: `cd resources/midone && npm run build:css`**
  then commit `public/assets/css/admin.css`. Without a build, new classes do not apply.
  Dynamically assembled classes (`` `bg-${x}-100` ``) → register them in full with
  `@source inline("bg-red-100 bg-lime-100")` in `resources/midone/src/css/app.css` (replacement for `safelist`).
- Tailwind 4: use v4 class names — `shadow-xs` (formerly `shadow-sm`), `shadow-sm` (formerly `shadow`),
  `rounded-xs`/`rounded-sm` (formerly `rounded-sm`/`rounded`), `outline-hidden` (formerly `outline-none`),
  `bg-linear-to-*` (formerly `bg-gradient-to-*`), `ring-3` (formerly `ring`). In source CSS do not use
  `@layer` (vendor CSS & view `<style>` will always win), `@apply` only for utilities. Minimum browsers
  Chrome/Edge 111, Safari 16.4, Firefox 128.
- Escape all output (`esc()`, `'attr'`/`'js'` context when needed); do not echo raw flashdata/input.
  In JS: server data that goes into `innerHTML`/template literals **must** use `escHtml()` (global `admin.js`), or use
  `textContent`; SweetAlert2 titles via `titleText` (the `title` option is rendered as HTML).
- Icons: Font Awesome 6 (local). Font: local Inter (`public/assets/fonts/fonts.css`).
- Pages outside the layout: `auth/login.php` (own login layout), `undian/layar.php` &
  `acara/uji_layar.php` (full stage screen).

## Commands

```bash
composer install                     # (use --no-dev if only running the app; lock is resolved for PHP 8.2 via config.platform)
php spark undian:install --demo      # DB + migrations + admin + sample data
php spark serve                      # dev server http://localhost:8080
composer test                        # PHPUnit (needs dev deps: composer install without --no-dev)
composer cs-fix                      # tidy code style (php-cs-fixer, CodeIgniter4 standard; `composer cs` = check only)
# DB tests (tests/database) are skipped (with a message) unless a MySQL connection is given;
# UNDIAN_TEST_DB_WAJIB=1 → skip becomes fail (CI uses this):
env database.tests.DBDriver=MySQLi database.tests.hostname=localhost database.tests.database=tests \
    database.tests.username=tests_user database.tests.password= database.tests.DBPrefix= \
    UNDIAN_TEST_DB_WAJIB=1 vendor/bin/phpunit
cd resources/midone && npm ci && npm run build   # admin CSS + local vendor (Node 22+)
```

Documents: [01 Analysis](docs/perombakan/01-ANALISIS.md) ·
[02 Design](docs/perombakan/02-DESAIN-PEROMBAKAN.md) ·
[03 Laragon deploy](docs/perombakan/03-DEPLOY-LARAGON.md) ·
[04 Midone UI + template audit](docs/perombakan/04-UI-MIDONE.md) ·
[05 Screen change plan (Batch R)](docs/perombakan/05-RENCANA-PERUBAHAN-LAYAR.md) ·
[UAT checklist](docs/UAT.md) ·
[Fix stages](docs/TAHAPAN_PERBAIKAN.md) (finding list `B-/S-/O-/D-` & decisions `K-`).

## How to work (PR flow)

1. Take an item from [`PROGRESS.md`](PROGRESS.md) — all stages (0–8), backlog, and Batch R are done; Laragon UAT passed
   2026-10-09. New work: user request → add it first to `PROGRESS.md` (new section) before doing it.
2. Check the code first; document status can lag behind the code.
3. Work on a feature branch, PR to `main`. Commit messages stay Indonesian (`feat:`, `fix:`,
   `docs:`, `chore:`).
4. In the same PR: check the item in `PROGRESS.md`, add a *History* row, add a line in
   `CHANGELOG.md` (*Unreleased*), and update the *Status* section below if architecture/rules changed.
5. Minimum tests: `vendor/bin/phpunit` (full with MySQL if touching controller/model/DB), `php -l`
   on changed files, `composer cs`; for UI, check pages at 1440 px & 390 px with no external requests and
   no JS errors. CI (GitHub Actions) must be green before merge.

## Status & history (newest first)

- **2026-12-28 — Language policy**: repository documentation is English. User-facing UI/UX copy
  and URLs stay Indonesian. Laravel starter screens that were still English now use Indonesian copy,
  and settings/auth URLs use Indonesian paths such as `/masuk`, `/beranda`, and `/pengaturan/profil`.
  Old English paths such as `/login` and `/dashboard` redirect to the Indonesian URLs.
- **2026-12-28 — Laravel + React rewrite materials**: skills `deslop-ui` & `bahasa-indonesia-plain`, Shadcn Studio
  sources in `resources/shadcnstudio/`, plan [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md).
  The CI4 application is unchanged. Git remote: `arumiworks/undian`.
- **2026-10-09 — Screen, prize title, effects & export (user request)**: prize header without glass background, image 80% & moved down
  `--header-turun` (box area moves down too, `cardArea()`); title: font (9 local fonts, 5 new @fontsource OFL), solid/gradient color,
  scale, or **per-prize title image** (`hadiah.judul_gambar_url`, migration 000014, endpoints `hadiah/upload-judul`/`hapus-judul`);
  box mode `rasio` (width & height locked, `boxAspect` 1–6); `animation.textLoop` (pulse/shine/float/glow, `tickUlang()`);
  new Babylon effects: 3D gold coins (SPS + dedicated `DirectionalLight`), fountain `GPUParticleSystem` (CPU fallback), light ring,
  `mega` = all (`pakaiEfek()`). Admin full width, login 2-column grid (not a fixed layer), duplicate dashboard buttons removed,
  logo = Font Awesome apple icon (`assets/logo/logo.svg` + rendered `logo.png`/`favicon.ico`). Export: CSV removed, PDF dompdf → **mPDF**
  (GPL — see `THIRD_PARTY_NOTICES.md`), Excel via `EksporExcelService`; export menu no longer `href="#"`; pra-pemenang filter `__belum__`.
- **2026-10-09 — Release 1.0.0 & document cleanup after UAT** (PR #24, #25): notes "menunggu uji"/"ikut UAT" in `PROGRESS.md`,
  `docs/TAHAPAN_PERBAIKAN.md` §6 (Stages 1/2/8 checked) and Document 4 aligned with UAT results 2026-10-09.
  Release 1.0.0: `CHANGELOG.md` → `[1.0.0] — 2026-10-09` (#24), tag `v1.0.0` at `1477434` created by the user (the Claude session cannot push tags); the next release moves *Unreleased* to a new version + tag `vX.Y.Z`.
- **2026-10-09 — Schema cleanup after UAT** (PR #22): migration 000013 drops `peserta.external_code` (K-21; old values
  backed up to `writable/backups/k21-external-code-*.json` + mysqldump `update.bat`), FK `pemenang.dibatalkan_by → admin`
  (SET NULL) and `pra_pemenang.ronde_id → ronde` (CASCADE — NULL means all rounds; orphan rows backed up then deleted).
  Repeat UAT A–J on Laragon after `update.bat`: all OK (PR #23).
- **2026-10-09 — UAT passed** (PR #21): the user ran `docs/UAT.md` on Laragon — all checks OK; decisions
  K-19…K-27 (Document 5 §8) approved. Stages 1 & 8 closed; all `PROGRESS.md` items done.
- **2026-10-09 — Session expired on AJAX** (PR #20): AuthFilter & `csrf` filter (`CsrfAplikasi`) answer AJAX/JSON with 401
  `sesiHabis` / 403 JSON (`ResponsAjax`), normal pages still redirect to login. `csrf.js` marks all same-origin `fetch()`
  (`X-Requested-With`) and sends the user to login on `sesiHabis`. The draw screen **does not** navigate away (it is shown in front of the audience):
  message "login ulang di tab lain", plus `jagaSesi()` GET `undian/status` every 5 minutes while the screen is open.
- **2026-10-09 — Batch R flow & visuals (R-C, R-D visuals)** (PR #19): `layar.js` stages intro → siap (GSAP FLIP title) → countdown
  (`POST start` at the start) → acak → buka → rayakan; automatic stop `O` (`animation.stopMode`/`autoStopDelay`), `sound.tickUlang`; rehearsal
  `POST undian/gladi` (`UndianService::gladi()` + `pilihPemenang()` shared with `draw()`). `scene3d.js`: "?" on plane `tanya` (no glow);
  background `UndianScene3D.muatLatar(CFG.latar)` → `gambarLatar()`; lights `buildSinar()` (z behind the boxes, `toWorldAt()`); celebration
  `confetti()`/`fireworksShow()`/`semburanSisi()`, adaptive count `faktorPartikel()` + `scene.statFps`, effect clock `tEfek` (dt ≤ 0.1 s).
  Effect particle systems are disposed via `buangSetelahSelesai()` — **do not** use `disposeOnStop` (it also disposes the shared `sparkleTex`).
- **2026-10-09 — Batch R base display (R-B)** (PR #18): name box = static node `box` (solid/image background, one texture) + `label`
  (text); shuffling = jumping UV atlas, winner without flip with text effects (glow only for the label); box size in stage
  units (`layout.sizeMode/boxW/boxH/gapX/gapY`, `UndianStage.manualGrid`); status only in the operator panel; public-screen broadcast
  without a second text line; `tema.js` → `opsi-layar.js`. Upload tests: CI 4.7 reads files from `service('superglobals')->setFilesArray()`,
  and `simpan()` needs a stub (`move_uploaded_file` does not work in CLI).
- **2026-10-09 — Batch R PR R-A** (PR #18): permanent delete of cancelled winners (single/bulk/all per filter, audit `salinan`, K-20);
  participant external code removed from UI/import/export/search/display format (DB column kept, K-21) — import maps columns from
  headers (`ImportPesertaService::JUDUL_KOLOM`, unknown headers = order A/B/C); `PresetModel::NILAI_LAMA` (`external`→`nama`) +
  migration 000011; screen test without caption & F key (K-22). Also fixed: stored XSS in the verification modal & dialog titles
  (`escHtml()`, `titleText`). In tests: do not name a helper `post()`/`get()` — it overrides `FeatureTestTrait`.
- **2026-10-09 — Screen background (Batch R, R-D server)** (PR #17): `acara.bg_layar_url` (migration 000012, included in `KOLOM_DB`); background =
  prize background → event background → gradient (K-19), sent as `UNDIAN.latar` & public-screen payload `latar`; upload profile `latar`
  (50 MB, 16384 px, `simpan()` accepts a target width); rule `rasio_layar` (`aturanLatar()`): ratio > 3% rejected with a size suggestion,
  below minimum → flash `warning`. HTTP upload tests: override `is_uploaded_file`/`move_uploaded_file` in namespace
  `CodeIgniter\HTTP\Files` + `service('superglobals')->setFilesArray()` (see `LatarLayarTest`).
- **2026-10-08 — Read-only public screen** (PR #16, backlog): `/tayang/{token}` without login for a second screen; `SiaranService` +
  table `undian_siaran` + `acara.token_layar` (migration 000010); polling + ETag/304 (not SSE); CSRF excepted for `tayang/*`
  so polling does not create a session; control box on Persiapan Undian; LAN access in Document 3 §7.5.
- **2026-10-08 — Tailwind 4 migration** (PR #16, backlog): Tailwind CSS 4.3.3 via `@tailwindcss/postcss` + `postcss-cli` 12
  (Node 22+); `tailwind.config.js` → `@theme` in `src/css/tailwind/theme.css` (v3 hex palette so colors stay identical); no
  cascade layers; `compat-v3*.css` keeps v3 behavior (border, placeholder, ring, `space-*`, `divide-*`). v4 class names
  changed in 19 views. `npm audit` (including dev) 0. Pixel-tested 30 pages × 1440/390 px against the v3 build.
- **2026-10-08 — PDF export & PNG result card** (PR #16, backlog): `Pemenang::exportPdf()` (dompdf 3, per prize,
  contacts masked, `?kontak=1`), `Pemenang::hasilHadiah()` JSON + `kartu-hasil.js`, `BaseController::unduhPdf()`.
  `acara_aktif()` has a per-process static cache that can go stale in tests → document headers read the acara from the DB.
  D-05 migration fix on MySQL 8.4 (PR #15 had already merged without this fix).
- **2026-10-08 — Schema D-02/D-04/D-05/D-06** (PR #15): migrations 000005–000008; ronde FK & `verified_by`
  ON DELETE SET NULL (deleting an acara CASCADEs ronde+pemenang with no guaranteed order).
  Worktree: do not symlink `vendor/` — Composer classmap uses realpath so `App\…` classes load from the original checkout.
- **2026-10-08 — Preset module** (PR #13, backlog): `/preset` page (CRUD, screen preview with a sample
  prize via `undian/layar` + `preview => true`, duplicate, single default); per-prize preset on the prize form;
  shared display controls Persiapan/Preset; preset config filtered by `PresetModel::rapikanConfig()`.
  DB tests that use CSRF must call `Services::resetSingle('security')` in `setUp()` (CSRF hash is held by the service).
- **2026-10-08 — Stage 8 automated part** (PR #12): HTTP feature tests `AlurAdminTest` (login, 18 pages,
  Peserta/Hadiah/Ronde CRUD, acara isolation, draw flow start → stop → cancel → redraw → export, lock);
  DB tests no longer skipped silently (`ButuhMysql`, `UNDIAN_TEST_DB_WAJIB=1` in CI); GitHub Actions CI
  (lint, audit, cs, PHPUnit + MySQL 8.4, built-asset check); `CHANGELOG.md`. Shared services
  (`loginThrottle`, `security`) hold dependencies at creation → in tests, `Services::resetSingle()` after
  `injectMock()`. Remaining Stage 8: UAT on Laragon.
- **2026-10-08 — Stage 7 Optimization** (PR #11): import `insertBatch` per 500 in a transaction + coupons in
  memory (O-03); `Pemenang::bulkAction` 3 fixed queries, bulk cancel fills cancellation columns (O-02);
  controller `initController()` + `model()` + `$this->db`, services in `Config\Services`, `semuaAcara()`
  one query (O-01). `alert/confirm/prompt` → `showToast`/`konfirmasi`/`mintaTeks` (SweetAlert2).
  Babylon/GSAP/Howler via `package.json` (`vendor/gsap/`, `vendor/howler/`). Automatic production config cache
  (`Config\Optimize`), deploy `composer --no-dev --optimize-autoloader`, OPcache guide.
  `composer cs-fix` = php-cs-fixer CodeIgniter4 (risky off), code tidied.
- **2026-10-08 — Stage 5 CRUD bugs** (PR #10): `ImportPesertaService` (XLS readable, CSV `;`, row validation
  same as the form, duplicate coupons in the file; template notes no longer imported; coupon
  `RCK-XXXXX` now passes form validation). Bulk delete of Peserta & Hadiah skips those who already won +
  file delete + audit. Export via `unduhSpreadsheet()`. Relative upload path + `upload_url()` +
  migration `UrlUploadRelatif`; `undian:fix-urls` now converts absolute URLs → relative. Session timeout from
  `Config\Undian`. Queries in views `hadiah/edit` & `hadiahtemplate/edit` moved to the controller.
- **2026-10-08 — Stage 6 Security** (PR #9): `csrf` filter (mode `session`, no regenerate per
  request) & `secureheaders` on globally; `csrf.js` + token meta in the layout; the fake
  `csrf_test_name` check in `Pemenang` removed. Login: `session()->regenerate(true)`, new CSRF token,
  `LoginThrottle`. Logout `POST` only. `UploadService` replaces upload code in Hadiah,
  HadiahTemplate, Peserta — optional file validation that had been skipped (`permit_empty`) now
  applies. Indonesian CSRF messages in `app/Language/id/Security.php`. `admin.css` rebuilt
  (classes from files deleted in PR #7 also dropped).
- **2026-10-08 — License** (PR #8): `LICENSE` changed to proprietary (previously MIT from appstarter),
  `composer.json` `"license": "proprietary"`, `THIRD_PARTY_NOTICES.md` (note: GSAP uses
  *GSAP Standard License*, not MIT). Old files in `public/uploads/` decided to stay.
- **2026-10-08 — Repo cleanup** (PR #7): unused files removed (controllers `Home` &
  `Preset`, `welcome_message`, `tokenHelper`, `Dashboard::lihatRingkasan`, `custom.css`, vendor
  `confetti`/`howler.spatial`, `docs/catatan-desain/`, sample tests bundled with CI); `CLAUDE.md` &
  `PROGRESS.md` corrected (global vs per-acara tables, manual vendor, S-05/S-06 turned out done).
- **2026-10-08 — Stage checklist** (PR #6): `PROGRESS.md` created from a direct code review;
  `docs/TAHAPAN_PERBAIKAN.md` §6 now refers to it.
- **2026-10-08 — Page standardization** (PR #5). All admin pages (dashboard, acara, peserta, hadiah,
  ronde, pra-pemenang, pemenang, brand, prize template, draw preparation) use the shared layout
  & Midone components; old navbar on brand/template removed (both now in account menu → Master
  data). Also fixed: prize form without a template failed to save (empty `template_id`),
  image upload on prize edit 404, client validation attaching to the navbar form, dashboard without
  images, date "01/01/1970".
- **2026-10-08 — Midone UI** (PR #4). Admin panel moved from Tailwind Play CDN to a local build themed
  Midone Enigma: top-bar/top-menu navbar, sliding mobile menu, compact footer, new login; all
  CDNs (Tailwind, Google Fonts, Font Awesome, SweetAlert2, jQuery, Select2, Flatpickr, Alpine)
  replaced with pinned local assets. Midone template audited — third-party data/API keys, external
  fonts, risky dependencies, and demo content **not** carried over (Document 4). The original template
  (877 demo pages, .xd) is not stored in the repo.
- **2026-10-08 — Multi-event rework** (PR #3): table `acara`, screen aspect ratio, 3D Babylon.js draw
  screen, preparation page, `spark` commands, Laragon deploy.
- **Stages 1–2** (PR #2): Laragon + Nginx environment, CodeIgniter 4.7.4 via Composer.
- **Stage 0** (PR #1): schema baseline, `.gitignore`, stage plan.

## Known follow-up work

Full list & per-item status: [`PROGRESS.md`](PROGRESS.md). The most important:

- Rewrite L: Laravel 13 + Inertia + React 19 scaffold is in `laravel/`. Remaining modules are listed in
  [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md). The CI4 application remains the one used for events.
- Laragon UAT passed 2026-10-09 (all checks in [`docs/UAT.md`](docs/UAT.md) OK); repeat
  that checklist before a large event or after an update.
