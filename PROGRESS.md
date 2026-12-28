# PROGRESS — Sistem Undian Stage Checklist

One place to see **what is done and what is next**. Problem details
(IDs `B-`, `S-`, `O-`, `D-`, `K-`) are in [`docs/TAHAPAN_PERBAIKAN.md`](docs/TAHAPAN_PERBAIKAN.md)
§2; design details in [`docs/perombakan/`](docs/perombakan/01-ANALISIS.md).

Legend: `[x]` done & verified in code · `[ ]` not yet · *(note)* = partial / needs testing.
Last status checked directly in code: **2026-10-09** (after PR #23, UAT & repeat UAT).

> **Rule:** every PR that completes an item below also checks that item in this file
> and adds one row to [History](#history). Do not check an item without inspecting the code.

---

## Summary

| Stage | Status |
|---|---|
| 0 — Preparation & baseline | ✅ done |
| 1 — Laragon + Nginx environment | ✅ done — real test on Laragon passed (UAT 2026-10-09) |
| 2 — CodeIgniter 4.7 via Composer | ✅ done |
| 3 — Database schema & migrations | ✅ done |
| 4 — Critical draw-flow bugs | ✅ done |
| P — Multi-event rework & 3D screen | ✅ done (PR #3) |
| UI-1 — Midone admin panel, no CDN | ✅ done (PR #4) |
| UI-2 — Standardization of all pages | ✅ done (PR #5) |
| C — Repo cleanup & document corrections | ✅ done (PR #7) |
| 5 — CRUD module bugs & routing | ✅ done (PR #10) |
| 6 — Security | ✅ done (PR #9) |
| 7 — Code optimization & performance | ✅ done (PR #11) |
| 8 — Testing, QA & documentation | ✅ done — automated (PR #12) + Laragon UAT passed 2026-10-09 |
| R — Draw screen & data changes (Document 5) | ✅ done (PR #17–#19), UAT passed; K-19…K-27 approved |
| L — Full rewrite Laravel 13 + React 19 | 🚧 L1 scaffold — Laravel in `laravel/`, Docker Compose, CI4 still running |

---

## Stage 0 — Preparation & baseline ✅

- [x] Initial schema dump → `docs/schema-baseline.sql`
- [x] `.gitignore` fixed; `vendor/`, sessions, logs taken out of git (S-02)
- [x] Stage plan & decisions K-01…K-14 → `docs/TAHAPAN_PERBAIKAN.md` (K-15…K-18 in Document 1 §5)

## Stage 1 — Laragon + Nginx environment ✅

- [x] Vhost config `docs/laragon/undian.test.conf` (Nginx), PHP execution block in `/uploads` (PR #2)
- [x] `env` template tidied; `php spark undian:fix-urls` for old image URLs (PR #2)
- [x] Scripts `deploy/laragon/install.bat`, `update.bat`, `menu.bat` + Document 3 (PR #3)
- [x] **Real test on Laragon (Windows, PHP 8.3, MySQL 8.4.3)** — clean install + update from an old version → checklist [`docs/UAT.md`](docs/UAT.md) parts A–B — **passed 2026-10-09** (all checks OK, user report)

## Stage 2 — CodeIgniter 4.7.4 via Composer ✅

- [x] CI 4.7.4 via Composer, manual `system/` folder removed
- [x] Dependencies tidied; scripts `composer test` / `test-coverage` / `cs-fix`

## Stage 3 — Database schema & migrations ✅

- [x] 3 idempotent migrations (base tables, `acara`, winner cancellation + index) (B-25); columns `hadiah_templates.is_active`/`category` migrated too (B-12)
- [x] Compatible with MySQL 8 / MariaDB: no trigger/view/`DEFINER` (D-01)
- [x] Cancellation columns `alasan_batal`, `dibatalkan_at`, `dibatalkan_by` (D-03)
- [x] Combined indexes for pemenang/pra-pemenang/peserta (D-08, O-05); InnoDB utf8mb4 (D-07)
- [x] `php spark undian:install [--demo]`; `InitialSeeder` replaced by `DemoSeeder` (B-26)

## Stage 4 — Critical draw-flow bugs ✅

- [x] B-01…B-11 (endpoints, random index, quota, pra-pemenang, preset, lock, session, payload)
- [x] Draw lock per acara, 128-bit session token
- [x] Redraw for absent winners (K-10, K-11)
- [x] Tests: `tests/unit/AcakPemenangTest.php`, `tests/database/UndianServiceTest.php`

## Rework P — Multi-event & 3D screen ✅ (PR #3)

- [x] Table `acara` + `AcaraScoped` + active acara picker
- [x] Screen specification & aspect ratio (monitor/projector/videotron), screen test
- [x] 3D Babylon.js draw screen, Persiapan Undian page, 6 themes, offline
- [x] Commands `admin:password`, `undian:reset`, `undian:backup`

## UI-1 — Midone admin panel, no CDN ✅ (PR #4)

- [x] Midone template security audit (Document 4 §3)
- [x] Tailwind 3.4 (now 4.3, PR #16) local build (`resources/midone`) → `public/assets/css/admin.css` (O-08)
- [x] All admin libraries local & pinned (Font Awesome, SweetAlert2, jQuery, Select2, Flatpickr, Alpine)
- [x] Enigma navbar, mobile menu, new login
- [x] `CLAUDE.md` as project memory

## UI-2 — Standardization of all pages ✅ (PR #5)

- [x] Shared layout `layout/admin` + `ui.css` components + global `showToast()`
- [x] All admin pages use the layout (dashboard, acara, preparation, peserta, hadiah, ronde, pra-pemenang, pemenang, brand, template)
- [x] Prize without a template can be saved (empty `template_id` → `NULL`)
- [x] Upload on prize edit uses the correct route (B-17)
- [x] Client validation no longer attaches to the navbar form

## C — Repo cleanup & document corrections ✅ (PR #7)

- [x] Remove dead code: `Home` + `welcome_message`, controller `Preset` (no route & view, B-16),
      `Dashboard::lihatRingkasan` + `getHadiahDetail/getRondeDetail` (B-19), `tokenHelper.php` (B-29)
- [x] Remove unused assets: `custom.css`, `vendor/confetti.browser.min.js`, `vendor/plugins/howler.spatial.js`
- [x] Remove `docs/catatan-desain/` (old screen CSS notes, K-14) & `docs/SETUP_LARAGON.md` (reference to Document 3)
- [x] Remove CodeIgniter bundled sample tests (`Example*`, `tests/README.md`)
- [x] `CLAUDE.md`: per-acara vs global tables, manual vendor, how to run DB tests
- [x] Old images/sounds in `public/uploads/` (±17 MB, not referenced by code) **kept** — decided by the user 2026-10-08 (see [Decisions](#decisions))
- [x] License: proprietary `LICENSE`, `composer.json` `"license": "proprietary"`, `THIRD_PARTY_NOTICES.md` (PR #8)

---

## Stage 5 — CRUD module bugs & routing ✅ (PR #10)

Already done earlier: B-12…B-20 *(B-16: old Preset module removed, new UI in backlog)*, B-25, B-26, B-28, B-29.

- [x] **B-21** Peserta import → `App\Services\ImportPesertaService`: file type recognized from contents via
      `IOFactory::createReaderForFile` (limited to XLSX/XLS/CSV; `.xls` now readable), CSV comma/semicolon
      automatic + encoding guess, rows validated with `PesertaModel::aturanForm()` (same as the add
      form), duplicate coupons in the DB **or** in the same file rejected per row, empty rows skipped.
      **Bug also found:** notes in the import template (rows 5–7) were imported as participants → now
      on sheet `Petunjuk`; form coupon rule `alpha_numeric` rejected its own `RCK-XXXXX` format →
      `alpha_dash`, max. 20. Dead route `peserta/import-csv` (method missing) removed.
- [x] **B-22** `Peserta::bulkDelete`: active acara only, participants who already won skipped (reported),
      avatar deleted, audit `HAPUS_PESERTA_MASSAL`. Same for `Hadiah::bulkDelete` (previously deleted prizes
      that had winners & left their images) → audit `HAPUS_HADIAH_MASSAL`
- [x] **B-23** 5 exports (`Pemenang` ×2, `Peserta` ×2, `PraPemenang` ×1) → `BaseController::unduhSpreadsheet()`
      (`$this->response->download()`); `after` filter (secureheaders) now also runs
- [x] **B-24** DB stores relative path `uploads/<folder>/<nama>`; view/JSON use helper `upload_url()`
      (autoload) which also redirects old absolute URLs to the current baseURL. Migration `UrlUploadRelatif`
      converts old data; `undian:fix-urls` now does the same (without `--from/--to`)
- [x] **B-27** Session timeout from `Config\Undian::$sessionTimeout` (`.env`: `undian.sessionTimeout`, 0 = follow `session.expiration`)
- [x] **B-29** `app/Helpers/tokenHelper.php` removed (PR #7)
- [x] *(UI)* DB queries in views `hadiah/edit` (`$winnerCount`) & `hadiahtemplate/edit` (`$usedCount`) moved to the controller
- [x] Dead code `Dashboard::lihatRingkasan` & controller `Preset` removed (PR #7)

Done criteria: all action buttons in the navbar & pages pass a smoke test, logs free of `CRITICAL`.
Tested 2026-10-08 (MariaDB 10.11, `php spark serve`): 14 admin pages 200, 5 exports (security headers present),
import `.xls`/semicolon CSV, prize/template/avatar image upload (relative DB, displayed), bulk delete
of peserta & hadiah, `undian:fix-urls`, draw screen; no JS errors/external requests at 1440 & 390 px.
Tests: `tests/database/PesertaCrudTest.php` (8), additions in `UploadServiceTest` & `KeamananTest` — 50/50 passed.

## Stage 6 — Security ✅ (PR #9)

Already done earlier: S-02 (sessions/logs out of git), S-03 (`api/stats` inside the `auth` filter),
S-05 (`env` without sample keys; `install.bat` runs `key:generate`), S-06 (`json_encode`
in views uses `JSON_HEX_*`; no raw echo inside `<script>`), S-08 (`DBDebug` off
in production).

- [x] **S-01** Global `csrf` filter on (`Config\Filters`), mode `session`, `regenerate = false`
      (token stays the same per session so repeated AJAX on one page does not fail; replaced at login).
      Token in `<meta name="csrf-hash">` (`layout/head_assets`) + `public/assets/js/csrf.js` which
      adds header `X-CSRF-TOKEN` to every non-GET `fetch()`. Fake check
      `validate(['csrf_test_name' => 'required'])` in `Pemenang` removed (the token is stripped by the filter
      after verification → that check always failed). E2E tested: peserta, ronde, hadiah,
      template, pra-pemenang, pemenang, brand, acara, import, draw screen start/stop.
- [x] **S-04** `session()->regenerate(true)` + new CSRF token after login; `LoginThrottle`
      (5 failures / 10 minutes per IP, cache) + response time for unknown username equalized
- [x] **S-07** `App\Services\UploadService`: uniform rules `uploaded|max_size|is_image|mime_in|ext_in|max_dims`,
      random name + extension from detected MIME, old file deleted only inside `public/uploads`.
      **Bug found:** old rules `permit_empty|uploaded[...]` / `if_exist` made file validation
      on add prize/template/participant forms **skipped entirely** (a `.php` file
      disguised as `.png` could get in) — now rejected.
- [x] **S-09** Logout via `POST /logout` + CSRF (form in navbar & mobile menu); `GET /logout` → 404
- [x] `secureheaders` filter on (X-Frame-Options SAMEORIGIN, nosniff, Referrer-Policy …);
      session cookie already `httponly` + `SameSite=Lax` (`Config\Cookie`, checked in the browser)
- [x] `composer audit`: clean · `npm audit --omit=dev`: 0 · dev deps: 8 advisories
      `braces`/`postcss-selector-parser` (build-time, wait for Tailwind 4 migration) — 2026-10-08

Done criteria: all forms & AJAX still work with CSRF on; POST without token → 403
(`tests/feature/KeamananTest.php`). CSRF messages in Indonesian (`app/Language/id/Security.php`);
in production a form without a token is redirected back with flash `error`.

## Stage 7 — Code optimization & performance ✅ (PR #11)

Already done: O-04 (eligibility query `NOT EXISTS`), O-05 (indexes), O-06 (UploadService), O-07 (screen JS split), O-08 (local assets), O-09.

- [x] **O-01** All controllers: `initController()` + `model()` (shared instance), `$this->db` in
      `BaseController` (no more `Database::connect()` per method). `Config\Services`: `undian`,
      `upload`, `importPeserta`, `resetData` (not `reset` — clashes with `BaseService::reset()`),
      `loginThrottle`. Because models are now shared, `semuaAcara()` applies to **one query** only.
- [x] **O-02** `Pemenang::bulkAction`: 3 queries regardless of id count (SELECT `whereIn` + names for audit,
      UPDATE `whereIn`, audit `insertBatch`). **Also fixed:** bulk cancel now fills
      `alasan_batal`/`dibatalkan_at`/`dibatalkan_by` (previously only `dibatalkan`), unknown actions rejected.
- [x] **O-03** `ImportPesertaService`: `insertBatch` per 500 rows in one transaction (a DB error
      rolls back the whole import, not leaving a partial set); coupons & external codes generated in memory.
      Single insert: 10 coupon candidates checked with one `whereIn` query. 5,000 rows = 10 INSERTs, ±1 second.
- [x] **O-06** Single `UploadService` for Hadiah/HadiahTemplate/Peserta (PR #9) + relative path (B-24, PR #10)
- [x] Production: CodeIgniter config & FileLocator cache on automatically for web requests when
      `CI_ENVIRONMENT = production` (`app/Config/Optimize.php` — equivalent to `spark optimize` without changing
      committed files; CLI intentionally uncached so `migrate` does not use a stale file list);
      `install.bat`/`update.bat` → `composer install --no-dev --optimize-autoloader`; OPcache guide
      in Document 3 §5.5. `composer cs` / `cs-fix` now php-cs-fixer + CodeIgniter4 coding standard
      (previously called `phpcs`/`phpcbf` without config), risky rules off; code tidied.
- [x] *(UI)* `alert()`/`confirm()`/`prompt()` → `showToast()` + global helpers `konfirmasi()` /
      `mintaTeks()` (SweetAlert2, `admin.js`) in 10 views + `persiapan.js`. Dead functions in
      `peserta/index` removed; bulk delete of prizes no longer hides prize cards with winners
      that the server skipped (`deleted_ids`).
- [x] Babylon.js 9.27.0, GSAP 3.13.0, Howler 2.2.4 in `package.json` + `copy-vendor.mjs` → `vendor/babylon/`,
      `vendor/gsap/`, `vendor/howler/`. Babylon & GSAP byte-identical to before; old howler turned out to be
      unminified `src/howler.core.js` → now `dist/howler.core.min.js` (same API, no spatial plugin).

Done criteria: bulk winner queries stay constant (do not grow per id), import 5,000 rows < 10 seconds —
`tests/database/PemenangBulkTest.php`, `PesertaCrudTest::testImport5000BarisDenganInsertBatch`.
Tested 2026-10-08 (MariaDB 10.11, `php spark serve`, development & production): 14 admin pages 200
at 1440 & 390 px with no JS errors/external requests/browser built-in dialogs; SweetAlert2 delete/cancel dialogs
(reason required & optional), bulk cancel, draw screen start → stop (3 winners saved). 60/60 tests passed.

## Stage 8 — Testing, QA & documentation ✅

Already done: shuffle & ratio unit tests, `UndianService` integration tests (MySQL), application README,
documents 01–04, `CLAUDE.md`, this file.

- [x] Feature tests (`FeatureTestTrait`) over HTTP — `tests/database/AlurAdminTest.php` (9 tests):
      login fail (audit `LOGIN_GAGAL`) then success (`redirect_url`, new CSRF token, active acara
      automatic), redirect to login without session, 18 admin pages 200, Peserta CRUD (validation, duplicate
      coupon, edit, toggle, delete) + other-acara isolation, Hadiah CRUD (prize with winners cannot
      be deleted), Ronde CRUD (status change via JSON like the page `fetch`, open round cannot
      be deleted), draw flow preparation → info → screen → start → stop (wrong token rejected) → quota
      full → cancel (cancellation columns) → redraw 1 slot → winner list & export, draw lock
      per acara + force release. Plus existing `KeamananTest` & `PesertaCrudTest`.
- [x] DB tests no longer skipped silently: `Tests\Support\ButuhMysql` shows the command to
      run them, and env `UNDIAN_TEST_DB_WAJIB=1` turns skip into **fail** (used by CI).
      **Also fixed:** `KeamananTest` failed if another test created the shared
      `loginThrottle` service first (holding an old cache) → recreated per test. 69/69 passed (MariaDB 10.11,
      also `--order-by=random`)
- [x] GitHub Actions CI `.github/workflows/ci.yml`: job `php` (PHP 8.2 & 8.3, MySQL 8.4 service) —
      `php -l` all files, `composer audit`, `composer cs`, full PHPUnit; job `aset` — `npm ci`,
      `npm run build`, fail if `public/assets` (admin.css + vendor) differs from what is committed,
      `npm audit --omit=dev --audit-level=high`. **First run found:** `composer.lock` could not
      install on PHP 8.2 (zipstream 3.2.2 needs 8.3) → `config.platform.php = 8.2.0`, zipstream 3.1.2
- [x] `CHANGELOG.md` (Keep a Changelog, by date & PR; new PRs add a line under *Unreleased*)
- [x] **UAT** of one full event on Laragon: import peserta → hadiah/ronde → pra-pemenang → draw on the event screen → cancel & redraw → winner export → checklist [`docs/UAT.md`](docs/UAT.md) parts C–K (including celebration fps, public screen LAN, decisions K-19…K-27) — **passed 2026-10-09**, K-19…K-27 approved

Done criteria: all tests green, UAT approved by the user.

---

## Batch R — Draw screen & data changes (Document 5) ✅

Full plan, current code state, and acceptance criteria per item:
[`docs/perombakan/05-RENCANA-PERUBAHAN-LAYAR.md`](docs/perombakan/05-RENCANA-PERUBAHAN-LAYAR.md).
Decisions K-19…K-27 (Document 5 §8): **default proposals approved by the user** at UAT 2026-10-09.

**PR R-A — Data & admin**
- [x] R-01 Cancelled winners can be deleted (single, bulk, "hapus semua yang dibatalkan") + audit data copy (PR #18;
      permanent delete K-20, audit `HAPUS_PEMENANG_BATAL`/`BULK_HAPUS_PEMENANG_BATAL` containing `salinan`; active winners rejected)
- [x] R-02 Participant external code removed from UI, import, export, search & display format (DB column kept first, K-21) (PR #18;
      import now recognizes columns from headers — old templates & export results can be imported; format `external` → `nama`, migration 000011)
- [x] R-03 Screen test: caption "lingkaran harus bulat… Tekan F = fullscreen" removed (PR #18; F key also removed, K-22)

**PR R-B — Base screen display**
- [x] R-04 Winner-count box at top-right removed (PR #18)
- [x] R-05 Round · event · city text above the prize title removed (PR #18)
- [x] R-06 Status text ("Siap diundi", etc.) moved from the stage to the operator panel (`#opStatus`, also hidden with `H`) (PR #18)
- [x] R-07 Sequence/participant number & second coupon text removed from boxes — one line matching the display format; public-screen broadcast also without a second text line (PR #18)
- [x] R-08 Boxes plain & still: no box frame/glow, shine, border, rotation, shake; corner 12 stage units (`box.radius`, K-26) (PR #18)
- [x] R-09 Shuffle = names change in place (UV atlas jumps every 60–90 ms per box) (PR #18)
- [x] R-10 No flip; effects only on text: `punch` (default, K-23) / `shine` / `fade` (`animation.textEffect`) (PR #18)
- [x] R-11 Box size & spacing: `layout.sizeMode` auto/manual, `boxW`, `boxH`, `gapX`, `gapY`; `gridCols` 0 = automatic (`autoGrid` merged); warning "kotak diperkecil" (PR #18)
- [x] R-12 Box background plain white / image (upload profile `kotak`, `POST preset/upload-kotak`, size suggestion); `rapikanConfig` rules `hex` & `upload:<folder>` (PR #18)
- [x] R-13 Color themes removed (`scene.theme` out of `OPSI_UI`, old values dropped by `tanpaKunciLama()`; `tema.js` → `opsi-layar.js`, one default palette) (PR #18)
- [x] R-14 Spin sound (tick + start) stops on the same frame as the winner name appearing / cancel / tab close; reveal 1-by-1: tick continues after ±0.6 s (K-24) (PR #18)
- [x] R-15 3-2-1 countdown with 72% dark overlay + `backdrop-filter: blur` (PR #18)

**PR R-C — New screen flow**
- [x] R-16 Stages intro (large prize in the center) → siap (photo & title top-left, empty boxes) → 3-2-1 → acak (PR #19): `POST start`
      at the start of the countdown (fail → back to siap + toast), `R` draw again to the siap stage, option `animation.intro`, main
      panel button follows the stage; iframe preview plays stages 1→6 (K-27)
- [x] R-17 3D question-mark animation on empty boxes — "?" rotating/pulsing on a small plane in front of the still box, no glow pass (PR #19)
- [x] R-18 Automatic stop one by one (`O` key, delay `animation.autoStopDelay`, preset `animation.stopMode` manual/automatic/all);
      the server still decides all winners at once; repeat tick after reveal can be turned off (`sound.tickUlang`, K-24) (PR #19)
- [x] R-19 Draw rehearsal/preview on the real screen — `POST undian/gladi` → `UndianService::gladi()` uses the same `pilihPemenang()`
      as `draw()` without save/lock/broadcast (audit `UNDIAN_GLADI`); screen `?gladi=1` with GLADI badge & orange panel (K-25);
      Gladi button on Persiapan. Tests: `tests/database/GladiUndianTest.php` (PR #19)

**PR R-D — Stage visuals**
- [x] R-20 Screen background image per acara (+ per-prize background) — data/admin/public screen (PR #17) + render in scene (PR #19): cover
      texture + dimmer `scene.bgDim` (`gambarLatar()`), loaded before boot (`UndianScene3D.muatLatar`), fail → gradient; preview included
- [x] R-21 Recommended image size + ratio validation against the acara screen (PR #17): `AcaraModel::ukuranLatarDisarankan()`,
      rule `rasio_layar` (> 3% rejected with a size suggestion, below minimum → warning), check in the browser (`latar-layar.js`),
      warning when the acara ratio is changed, prize image size suggestion. Tests: `LatarLayarTest`, `UkuranLatarTest`
- [x] R-22 Realistic stage lights (PR #19): moving-head lamp at the top edge (±40% clipped) + lens flare, additive Gaussian
      beam behind the boxes + dust, unsynchronized sweep, faster celebration & color change; 16:9 → 6 lights, 3:1 → 10
- [x] R-23 Fireworks & 4-side confetti (PR #19): SPS confetti (top, bottom-corner cannons, left/right sides, bottom center; 3 waves;
      ≤ 2,500 pieces; square/ribbon/circle), 18–24 fireworks with rocket/crossette/sparkle, small left-right bursts when revealing
      one by one, particle count adaptive from fps (`undianScene.statFps`). *Target ≥ 50 fps (`undianScene.statFps`) passed Laragon UAT 2026-10-09 (`docs/UAT.md` F6).*
- [x] R-24 Clean up old options (PR #18/#19): `scene.theme`/`styling.theme`/`autoGrid` dropped by `tanpaKunciLama()`, format `external` →
      `nama` (`NILAI_LAMA`, migration 000011), upload profile `hadiah_bg` removed, reset `--uploads` covers `latar/` & `kotak/`;
      `PresetConfigTest` expanded

---

## Backlog outside stages

- [x] Preset module with full UI (PR #13): `Preset` controller + `preset/index|form`, screen preview
      (`preset/pratinjau`, sample prize), duplicate, single default, delete; per-prize preset on the prize form
      (previously `preset_id` was lost on every edit); shared display controls with Persiapan; config filtered by
      `PresetModel::rapikanConfig()`. Tests: `tests/database/PresetTest.php`, `tests/unit/PresetConfigTest.php`
- [x] D-02 Old tables/views `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view
      `v_winner_statistics` (+ trigger `before_pemenang_insert`, D-01) dropped in upgraded DBs — migration
      `000005_HapusTabelLama` (PR #15); `update.bat` backup (mysqldump) before `migrate`, non-empty old table
      contents also saved to `writable/backups/d02-tabel-lama-*.json` (K-12)
- [x] D-04 `pemenang.verified_by` INT + FK `admin` ON DELETE SET NULL, FK `pemenang.ronde_id → ronde` ON DELETE
      SET NULL (000006) · D-05 unique `pra_pemenang(peserta_id, hadiah_id, ronde_id)`, old duplicates dropped,
      save/batch-add reject duplicates with a clean message (000007) · D-06 column `admin.role` (`superadmin`|`admin`),
      role in session, `admin:password --role` (000008) — PR #15. **Bug also found (PR #16):** duplicate deletion
      via self-join `<=>` on MySQL 8.4 skipped some rows → migration 000007 failed on a DB containing duplicates;
      now found in PHP. Tests: `tests/database/SkemaD02D06Test.php`
- [x] Read-only public screen for a second display (PR #16): `/tayang/{token}` without login (128-bit token per acara
      `acara.token_layar`, enable/regenerate/disable on Persiapan Undian), broadcast status `undian_siaran`
      (menunggu/siap/mengundi/pemenang/batal) from `SiaranService`; 1 s polling + ETag/304 (not SSE);
      standalone 2D display (DOM + GSAP + canvas), connection indicator; winners only after saved & revealed by the
      operator. Tests: `tests/database/LayarPublikTest.php`. *(Access from other devices on the LAN passed Laragon UAT 2026-10-09 — `docs/UAT.md` G3, Document 3 §7.5.)*
- [x] Result recording (PNG per prize) & winner PDF export per acara (PR #16): PDF dompdf 3 (`pemenang/export-pdf`,
      same filters as Excel, per prize, acara header, page numbers, contacts masked, `?kontak=1` committee archive)
      + PNG cards 16:9/1:1 drawn in the browser (`pemenang/hasil/<id>`, `assets/js/kartu-hasil.js`).
      Tests: `tests/database/PemenangRekapTest.php`, `tests/unit/RekapHasilTest.php`
- [x] Tailwind 4 migration (closes dev advisories `braces`/`postcss-selector-parser`) (PR #16): Tailwind CSS 4.3.3 via
      `@tailwindcss/postcss` + `postcss-cli` 12 (Node 22+), `@theme` config in CSS (v3 hex palette, no
      `tailwind.config.js`), no cascade layers, v3 compat (`compat-v3*.css`: border, placeholder, ring, `space-*`,
      `divide-*`); v4 class names changed in 19 views; `npm audit` (including dev) 0 vulnerabilities; pixel-compared
      30 pages × 1440/390 px — appearance the same. *(CLI `@tailwindcss/cli` not used: it still ships `braces`.)*

---

## Small fixes outside stages

- [x] AJAX after session expiry receives 401 JSON `sesiHabis` (not a 302 redirect containing login HTML → generic error) — admin pages
      notify then open login; the draw screen does not navigate away and its session is kept alive while open (PR #20).
      Tests: `tests/feature/KeamananTest.php`
- [x] Schema cleanup after UAT (PR #22, migration 000013): column `peserta.external_code` dropped (K-21; old values backed up to
      `writable/backups/k21-external-code-*.json`), FK `pemenang.dibatalkan_by → admin` ON DELETE SET NULL, FK
      `pra_pemenang.ronde_id → ronde` ON DELETE CASCADE (NULL = applies to all rounds, so SET NULL is not allowed; orphan rows
      backed up then deleted). Tests: `tests/database/SkemaK21Test.php`. **Repeat UAT A–J on Laragon after `update.bat`: passed.**

## Document cleanup & release 1.0.0 (2026-10-09)

- [x] Align notes that had not been updated with UAT results 2026-10-09 (PR #25): Stages 1, 2 & 8 in
      `docs/TAHAPAN_PERBAIKAN.md` §6, R-23 fps note (UAT F6) & public-screen LAN access (UAT G3) in this file,
      "belum diuji" notes in Document 4 §6–§7
- [x] Release 1.0.0: `CHANGELOG.md` *Unreleased* → `[1.0.0] — 2026-10-09` (PR #24)
- [ ] Tag `v1.0.0` on the merge commit of PR #25 (`1477434`) — created by the user (GitHub → Releases → *Draft a new release*, or
      `git tag -a v1.0.0 1477434 && git push origin v1.0.0`); the Claude session is not allowed to push tags

---

## User request 2026-10-09 — screen, prize title, effects, admin & export

- [x] Prize image on the screen (after name boxes appear) slightly smaller; image + prize name move down a little (box area moves down too)
- [x] Plain prize image — no glass background/shadow
- [x] Prize title: color, size, font family (preset/Persiapan); or per-prize title image with ideal size limits (migration 000014)
- [x] Box size mode "Rasio terkunci" (shape + width & height follow each other)
- [x] Repeating winner-name animation (pulse/shine/float/glow)
- [x] New winner effects in Babylon.js: 3D gold coins, GPU particle fountain, light ring, Mega mode — Babylon is already the project's 3D WebGL engine,
  so three.js was not added (two WebGL engines = double GPU load on the operator laptop)
- [x] Dashboard: duplicate buttons removed; admin panel full width
- [x] Login: left panel no longer collides with the form
- [x] Site logo & favicon → Apple logo (Font Awesome icon; used because the event is private & non-commercial — see *Decisions*)
- [x] Export: CSV removed; PDF → mPDF (GPL — see `THIRD_PARTY_NOTICES.md`); Excel fixed (`EksporExcelService`, PhpSpreadsheet 5.10 still
  used — the most complete PHP spreadsheet library); export menu, contact/coupon types, timezone, pra-pemenang filter `__belum__`
- [ ] Test on Laragon: `update.bat` (migration 000014 + `composer install`), draw screen on videotron, open Excel/PDF export results

## Rewrite L — Laravel + React

User request 2026-12-28: full rewrite to Laravel + React. Stack
and Docker decisions are in [`docs/rewrite/01-RENCANA.md`](docs/rewrite/01-RENCANA.md).
The running CodeIgniter application **is not changed** until the cutover stage.

- [x] Install project skills: `deslop-ui`, `bahasa-indonesia-plain`
- [x] Install Shadcn Studio sources in `resources/shadcnstudio/` (no preview/video)
- [x] Write the Laravel 13 + React 19 + Inertia rewrite plan
- [x] Scaffold Laravel 13 + Inertia + React 19 in `laravel/` (Vite, TypeScript, Tailwind 4, shadcn/ui, pnpm)
- [x] VPS Docker Compose: FrankenPHP 1.14.3 + PHP 8.6, MySQL 9.7, Redis 8.12, Gotenberg 9; host port only `app`
- [x] GitHub CI uses the latest runner and actions; CodeIgniter asset job uses Node 26
- [x] Renovate for dependency updates
- [ ] Session auth, admin layout, acara picker
- [ ] CRUD acara, peserta, hadiah, ronde, pra-pemenang, brand, template, preset
- [ ] Draw engine (lock, CSPRNG, rehearsal, broadcast) + 3D Three.js screen
- [ ] Public screen `/tayang/{token}`
- [ ] Excel/PDF export via Gotenberg, result cards, image upload
- [ ] Cutover: CI4 shut down after rewrite UAT passes

## Language policy

User request 2026-12-28: repository documentation in English; user-facing UI/UX copy and URLs stay Indonesian.

- [x] Repository documentation in English
- [x] User-facing UI/UX copy in Indonesian
- [x] User-facing URLs in Indonesian (`/masuk`, `/beranda`, `/keluar`, `/merek`, `/templat-hadiah`, `/pengaturan`)

## Decisions

| Topic | Facts | Choice |
|---|---|---|
| Old `public/uploads/` (30 files, ±17 MB) | Not referenced by code or `DemoSeeder`; 10 background files of 958 KB are identical in content. Deleting them from git also deletes them on the operator laptop at `update.bat`. | **Left in place** (2026-10-08, reinforcing K-03b) |
| Repo license | Old `LICENSE` = MIT bundled with CodeIgniter appstarter, `composer.json` `"MIT"` — conflicts with a private repo & commercial Midone derivative. | **Proprietary** (2026-10-08); CodeIgniter MIT text moved to `THIRD_PARTY_NOTICES.md` |
| mPDF (GPL-2.0-only) & Apple logo | mPDF replaced dompdf (LGPL) and the site logo = Font Awesome apple icon (PR #27). GPL only requires open source if the application is distributed; the Apple logo is a trademark of Apple Inc. | **Used** (2026-10-10, user decision): the application is not sold/handed to clients, events are always private & non-commercial. Revisit if that changes |
| Shadcn Studio in a private repo | Zip contains components, blocks, and themes. License: MIT + Commons Clause; premium content needs a paid license. The undian repo is private. | **Installed as rewrite source** (2026-12-28). Not republished as a library. |

---

## History

| Date | PR | Contents |
|---|---|---|
| 2026-12-28 | (this PR) | Documentation in English; user-facing UI and URLs in Indonesian (`/masuk`, `/beranda`, `/keluar`, `/merek`, `/templat-hadiah`, `/pengaturan`) |
| 2026-12-28 | (this PR) | CI fix: install pnpm before `setup-node` cache in the Laravel asset job |
| 2026-12-28 | [#2](https://github.com/arumiworks/undian/pull/2) | L1 rewrite: Laravel 13 + Inertia + React in `laravel/`, Docker Compose FrankenPHP, CI Node 26. CI4 4.7.7 and FPDI 2.6.12 so Composer audit passes. GitHub CI to Ubuntu 26.04 and latest actions. Renovate for dependencies |
| 2026-12-28 | — | User request: install UI/language skills + Shadcn Studio, write full Laravel + React rewrite plan. No preview/video. CI4 application not yet changed |
| 2026-10-10 | (this PR) | User decision: mPDF (GPL) & Apple logo stay in use — the application is not distributed, events private & non-commercial |
| 2026-10-09 | (this PR) | User request: prize header & title (font/color/size/image), ratio box mode, repeating name animation, coin/fountain/ring/mega effects, full-width admin, login, logo, export (mPDF, Excel, no CSV) |
| 2026-10-09 | [#24](https://github.com/arumiforge/undian/pull/24), [#25](https://github.com/arumiforge/undian/pull/25) | Release 1.0.0 in `CHANGELOG.md` (#24, tag `v1.0.0`); document cleanup after UAT (#25): Stages 1/2/8 in `TAHAPAN_PERBAIKAN.md` §6, R-23 fps note & public-screen LAN, "belum diuji" in Document 4 |
| 2026-10-09 | [#23](https://github.com/arumiforge/undian/pull/23) | Repeat UAT A–J on Laragon after migration 000013 (`update.bat`): all OK |
| 2026-10-09 | [#22](https://github.com/arumiforge/undian/pull/22) | Schema cleanup after UAT: drop `peserta.external_code` (K-21), FK `pemenang.dibatalkan_by` & `pra_pemenang.ronde_id` — migration 000013 |
| 2026-10-09 | [#21](https://github.com/arumiforge/undian/pull/21) | Laragon UAT passed (all `docs/UAT.md` checks OK); decisions K-19…K-27 approved; Stages 1 & 8 closed |
| 2026-10-09 | [#20](https://github.com/arumiforge/undian/pull/20) | Session expired on AJAX → 401 JSON + notice & redirect to login (draw screen: message without navigating away + keep session alive); UAT checklist `docs/UAT.md` |
| 2026-10-09 | [#19](https://github.com/arumiforge/undian/pull/19) | Batch R-C: flow intro → siap → 3-2-1 → acak, 3D "?", automatic stop 1-by-1, rehearsal without save (R-16…R-19). Batch R-D visuals: background image in scene, stage lights with lamp heads, 4-side celebration + rocket fireworks, remaining R-24; fix `sparkleTex` disposed by `disposeOnStop` |
| 2026-10-09 | [#18](https://github.com/arumiforge/undian/pull/18) | Batch R R-B: base draw-screen display R-04…R-15 (plain & still boxes, names change in place, text effects, box size/spacing, image box background, themes removed, sound stops immediately, dark+blur countdown). Batch R PR R-A: permanent delete of cancelled winners (K-20), external code removed from UI/import/export/display format (K-21, migration 000011, import recognizes columns from headers), screen test without caption & F key (K-22); stored XSS fix (participant names in verification modal & dialog titles) |
| 2026-10-09 | [#17](https://github.com/arumiforge/undian/pull/17) | Batch R-D (server/admin): screen background per acara/prize + recommended size & ratio validation (R-20 partial, R-21) — migration 000012 |
| 2026-10-08 | [#16](https://github.com/arumiforge/undian/pull/16) | Backlog: winner PDF export (dompdf 3) & PNG result card per prize; Tailwind CSS 4.3 migration (`npm audit` dev clean, identical appearance); read-only public screen `/tayang/{token}` (migration 000010); D-05 migration fix on MySQL 8.4; docs for PR #15 |
| 2026-10-08 | [#15](https://github.com/arumiforge/undian/pull/15) | Schema backlog: drop old tables/views/triggers (D-02/K-12), `verified_by` INT + admin FK & ronde FK (D-04), unique pra-pemenang (D-05), `admin.role` (D-06) — migrations 000005–000008 |
| 2026-10-08 | [#14](https://github.com/arumiforge/undian/pull/14) | Batch R plan: Document 5 `05-RENCANA-PERUBAHAN-LAYAR.md` (R-01…R-24, decisions K-19…K-27), Batch R checklist |
| 2026-10-08 | [#13](https://github.com/arumiforge/undian/pull/13) | Backlog: Display Preset module (CRUD, preview, duplicate, default), per-prize preset, shared display controls, preset config filtered on the server; fix tests that depended on order (`security`) |
| 2026-10-08 | [#12](https://github.com/arumiforge/undian/pull/12) | Stage 8 (automated part): HTTP feature tests login/CRUD/draw flow (`AlurAdminTest`), DB tests required in CI (`ButuhMysql`, `UNDIAN_TEST_DB_WAJIB`), GitHub Actions CI, `CHANGELOG.md`; remaining UAT |
| 2026-10-08 | [#11](https://github.com/arumiforge/undian/pull/11) | Stage 7: import `insertBatch` (O-03), `bulkAction` without N+1 (O-02), `initController`/`model()`/`Config\Services` (O-01), SweetAlert2 dialogs replacing `alert/confirm/prompt`, screen vendor via `package.json`, production config cache + OPcache, `composer cs-fix` |
| 2026-10-08 | [#10](https://github.com/arumiforge/undian/pull/10) | Stage 5: Peserta import XLS/CSV + row validation (B-21), safe bulk delete of peserta & hadiah (B-22), export via Response (B-23), relative upload path + `upload_url()` + migration (B-24), session timeout from config (B-27), view queries → controller |
| 2026-10-08 | [#9](https://github.com/arumiforge/undian/pull/9) | Stage 6 security: global CSRF + `csrf.js`, session regenerate & login throttle, `UploadService` (upload validation that had been skipped), POST logout, `secureheaders`, dependency audit |
| 2026-10-08 | [#8](https://github.com/arumiforge/undian/pull/8) | Proprietary license + `THIRD_PARTY_NOTICES.md`; decision on old `public/uploads/` |
| 2026-10-08 | [#7](https://github.com/arumiforge/undian/pull/7) | Repo cleanup, `CLAUDE.md`/`PROGRESS.md` corrections |
| 2026-10-08 | [#6](https://github.com/arumiforge/undian/pull/6) | `PROGRESS.md` (stage checklist), `CLAUDE.md` updated |
| 2026-10-08 | [#5](https://github.com/arumiforge/undian/pull/5) | UI-2 page standardization, B-17, `template_id` fix |
| 2026-10-08 | [#4](https://github.com/arumiforge/undian/pull/4) | UI-1 local Midone + template audit, `CLAUDE.md` |
| 2026-10-08 | [#3](https://github.com/arumiforge/undian/pull/3) | Multi-event rework, 3D screen, Stages 3 & 4 |
| — | [#2](https://github.com/arumiforge/undian/pull/2) | Stage 1 (Laragon + Nginx) & Stage 2 (CodeIgniter 4.7.4 via Composer) |
| — | [#1](https://github.com/arumiforge/undian/pull/1) | Stage 0 — baseline, `.gitignore`, plan |
