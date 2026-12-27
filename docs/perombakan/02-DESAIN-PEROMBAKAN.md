# Document 2 — Overhaul Design

> [1. Analysis](01-ANALISIS.md) · **2. Overhaul Design** · [3. Laragon Deploy](03-DEPLOY-LARAGON.md) · [4. Midone UI](04-UI-MIDONE.md) · [5. Screen Change Plan](05-RENCANA-PERUBAHAN-LAYAR.md)

This document explains *how* the new system works: the multi-acara data model, screen & ratio specs, the Babylon.js 3D undian screen, the server-side undian flow, CLI commands, and follow-up work.

---

## 1. Architecture overview

```mermaid
flowchart LR
    subgraph Admin["Admin (operator browser)"]
        A1[Acara & Screen<br>/acara] --> A2[Undian Preparation<br>/undian]
        A2 -->|iframe preview| L
        A2 -->|Open screen / new window| L[3D Undian Screen<br>/undian/layar/H/R]
    end
    L -->|POST start| S[(UndianService)]
    L -->|POST stop| S
    L -->|POST release-lock| S
    S --> DB[(MySQL 8.4<br>acara · peserta · hadiah · ronde<br>pra_pemenang · pemenang · undian_lock)]
    CLI[php spark<br>undian:install · admin:password<br>undian:reset · undian:backup] --> DB
```

Principles:

1. **One active acara per admin session.** Every menu works inside the acara selected in the navbar.
2. **The server decides the pemenang.** The browser only receives a sample of names for animation; the undian result is fetched once (`stop`) and stored in a single transaction.
3. **Layout in stage units, not screen pixels.** The display is identical for the same ratio, at any resolution.
4. **The undian screen does not need the internet.** All libraries, fonts, and sounds are local.

---

## 2. Multi-acara data model

```mermaid
erDiagram
    acara ||--o{ peserta : has
    acara ||--o{ hadiah : has
    acara ||--o{ ronde : has
    acara ||--o{ pra_pemenang : has
    acara ||--o{ pemenang : has
    acara ||--o| undian_lock : locked
    acara }o--o| presets : "default preset"
    hadiah ||--o{ pemenang : ""
    peserta ||--o{ pemenang : ""
    ronde ||--o{ pemenang : ""
```

### 2.1 Table `acara`

| Column | Type | Description |
|---|---|---|
| `nama` | varchar(191) | e.g. "Gathering Pelanggan Semarang 2026" |
| `kota`, `tempat`, `alamat` | varchar | acara venue (e.g. Semarang, Ballroom Hotel X) |
| `tanggal_mulai`, `tanggal_selesai` | date | optional |
| `layar_jenis` | varchar(30) | `monitor` · `proyektor` · `videotron` · `led_tv` |
| `layar_rasio` | varchar(20) | preset (`16:9`, `16:10`, `4:3`, `21:9`, `2:1`, `3:1`, `32:9`, `4:1`, `1:1`, `9:16`) or `custom` |
| `layar_rasio_w`, `layar_rasio_h` | decimal(8,3) | **final ratio** used by the undian screen |
| `layar_lebar_px`, `layar_tinggi_px` | int | screen / LED processor input resolution |
| `layar_lebar_m`, `layar_tinggi_m`, `pixel_pitch_mm` | decimal | physical videotron size; if resolution is empty → `px = m × 1000 ÷ pitch` |
| `safe_area_pct` | tinyint | edge safe margin (%), for LEDs whose edges are covered by the frame |
| `layar_catatan` | text | technical notes (cables, processor scaling, etc.) |
| `preset_id` | FK presets | default display preset for the acara |
| `status` | enum | `draft` · `aktif` · `selesai` |

### 2.2 Changes to other tables

| Table | Change |
|---|---|
| `peserta`, `hadiah`, `ronde`, `pra_pemenang`, `pemenang` | `acara_id` column + FK `ON DELETE CASCADE` + index |
| `peserta` | unique `kupon_undian` **global → per acara** (`acara_id, kupon_undian`) |
| `undian_lock` (new) | PK `acara_id`, `token`, `locked_by`, `locked_at` — replaces global `draw_lock` |
| `pemenang` | `alasan_batal`, `dibatalkan_at`, `dibatalkan_by`, `updated_at` |
| composite indexes | see Document 1 §3.2 (D-08) |

### 2.3 Migrations

| File | Contents | Nature |
|---|---|---|
| `2026-10-08-000001_CreateBaseTables` | 12 core tables exactly as in `schema-baseline.sql` (without trigger/view/unused tables) | `CREATE TABLE IF NOT EXISTS` → safe on old DBs |
| `2026-10-08-000002_CreateAcara` | `acara`, `undian_lock`, `acara_id`, coupons per acara, remove `draw_lock`; old data → "Acara Utama" | idempotent (`fieldExists`, `information_schema` check) |
| `2026-10-08-000003_PemenangBatalDanIndex` | cancellation columns + composite indexes | idempotent |

All raw queries use `prefixTable()` so they also pass tests with `DBPrefix`. The old migration `2025-08-30-183450_CreateUsersTable.php` (never able to run) was deleted.

### 2.4 Active acara & automatic data scoping

```
AuthFilter ──► pastikan_acara_aktif()          (acara helper, autoload)
                 └─ session('acara_id') valid? else pick the latest active acara

Model Peserta/Hadiah/Ronde/PraPemenang/Pemenang  use AcaraScoped
  beforeFind   → WHERE <table>.acara_id = active acara   (find/findAll/first/paginate)
  countAll*    → same
  update/delete→ same (another acara's data cannot be changed via ID)
  beforeInsert → acara_id filled automatically

Manual query builder → filter_acara($db->table('pemenang p'), 'p.acara_id')
```

Because of this, the old CRUD controllers barely changed: new data automatically goes into the active acara, and opening `/hadiah/edit/5` that belongs to another acara yields "tidak ditemukan". In the CLI (`php spark`) the filter is not active.

Switch acara: the picker in the navbar (`navbar/acara_switcher.php`) or the **Acara** page.

---

## 3. Per-acara undian lock

```sql
INSERT IGNORE INTO undian_lock (acara_id) VALUES (?);
UPDATE undian_lock SET token = ?, locked_by = ?, locked_at = NOW()
 WHERE acara_id = ?
   AND (token IS NULL OR token = ? OR locked_at < NOW() - INTERVAL 600 SECOND);
-- affectedRows() = 1 → lock acquired
```

- Atomic at row level; two tabs/operators on the same acara → only one gets the lock.
- Other acara are unaffected (Semarang and Surabaya can draw at the same time).
- A random 128-bit token is stored in the session; `stop` & `release-lock` must carry the same token.
- Expires after 10 minutes (screen closed forcibly). The Preparation page shows a warning + a **Lepas kunci** button.
- When the screen tab is closed while still spinning, `navigator.sendBeacon` releases the lock.

---

## 4. Screen & ratio specs

### 4.1 Determining the ratio

`AcaraModel::hitungRasio()` (and an identical JS version in the form):

1. Preset choice (e.g. `32:9`) → used directly.
2. `custom` + pixel resolution → ratio from pixels.
3. `custom` + physical size → ratio from meters.
4. `custom` + manual W:H.

`sederhanakan()` finds the nearest integer fraction (tolerance 0.2%, denominator ≤ 32) so LED pixel rounding does not produce odd ratios:

| Input | Result |
|---|---|
| 1920×1080, 1366×768 | 16:9 |
| 3840×1080 | 32:9 |
| 8×3 m, P3.91 → 2046×767 px | 8:3 |
| 4480×1536 | 35:12 |
| 1000×337 (not reducible) | 2.967:1 |

### 4.2 Logical stage

`AcaraModel::stageSpec()` → the shortest side is always **1080 units**:

| Ratio | Stage (units) |
|---|---|
| 16:9 | 1920 × 1080 |
| 8:3 | 2880 × 1080 |
| 32:9 | 3840 × 1080 |
| 9:16 | 1080 × 1920 |

`public/assets/js/undian/stage.js`:

```
scale = min(lebarJendela / baseWidth, tinggiJendela / baseHeight)
.stage { width: baseWidth; height: baseHeight; transform: translate(sisa/2) scale(scale) }
```

- All sizes inside the stage use the CSS variable `--su` (1/100 of the shortest side) or stage units.
- Window ratio ≠ acara ratio → black **letterbox** (e.g. operator laptop 16:10 for a 3:1 videotron). On the correct videotron screen, the stage fills the display.
- The WebGL canvas is rendered at physical resolution: `hardwareScalingLevel = 1 / (scale × devicePixelRatio)` (capped at 4096 px per side for performance).
- `safe_area_pct` becomes an inner margin on all sides.

### 4.3 Automatic card layout

`UndianStage.bestGrid(n, areaW, areaH, rasioKotak)` tries every column count 1..n and picks the one that produces the largest cards. Cards may be taller than the ideal ratio (up to 60%) when there is extra vertical space (portrait screen / few pemenang). An incomplete last row is centered. Hadiah header: 19% of height (16:9), 24% (≥ 2.5:1), 16% (portrait, stacked header).

### 4.4 Screen test

`/acara/uji-layar/{id}`: 10 su grid, safe-margin lines, two circles (must be perfectly round → no processor scaling distortion), red boxes in 4 corners, color bars, and actual resolution info. Used during rehearsal at the venue.

---

## 5. Undian Preparation page (`/undian`)

Replaces the old wizard (A-01). One page, four sections + preview:

1. **Venue & Screen** — active acara, city/venue, screen type & ratio, resolution, Change / Screen test / Switch acara buttons.
2. **Hadiah** — hadiah cards with remaining quota; full hadiah are disabled (redraw hint).
3. **Ronde** — ronde `draft/open`; slot info, eligible peserta, pra-pemenang (`GET /undian/info`).
4. **Display** — base preset, 6 color themes, font, name format, effects, columns (auto/manual), card shape, countdown, sound, rays, particles, hadiah image, intensity; **Simpan sebagai preset**.

Preview = iframe `/undian/layar/H/R?preview=1` at the acara ratio; option changes are sent via `postMessage` without reloading. The **Buka di jendela baru** button opens a popup that can be dragged to the videotron screen (extended display).

---

## 6. 3D undian screen (Babylon.js 9.27)

### 6.1 Files

| File | Role |
|---|---|
| `app/Views/undian/layar.php` | HTML, initial data (`window.UNDIAN`, safe JSON `JSON_HEX_*`), operator panel |
| `public/assets/css/undian-stage.css`, `undian-layar.css` | stage & modern UI (CSS variables, `:has`, backdrop-filter), without Tailwind |
| `public/assets/js/undian/stage.js` | fixed-ratio stage + `bestGrid` |
| `public/assets/js/undian/tema.js` | 6 themes + normalization of old/new preset config |
| `public/assets/js/undian/scene3d.js` | Babylon scene: background, cards, reel, flip, effects |
| `public/assets/js/undian/layar.js` | state machine, API, keyboard, sound, preview |
| `public/assets/vendor/babylon/babylon.js` | Babylon.js 9.27.0 UMD (Apache-2.0), local |
| `public/assets/fonts/` | Bebas Neue, Montserrat, Inter, Orbitron (OFL), local |

### 6.2 Calibrated camera

Perspective camera at `z = −20`, `fov = 2·atan((H/100/2)/20)` (fixed vertical FOV). The `z = 0` plane is exactly the size of the stage: 1 world unit = 100 stage units → card positions from `bestGrid` map directly, but rotation/flip still have 3D perspective.

### 6.3 Cards

```
TransformNode kartu
 ├─ frame  : frame plane, emissive accent color → GlowLayer (neon)
 ├─ front  : "?" placeholder + slot number (DynamicTexture)
 ├─ reel   : random name atlas, UV scrolled per frame (slot-machine effect)
 └─ back   : pemenang name + coupon (created when revealed), rotated 180°
```

- Text is drawn to a `DynamicTexture` at the card's real pixel resolution (power of two, max 2048) → sharp on a 4K videotron; font size shrinks automatically to fit.
- Reel: 1–4 atlases (≤ 16 names per atlas) shared; each card shifts its own UV (`updateVerticesData`) → light for 100+ cards.
- "Unlit" material uses an emissive texture + `opacityTexture` (in Babylon 9, `disableLighting` alone makes the diffuse texture dark).

### 6.4 Animation & effects

| Moment | Effect |
|---|---|
| Enter | cards fly in from depth, X rotation, elastic scale (GSAP stagger) |
| Idle | gradient background + vignette, swinging stage rays (additive), star particles (ParticleSystem, pre-warm) |
| Start | 3-2-1 countdown, reel accelerates, cards wobble in 3D |
| Reveal | reel slows → card advances (z) → 180° flip `back.inOut` → particle burst on the card → elastic return, frame turns gold |
| Done | 3D confetti (SolidParticleSystem, hundreds of spinning pieces), fireworks (sphere ParticleSystem), fanfare |

### 6.5 Status & operator controls

```
idle ─Space─► starting ─(POST start)─► countdown ─► spinning
spinning ─S─► drawing ─(POST stop mode=one)─► revealing ─S…─► done
spinning ─A─► drawing ─(POST stop mode=all)─► (reveal in stages) ─► done
spinning ─Esc─► (POST release-lock) ─► idle          (no pemenang yet)
done ─R / Undi lagi─► reload  (if quota remains)
```

Keys: `Space/Enter` start/reveal next · `S`/`→` reveal one · `A` reveal all · `Esc` cancel · `M` sound · `F` fullscreen · `H` hide panel. The panel & cursor fade after 3 seconds without mouse movement; the panel sits outside the stage so it is not scaled.

### 6.6 Preset config

New keys (old keys are still read; old presets are converted to a palette automatically):

| Key | Values | Default |
|---|---|---|
| `scene.theme` | `galaxy` · `gold` · `festive` · `ocean` · `corporate` · `neon` | `galaxy` |
| `scene.rays` / `scene.stars` / `scene.showPrizeImage` | bool | `true` |
| `scene.intensity` | 0.3–1.5 | 1 |
| `layout.autoGrid` | automatic columns from the ratio | `true` |
| `layout.gridCols` | fixed columns when `autoGrid=false` | 3 |
| `layout.boxAspect` | ideal card ratio | 3.2 |
| `typography.slotFont` | Montserrat · Inter · Orbitron · Bebas Neue | Montserrat |
| `typography.titleFont` | hadiah title font | Bebas Neue |
| `typography.displayFormat` | `nama` · `kupon` · `both` · `external` · `id` | `nama` |
| `animation.particleEffect` | `both` · `confetti` · `fireworks` · `none` | `both` |
| `animation.countdownEnabled` | bool | `true` |
| `sound.enabled`, `sound.volume` | bool, 0–100 | `true`, 70 |

Preset resolution order: `?preset=` → hadiah preset → acara preset → `is_default` preset → built-in. Options from the Preparation page are sent as `?tampilan=` (one-shot, not saved).

### 6.7 Screenshots

| 16:9 (6 pemenang) | 32:9 videotron (1 pemenang) | 9:16 totem (8 pemenang) |
|---|---|---|
| ![16:9](img/layar-16x9.png) | ![32:9](img/layar-32x9.png) | ![9:16](img/layar-9x16.png) |

Browser window is 16:9 in all examples — the black bars are letterbox because window ratio ≠ acara ratio; on a screen with the correct ratio the stage fills the display.

| Preparation page + preview | Screen test (8:3) |
|---|---|
| ![Persiapan](img/persiapan.png) | ![Uji layar](img/uji-layar-8x3.png) |

### 6.8 Compatibility & performance

- Requires WebGL2/WebGL (latest Chrome/Edge, hardware acceleration on). If it fails, the screen shows a message explaining the cause.
- Babylon.js 8.5 MB is loaded once from local files, then cached by the browser.
- Tested (headless Chromium, SwiftShader) at 16:9, 8:3, 32:9, 9:16 with 1, 5, 8, 12, 24 cards.

---

## 7. Server-side undian flow

| Endpoint | Function |
|---|---|
| `GET /undian` | Preparation page |
| `GET /undian/info?hadiah_id&ronde_id` | remaining quota, eligible count, pra-pemenang |
| `GET /undian/layar/{hadiah}/{ronde}` | 3D screen (`fullscreen/…`, `mulai/…` redirect here) |
| `POST /undian/start` | validate acara/hadiah/ronde/quota/eligible → acquire lock → store tokenized session → name sample |
| `POST /undian/stop` (`stop-one`, `stop-all`) | decide & save pemenang |
| `POST /undian/release-lock` | cancel the spin (token) or `force=1` to release the acara lock |
| `GET /undian/status` | lock status of the active acara |
| `POST /undian/save-preset` | save the display as a preset |

`UndianService::draw()` in a single transaction (`transException(true)`):

1. `SELECT hadiah … FOR UPDATE`; `slot = jumlah_default − active pemenang`.
2. Applicable pra-pemenang (same rules as random peserta, `ronde_id = ? OR NULL`) are taken first, up to `slot`.
3. Remaining slots are drawn at random from eligible peserta (`NOT EXISTS` against `pemenang`) with partial Fisher–Yates (`random_int`).
4. Display order is shuffled; `urutan_ke` continues from the hadiah's `MAX(urutan_ke)` (no duplicates after a redraw).
5. `insertBatch` pemenang (+`acara_id`), `preset_usage`, audit log `UNDIAN_EKSEKUSI` (list of peserta_id).
6. Release lock, clear session.

**Redraw for absent pemenang (K-10/K-11):** cancel in the Pemenang menu (reason stored) → slot returns → open the same hadiah screen → only empty slots are drawn; cancelled peserta may take part again.

---

## 8. CLI commands

| Command | Function |
|---|---|
| `php spark undian:install [--admin U] [--password P] [--demo]` | check PHP extensions → create database if missing → migrate all tables → first admin → sample data |
| `php spark migrate --all` / `migrate:status` | standard CodeIgniter migrations |
| `php spark admin:password [username] [--password P] [--nama N] [--email E]` | set/reset password (min. 8 characters), creates the admin if missing |
| `php spark admin:password --list` | list admins |
| `php spark undian:reset [--scope hasil\|data\|semua] [--acara ID] [--uploads] [--no-backup] [--force]` | reset data with a row-count preview + type `RESET` to confirm + JSON backup |
| `php spark undian:reset --fresh [--uploads]` | drop ALL tables (including admin) then remigrate |
| `php spark undian:backup` | `mysqldump` → `writable/backups/*.sql` (JSON fallback) |
| `php spark db:seed DemoSeeder` | 250 peserta, 4 hadiah, 2 sample ronde on the first acara |
| `php spark undian:fix-urls [--dry-run]` | convert old absolute image URLs to relative paths `uploads/...` (B-24) |

Reset scopes:

| Scope | Deleted | Kept |
|---|---|---|
| `hasil` | pemenang, lock, preset history | peserta, hadiah, ronde, pra-pemenang, acara, admin |
| `data` | `hasil` + pra-pemenang, peserta, hadiah, ronde | acara, admin, preset, template, brand |
| `semua` | all tables except admin (acara recreated as "Acara Utama") | admin |
| `--fresh` | every table | — |

Per-acara reset is also available on the **Acara → Reset / Hapus** page (type the acara name to confirm).

---

## 9. Testing

| Test | Contents |
|---|---|
| `tests/unit/RasioLayarTest.php` | ratio simplification, ratio from preset/pixels/meters, logical stage |
| `tests/unit/AcakPemenangTest.php` | no duplicates, exact count, holey keys (B-02 regression), even distribution, token format |
| `tests/database/UndianServiceTest.php` (MySQL) | quota & acara isolation, full quota rejected then redraw after cancel, per-acara lock, other-acara hadiah rejected, pra-pemenang follow the rules, per-acara reset |

```bash
vendor/bin/phpunit                       # unit (DB tests skipped if the tests group = SQLite)
# MySQL integration:
env "database.tests.hostname=127.0.0.1" "database.tests.database=undian_test" \
    "database.tests.username=root" "database.tests.password=" \
    "database.tests.DBDriver=MySQLi" "database.tests.DBPrefix=t_" vendor/bin/phpunit
```

Result when this document was written: **26 tests, 237 assertions, all passing** (PHP 8.3, MySQL 8.0).

---

## 10. Follow-up work (roadmap)

| Priority | Work |
|---|---|
| High | Enable global CSRF (S-01) — the screen & preparation already send the token; old CRUD pages still need the header |
| ~~High~~ | ~~Static Tailwind build for admin pages so the whole app runs offline (O-08)~~ — **done**, see [Document 4](04-UI-MIDONE.md) |
| Medium | Login throttle + `session()->regenerate()` (S-04); logout via POST (S-09) |
| Medium | Store relative upload paths + `UploadService` (B-24, O-06) |
| Medium | Preset module with a full UI (B-16) — presets are currently managed from Preparation |
| Medium | Per-acara peserta import with `insertBatch` + uniform validation (B-21, O-03) |
| Low | Read-only public screen (`/public/live/{acara}`) that follows the operator undian via polling/SSE for a second screen without login |
| Low | Result capture (PNG screenshot per hadiah) & per-acara pemenang PDF export |
