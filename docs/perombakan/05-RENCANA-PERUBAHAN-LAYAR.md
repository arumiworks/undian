# Document 5 — Undian Screen & Data Change Plan (Batch R)

> [1. Analysis](01-ANALISIS.md) · [2. Overhaul Design](02-DESAIN-PEROMBAKAN.md) · [3. Laragon Deploy](03-DEPLOY-LARAGON.md) · [4. Midone UI](04-UI-MIDONE.md) · **5. Screen Change Plan**

Status: **done** — implemented in PR #17–#19 (2026-10-09), passed UAT on Laragon 2026-10-09; decisions K-19…K-27 approved. *(Originally: a plan, 2026-10-08, after PR #13.)* This document translates
user requests into work items `R-01…R-24`. For each item it records the code condition at the
time, the planned change, files touched, and acceptance criteria. The checklist is in
[`PROGRESS.md`](../../PROGRESS.md) section *Batch R*.

---

## 1. Request summary

| ID | User request (summarized) | Area | PR |
|---|---|---|---|
| R-01 | Cancelled pemenang can be deleted | Admin · Pemenang | R-A |
| R-02 | Remove **external code** from peserta data | Admin · Peserta | R-A |
| R-03 | Screen test: remove the notes "lingkaran harus bulat" & "F = fullscreen" | Screen test | R-A |
| R-04 | Remove the **pemenang count** box ("3 pemenang") at the top right | Screen | R-B |
| R-05 | Remove the **ronde · acara name · city/venue** text above the hadiah title | Screen | R-B |
| R-06 | Remove status text on the screen ("Siap diundi", "Mengundi…", etc.) | Screen | R-B |
| R-07 | Remove **sequence number / peserta number** on the name box | Screen | R-B |
| R-08 | Name boxes **plain**: no border, shine, glowing frame, 3D effect, wobble | Screen | R-B |
| R-09 | While shuffling, **boxes stay still — only the name text changes** (not scrolling/spinning) | Screen | R-B |
| R-10 | **No flip** of the pemenang box; effects only on the text | Screen | R-B |
| R-11 | Name box **width, height, and gap** can be set | Screen · Preset | R-B |
| R-12 | Name box background: **plain white** (default) or a **custom image** | Screen · Preset | R-B |
| R-13 | **Color themes** removed | Preset | R-B |
| R-14 | Spin sound **stops instantly** when pemenang are decided / stopped | Screen | R-B |
| R-15 | 3-2-1 countdown with a **dark & blurred** background, focus on the numbers | Screen | R-B |
| R-16 | Screen stages: **large hadiah intro in the center → empty box layout → 3-2-1 → shuffle** | Screen | R-C |
| R-17 | **3D question-mark** animation in empty boxes before the draw | Screen | R-C |
| R-18 | **Auto-stop one by one** option (no need to press stop repeatedly) | Screen · Preset | R-C |
| R-19 | **Preview / undian rehearsal**: can run until pemenang appear, **not saved** | Screen · Server | R-C |
| R-20 | **Replace the screen background** with an image, matching the videotron size | Acara · Screen | R-D |
| R-21 | Show the **recommended image size** so uploads are not wrong | Acara · Hadiah | R-D |
| R-22 | **Stage rays** more realistic: lamps at the very top, lamp heads slightly cropped | Screen | R-D |
| R-23 | **More fireworks & confetti** from left, right, top, bottom | Screen | R-D |
| R-24 | Clean up unused options & data (`external` format, theme, external column) | Data · Test | R-A/R-B |

PR split (suggested implementation order; each can be reviewed & tested separately):

| PR | Contents | Risk |
|---|---|---|
| **R-A** | Data & admin: R-01, R-02, R-03, part of R-24 | low — does not touch the 3D screen |
| **R-B** | Base screen display: R-04…R-15 | medium — `scene3d.js` card section rebuilt |
| **R-C** | New screen flow: R-16…R-19 | medium — `layar.js` state machine + rehearsal endpoint |
| **R-D** | Stage visuals: R-20…R-23 | medium — new upload + effects |

---

## 2. Current condition (what is relevant)

| Part | Location | Notes |
|---|---|---|
| Screen header | `app/Views/undian/layar.php:53-65` | `.prize-image`, `.prize-eyebrow` (ronde · acara · city), `.prize-title`, `.prize-count` ("N pemenang") |
| Status text | `layar.php:67` `#stageStatus` + `layar.js` `setStatus()` | "Siap diundi", "Mengundi…", "Pemenang 1 dari 3", "Selamat kepada …" |
| Countdown | `layar.js` `countdown()`, CSS `.countdown` in `undian-layar.css:45` | numbers over the screen with no dimming |
| Cards | `scene3d.js` `createCard()` | 4 meshes per card: `frame` (glowing frame + GlowLayer), `front` ("?" placeholder), `reel` (name atlas scrolled via UV = slot-reel effect), `back` (pemenang, revealed with a **flip** `rotation.y = π`) |
| Card style | `drawCardBase()` | gradient + glass shine on the upper half + gold border; `drawBadge()` = slot/sequence number on the left |
| Card motion | `introCards()`, `tick()` | enter with X rotation; wobble while spinning; z bob after reveal |
| Second text | `layar.js` `fetchWinners()` | format `nama` → small coupon under the name |
| Box size | `UndianStage.bestGrid()` + options `layout.boxAspect`, `layout.gridCols` | only box **ratio** & column count; width/height/gap cannot be set (gap = 1.8% of the short side) |
| Sound | `layar.js` `startTicks()`/`stopTicks()` | 140 ms repeating tick **only stops in `finish()`** — keeps sounding while cards are revealed one by one; the `start` sound is never stopped |
| Reveal pemenang | `revealOne()` (S), `revealAll()` (A) | the server decides all pemenang on the first stop (`mode=one`); the screen reveals one by one on each keypress |
| Background | `scene3d.js` `buildBackground()` | gradient from the theme palette (DynamicTexture), no image. Column `hadiah.bg_image_url` ("Background Layar" on the hadiah form) **already exists & can be uploaded but is not used by the screen** |
| Stage rays | `buildBackground()` | 6–9 gradient trapezoids from a point above the stage (`y = -8%`, not visible), no lamp heads |
| Celebration | `celebrate()` | confetti falling from the top (SPS, ≤ 900 pieces) + 10 random fireworks at 12–47% height |
| Theme | `tema.js` `TEMA` (6 palettes), option `scene.theme`, choice in `_opsi_tampilan.php` | palette used for background, cards, rays, confetti |
| Preview | `?preview=1` / `Preset::pratinjau` | automatic demo in an iframe; **cannot** be played by the operator, no server |
| External code | `peserta.external_code` | generated automatically (`PesertaModel::kodeEksternal()`, import), shown on peserta list/edit, peserta/pemenang/pra-pemenang export, display format `external` |
| Cancel pemenang | `Pemenang::batalkan`, `bulkAction` | soft-delete `dibatalkan = 1`; no delete action |
| Screen test | `app/Views/acara/uji_layar.php:41` | line "Lingkaran harus bulat sempurna & 4 kotak merah tepat di sudut. Tekan F = fullscreen." |

---

## 3. New screen flow (R-16)

```
 ┌───────────┐  Space   ┌──────────────┐  Space   ┌────────────┐        ┌──────────┐
 │ 1. INTRO  │ ───────▶ │ 2. SIAP      │ ───────▶ │ 3. HITUNG  │ ─────▶ │ 4. ACAK  │
 │ image &   │          │ photo+title  │ (POST    │ MUNDUR     │        │ name     │
 │ hadiah    │          │ top left,    │  /start) │ dark bg    │        │ text     │
 │ name      │          │ empty boxes  │          │ + blur,    │        │ changes  │
 │ large in  │          │ + 3D "?"     │          │ 3 · 2 · 1  │        │ in still │
 │ center    │          └──────────────┘          └────────────┘        │ boxes    │
 └───────────┘                                                          └────┬─────┘
        S = stop 1 · O = auto 1-1 · A = reveal all · Esc = cancel (before first stop)
                                                                            ▼
                                             ┌──────────────────────────────────────┐
                                             │ 5. REVEAL → 6. CELEBRATE             │
                                             │ text stops on the pemenang name      │
                                             │ (effect on the text), then confetti  │
                                             │ & fireworks from 4 sides             │
                                             └──────────────────────────────────────┘
```

| Stage | Stage display | Operator | Server |
|---|---|---|---|
| 1 Intro | background + rays; **large hadiah image in the center**, large hadiah name below it; appears with a gentle fade/scale | `Space`/▶ "Tampilkan kotak" | — |
| 2 Ready | image & title **slide (GSAP) to the top left**; empty name boxes appear (fade, no rotation) containing an animated **3D "?"** | `Space`/▶ "Mulai" | — |
| 3 Countdown | a **black ±70% + `backdrop-filter: blur`** layer covers the whole stage; only the 3-2-1 numbers are bright | — | `POST /undian/start` is sent **at the start** of this stage (lock + name sample); if it fails, return to stage 2 with a toast |
| 4 Shuffle | dark layer fades; text in all boxes **changes names** quickly; tick sound | `S` stop 1 · `O` auto · `A` all · `Esc` cancel | — |
| 5 Reveal | per box: name changes stop **on the same frame** as the tick sound stops; pemenang name appears with a text effect | continue `S` / auto | `POST /undian/stop` once (unchanged — the server decides all pemenang, domain rule 1) |
| 6 Celebrate | 4-side confetti & fireworks, fanfare | `R` draw again (if quota remains) | — |

Notes:
- If `countdown` is turned off in the preset, stage 3 is skipped (start goes straight to shuffle).
- Preset option `animation.intro` (default **on**) — if off, the screen starts immediately at stage 2.
- The "Undi lagi" button returns to stage 2 (not intro) because the hadiah is the same.
- Iframe preview mode (Preparation/Preset) plays stages 1→6 automatically like `runDemo()` today.

---

## 4. Item details

### PR R-A — Data & admin

#### R-01 Delete cancelled pemenang
- **Now:** cancellation = soft-delete; the row stays forever (list & "Dibatalkan" stats).
- **Plan:**
  - Route `POST pemenang/hapus/(:num)` → `Pemenang::hapus($id)`: only rows with `dibatalkan = 1` in the
    active acara (`filter_acara`); active pemenang are rejected with the message "Batalkan dulu sebelum menghapus".
  - `bulkAction` accepts `action = hapus` (rows not yet cancelled are skipped & reported, same pattern as
    `batalkan`), still 3 queries (O-02).
  - Delete button (icon `fa-trash`, `konfirmasi(..., { bahaya: true })`) on rows with status *Dibatalkan*;
    "Hapus" button on the bulk action bar; "Hapus semua yang dibatalkan" button (matching the active filter) in the header.
  - Audit `HAPUS_PEMENANG_BATAL` / `BULK_HAPUS_PEMENANG_BATAL` containing a copy of the row (peserta, hadiah, ronde,
    cancel reason, time) — the trail remains in `audit_log` even after the row is gone.
- **Impact:** quota & eligibility do not change (both already use `dibatalkan = 0`). New pemenang `urutan_ke`
  uses `MAX(urutan_ke)` — after deletion numbers may be reused; that is fine
  because sequence numbers no longer appear on the screen (R-07), and export is ordered by `created_at`.
- **Test:** deleting an active pemenang is rejected, deleting a cancelled one succeeds + audit, acara isolation, mixed bulk.

#### R-02 Remove peserta external code
- **Plan:** the "External Code" column is removed from `peserta/index`, `peserta/edit`, peserta export,
  pemenang & pra-pemenang; peserta search no longer uses `orLike('external_code')`;
  `PesertaModel` & `ImportPesertaService` stop generating codes; `DemoSeeder` without codes.
- Display format `external` is removed from `OPSI_UI`, `_opsi_tampilan.php`, `preset/index.php`;
  `UndianService::tokenTampilan()` treats old `external` as `nama` (old presets still work).
- **DB column `peserta.external_code` is left in place** (nullable, index exists) — removed later together
  with the D-02 cleanup after backup, so `update.bat` does not damage old data. *(See K-21.)*
- **Test:** `PesertaCrudTest`, `PresetConfigTest` (`external` value rejected), import without codes.

#### R-03 Screen test
- Remove the line *"Lingkaran harus bulat sempurna & 4 kotak merah tepat di sudut. Tekan F = fullscreen."*
  in `acara/uji_layar.php:41`; the `Acara::ujiLayar` comment is updated.
- Calibration circles & corner boxes **remain** (they are the tools); only the caption is removed.
  The `F` shortcut is also removed *(see K-22)*; the operator uses browser F11.

### PR R-B — Base screen display

#### R-04 · R-05 · R-06 Clean up text on the stage
- Remove `.prize-count` (+ CSS `.count-num/.count-label`) and `.prize-eyebrow` from `layar.php`.
- Remove `#stageStatus` from the stage. Status messages move to the **operator panel** (`.op-info`, laptop
  screen only) — the operator still sees "Pemenang 2 dari 5"; the audience does not.
- Page `<title>` stays "Hadiah — Acara" (not shown on the videotron).

#### R-07 No numbers
- Remove `drawBadge()` from placeholders & pemenang boxes; name text uses the **full width** of the box.
- Second text (small coupon under the name) is removed. Remaining display formats: `nama` (default), `kupon`,
  `both` (= "Nama (kupon)" on one line) — still a single line of text.

#### R-08 Plain boxes
Boxes become **one static flat plane** — there is no:
`frame`/`frameMat` + GlowLayer on the box, `drawCardBase()` gradient & glass shine, gold border,
`introCards()` (X rotation), `wobble` while spinning, z bob after reveal, elastic `node.scaling`.

Box contents = background (R-12) with slightly rounded corners (radius can be 0) + optional soft shadow.
GlowLayer is still used for particles/text effects, not for the box.

#### R-09 Shuffle = text changes, boxes stay still
- **Now:** the `reel` face continuously *scrolls* the name atlas (slot-machine reel effect) + cards wobble.
- **Plan:** each box has 2 separate meshes: `box` (background, still) and `label` (text, transparent).
  While shuffling, `label` uses the name atlas but UV **jumps per row** (discrete, e.g. every 60–90 ms,
  random interval per box so they are not in sync) — what you see is names **changing in place**,
  not scrolling. The atlas contains text only (transparent background), so the box background does not change with it.
- GPU cost stays low (only 8 UV values updated per box per jump; no canvas redraw).
- Optional light text effect while shuffling: slight motion blur/85% opacity so it feels like "shuffling".

> **Alternative considered:** moving boxes to DOM/HTML above the canvas (sharper text,
> background image via CSS). Rejected because confetti/fireworks must appear **in front of** the boxes — with
> boxes in the DOM a second WebGL canvas would be needed on top. Boxes stay in Babylon.

#### R-10 No flip, effects on the text
- Mesh `back` & the `rotation.y = π` animation are removed. Revealing a pemenang = on the **same frame**: UV
  jumps stop, `label` is replaced with the pemenang-name texture, then an effect **on the text only** (GSAP on `label`):
  - *punch*: text scale 1.35 → 1 (`back.out`), opacity 0 → 1, 0.45 s;
  - shine: a light sweep across the text + brief text glow (GlowLayer only for `label`);
  - text color changes from the shuffle color to the pemenang color (e.g. black → dark gold; on an image background, white → gold).
- Small `burst()` particles from the center of the text remain (can be turned off via effect `none`).
- Text-effect choice in the preset (`animation.textEffect`: `punch` default, `shine`, `fade`) *(see K-23)*.

#### R-11 Box size & gap can be set
- New preset options (**stage** units, domain rule 5 — not screen pixels):

  | Key | Meaning | Range | Default |
  |---|---|---|---|
  | `layout.sizeMode` | `auto` (as now, `bestGrid`) / `manual` | — | `auto` |
  | `layout.boxW` | box width | 120 – 2400 | 600 |
  | `layout.boxH` | box height | 40 – 600 | 140 |
  | `layout.gapX` | horizontal gap between boxes | 0 – 200 | 24 |
  | `layout.gapY` | vertical gap between boxes | 0 – 200 | 24 |
  | `layout.gridCols` | columns (0 = auto) | 0 – 12 | 0 |

  Stage unit = short side of the screen 1080 (see `AcaraModel::BASE_SHORT_SIDE`), so the same numbers
  give the same result on a screen of any size as long as the ratio is the same.
- `auto` mode also uses `gapX/gapY` (currently a fixed 1.8% gap).
- `manual` mode: columns = `gridCols` or as many as fit; if the grid exceeds the area, the whole grid
  is **scaled down proportionally** to fit and the control shows the warning "kotak diperkecil 82% agar muat".
- Controls in `_opsi_tampilan.php`: Auto/Manual radio, slider + number for width, height, gap X/Y;
  iframe preview updates immediately (`postMessage`, already exists). The "Bentuk kartu" slider (`boxAspect`)
  is only for auto mode.
- `UndianStage.bestGrid()` accepts `gapX/gapY`; new function `manualGrid()`; there is no unit test in
  `tests/unit` for JS → logic is guarded by preview + UAT, and `PresetConfigTest`
  for value ranges on the server.

#### R-12 Box background: plain white or image
- Options `box.bgType`: `polos` (default) / `gambar`; `box.bgColor` (default `#ffffff`);
  `box.bgImage` (relative path `uploads/kotak/...`); `box.textColor` (default `#111827`) &
  `box.winnerColor` (default `#b45309`) — text color needs to be settable because the image may be dark.
- Upload via **`UploadService`** (domain rule 7) with a new `kotak` profile
  (`folder => 'kotak'`, max 5 MB, max 4000 px, not downscaled below 1600 px width).
  Endpoint `POST preset/upload-kotak` (returns a relative path) is used by the Preset & Preparation forms;
  `rapikanConfig()` only accepts `box.bgImage` that starts with `uploads/kotak/` and whose file exists.
- The image is drawn `cover` (center-cropped) onto the box texture, so it still fits when the box size changes.
  The recommended size is shown in the control: **same ratio as the box**, e.g. box 600×140 →
  upload ≥ 1200×280 px (2× so it is sharp on a 4K screen).
- `UploadService::KOLOM_DB` does not change (the path lives in the preset config JSON); old files are deleted when
  the preset image is replaced / the preset is deleted.

#### R-13 Color themes removed
- Theme choices in `_opsi_tampilan.php` & `opsi-tampilan.js` are removed; `scene.theme` leaves `OPSI_UI`;
  theme color swatches on the `preset/index.php` card are replaced with a summary (box background, box size).
- `tema.js` is simplified: one default effect palette (warm-white rays, multicolor confetti, gold/white/color
  fireworks). Screen background color is replaced by a background image (R-20) with a neutral dark gradient fallback.
- Old preset config that has `scene.theme` is still read (the key is ignored); no migration needed.

#### R-14 Sound stops instantly
- Function `hentikanSuaraPutaran()`: `clearInterval(tickTimer)` + `sounds.tick.stop()` + `sounds.start.stop()`.
  Called **on the same frame** as name changes stop (R-10), then `play('reveal')`.
- One-by-one mode: after one box stops, the tick **stops** and only sounds again when
  another box is still shuffling after the reveal sound finishes (±0.6 s) *(see K-24)*.
- Cancel (`Esc`) & closing the tab also call the same function.
- If the reveal sound is not loaded yet, the tick still stops (does not wait for the audio file).

#### R-15 Countdown with dark background + blur
- `.countdown` gets a layer `background: rgba(0,0,0,.72); backdrop-filter: blur(14px)`
  (supported in Chrome/Edge over a WebGL canvas), appearing/disappearing with a 0.25 s fade.
- 3-2-1 numbers keep the scale animation, white-gold glow; tick per number. After "1" the layer fades and
  the shuffle stage starts without a pause.
- Babylon keeps rendering behind (background faintly visible), so there is no visual jump.

### PR R-C — New screen flow

#### R-16 Stages intro → ready → countdown → shuffle
See §3. Implementation in `layar.js`:
- New state: `intro → siap → starting → countdown → spinning → drawing → revealing → done`.
- Header (image + title) uses two CSS positions (`.stage[data-tahap="intro"]` large center,
  default top left) and is moved with GSAP *Flip-like* (animating `left/top/width` in stage units).
- Intro hadiah image is taken from `hadiah.gambar_url` (already exists); if there is no image, only the name.
- `Space`/`Enter` = advance one stage; operator panel button labels change with the stage
  ("Tampilkan kotak" → "Mulai" → "Stop 1").

#### R-17 3D question mark in empty boxes
- In stage 2, each box `label` contains a large "?" that **rotates on the Y axis** (the perspective
  camera gives a 3D feel), gently bobs, soft glow, random phase per box. Only the text moves;
  the box stays still (consistent with R-08).
- No new library (does not use `CreateText` + JSON font + earcut) — just a "?" texture on a plane.
- Placeholder text can still be changed in config (`typography.placeholderText`, e.g. "?" or "★").

#### R-18 Auto-stop one by one
- New button & shortcut **`O` — Otomatis 1-1**: press once → `POST /undian/stop` (mode `one`), then
  the screen reveals boxes one by one with a delay of `animation.autoStopDelay` seconds (default 2, range 0.5–10).
- Preset `animation.stopMode`: `manual` (default — current behavior, S per box), `otomatis`
  (the main "Stop" button immediately runs auto 1-1), `semua` (reveal all at once).
- During auto: `Space`/`P` = pause/resume, `S` = reveal the next one immediately, `A` = the rest at once.
- Reveal order: top-left → bottom-right (slot order), same as now.
- Server unchanged: all pemenang are already stored on the first stop (domain rule 1); auto
  only schedules the display.

#### R-19 Preview / undian rehearsal (not saved)
- **Goal:** the operator can run the full flow on the real screen (intro → shuffle → stop → pemenang
  → celebration) for rehearsal/display check, **without** saving pemenang, reducing quota, or
  locking the acara.
- **Entry:** "Gladi (tidak disimpan)" button on Undian Preparation next to "Mulai" →
  `GET undian/layar/{hadiah}/{ronde}?gladi=1`.
- **Server:** pemenang selection in `UndianService::draw()` is split:
  - `pilihPemenang(array $hadiah, int $rondeId, int $slot): array` — pra-pemenang + Fisher–Yates
    (exactly the same logic, **read-only**);
  - `draw()` calls `pilihPemenang()` then saves as now;
  - `gladi(int $acaraId, int $hadiahId, int $rondeId): array` calls `pilihPemenang()` with
    `slot = jumlah_default` (not remaining quota, so rehearsal works even when quota is full), **without a write
    transaction, without a lock, without a token session**; returns a name sample + pemenang.
  - Route `POST undian/gladi` → `Undian::gladi`. Audit `UNDIAN_GLADI` (who, hadiah, count) — without
    the pemenang name list so it is not mistaken for an official result.
- **Screen:** `CFG.gladi = true` → `start()`/`stop` use the result of `POST undian/gladi` (once at the start);
  operator panel is orange with the label **"GLADI — hasil tidak disimpan"**; on the stage there is a
  small "GLADI" badge in the corner (can it be hidden with `H` together with the panel?) *(see K-25)*;
  the "Undi lagi" button repeats the rehearsal; `beforeunload` does not warn.
- Real names appear as rehearsal pemenang. If that is not wanted, a "use sample names" option uses
  `DEMO_NAMES` *(see K-25)*.
- **Test:** `UndianServiceTest`: rehearsal does not add `pemenang`/`preset_usage` rows, `sisa_kuota` &
  `undian_lock` do not change, pra-pemenang still appear in the rehearsal result; `AlurAdminTest`: the rehearsal route
  requires login + CSRF.

### PR R-D — Stage visuals

#### R-20 Undian screen background image
- **Level:** background is stored **per acara** (because it follows the acara videotron size) with
  **per-hadiah override** using the existing column `hadiah.bg_image_url` (currently uploaded but
  unused). Order: hadiah background → acara background → default dark gradient.
- Migration `2026-10-xx-000005_AcaraLatarLayar`: column `acara.bg_layar_url VARCHAR(1024) NULL`
  (idempotent, same pattern as migrations 1–4); add it to `UploadService::KOLOM_DB['acara']` so it is included in
  `relatifkanDatabase()`.
- Upload on the **Acara** form ("Layar" section) via `UploadService` new profile `latar`
  (`folder => 'latar'`, max 50 MB, max 16384 px). The `latar` profile **does not downscale** below
  the acara target resolution (the current `hadiah_bg` profile downscales to 1920 px — too small for
  a 3:1 / 4K videotron) → `UploadService::simpan()` accepts an optional target width.
- Screen: background is drawn as a texture on the `bg` plane in `buildBackground()` (replacing the gradient),
  `cover` mode (center-cropped if the ratio differs slightly), dim option `scene.bgDim` 0–80%
  (default 30%) so text & rays stay contrasted. Texture is loaded before `boot()` finishes (offline,
  local file) — if loading fails, fall back to the gradient.
- Preview on the acara form & Preparation uses the same image.

#### R-21 Recommended image size
Next to every background upload, the **recommended size** from the acara screen specs is shown,
and uploads are **validated for ratio**:

- If the acara has a pixel resolution (`layar_lebar_px × layar_tinggi_px`, or calculated from physical
  size ÷ pixel pitch) → recommendation = **exactly that resolution**, e.g. 8×3 m P3.91 videotron → **2046 × 767 px**.
- Otherwise, recommendation from the ratio (short side 1080, ×2 for sharpness):

  | Ratio | Minimum (px) | Recommended (px) |
  |---|---|---|
  | 16:9 | 1920 × 1080 | 3840 × 2160 |
  | 16:10 | 1728 × 1080 | 1920 × 1200 / 3840 × 2400 |
  | 4:3 | 1440 × 1080 | 2880 × 2160 |
  | 21:9 | 2520 × 1080 | 5040 × 2160 |
  | 2:1 | 2160 × 1080 | 4320 × 2160 |
  | 3:1 | 3240 × 1080 | 6480 × 2160 |
  | 32:9 | 3840 × 1080 | 7680 × 2160 |
  | 4:1 | 4320 × 1080 | 8640 × 2160 |
  | 1:1 | 1080 × 1080 | 2160 × 2160 |
  | 9:16 | 1080 × 1920 | 2160 × 3840 |

- Server validation (`UploadService` new rule `rasio_layar`): image ratio differs by **> 3%**
  from the acara ratio → **rejected** with the message "Gambar 1920×1080 (16:9) tidak cocok untuk layar 3:1.
  Gunakan 3240×1080 px atau lebih besar." Resolution below the minimum → **accepted with a warning**
  (the image will look blurry). The same validation in the browser (before upload) for fast feedback.
- Help text names the format (JPG/PNG), max file size, and a tip: "area aman 4% di tepi
  (safe area) jangan berisi teks penting".
- Acara ratio changed after the background was uploaded → the acara page shows the warning "latar tidak cocok
  dengan rasio baru".
- Per-hadiah background (hadiah form) gets the same caption & validation based on the active acara.
- Name boxes (R-12) and hadiah images also get size recommendations.

#### R-22 Realistic stage rays
- **Now:** gradient trapezoids originating off-stage, no lamp heads → they look
  like stickers.
- **Plan:**
  - **Lamp heads** (moving-head/par texture: dark lamp housing + bright lens + lens flare) mounted on the
    **very top** edge, ±35–45% of the body **cropped** by the stage edge, so it feels like a lighting rig outside
    the frame.
  - **Light beams** start from the lens: cones with soft edges (Gaussian falloff across +
    fade along the beam), brighter core, additive, low alpha; a little noise/dust
    (small particles floating inside the beam) for a stage-haze feel.
  - Slow, unsynced sweep motion (random phase, different speeds), occasional blink/gentle intensity
    pulse; during celebration the rays sweep faster and change color.
  - Lamp count from stage width (16:9 → 5–6, 3:1 → 9–10); default warm-white + accent.
  - Rays stay **behind the boxes** (z) so they do not cover names.
- Lamp-head & beam textures are drawn procedurally (canvas) or as local PNGs in
  `public/assets/img/undian/` — no external downloads (domain rule 4).

#### R-23 More fireworks & confetti, 4 sides
- **Confetti:**
  - rain from the **top** (current) + **confetti cannons from the bottom-left & bottom-right corners** firing
    up-center + bursts from the **left & right sides** + a burst from **bottom center**;
  - 2–3 waves (0 s, 1.2 s, 2.5 s), total piece count up to ±2,500 (SPS, limited by intensity &
    stage size so the operator laptop stays at 60 fps);
  - mixed shapes (rectangles, long spinning ribbons, small circles), gravity & air drag.
- **Fireworks:** 18–24 bursts (currently 10) spread left/right/top, some double bursts
  (*crossette*), rocket trails rising from below before exploding, leftover sparkle that twinkles.
- Revealing one box (1-1 mode) = a small burst from left & right; full celebration after
  the last box.
- The existing intensity slider controls the count; performance test at 3:1 (3240×1080) & 4K: target ≥ 50 fps
  on the operator laptop (Intel Iris Xe / equivalent).

---

## 5. Preset config changes (`PresetModel::OPSI_UI`)

| Key | Status | Values |
|---|---|---|
| `scene.theme` | **removed** (R-13) | — |
| `typography.displayFormat` | changed (R-02) | `nama`, `kupon`, `both` (without `external`) |
| `layout.sizeMode` | new (R-11) | `auto`, `manual` |
| `layout.boxW` / `layout.boxH` | new (R-11) | `int:120:2400` / `int:40:600` |
| `layout.gapX` / `layout.gapY` | new (R-11) | `int:0:200` |
| `layout.gridCols` | changed | `int:0:12` (0 = auto; `layout.autoGrid` merged here) |
| `box.bgType` | new (R-12) | `polos`, `gambar` |
| `box.bgColor`, `box.textColor`, `box.winnerColor` | new (R-12) | hex color `#rrggbb` (new rule type `hex`) |
| `box.bgImage` | new (R-12) | path `uploads/kotak/...` (new rule type `upload:kotak`) |
| `animation.intro` | new (R-16) | bool |
| `animation.stopMode` | new (R-18) | `manual`, `otomatis`, `semua` |
| `animation.autoStopDelay` | new (R-18) | `float:0.5:10` |
| `animation.textEffect` | new (R-10) | `punch`, `shine`, `fade` |
| `scene.bgDim` | new (R-20) | `int:0:80` |

`rapikanConfig()` gets rule types `hex` and `upload:<folder>`; `OPSI_UI` already uses 2-level
groups (`grup.kunci`), so the new `box` group only needs to be added. `PresetConfigTest` is expanded.

---

## 6. Files touched (estimate)

| PR | Files |
|---|---|
| R-A | `app/Controllers/Pemenang.php`, `app/Views/pemenang/index.php`, `app/Config/Routes.php`, `app/Controllers/Peserta.php`, `app/Views/peserta/{index,edit}.php`, `app/Models/PesertaModel.php`, `app/Services/ImportPesertaService.php`, `app/Controllers/{Pemenang,PraPemenang}.php` (export), `app/Database/Seeds/DemoSeeder.php`, `app/Services/UndianService.php` (`tokenTampilan`), `app/Views/acara/uji_layar.php`, related tests |
| R-B | `public/assets/js/undian/{scene3d,layar,tema,opsi-tampilan,stage}.js`, `app/Views/undian/{layar,_opsi_tampilan}.php`, `public/assets/css/undian-layar.css`, `app/Models/PresetModel.php`, `app/Controllers/Preset.php` (box upload), `app/Services/UploadService.php` (`kotak` profile), `app/Views/preset/index.php`, `admin.css` (build) |
| R-C | `public/assets/js/undian/{layar,scene3d,persiapan}.js`, `app/Views/undian/{layar,persiapan}.php`, `app/Services/UndianService.php` (`pilihPemenang`, `gladi`), `app/Controllers/Undian.php`, `app/Config/Routes.php`, related tests |
| R-D | migration `…000005_AcaraLatarLayar`, `app/Models/AcaraModel.php` (`allowedFields`, `ukuranLatarDisarankan()`), `app/Controllers/{Acara,Hadiah}.php`, `app/Views/acara/form.php`, `app/Views/hadiah/{tambah,edit}.php`, `app/Services/UploadService.php` (`latar` profile, `rasio_layar` rule), `public/assets/js/undian/scene3d.js`, assets `public/assets/img/undian/` |

Each PR: check items in `PROGRESS.md`, a *History* row, `CHANGELOG.md` (*Unreleased*), and
the *Status* section in `CLAUDE.md` if rules/architecture change (e.g. the "plain boxes, effects on text" rule,
per-acara background).

---

## 7. Testing & done criteria

- **Automated:** full `vendor/bin/phpunit` with MySQL (R-01 delete, R-02 import/form, R-19 rehearsal
  does not write, R-20 idempotent migration & ratio upload, `rapikanConfig` new/old values), `composer cs`,
  `php -l`, `npm run build` (assets match the commit).
- **Manual in the browser** (1440 px & 390 px for the admin panel; undian screen at 16:9, 3:1, 9:16):
  1. Full flow intro → ready → 3-2-1 (dark blurred background) → shuffle (boxes still, text changing) → stop 1,
     auto 1-1, reveal all → 4-side celebration.
  2. Tick sound stops on the same frame as names stop (screen + audio recording, check
     difference < 50 ms).
  3. No numbers, pemenang count, ronde/acara/city, or status text on the stage.
  4. Manual box size & gap, white & image box backgrounds, preview updates immediately.
  5. Rehearsal: pemenang appear, `pemenang`/quota/lock do not change, "GLADI" label on the panel.
  6. Per-acara & per-hadiah background, wrong-ratio upload rejected with a size recommendation.
  7. No external requests & no JS errors; ≥ 50 fps during celebration on the operator laptop.
- **UAT on Laragon** together with Stage 8: one full acara using the new flow on a real videotron.

---

## 8. Decisions that need user confirmation

Default proposals are used if there is no other answer; numbering continues K-01…K-18.
**All proposals below were approved by the user at UAT 2026-10-09.**

| ID | Question | Proposal |
|---|---|---|
| K-19 | Where is the screen background stored? | **Per acara**, overridden by a per-hadiah background if present (column `hadiah.bg_image_url` already exists) |
| K-20 | Delete cancelled pemenang = permanent delete or archive? | **Permanent delete**, a copy of the data stored in `audit_log` |
| K-21 | Drop DB column `peserta.external_code` now? | **Not yet** — hidden & not filled; dropped together with D-02 after backup |
| K-22 | Screen test: remove the `F` key as well, or only the text? | **Both removed**; fullscreen via browser F11 |
| K-23 | Default pemenang text effect | **`punch`** (text grows then shrinks to normal size + brief shine) |
| K-24 | 1-1 mode: does the tick sound again for boxes still shuffling? | **Yes**, after the reveal sound (±0.6 s); can be turned off |
| K-25 | Rehearsal: real peserta names or sample names? "GLADI" badge on the stage? | **Real names** (realistic rehearsal), small badge in the stage corner **on** (so the audience does not take it as an official result if the screen is already connected) |
| K-26 | Name boxes: rounded or square corners? | **Slightly rounded** (radius 12 stage units), can be 0 via preset |
| K-27 | Does iframe preview mode in Preparation/Preset also play the intro? | **Yes** (the demo plays every stage), so the operator sees the final result |
