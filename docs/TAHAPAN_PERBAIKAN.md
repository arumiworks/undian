# Improvement Stage Plan — Lucky Draw System (arumiforge/undian)

> **Update 2026-10-08 — Multi-event overhaul & 3D screen:** Stage 3 (migrations) and Stage 4 (draw flow) are complete, plus event/venue features + screen specifications, a ratio-based Babylon.js draw screen, `php spark` commands (install, admin:password, undian:reset, undian:backup), and Laragon deploy scripts. See [`docs/perombakan/`](perombakan/01-ANALISIS.md) (Analysis · Design · Deploy). New decisions K-15 through K-18 are recorded in Document 1 §5.
>
> Status: **Plan approved. Stage 0 complete (PR arumiforge/undian#1), Stage 1 under review, Stage 2 implemented (branch `claude/tahap-2-ci47-composer`).** All decisions are recorded in section 5.
> This document was written before any code changes. Each new stage is started only after the previous stage is complete and approved.
> Analysis date: 2026-10-04 · Base commit: `d156228` (initial commit) · PR: arumiforge/undian#1

---

## Table of Contents

1. [Current Status Summary](#1-current-status-summary)
2. [Analysis Findings](#2-analysis-findings)
3. [Execution Principles](#3-execution-principles)
4. [Work Stages](#4-work-stages)
   - [Stage 0 — Preparation & Baseline](#stage-0--preparation--baseline)
   - [Stage 1 — Laragon + Nginx Environment](#stage-1--laragon--nginx-environment)
   - [Stage 2 — Update CodeIgniter & Composer Dependencies](#stage-2--update-codeigniter--composer-dependencies)
   - [Stage 3 — Database Schema & Migrations](#stage-3--database-schema--migrations)
   - [Stage 4 — Critical Draw-Flow Bug Fixes](#stage-4--critical-draw-flow-bug-fixes)
   - [Stage 5 — CRUD Module & Routing Bug Fixes](#stage-5--crud-module--routing-bug-fixes)
   - [Stage 6 — Security Hardening](#stage-6--security-hardening)
   - [Stage 7 — Code & Performance Optimization](#stage-7--code--performance-optimization)
   - [Stage 8 — Testing, QA & Documentation](#stage-8--testing-qa--documentation)
5. [Decisions](#5-decisions)
6. [Progress Checklist](#6-progress-checklist)

---

## 1. Current Status Summary

| Aspect | Condition |
|---|---|
| Framework | CodeIgniter **4.6.3**, copied manually into the `system/` folder (not via Composer) → **Stage 2: 4.7.4 via Composer** |
| Latest CI version | **4.7.4** (July 2026, requires PHP ^8.2). Last 4.6.x line: 4.6.5 |
| PHP | `composer.json` requests `^8.1` (PHP 8.1 has been EOL since 31 Dec 2025) |
| Previous server | XAMPP/Apache (`C:\xampp\htdocs\undian`, baseURL `http://localhost/undian/public/`) |
| Target | **Laragon + Nginx** |
| Database | `rucika_undian` on **MariaDB 10.4** (XAMPP). Actual schema: [`docs/schema-baseline.sql`](schema-baseline.sql) (structure only, no data) |
| Env configuration | Only the `env` template file exists (CI4 convention); it was never copied to `.env` → the settings in it were **never read**. What is used is the defaults in `app/Config/*.php` |
| DB schema | Only 1 migration (presets/brands); core tables (admin, peserta, hadiah, ronde, pemenang, pra_pemenang, audit_log, draw_lock) have no migrations. A structure dump now exists at `docs/schema-baseline.sql` |
| Git hygiene | Initially without `.gitignore`; `vendor/` (64 MB), 111 session files, and logs were committed → **fixed in Stage 0** |
| Tests | Only CI bundled examples (`tests/unit/HealthTest.php`, etc.) |
| Frontend | Tailwind via CDN (`cdn.tailwindcss.com`, 36 views), GSAP/Howler/Confetti mixed CDN + local |

Outdated dependencies (from `composer outdated --direct`):

| Package | Installed | Latest | Notes |
|---|---|---|---|
| phpoffice/phpspreadsheet | 5.0.0 | 5.10.0 | minor, safe to update |
| intervention/image | 3.11.4 | 4.3.3 | **major**, API changed → evaluate |
| laminas/laminas-escaper | 2.17.0 | 2.18.0 | minor |
| ramsey/uuid | 4.9.0 | 4.9.4 | unused in `app/` |
| monolog/monolog | 2.10.0 | 3.12.1 | unused in `app/` |
| vlucas/phpdotenv | 5.6.2 | 5.7.0 | unused (CI has its own DotEnv) |
| fakerphp/faker | 1.24.1 | — | listed in `require` (should be `require-dev`), unused |
| phpunit/phpunit | 11.5.35 | 12.5.37 | major, optional |
| squizlabs/php_codesniffer | 3.13.2 | 4.0.4 | major, optional |
| predis/predis | 3.2.0 | 3.6.1 | dev, unused |

---

## 2. Analysis Findings

Severity: 🔴 Critical · 🟠 High · 🟡 Medium · ⚪ Low

### 2.1 Draw-Flow Bugs (core of the application)

| ID | Sev | Location | Problem |
|---|---|---|---|
| B-01 | 🔴 | `public/assets/js/modules/lottery-controller.js:137,205,236,370` | The fullscreen screen calls `/undian/getCandidates`, `/stopOne`, `/stopAll`, `/releaseLock` (camelCase), while the registered routes are `get-candidates`, `stop-one`, `stop-all`, `release-lock`. `autoRoute=false` → **404, the draw cannot be stopped/announced**. |
| B-02 | 🔴 | `app/Services/UndianService.php:426-433, 680-698` | `array_filter()` keeps original keys → holes in the index. `acakPemenang()` uses `random_int(0, count-1)` as a key → it can pick a key that does not exist → winner `null` → insert fails silently / winner count is short. |
| B-03 | 🔴 | `UndianService::executeDrawWithAnimation` | Does not account for existing winners: every draw always pulls `jumlah_default` more → **prize quota can be exceeded** if the draw is repeated. |
| B-04 | 🟠 | `UndianService::prosesPreselected` | Pre-winners are not checked against the `bolehMenangLebihDariSatu` rule / already won; they are not marked "used" → they can be selected again in the next draw. |
| B-05 | 🟠 | `Undian::start` + `UndianService::startUndian` | `preset_id` is never loaded into the service (`currentPreset` = null) → display format (`displayFormat`), animation, and `preset_usage` from the preset are **ignored** while the draw is running. |
| B-06 | 🟠 | `UndianService::acquireLock` | Lock is not atomic (SELECT then UPDATE, without `FOR UPDATE`/condition). Two concurrent requests can both get the lock → double draw. `releaseLock` can be called by anyone without checking the owner. |
| B-07 | 🟠 | `UndianService.php:505-509` | Comment says "update preset usage count" but the incremented column is `version` → preset version semantics are broken. |
| B-08 | 🟡 | `Undian::getCandidates:190` | Priority goes to the old `session('undian_session')`, not GET parameters → candidates may come from a previous session's prize/round. |
| B-09 | 🟡 | `UndianService::getAnimationCandidates` | Loads **all** eligible participants into memory, duplicates them, sends the full set to the browser, and stores 200 candidates in `audit_log` on every start. |
| B-10 | 🟡 | `UndianService::ambilKandidatEligible` | Parameter `$rondeId` is ignored (per-round rules are not applied) — needs business-rule confirmation. |
| B-11 | 🟡 | `app/Views/undian/wizard.php:1606,1820,2037,2130` | Fetch to `/undian/clonePreset`, `/undian/uploadSound`, `/undian/savePreset` (actual routes are `clone-preset`, `save-preset`; `uploadSound` does not exist) and uses absolute paths `/undian/...` (breaks if the app is in a sub-folder). |
| B-12 | ✅ | `Undian::index:47-52` | ~~Columns `hadiah_templates.is_active` & `category` do not exist~~ — **they do exist in the DB** (see dump). The only issue is that the migration does not exist yet → handled in Stage 3. |

### 2.2 Other Module Bugs & Routing

| ID | Sev | Location | Problem |
|---|---|---|---|
| B-13 | 🟠 | `app/Controllers/Hadiah.php:441` | `getMethod() !== 'post'` — since CI 4.5 `getMethod()` returns uppercase (`POST`) → prize bulk delete **always 403**. |
| B-14 | 🟠 | `app/Config/Routes.php:51` | Route `hadiah/hadiah/bulk-delete` (double prefix); JS calls `hadiah/bulk-delete` → 404. |
| B-15 | 🟠 | `Routes.php:54-56,153-212,216-225` | Routes to controllers/methods that **do not exist**: `Templates`, `Reports`, `Settings`, `Audit`, `Api`, `Api\PesertaApi`, `Api\HadiahApi`, `Api\RondeApi`, `Api\UndianApi`, `PublicDisplay`, `Dev`, `Hadiah::uploadImage/applyTemplate/byRonde`. |
| B-16 | 🟠 | `app/Controllers/Preset.php` | All `preset/*` views **do not exist** → Preset module errors. `is_super_admin` is never set in the session → `setDefault` is always rejected. |
| B-17 | 🟠 | `app/Views/hadiah/edit.php:847-848` | Upload calls `hadiah/uploadGambar/` & `hadiah/uploadBackground/` (routes: `upload-gambar`, `upload-bg`). |
| B-18 | 🟡 | `Dashboard.php:38` | `getAllWithDetails(10)` sends an int as a filter array → warning + fetches **all** winners (no limit). |
| B-19 | 🟡 | `Dashboard::lihatRingkasan:58` | View `dashboard/ringkasan` does not exist. |
| B-20 | 🟡 | `app/Controllers/Api/Stats.php` | `countAll()` ignores `where`; column `ronde.aktif` does not exist (rounds use `status`). |
| B-21 | ✅ | `Peserta::import:357` | `.xls` files are read with the Xlsx reader → fail. Imported coupons are not validated the same way as the form. |
| B-22 | ✅ | `Peserta::bulkDelete` | Does not check participants who have already won (unlike `hapus()`), avatars are not deleted, no audit log. |
| B-23 | ✅ | `Peserta`, `Pemenang`, `PraPemenang` (5 places) | Export uses `header()` + `exit` → bypasses CI Response/filters, session is not closed cleanly. |
| B-24 | ✅ | Uploads in `Hadiah`, `HadiahTemplate`, `Peserta` | **Absolute** URLs (`base_url(...)`) are stored in the DB; file deletion uses `str_replace(base_url(), ...)`. Moving to `http://undian.test` → old images **break** & old files are not deleted. |
| B-25 | 🟡 | `app/Database/Migrations/2025-08-30-183450_CreateUsersTable.php` | Filename `CreateUsersTable` but class `CreatePresetsTemplates` → `php spark migrate` fails. Columns that exist in the real DB (`presets.is_default`, `animation_config`, `sound_config`, `ui_config`, `keyboard_shortcuts`, `hadiah_templates.category/tags/is_active`) are missing from the migration. |
| B-26 | ⚪ | `composer.json` `post-create-project-cmd` | Calls seeder `InitialSeeder` which does not exist. |
| B-27 | ✅ | `AuthFilter.php:27` | Session timeout hardcoded to 1800 seconds, ignoring the `admin.sessionTimeout` setting. |
| B-28 | ⚪ | `app/Views/Auth/login.php` vs `view('auth/login')` | Folder case mismatch — safe on Windows, broken on Linux. |
| B-29 | ⚪ | `app/Helpers/tokenHelper.php` | Never loaded (name does not follow the `*_helper.php` convention), duplicates `UndianService` logic → dead code. |

### 2.3 Security

| ID | Sev | Problem |
|---|---|---|
| S-01 | 🔴 | Global **CSRF filter is off** (`app/Config/Filters.php`). The `validate(['csrf_test_name' => 'required'])` check in `Pemenang` is only a formality. |
| S-02 | 🔴 | Session files (`writable/session/*`) and logs committed to git → potential session/PII data leak. |
| S-03 | 🟠 | `GET api/stats` is **outside** the `auth` filter → statistics can be accessed publicly. |
| S-04 | 🟠 | Login without `session()->regenerate()` (session fixation) and without attempt limiting (setting `admin.maxLoginAttempts` unused). |
| S-05 | 🟠 | Weak example `encryption.key` (`hex2bin:1234…`) in the `env` file. |
| S-06 | 🟡 | `json_encode($hadiah/$preset)` inside `<script>` (`layar_fullscreen.php:666-669`) without `JSON_HEX_TAG` → XSS if a prize name contains `</script>`. |
| S-07 | 🟡 | Uploads only partially validated (`HadiahTemplate`, `upload-*` endpoints); `Preset::import` checks the extension from the filename. |
| S-08 | 🟡 | `DBDebug = true` in `app/Config/Database.php` (default used because `.env` is not read). |
| S-09 | ⚪ | Route `GET /logout` without CSRF (forced logout via a link is possible). |

### 2.4 Code Quality & Performance

| ID | Problem |
|---|---|
| O-01 | Models & `Database::connect()` are created in `__construct()` of every controller; should use `initController()` / `model()` / services. |
| O-02 | N+1 queries: `prosesPreselected` (find per row), `executeDrawWithAnimation` (find per winner), `Dashboard::getHadiahDetail/getRondeDetail`, `Pemenang::bulkAction`. |
| O-03 | Participant import: 1–2 check queries + 1 insert per row, without transaction/batch. `generateUniqueKupon` queries per attempt. |
| O-04 | `countEligibleCandidates` & `ambilKandidatEligible` duplicate logic; `whereNotIn` subquery → can be replaced with `NOT EXISTS` + index. |
| O-05 | Composite indexes not yet present: `pemenang(hadiah_id, dibatalkan)`, `pemenang(peserta_id, dibatalkan)`, `pra_pemenang(hadiah_id, ronde_id)` (see D-08). |
| O-06 | Image upload/resize logic duplicated in `Hadiah` and `HadiahTemplate` (8 nearly identical blocks). |
| O-07 | `wizard.php` (2151 lines) & `layar_fullscreen.php` (1155 lines) mix large HTML+CSS+JS; duplicate JS (`undian.js` vs `modules/lottery-controller.js`). |
| O-08 | Tailwind Play CDN (`cdn.tailwindcss.com`) is not for production & needs internet during a draw event. |
| O-09 | `app/Views/undian/add/*.css|*.txt` contains note/backup files in the Views folder. |

### 2.5 Findings from the Database Schema (`docs/schema-baseline.sql`)

| ID | Sev | Problem |
|---|---|---|
| D-01 | 🟠 | Source server **MariaDB 10.4**, Laragon target **MySQL 8.4.3**. Import needs testing: `CHECK (json_valid(...))`, trigger `before_pemenang_insert`, view `v_winner_statistics` with `DEFINER=root@localhost`. MySQL 8 also enables `ONLY_FULL_GROUP_BY` by default → `GROUP BY` queries with non-aggregate columns (e.g. `PemenangModel::getStatistics` per round via `LEFT JOIN`) must be tested. |
| D-02 | 🟡 | Tables/views unused by the code at all: `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, `v_winner_statistics`. |
| D-03 | 🟠 | `pemenang` has no cancellation reason & time columns (`alasan_batal`, `dibatalkan_at`, `dibatalkan_by`) → needed for the **redraw of absent winners** flow (K-10). Code sends `updated_at` whose column does not exist (silently ignored). |
| D-04 | 🟡 | `pemenang.verified_by` is `varchar(50)` even though it is filled with `admin_id` (int); there is no FK `pemenang.ronde_id → ronde`. |
| D-05 | 🟡 | `pra_pemenang` without unique `(peserta_id, hadiah_id, ronde_id)` → duplicates possible; no composite index `(hadiah_id, ronde_id)` yet. |
| D-06 | 🟡 | `admin` has no `role` column → the `is_super_admin` check in Preset can never be satisfied. |
| D-07 | ⚪ | Tables `hadiah_templates`, `presets`, `preset_assets`, `preset_usage`, `undian_presets` created without explicit `ENGINE`/charset (`) ;`) → depend on server defaults. |
| D-08 | ⚪ | `pemenang` indexes are still per column (`hadiah_id`, `dibatalkan`, …). Eligibility queries would be faster with composite indexes `(hadiah_id, dibatalkan)` and `(peserta_id, dibatalkan)`. `peserta.kupon_undian` is **already** unique. |

---

## 3. Execution Principles

1. **One stage = one (or a few) small commits** on the working branch, with clear commit messages. Do not mix a framework upgrade with bug fixes.
2. **Back up first**: database dump (`mysqldump`) + copy `public/uploads` before Stages 1, 3, and 4.
3. **Each stage has completion criteria** that are verified (manually on Laragon + automated tests if any).
4. **Do not change business behavior without confirmation** (see section 5) — especially quota rules, pre-winners, and per-round rules.
5. The order is arranged so that: the app can run on Laragon first (baseline) → the framework is updated → the schema is cleaned up → bugs are fixed on the final foundation → hardening → optimization.

---

## 4. Work Stages

### Stage 0 — Preparation & Baseline

**Goal:** a clean repository, a copy of the real DB schema as a reference, and the data-leak risk stopped.

Steps:
1. ✅ DB schema dump stored at `docs/schema-baseline.sql` (structure only, no data).
2. ✅ Add a standard CI4 `.gitignore`: `vendor/`, `.env`, `writable/cache/*`, `writable/logs/*`, `writable/session/*`, `writable/uploads/*`, `writable/debugbar/*` (`index.html` & `.htaccess` remain committed).
3. ✅ Remove from the git index (files on disk remain): `vendor/`, `writable/session/*`, `writable/logs/*.log`. After pull, run `composer install` to recreate `vendor/`.
4. ⏳ Move `app/Views/undian/add/*` (note files) to `docs/` or delete them — waiting for confirmation.
5. ⏳ Keep `env` as a template (CI4 convention), clean misleading example values (e.g. `encryption.key`, `session.savePath`) — done together with Stage 1.
6. ⏳ Record the baseline: list of pages that can currently be opened/error (manual smoke test on Laragon).

Completion criteria: `git status` is clean, no session/log files in the repo, `docs/schema-baseline.sql` is available.

---

### Stage 1 — Laragon + Nginx Environment

**Goal:** the application runs on Laragon (Nginx + PHP 8.3.28 CGI + MySQL 8.4.3) with domain `http://undian.test`.

> **Implementation result:** `docs/laragon/undian.test.conf`, cleaned-up `env` template, defaults in `app/Config/App.php` & `Database.php`, command `php spark undian:fix-urls`, and guide `docs/SETUP_LARAGON.md`.
> Tested in the CI environment (Linux, PHP 8.3, MySQL 8.0 with `ONLY_FULL_GROUP_BY`): import of `docs/schema-baseline.sql` succeeded (including trigger & view), login succeeded, and the dashboard, participants, prizes, rounds, winners, pre-winners, draw, brands, and prize-template menus responded 200. A final test on Windows Laragon still needs to be done by the user.
> Note: on Linux the `/login` page errors 500 because of B-28 (folder `Views/Auth` vs `view('auth/login')`). No impact on Windows; fixed in Stage 5.

Steps:
1. **Laragon**: PHP used is **8.3.28 NTS x64** (meets CI 4.7 requirements) with extensions `intl`, `mbstring`, `gd`, `mysqli`, `fileinfo`, `zip`, `curl`. Menu: *Laragon → PHP → Extensions*. (Old logs showed error `Class "Locale" not found` = `intl` not yet enabled.)
2. **Nginx virtual host** — file `C:\laragon\etc\nginx\sites-enabled\undian.test.conf` (an example will be included as `docs/laragon/undian.test.conf`):
   ```nginx
   server {
       listen 80;
       server_name undian.test *.undian.test;
       root "C:/laragon/www/undian/public";   # WAJIB ke folder public
       index index.php index.html;
       charset utf-8;
       client_max_body_size 64M;               # import Excel & upload gambar

       location / {
           try_files $uri $uri/ /index.php$is_args$args;
       }

       location ~ \.php$ {
           include snippets/fastcgi-php.conf;
           fastcgi_pass php_upstream;            # upstream bawaan Laragon
       }

       location ~* \.(?:css|js|jpg|jpeg|png|gif|svg|ico|woff2?|mp3|wav)$ {
           expires 7d;
           access_log off;
           try_files $uri =404;
       }

       location ~ /\.(?!well-known) { deny all; }
       location ^~ /uploads/ { location ~ \.php$ { deny all; } }
   }
   ```
   - Delete/disable Laragon's `auto.undian.test.conf` if its root is not `public/`.
   - `.htaccess` does not apply on Nginx; its rewrite rules are already replaced by `try_files`.
3. **`.env` file** (copied from the `env` template, not committed):
   ```ini
   CI_ENVIRONMENT = development
   app.baseURL = 'http://undian.test/'
   app.indexPage = ''
   app.appTimezone = 'Asia/Jakarta'
   app.defaultLocale = 'id'
   database.default.hostname = 127.0.0.1
   database.default.database = rucika_undian
   database.default.username = root
   database.default.password =
   database.default.DBDriver = MySQLi
   database.default.charset = utf8mb4
   database.default.DBCollat = utf8mb4_general_ci
   # encryption.key → isi via: php spark key:generate
   ```
   - Do not fill in `session.savePath` (the old value `writable/session` is relative to `public/`, which is wrong) → leave the default `WRITEPATH . 'session'`.
   - Keys unknown to CI4 (`app.CSRFRegenerate`, `upload.*`, `draw.*`, `admin.*`) are removed from the template; their values will be moved to Config class `app/Config/Undian.php` when used (Stage 5, B-27).
   - `security.*` settings (CSRF token name) are deliberately **not** changed now because `Pemenang.php` and `lottery-controller.js` use the default name `csrf_test_name`; they are unified in Stage 6.
4. Change defaults in `app/Config/App.php`: `baseURL = 'http://undian.test/'`, `indexPage = ''`, `appTimezone = 'Asia/Jakarta'`, `defaultLocale = 'id'`, `supportedLocales = ['id', 'en']`; `Database.php`: host `127.0.0.1`, `DBDebug` off in production (fallback if `.env` is missing).
   - ⚠️ Previously the application ran with timezone **UTC** (the `Asia/Jakarta` setting was never read), so old data times written by the application differ by 7 hours from new data.
5. **Migrate image URLs in the DB** (related to B-24): command `php spark undian:fix-urls [--from ...] [--to ...] [--dry-run]` replaces the prefix `http://localhost/undian/public/` → the new baseURL (`http://undian.test/`) on columns `hadiah.gambar_url`, `hadiah.bg_image_url`, `hadiah_templates.image_url`, `hadiah_templates.bg_image_url`, `peserta.avatar_url`, `preset_assets.url`, in one transaction. URLs stay absolute so existing views work immediately; conversion to relative paths + `base_url()` in views is done in Stage 5.
6. Make sure the `writable/` folder is writable by the PHP process.
7. Add `docs/SETUP_LARAGON.md` with complete installation steps (clone, `composer install`, `.env`, DB import, vhost, URL fix, troubleshooting).

Completion criteria: `http://undian.test/masuk` displays, login succeeds, CSS/JS/images load, no errors in `writable/logs`.

---

### Stage 2 — Update CodeIgniter & Composer Dependencies

**Goal:** the framework is managed by Composer, latest supported version, unused dependencies removed.

> **Implementation result (branch `claude/tahap-2-ci47-composer`):**
> - **CodeIgniter 4.7.4** from package `codeigniter4/framework ^4.7`. Folder `system/` removed (checked before deletion: contents identical to official 4.6.3 release, no local modifications). `Paths::$systemDirectory` → `vendor/codeigniter4/framework/system`. Minimum PHP `^8.2` (also in `public/index.php` & `spark`).
> - **Removed:** `monolog/monolog`, `ramsey/uuid`, `vlucas/phpdotenv` (grep: unused in `app/`, `tests/`, `public/`), `predis/predis` (dev; `PredisHandler` in `Config/Cache.php` is only a reference to a CI built-in class).
> - **Moved:** `fakerphp/faker` → `require-dev`.
> - **Final versions:** phpspreadsheet 5.10.0, laminas-escaper 2.18.0, intervention/image 3.11.9 (stays on v3, K-05), psr/log 3.0.2; dev: PHPUnit 11.5.56, coding-standard 1.9.2, php-cs-fixer 3.95.27, kint 6.1.0, cs-config 3.29.0, php_codesniffer 3.13.6, vfsstream 1.6.12.
> - **Added:** `ext-gd`, `ext-fileinfo`, `ext-zip` in `require`; `autoload-dev` `Tests\Support\`.
> - **Composer scripts:** `post-create-project-cmd` no longer calls seeder `InitialSeeder` (B-26; seeder created in Stage 3). `composer test` = `phpunit --no-coverage` (CI bundled config fails if there is no Xdebug/PCOV); coverage report via `composer test-coverage`.
> - **Project files** synced with appstarter 4.7.4 using a 3-way merge (project ↔ 4.6.3 ↔ 4.7.4); customizations in `App`, `Database`, `Filters` (alias `auth`), `Logger`, `Routes` kept intact. New config `Hostnames.php`, `WorkerMode.php`; key `synchronous` on DB group `tests` (4.6.4); `Migrations::$lock`, `Routing::$useControllerAttributes`, `Encryption::$previousKeys`, etc. follow 4.7.4 defaults. `phpunit.xml.dist` → `phpunit.dist.xml` (bootstrap from `vendor/`).
> - **4.7 breaking changes** (regex_match `{{ }}`, primary-key validation in Model, Entity, deprecated methods that were removed, `random_string` basic/md5/sha1, `Session::stop()`) checked with grep in `app/`: **no affected code**, so there is no application code change in this stage.
> - **Test results** (Linux, PHP 8.3, MySQL 8.0, dump `docs/schema-baseline.sql`): `composer validate` OK, `composer audit` with no advisories, `php spark --version` = 4.7.4, `php spark list` includes `undian:fix-urls`, `php spark routes` runs, `composer test` 5/5 passed. Login + dashboard, participants, prizes, rounds, winners, pre-winners, draw, brands, prize templates = 200 (same as baseline), also edit pages, participant Excel export, `undian/get-candidates`, and save participant (POST). All GET routes without parameters were tested: remaining errors are only old bugs already recorded (B-15, B-16, B-19, B-28) — no new errors in `writable/logs`.
> - `README.md` (CI bundled README, still mentions PHP 8.1) left as-is; replaced in Stage 8.

Steps:
1. Change the structure to the **appstarter** model: add `"codeigniter4/framework": "^4.7"` to `require`, remove folder `system/` from the repo, change autoload (remove `"CodeIgniter\\": "system/"`), adjust `app/Config/Paths.php` → `$systemDirectory = __DIR__ . '/../../vendor/codeigniter4/framework/system'`.
2. Raise `"php": "^8.2"` (CI 4.7 requirement).
3. Follow the official upgrade guide **4.6.3 → 4.6.5 → 4.7.x** (user guide: *Upgrading From a Previous Version*): compare every file `app/Config/*.php`, `public/index.php`, `spark`, `preload.php` with the versions in `vendor/codeigniter4/framework/app/` and apply the changes.
4. Clean up `require`:
   - Remove: `monolog/monolog`, `ramsey/uuid`, `vlucas/phpdotenv` (unused).
   - Move `fakerphp/faker` to `require-dev` (for seeders).
   - Update: `phpoffice/phpspreadsheet ^5.10`, `laminas/laminas-escaper ^2.18`.
   - `intervention/image`: stay on `^3.11` (minor update) in this stage; migration to v4 is decided separately (K-05).
   - Explicitly add `ext-gd`, `ext-fileinfo`, `ext-zip` (used by uploads & PhpSpreadsheet).
5. Clean up `require-dev`: remove `predis/predis` (unused); update `codeigniter/coding-standard`, `friendsofphp/php-cs-fixer`, `kint-php/kint`. PHPUnit stays on 11.x (12 optional).
6. Fix composer scripts: remove `db:seed InitialSeeder` or create the seeder (Stage 3).
7. `composer update` → commit `composer.lock`, run `composer audit`.
8. Smoke-test all menus.

Completion criteria: `php spark --version` = 4.7.x, `composer audit` clean, `composer validate` OK, all pages that ran on the baseline still run.

Risk: framework behavior changes (e.g. uppercase `getMethod()` already happened since 4.5). Rollback: revert commit + `composer install`.

---

### Stage 3 — Database Schema & Migrations

**Goal:** the database can be rebuilt from scratch with `php spark migrate --all` + seeders, matching the real schema.

Steps:
1. From `docs/schema-baseline.sql`, create a **baseline migration** for the core tables: `admin`, `peserta`, `hadiah`, `ronde`, `pemenang`, `pra_pemenang`, `audit_log`, `draw_lock`, `brands`, `presets`, `preset_assets`, `preset_usage`, `hadiah_templates` (with `createTable(..., true)` so it is safe on an existing DB). Trigger `before_pemenang_insert` is dropped (the default `animation_data` value is already filled by the application); view `v_winner_statistics` is recreated without `DEFINER` or deleted (D-01, D-02).
2. Fix the presets migration: match filename & class, split `ALTER hadiah` into a separate idempotent migration (check `fieldExists`).
3. Migrations for new schema changes: `pemenang.alasan_batal`, `dibatalkan_at`, `dibatalkan_by`, `updated_at` (D-03); change `pemenang.verified_by` to `int` + FK to `admin` (D-04); unique `pra_pemenang(peserta_id, hadiah_id, ronde_id)` (D-05); `admin.role` (D-06); unify `ENGINE=InnoDB`/`utf8mb4` (D-07).
   Unused tables (`animation_presets`, `background_presets`, `sound_effects`, `undian_presets`) are left for now, deleted after confirmation (K-12).
4. Add composite indexes (D-08 / O-05).
5. Seeders: `AdminSeeder` (initial admin, password from input/ENV), `DrawLockSeeder` (row id=1), `DemoSeeder` (faker, development only).
6. **Sample data & mockup images**: images in `public/uploads/` remain committed as a reference. `DemoSeeder` (development only) fills participants, prizes, rounds, brands, prize templates, and sample presets; prizes/templates that do not yet have an image get extra **mockup images** (simple prize-themed PNGs: TV, smartphone, refrigerator, voucher, etc.) in `public/uploads/contoh/`, so the application is immediately "filled" after installation.
7. Test on **MySQL 8.4.3**: empty DB → `migrate --all` + `db:seed` → application runs; old DB (from MariaDB dump import) → new migrations do not damage data.

Completion criteria: a clean installation runs without a manual SQL import; `php spark migrate:status` all green.

---

### Stage 4 — Critical Draw-Flow Bug Fixes

**Goal:** the draw process is correct, fair, not duplicated, and matches the preset.

Steps (in priority order):
1. **B-01** Align fullscreen JS endpoints with routes (`get-candidates`, `stop-one`, `stop-all`, `release-lock`). Pick one JS controller (`modules/lottery-controller.js`) and mark `undian.js` as legacy/delete it (K-07).
2. **B-02** Reindex candidates (`array_values`) and replace the shuffle algorithm with partial Fisher–Yates based on `random_int` (O(k), without `array_splice`).
3. **B-03** Compute `sisaKuota = jumlah_default − active winners (dibatalkan = 0)`; if quota is full, the draw is rejected with a clear message.
4. **Redraw of absent winners (K-10)**: "Tidak hadir / Undi ulang" (Absent / Redraw) button in the winners list → winner is cancelled with `alasan_batal = 'tidak hadir'` (recorded in the audit log) → slot returns to remaining quota → draw is run again only for that slot. A participant cancelled for absence **may still join** a redraw for the same prize (K-11).
5. **B-04** Pre-winners are filtered with the same prize rules as random participants (K-02): if `bolehMenangLebihDariSatu = 0` and the participant has already won another prize → skip; if `bolehMenangLagiSamaPrize = 0` and they have already won this prize → skip. A pre-winner who has already come out is not selected again for the same prize/round.
6. **B-05** `start()` loads the preset (use `initializeWithPreset`), stores `preset_id` in the draw session, `executeDraw` reloads the preset from the session.
7. **B-06** Atomic lock: `UPDATE draw_lock SET is_locked=1, locked_by=?, locked_at=NOW() WHERE id=1 AND (is_locked=0 OR locked_at < NOW() - INTERVAL 5 MINUTE)` then check `affectedRows()`; `releaseLock` only by the owner. The entire draw is in one transaction with `SELECT ... FOR UPDATE` on prize data.
8. **B-07** Stop incrementing `version` during a draw (usage is counted from `preset_usage`).
9. **B-08** `getCandidates` prioritizes request parameters, numeric validation.
10. **B-09** Limit animation candidates (e.g. random sample of 200 via SQL), remove `candidatePool` from the audit log.
11. **B-10** Adjust according to decision K-04.
12. **B-11** Fix wizard endpoints (`save-preset`, `clone-preset`), use `base_url()` from JS config, delete/implement `uploadSound`.
13. Use `$this->db->transException(true)` (CI ≥ 4.3) so DB errors actually roll back.

Completion criteria (tested manually + service unit tests):
- "Stop one" and "stop all" draws run from the fullscreen screen without 404.
- Winner count never exceeds quota; there is no `null` winner.
- An absent winner can be cancelled then redrawn only for the empty slot.
- Two tabs run a draw at the same time → only one gets the lock.
- Display format matches the selected preset.

---

### Stage 5 — CRUD Module & Routing Bug Fixes

**Goal:** all admin menus work, there are no dead routes.

Steps:
1. **B-15** Clean up `Routes.php`: remove routes to controllers that do not exist (or mark a separate TODO if the feature is actually planned — K-08); group `hadiahtemplate` in a `group`.
2. **B-13 / B-14** Fix method checks (`$this->request->is('post')`) and route `hadiah/bulk-delete`.
3. **B-16** Create views `preset/index|create|edit` or hide the Preset module until ready (K-08); define the super-admin role (column `admin.role`) or remove the `is_super_admin` check.
4. **B-17** Fix upload URLs in `hadiah/edit.php`.
5. **B-18 / B-19 / B-20** Dashboard: use `getLatest(10)`, create the summary view or remove the route, fix `Api\Stats`.
6. **B-21 / B-22** Import uses `IOFactory::createReaderForFile`, row validation with the same rules as the form; participant bulk delete checks winners + deletes avatars + audit.
7. **B-23** Export uses `$this->response->download()` / `setBody()` with a temporary file, not `exit`.
8. **B-24** Store relative upload paths; create helper/library `UploadService` (validate, save, resize, delete) used by Hadiah/HadiahTemplate/Peserta.
9. **B-27 / B-28 / B-29** Session timeout from config, unify view folder names (`auth/`), delete or fix `tokenHelper`.

Completion criteria: all navbar links & action buttons tested (smoke-test checklist), log free of `CRITICAL`.

---

### Stage 6 — Security Hardening

**Goal:** close the found gaps without breaking existing AJAX.

Steps:
1. **S-01** Enable global `csrf` filter (`'csrf' => ['except' => []]`), unify token names; add header `X-CSRF-TOKEN` on all `fetch()` (a single JS helper that reads the `csrf` meta tag), refresh the token after the response if `regenerate=true`. Remove the fake `csrf_test_name` check.
2. **S-03** Move `api/stats` inside the `auth` group.
3. **S-04** `session()->regenerate(true)` after login; login throttle (CI4 `Throttler` per IP+username); logout via `POST`.
4. **S-05** Generate a new `encryption.key` via `php spark key:generate` (only in `.env`).
5. **S-06** `json_encode(..., JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT)` for data in `<script>`; audit `esc()` in views.
6. **S-07** Uniform upload validation (`is_image`, `mime_in`, `max_size`, `max_dims`), random names, block PHP execution in `/uploads` (already in Stage 1 Nginx config).
7. Enable global `secureheaders`; `DBDebug=false` in production; `Cookie` `httponly` & `samesite=Lax`.
8. Run `composer audit` and a manual review.

Completion criteria: all forms & AJAX still work with CSRF enabled; POST requests without a token are rejected with 403.

---

### Stage 7 — Code & Performance Optimization

**Goal:** code is more compact/maintainable, queries more efficient, ready for offline use at the event.

Steps:
1. **O-01** Initialize models in `initController()` / `model()`; `UndianService` registered in `Config\Services`.
2. **O-02 / O-03** Eliminate N+1 (join/`whereIn`), participant import with `insertBatch` per 500 rows in a transaction, coupon generator without a query per attempt (bulk check).
3. **O-04** One eligibility query builder used for count & fetch, `NOT EXISTS`.
4. **O-06** `UploadService` (created in Stage 5) used by all controllers.
5. **O-07** Split inline JS from `wizard.php` & `layar_fullscreen.php` into `public/assets/js/`, remove duplicate `undian.js`.
6. **O-08** Replace Tailwind Play CDN with a static CSS build (standalone Tailwind CLI, without Node) and store libraries (GSAP, Howler, SweetAlert2, Alpine, confetti) locally in `public/assets/vendor` → the application can run **without internet** during the draw.
7. Apply `php spark optimize` (config & locator cache) for production, OPcache enabled on Laragon.
8. Tidy code with `composer cs-fix` (CodeIgniter coding standard).

Completion criteria: dashboard/draw page query counts decrease (checked via Debug Toolbar), import of 5,000 rows < 10 seconds, draw page displays normally without an internet connection.

---

### Stage 8 — Testing, QA & Documentation

**Goal:** changes are verified and easy to maintain.

Steps:
1. Unit tests for `UndianService`: shuffle (no duplicates, exact count), quota, pre-winners, multi-win rules, lock.
2. Feature tests (`FeatureTestTrait`) for login, participant/prize/round CRUD, draw flow (SQLite3 in-memory or MySQL test DB).
3. Configure `phpunit.xml.dist` + `composer test`; optional GitHub Actions (lint + test).
4. Update `README.md` (application description, not the CI bundled README) + `docs/perombakan/03-DEPLOY-LARAGON.md` (replacing `docs/SETUP_LARAGON.md`) + `CHANGELOG.md`.
5. UAT with the user: simulate one full draw event (import participants → set prizes/rounds → pre-winners → draw → export winners).

Completion criteria: all tests green, UAT approved.

---

## 5. Decisions

### 5.1 Already decided

| ID | Decision |
|---|---|
| K-01 | PHP on Laragon: **8.3.28 NTS x64** (`php-8.3.28-nts-Win32-vs16-x64`). CI 4.7 is supported. |
| K-02 | After a pre-winner comes out as a winner, they **may/may not win again depending on the prize rules** → uses the same `bolehMenangLebihDariSatu` and `bolehMenangLagiSamaPrize` flags as random participants. |
| K-03 | `vendor/` is **not committed** → `.gitignore` is fixed and `vendor/` is removed from git (Stage 0). |
| K-06 | Prize-template columns `category`/`is_active` **already exist in the DB** → keep them, just create a migration. |
| K-09 | Database name `rucika_undian` (matches the dump). |
| K-10 | **Redraw is allowed** even if quota is already full, **if the winner is absent**: the winner is cancelled (reason recorded) then the empty slot is redrawn. |
| K-03b | All images in `public/uploads/` **may be committed** as reference/examples. Mockup images are added so sample data is complete (Stage 3). |
| K-09b | Local domain: **`undian.test`**. |
| K-11 | A participant cancelled for absence **may join** a redraw of the same prize. |
| K-13 | Database on Laragon: **MySQL 8.4.3**. |
| K-04 | Per-round rule: may a participant who already won in another round join the next round? → **Follow prize flags only (current behavior)** (default) |
| K-05 | Upgrade `intervention/image` to v4 now or later? → **Later (stay on v3, minor update)** (default) |
| K-07 | Is `public/assets/js/undian.js` still used by other pages? → **No — deleted after verification** (default) |
| K-08 | Modules whose routes exist but are not built yet (Preset UI, Reports, Settings, Audit, PublicDisplay, API): build them or delete the routes? → **Delete routes first; features built as separate work** (default) |
| K-12 | Delete unused tables (`animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view `v_winner_statistics`)? → **Deleted after backup** (default) |
| K-14 | Is the content of `app/Views/undian/add/*` (CSS/TXT note files) still needed? → **Move to `docs/catatan-desain/`** (default) — *2026-10-08: deleted (PR #7), still in git history* |

### 5.2 Still needs confirmation

None — all decisions follow the user's answers or the default proposals.

---

## 6. Progress Checklist

> **A detailed per-item checklist is now in [`PROGRESS.md`](../PROGRESS.md)** (checked directly in
> the code, 2026-10-08). The list below is only a summary; if they differ, `PROGRESS.md` prevails.

- [x] Stage 0 — Preparation & Baseline *(schema dump, `.gitignore`, `vendor/`/sessions/logs removed from git; points 4 & 6 merged into the next stage)*
- [x] Stage 1 — Laragon + Nginx Environment *(passed UAT on Laragon 2026-10-09 (`docs/UAT.md`))*
- [x] Stage 2 — Update CodeIgniter & Composer Dependencies *(CI 4.7.4 via Composer, dependencies cleaned up; passed UAT on Laragon 2026-10-09 (`docs/UAT.md`))*
- [x] Stage 3 — Database Schema & Migrations *(3 idempotent migrations + `acara` table, `undian:install`, `DemoSeeder` — see `docs/perombakan/02-DESAIN-PEROMBAKAN.md` §2)*
- [x] Stage 4 — Critical Draw-Flow Bug Fixes *(B-01–B-11, per-event lock, redraw — Document 2 §3 & §7)*
- [x] Stage 5 — CRUD Module & Routing Bug Fixes *(B-12–B-29 complete; detailed status in `PROGRESS.md`)*
- [x] Stage 6 — Security Hardening *(complete PR #9; detailed status in `PROGRESS.md`)*
- [x] Stage 7 — Code & Performance Optimization *(complete PR #11; detailed status in `PROGRESS.md`)*
- [x] Stage 8 — Testing, QA & Documentation *(automated part complete PR #12: feature tests, GitHub Actions CI, `CHANGELOG.md`; passed UAT on Laragon 2026-10-09 (`docs/UAT.md`))*
