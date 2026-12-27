# Document 1 — Code Analysis & Findings

> Part of the Sistem Undian overhaul documents (`arumiforge/undian`):
> **1. Analysis** · [2. Overhaul Design](02-DESAIN-PEROMBAKAN.md) · [3. Laragon Deploy](03-DEPLOY-LARAGON.md) · [4. Midone UI](04-UI-MIDONE.md) · [5. Screen Change Plan](05-RENCANA-PERUBAHAN-LAYAR.md)
>
> Date: 2026-10-08 · Base: `efdb699` (after Stage 2, CodeIgniter 4.7.4) · Master plan: [`docs/TAHAPAN_PERBAIKAN.md`](../TAHAPAN_PERBAIKAN.md)

---

## 1. Application overview before the overhaul

| Layer | Contents | Notes |
|---|---|---|
| Framework | CodeIgniter 4.7.4 (Composer), PHP ≥ 8.2 | already cleaned up in Stage 2 |
| Database | `rucika_undian`, 17 tables + 1 view (dump `docs/schema-baseline.sql`) | cannot be rebuilt from migrations |
| Admin modules | Peserta, Hadiah, Template Hadiah, Brand, Ronde, Pra-pemenang, Pemenang, Dashboard | Tailwind Play CDN in every view |
| Undian | `Undian` controller → `UndianService` → `wizard.php` (2,151 lines) → `layar_fullscreen.php` (1,155 lines) + 4 JS modules + `undian.js` (790 lines, duplicate) | GSAP/Howler/particles.js/SweetAlert from CDN |
| Acara concept | **none** — one database = one acara | global undian lock (`draw_lock` id=1) |

Old flow: wizard (pick hadiah → ronde → preset → customization) → 16:9 fullscreen screen → `start` → `stopOne/stopAll` → save pemenang.

---

## 2. New findings (this analysis)

Severity: 🔴 critical · 🟠 high · 🟡 medium · ⚪ low

| ID | Sev | Location | Finding |
|---|---|---|---|
| A-01 | 🔴 | `wizard.php:1574-1578` | Wizard step navigation is broken: JS hides `.step-content` (not in the HTML) and shows `#step-N`, which is actually the **indicator**, not the content (`#content-step-N`). The wizard never leaves step 1. |
| A-02 | 🔴 | `layar_fullscreen.php:46-56`, `renderer.js` | The screen is locked to **16:9** (`max-width: calc(100vh*16/9)`), with **fixed pixel** box sizes (400×140, font 28px). On a 3:1 / 32:9 / portrait videotron the view is cropped or empty; on a 4K screen it appears small. |
| A-03 | 🔴 | `UndianService::acquireLock` | **Global** lock (`draw_lock` id=1): only one undian in the whole system; not atomic (SELECT then UPDATE). |
| A-04 | 🟠 | DB schema | There is no **acara/venue** dimension. Semarang and Surabaya data are mixed; coupons are globally unique, so the same coupon list cannot be used at two acara. |
| A-05 | 🟠 | `app/Database/Migrations` | Only one migration, file name ≠ class name (B-25), and it does not create the core tables → `php spark migrate` cannot build the database. |
| A-06 | 🟠 | — | There is no command to set the admin password (requires manual `password_hash` + SQL) and no safe way to reset data between acara. |
| A-07 | 🟠 | `layar_fullscreen.php:9-24` | 11 assets from CDN (Tailwind Play, GSAP + 4 plugins, Howler, canvas-confetti, SweetAlert2, animate.css, particles.js, Font Awesome, Google Fonts). A venue without internet = a broken undian screen. |
| A-08 | 🟡 | `public/assets/js` | Two JS controllers (`undian.js` vs `modules/*`), animation based on per-box `setInterval` + CSS keyframes; many effects (particles.js, animate.css) are loaded but unused. |
| A-09 | 🟡 | `UndianService::executeDrawWithAnimation` | `urutan_ke` always starts from 1 on each undian → **duplicate** pemenang numbers after a redraw. (Rediscovered by an integration test on the new code and fixed with `MAX(urutan_ke)+1`.) |
| A-10 | 🟡 | `Pemenang::batalkan` | The cancellation reason only goes into the audit log; the columns `alasan_batal/dibatalkan_at/dibatalkan_by` do not exist (D-03). |
| A-11 | ⚪ | `admin_footer.php` | Loads `undian.js` even though this layout is not used by any view. |

---

## 3. Status of older findings (from `TAHAPAN_PERBAIKAN.md`) after this overhaul

✅ = done in this overhaul · ⏳ = still open (see the roadmap in Document 2 §9)

### 3.1 Undian flow

| ID | Status | Resolution |
|---|---|---|
| B-01 camelCase endpoint 404 | ✅ | Old JS removed; the new screen uses `start`, `stop`, `release-lock` (routes `stop-one`/`stop-all` remain) |
| B-02 holey index → pemenang `null` | ✅ | `UndianService::ambilAcak()` — partial Fisher–Yates, `array_values` + `random_int`; regression test exists |
| B-03 quota exceeded | ✅ | number drawn = `jumlah_default − active pemenang`, recalculated in the transaction with `SELECT … FOR UPDATE` |
| B-04 pra-pemenang ignore rules | ✅ | `praPemenangBerlaku()` uses the same eligibility query (hadiah flags, active peserta, not yet won) |
| B-05 preset not loaded | ✅ | `resolvePreset()`: choice → hadiah preset → acara preset → default |
| B-06 lock not atomic | ✅ | `undian_lock` per acara, `UPDATE … WHERE token IS NULL OR kedaluwarsa` + session token |
| B-07 `version` incremented | ✅ | removed; usage is recorded in `preset_usage` only |
| B-08 old session prioritized | ✅ | tokenized undian session; requests without a valid token are rejected |
| B-09 all peserta sent to the browser | ✅ | only a random sample of ≤150 names for animation; pemenang are decided by the server |
| B-10 `$rondeId` ignored | ✅ | pra-pemenang per ronde (`ronde_id = ? OR NULL`); win rules follow hadiah flags (K-04) |
| B-11 wrong wizard endpoint | ✅ | wizard replaced by the Preparation page |

### 3.2 Other modules, routing, schema

| ID | Status | Notes |
|---|---|---|
| B-13 `getMethod() !== 'post'` | ✅ | `is('post')` |
| B-14 route `hadiah/hadiah/bulk-delete` | ✅ | `hadiah/bulk-delete` |
| B-15 routes to missing controllers | ✅ | routes `templates`, `reports`, `settings`, `audit`, `api/*`, `public/*`, `dev/*`, `hadiah/upload-image|apply-template|by-ronde` removed |
| B-16 Preset module without views | ✅ (temporary) | `preset/*` routes removed; presets are created from the Preparation page |
| B-18 dashboard loads all pemenang | ✅ | `getLatest(10)` |
| B-19 view `dashboard/ringkasan` | ✅ | route removed |
| B-20 `Api\Stats` | ✅ | `countAllResults`, `ronde.status = open`; route moved inside the `auth` filter (S-03) |
| B-25 broken migration | ✅ | 3 new idempotent migrations |
| B-26 `InitialSeeder` seeder | ✅ | `DemoSeeder` + `php spark undian:install` |
| B-28 `Views/Auth` vs `auth` | ✅ | folder renamed to `auth` (important on Linux) |
| D-01 MariaDB → MySQL 8 | ✅ | migrations without trigger/view/`DEFINER`; tested on MySQL 8.0 |
| D-02 unused tables | ✅ | not created on a new install; left in place on old DBs (`draw_lock` removed) |
| D-03 cancellation columns | ✅ | `alasan_batal`, `dibatalkan_at`, `dibatalkan_by`, `updated_at` |
| D-07 engine/charset | ✅ | new installs `InnoDB utf8mb4` |
| D-08 / O-05 composite indexes | ✅ | `pemenang(hadiah_id,dibatalkan)`, `(peserta_id,dibatalkan)`, `(acara_id,dibatalkan)`, `pra_pemenang(hadiah_id,ronde_id)`, `peserta(acara_id,aktif)` |
| O-07 / O-08 duplicate JS & CDN (undian screen) | ✅ | undian screen 100% local assets (Babylon.js, GSAP, Howler, fonts) |
| O-09 note files in `Views` | ✅ | moved to `docs/catatan-desain/`, then deleted (PR #7) |
| B-12 | ✅ | columns `is_active`/`category` exist in the `CreateBaseTables` migration |
| B-17 | ✅ | PR #5 — upload on hadiah edit uses the correct route |
| B-21–B-24, B-27, B-29, D-04–D-06 | ⏳ | outside the scope of this overhaul — see [`PROGRESS.md`](../../PROGRESS.md) |
| S-01 global CSRF, S-04 login throttle, S-05–S-09 | ⏳ | Stage 6 (security) — the new screen already sends the CSRF token in the body & header so it is ready when the filter is enabled |
| O-08 Tailwind CDN on admin pages | ✅ | PR #4 — local Tailwind build (`resources/midone`), all admin libraries local |

---

## 4. Request → solution mapping

| Request | Solution | Detail |
|---|---|---|
| Deploy on Windows Laragon | `deploy/laragon/install.bat`, `update.bat`, `menu.bat`, Nginx vhost | Document 3 |
| `php spark` migrate all tables | `php spark migrate --all` (3 migrations) or `php spark undian:install` (create DB + migrate + admin) | Document 3 §3 |
| Set admin password | `php spark admin:password [username] [--password]` | creates the account if it does not exist |
| Reset all data | `php spark undian:reset --scope hasil|data|semua [--acara ID]`, `--fresh`, automatic JSON backup | also from the Acara page |
| Undian not locked to 1 acara | Multi-acara + **per-acara** lock | Document 2 §2–3 |
| Acara venue (e.g. Semarang) + screen/videotron specs | Table `acara` (city, venue, screen type, ratio, resolution, physical size, pixel pitch, safe margin) + Preparation page step 1 | Document 2 §4 |
| Final display follows the ratio, at any size | Logical stage (short side 1080) + uniform scale + letterbox, WebGL rendered at native resolution | Document 2 §5 |
| Fix outdated animation & CSS, 3D library | Babylon.js 9.27 (interview choice): 3D slot-reel cards, flip, glow, particles, fireworks, 3D confetti | Document 2 §6 |
| Overhaul document in 3 parts | These Documents 1–3 | — |

---

## 5. Decisions from the interview session

| ID | Question | Answer |
|---|---|---|
| K-15 | Scope of "acara" data | **Separate per acara** — peserta, hadiah, ronde, pra-pemenang, pemenang have `acara_id`; old data goes into "Acara Utama" |
| K-16 | Meaning of "not locked to 1 acara" | **Lock per acara** — several acara can draw at the same time; within one acara only one undian runs |
| K-17 | 3D library | **Babylon.js** |
| K-18 | Document split | **Analysis / Design / Deploy** |
