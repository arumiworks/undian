# UAT Checklist — Lucky Draw System on Laragon

For **Stage 1** (real test on Laragon) and **Stage 8** (UAT) in [`PROGRESS.md`](../PROGRESS.md). Run on the operator laptop
(Windows + Laragon, PHP 8.3, MySQL 8.4) connected to the event screen. Detailed technical steps: [Document 3](perombakan/03-DEPLOY-LARAGON.md).

How to use: work through in order, fill in the **OK?** column (✔ / ✘) and **Notes** (what you saw, error messages, screenshots).
Every ✘ → report its step number. If all are ✔, check off the Stage 1 & 8 items in `PROGRESS.md`.

| Test date | Laptop / CPU / GPU | Browser (version) | Event screen (resolution, aspect ratio) | Tester |
|---|---|---|---|---|
| | | | | |

> **UAT result 2026-10-09: PASSED** — the user reported that all checks in sections A–J were OK, and all decisions
> K-19…K-27 in section K were approved. Stages 1 & 8 in `PROGRESS.md` are closed. The tables below are still used for later UAT
> (e.g. before a large event or after an update).
>
> **Repeat UAT 2026-10-09 after `update.bat` (PR #22, migration 000013): PASSED** — sections A–J all OK.

---

## A. Clean installation (Stage 1)

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| A1 | Laragon: Nginx on, Apache off, PHP 8.3, extensions `intl mbstring gd mysqli fileinfo zip curl openssl` (Doc. 3 §1) | Start All with no errors | | |
| A2 | Laragon terminal: `git clone …` then `deploy\laragon\install.bat --demo` | Finishes without `[GAGAL]`; prompted for admin username & password | | |
| A3 | Nginx → Reload, open `http://undian.test/masuk` | Login page displays, with no requests to the internet (turn off Wi-Fi to confirm) | | |
| A4 | Log in with the admin that was created | Dashboard opens; sample data (250 participants, 4 prizes, 2 rounds) is present | | |
| A5 | 5× login with the wrong password | The 6th attempt is temporarily rejected (locked for 10 minutes; unlock: `php spark cache:clear`) | | |
| A6 | `chrome://gpu` | WebGL2: *Hardware accelerated* | | |

## B. Update from an older version (Stage 1)

Use a copy of the old server database (do not use the real production database).

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| B1 | Import the old dump into `rucika_undian` (Doc. 3 §4) then `deploy\laragon\update.bat` | Backup is created in `writable\backups\` **before** migrations; migrations finish | | |
| B2 | Check old data | All data is under "Acara Utama" (Main Event); old prize images display | | |
| B3 | Check old tables | `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view `v_winner_statistics` are gone; non-empty contents are stored in `writable\backups\d02-tabel-lama-*.json` | | |
| B4 | Run `update.bat` once more | No errors (migrations are idempotent) | | |

## C. Event, screen & background

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| C1 | Acara (Event) → edit: city, venue, date, screen specification (videotron: input resolution or physical size + pitch) | Aspect ratio & "ukuran latar disarankan" (suggested background size) match the screen | | |
| C2 | Upload a background with the **wrong** aspect ratio (e.g. 1920×1080 for a 3:1 screen) | Rejected with a message that includes the suggested size | | |
| C3 | Upload a background with the correct aspect ratio | Saved, preview with safe-area lines displays | | |
| C4 | Acara (Event) → **Uji layar** (Screen test) on the videotron, fullscreen **F11** | Circle is round, 4 red boxes sit exactly in the corners, safe margin is visible | | |

## D. Participant, prize, round, and pre-winner data

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| D1 | Import participants from the real event file (XLSX/XLS/CSV) | Count matches; problem rows are reported per row | | |
| D2 | Import an old template that still has a "Kode Eksternal" (External Code) column | Still succeeds (that column is ignored) | | |
| D3 | Export participants then re-import that file into a test event | Succeeds; duplicate coupons are rejected | | |
| D4 | Prize: add with an image + per-prize background (aspect ratio is checked) + display preset | Saved, appears in the list | | |
| D5 | Round: add, open/close | Status changes | | |
| D6 | Pre-winner: add, then add the same participant again for the same prize & round | The second time is rejected with a tidy message | | |

## E. Display preset & rehearsal

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| E1 | Preset → set box size/spacing (manual), image box background, text effect, "Redupkan latar" (Dim background), automatic stop | Preview changes immediately | | |
| E2 | Persiapan Undian (Draw Preparation) → choose prize & round → **Gladi (hasil tidak disimpan)** (Rehearsal (results are not saved)) on the videotron | "GLADI" badge; the full flow runs; the Winners menu does **not** grow | | |

## F. Draw on the event screen (Stage 8)

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| F1 | Persiapan (Preparation) → **Buka di jendela baru** (Open in a new window) → move to the videotron → **F** | Fullscreen, intro: large prize image & name; stage lights at the top edge; event/prize background displays | | |
| F2 | `Spasi` (Space) | Title moves to the top left, empty boxes contain "?" | | |
| F3 | `Spasi` (Space) | Countdown 3-2-1 with a dark & blurred background, then names change inside the stationary boxes | | |
| F4 | `S` then `O` | `S` opens 1 box; `O` opens the rest one by one with a pause; spin sound stops exactly when the names stop | | |
| F5 | Celebration | Confetti from the top, bottom corners, left-right, bottom; fireworks; **not choppy** | | |
| F6 | After the celebration: open the console (F12) → type `undianScene.statFps` | `rata` ≥ 50 (record `min`/`rata`/`faktor`) | | |
| F7 | `R` (if quota remains) then `A` | Draw again for remaining slots; `A` opens all | | |
| F8 | Panel: `H` hide / show, `M` sound | Works | | |
| F9 | Repeat F1–F5 for a prize with many winners (e.g. 50–100) | Names remain readable, the screen does not stutter | | |
| F10 | Leave the draw screen open > 30 minutes at the ready stage, then `Spasi` (Space) | The draw still runs (the session is kept alive) | | |

## G. Public screen (second screen)

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| G1 | Persiapan (Preparation) → Layar publik (Public screen) → **Aktifkan** (Enable) → **Salin** (Copy) URL | `/tayang/<token>` URL is copied | | |
| G2 | Open the URL on a second monitor of the same laptop, then draw | Follows: waiting → drawing → winners (only those already revealed by the operator) | | |
| G3 | Open from another laptop/phone on the network (Doc. 3 §7.5: hosts **or** IP in `server_name`, firewall port 80) | Displays & follows the draw | | |
| G4 | Unplug the second device's network cable briefly | Message "Koneksi terputus — mencoba lagi…" (Connection lost — trying again…), recovers on its own | | |
| G5 | **Buat ulang token** (Regenerate token) | Old URL → 404; new URL works | | |

## H. Cancel, redraw, delete

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| H1 | Pemenang (Winners) → cancel one winner (fill in the reason) | Status "Dibatalkan" (Cancelled) | | |
| H2 | Open the same prize screen again → draw | Only empty slots are drawn | | |
| H3 | Delete a winner with cancelled status (one at a time / "Hapus yang dibatalkan" (Delete cancelled)) | Deleted; active winners cannot be deleted | | |

## I. Export & result recording

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| I1 | Export winners to Excel (CSV has been removed) | Opens in Excel; contacts/coupons with a leading 0 stay intact; sheets Semua Pemenang (All Winners), Ringkasan (Summary) & per prize; time matches the win time | | |
| I2 | Export PDF | Per prize, event letterhead, page numbers; **contacts are masked** | | |
| I3 | Export → "PDF + kontak lengkap" (PDF + full contacts) | Full contacts + label "hanya untuk arsip panitia" (for committee archives only) | | |
| I4 | Rekaman Hasil (Result recording) → PNG 16:9 & 1:1 per prize | Image is tidy, without contacts | | |
| I5 | `php spark undian:backup` | Backup file in `writable\backups\` | | |

## J. Session & security

| # | Step | Expected result | OK? | Notes |
|---|---|---|---|---|
| J1 | Set `.env` `undian.sessionTimeout = 60`, `php spark cache:clear`, open the Winners page, wait > 1 minute, then click verify/action | "Sesi telah berakhir … Membuka halaman masuk…" (Session has ended … Opening the sign-in page…) appears, then the sign-in page (restore the `.env` value afterwards) | | |
| J2 | Log out from the account menu, then open `http://undian.test/peserta` | Redirected to the login page | | |
| J3 | `.env` `CI_ENVIRONMENT = production` then open several pages | No debug toolbar; pages are normal | | |

## K. Decisions in use (Document 5 §8)

Batch R uses the default proposals. Mark ✘ if you want something different:

| ID | Decision in use | Agree? (UAT 2026-10-09) |
|---|---|---|
| K-19 | Per-event screen background, overridden by per-prize background | ✔ agree |
| K-20 | Deleting a cancelled winner = permanent delete, a copy in the audit log | ✔ agree |
| K-21 | Column `peserta.external_code` kept for now (unused), deleted later after backup | ✔ agree |
| K-22 | Screen test without the F button (use F11) | ✔ agree |
| K-23 | Default winner text effect `punch` | ✔ agree |
| K-24 | 1-1 mode: tick sounds again after each winner (can be turned off in the preset) | ✔ agree |
| K-25 | Rehearsal uses real participant names + "GLADI" badge | ✔ agree |
| K-26 | Name-box corners slightly rounded (12, can be 0 in the preset) | ✔ agree |
| K-27 | Preparation/Preset preview plays every stage including the intro | ✔ agree |
