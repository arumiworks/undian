# Document 3 — Deploy on Laragon (Windows) & Acara Operations

> [1. Analysis](01-ANALISIS.md) · [2. Overhaul Design](02-DESAIN-PEROMBAKAN.md) · **3. Laragon Deploy** · [4. Midone UI](04-UI-MIDONE.md) · [5. Screen Change Plan](05-RENCANA-PERUBAHAN-LAYAR.md)

Target: Windows + **Laragon** (Nginx, PHP 8.3, MySQL 8.4) at `http://undian.test`.

---

## 1. Prerequisites

| Component | Version | Check |
|---|---|---|
| Laragon | 6.x / 7.x (Full) | already includes Nginx, MySQL, Composer, Git |
| PHP | 8.3.x NTS x64 (minimum 8.2) | *Menu → PHP → Version* |
| MySQL | 8.4 (MariaDB 10.6+ also works) | *Menu → MySQL* |
| PHP extensions | `intl`, `mbstring`, `gd`, `mysqli`, `fileinfo`, `zip`, `curl`, `openssl` | *Menu → PHP → Extensions* |
| Undian screen browser | latest Chrome / Edge, hardware acceleration on | `chrome://gpu` → WebGL2: *Hardware accelerated* |

Enable Nginx: *Menu → Preferences → Services & Ports* → check **Nginx**, turn off **Apache** → **Start All**.

---

## 2. Quick install (recommended)

Open **Terminal** from Laragon (so `php`, `composer`, `mysql` are on PATH):

```bat
cd C:\laragon\www
git clone https://github.com/arumiforge/undian.git
cd undian
deploy\laragon\install.bat --demo
```

`install.bat` does the following (safe to run again):

1. Check PHP ≥ 8.2 and Composer.
2. `composer install`.
3. Create `.env` from the `env` template (if missing) + `php spark key:generate`.
4. `php spark undian:install` → check extensions → **create database** `rucika_undian` if missing → **migrate all tables** → prompt for the first admin **username & password** (if no admin exists yet).
5. Copy `docs/laragon/undian.test.conf` to `C:\laragon\etc\nginx\sites-enabled\` (`root` path adjusted automatically) and delete `auto.undian.test.conf`.

Then: *Laragon → Menu → Nginx → Reload*, open **http://undian.test/masuk**.

Options: `--demo` (fill 250 peserta, 4 hadiah, 2 sample ronde) · `--no-vhost` (do not copy the Nginx config). Other Laragon folder: `set LARAGON_ROOT=D:\laragon` before running.

If `undian.test` is not in hosts yet: *Menu → Tools → Edit hosts* → add `127.0.0.1 undian.test`.

---

## 3. Manual install (step by step)

```bat
cd C:\laragon\www\undian
composer install
copy env .env
php spark key:generate
```

Check `.env` (defaults already match Laragon):

```ini
CI_ENVIRONMENT = development        ; switch to production on acara day
app.baseURL = 'http://undian.test/'
database.default.hostname = 127.0.0.1
database.default.database = rucika_undian
database.default.username = root
database.default.password =
```

Database & tables:

```bat
php spark undian:install                    :: create DB + migrate + first admin
:: or separate steps:
php spark db:create rucika_undian
php spark migrate --all
php spark migrate:status                    :: every migration must have status "Migrated On"
php spark admin:password admin              :: create/set admin password
php spark db:seed DemoSeeder                :: (optional) sample data
```

Virtual host: copy `docs/laragon/undian.test.conf` to `C:\laragon\etc\nginx\sites-enabled\`, point the `root` line at `.../undian/public`, then *Nginx → Reload*.

---

## 4. Moving from an old install (XAMPP / old database)

1. Backup: XAMPP phpMyAdmin → Export `rucika_undian` (structure + data) and copy the `public/uploads` folder.
2. Laragon → create database `rucika_undian` (`utf8mb4_general_ci`) → import the SQL file. If it fails on VIEW/TRIGGER, remove the text ``DEFINER=`root`@`localhost` `` and retry.
3. Run migrations — **old data is not deleted**, existing tables are skipped:
   ```bat
   php spark migrate --all
   ```
   Result: the `acara` table is created, all old data goes into **"Acara Utama"**, coupons become unique per acara, old `draw_lock` is replaced by `undian_lock`, and old image URLs (`http://localhost/undian/public/uploads/...`) are converted to relative paths `uploads/...` so they display on any host.
4. *(Only if data is re-imported after migration)* `php spark undian:fix-urls --dry-run` then `php spark undian:fix-urls`.
5. Open the **Acara** menu → edit "Acara Utama": fill in city, venue, and screen specs.

> Do not run `php spark migrate:rollback` on a production database — rolling back the base migration drops tables.

---

## 5. Management commands (`php spark`)

### 5.1 Admin password

```bat
php spark admin:password                         :: prompt for username & password
php spark admin:password admin                   :: reset password for user "admin"
php spark admin:password operator --password "RahasiaBaru123" --nama "Operator Semarang"
php spark admin:password --list                  :: list admins
```

Password minimum 8 characters. If the username does not exist, the account is created. Every change is recorded in `audit_log`.

### 5.2 Data reset

Every reset shows the number of rows that will be deleted, asks you to type `RESET`, and creates a JSON backup in `writable/backups/`.

```bat
php spark undian:reset                           :: undian results (pemenang) for all acara
php spark undian:reset --acara 2                 :: undian results for acara #2 only
php spark undian:reset --scope data --acara 2    :: all data for acara #2 (peserta, hadiah, ronde, pemenang)
php spark undian:reset --scope semua             :: all data except admin accounts
php spark undian:reset --scope semua --uploads   :: + delete upload files (hadiah images, avatars)
php spark undian:reset --fresh                   :: drop ALL tables including admin, then remigrate
```

Add `--force` for unattended scripts, `--no-backup` to skip the backup. The acara ID is visible in the Acara page URL (`/acara/edit/2`) or from the operator menu.

From the web: **Acara → Reset / Hapus** (choose "Hasil undian saja" or "Semua data acara", type the acara name).

### 5.3 Backup & update

```bat
php spark undian:backup                          :: mysqldump → writable\backups\db-rucika_undian-YYYYMMDD-HHMMSS.sql
deploy\laragon\update.bat                        :: backup → git pull → composer install --no-dev → migrate --all → cache:clear
```

Restore an SQL backup: `mysql -u root rucika_undian < writable\backups\db-....sql`.

### 5.4 Operator menu

`deploy\laragon\menu.bat` — a numbered menu for: install/migrate, set admin password, list admins, backup, reset results (all/one acara), reset one acara's data, reset everything, full reinstall.

### 5.5 Production optimization (OPcache & config cache)

For the acara laptop (`CI_ENVIRONMENT = production`):

1. **OPcache** — Laragon: *Menu → PHP → php.ini*, make sure the following lines are active (no leading `;`), then *Reload*:

   ```ini
   zend_extension=opcache
   opcache.enable=1
   opcache.memory_consumption=128
   opcache.interned_strings_buffer=16
   opcache.max_accelerated_files=20000
   opcache.validate_timestamps=1   ; keep 1: update.bat replaces code via git pull
   opcache.revalidate_freq=2
   ```

   Check in the browser: `phpinfo()` section *Zend OPcache* → *Opcode Caching: Up and Running*
   (`php -i` in the terminal checks PHP CLI, not the PHP used by the web server).
2. **CodeIgniter config cache & FileLocator** turn on automatically for web requests when
   `CI_ENVIRONMENT = production` (`app/Config/Optimize.php`, equivalent to `php spark optimize`
   without changing committed files). Do not run `php spark optimize` on the operator
   laptop — that command rewrites `app/Config/Optimize.php`, so `git pull` will conflict.
   **After changing `.env` in production, run `php spark cache:clear`**; `update.bat`
   already does this.
3. `install.bat` / `update.bat` install dependencies with `composer install --no-dev
   --optimize-autoloader`. Developers who need to run tests can simply `composer install`.

---

## 6. Preparing the acara & screen

1. **Acara → Tambah Acara**: name, city (e.g. *Semarang*), venue, date.
2. **Screen specs**:
   - Ordinary monitor/TV/projector → pick a preset ratio (16:9, 16:10, 4:3, 21:9).
   - Videotron → pick *Custom*, fill in the **input resolution** from the LED processor (e.g. 2048×768) **or** physical size + pixel pitch (e.g. 8 × 3 m, P3.91). The ratio is calculated automatically (8:3).
   - Two screens side by side → 32:9; portrait totem → 9:16.
   - Safe margin 3–5% if LED edges are covered by the frame/decor.
3. The "Pratinjau rasio" box shows the final ratio, the logical stage, and a warning if the resolution does not match the ratio.
4. **Jadikan aktif** — every menu (peserta, hadiah, ronde, pemenang, undian) now works on this acara. Import/add peserta & hadiah as usual.

---

## 7. Acara day — connecting to the videotron

### 7.1 Windows settings

1. Connect the laptop HDMI/DP → LED processor/videotron.
2. *Settings → Display*: **Extend these displays**. Videotron screen: resolution = processor input resolution (e.g. 2048×768), **Scale 100%**.
3. Turn off sleep/screensaver, airplane mode for notifications, plug in the charger.
4. `.env`: `CI_ENVIRONMENT = production` (no debug toolbar & error messages).

### 7.2 Calibration

1. **Acara → Uji layar** → move the window to the videotron → fullscreen with **F11** (the F key on this page was removed, K-22).
2. Check: circles perfectly round (not oval), 4 red boxes exactly in the corners, yellow safe-margin lines visible, color bars normal.
3. Oval → LED processor resolution/scaling is wrong; corner boxes cropped → raise the safe margin.

### 7.3 Running the undian

1. **Mulai Undian** (menu) → check the *Venue & Screen* section → pick **hadiah** → **ronde** → set **display** (see the preview at the videotron ratio).
2. *(Recommended before the acara)* **Gladi (hasil tidak disimpan)** — runs the full flow on the real screen with real peserta names;
   a "GLADI" badge appears in the stage corner; quota, pemenang, lock, and the public screen **do not change**.
3. Choose one:
   - **Buka layar undian** (one screen: laptop = main screen, mirrored), or
   - **Buka di jendela baru** → drag the window to the videotron → **F** (fullscreen). The operator keeps the laptop keyboard.
4. Screen flow: **intro** (large hadiah image & name) → `Space` → **siap** (empty boxes with "?") → `Space` → 3-2-1 countdown
   → **acak** → reveal pemenang → celebration.
   Controls: `Space` advance stage · `S` reveal one · `O` auto one by one (`P` pause) · `A` reveal all · `Esc` cancel the spin
   (before pemenang are decided) · `M` sound · `H` hide panel · `R` draw again (if quota remains).
   Default Stop-button behavior, auto delay, intro & countdown are set in the display preset.
5. Pemenang are decided by the server once on the first stop (all slots), then revealed one by one on screen. Results are in the
   **Pemenang** menu (Excel/CSV/PDF export, PNG result card per hadiah).
6. The admin session is kept alive while the undian screen is open. If it still expires (e.g. laptop sleep), the screen shows a message —
   log in again in another tab, then reload the screen (F5); the screen does not navigate to the login page in front of the audience.
7. **Pemenang absent** → Pemenang menu → *Batalkan* (fill in the reason) → reopen the same hadiah screen → only empty slots are drawn.
   Cancelled pemenang may be deleted permanently (a copy remains in the audit log).

Kiosk alternative (no browser chrome) for a second screen at x=1920:

```bat
"C:\Program Files\Google\Chrome\Application\chrome.exe" --app=http://undian.test/undian --window-position=1920,0 --start-fullscreen --autoplay-policy=no-user-gesture-required
```

### 7.4 Several acara at once

Each acara has its own undian lock. Semarang and Surabaya operators (logged in on their own PCs to the same server) can draw at the same time; two operators on the **same acara** cannot draw at the same time — the second gets the message "Undian lain sedang berjalan". If the undian screen is closed forcibly while spinning, the lock is released automatically (beacon) or within 10 minutes; or click **Lepas kunci** on the Preparation page.

### 7.5 Public screen (second screen)

The read-only public screen follows the active acara's undian (waiting → drawing → pemenang) without login and without
control buttons — for a second monitor/videotron or another laptop. Enable it at **Persiapan Undian → Layar publik
(layar kedua)**, then copy the URL `/tayang/<token>`. The token can be regenerated (the old URL dies immediately) or
disabled. New pemenang appear only after they are saved and revealed on the operator screen.

- **Second monitor on the same laptop:** open the URL in a new browser window, drag it to that monitor, press **F**.
- **Another device on the network (LAN):** the name `undian.test` is known only to the operator laptop, and the Nginx vhost
  (`docs/laragon/undian.test.conf`) only answers `server_name undian.test`. Choose one:
  1. on the other device, add the line `192.168.x.y undian.test` (operator laptop IP) to the *hosts*
     file (Windows: `C:\Windows\System32\drivers\etc\hosts`), then open `http://undian.test/tayang/<token>`; or
  2. add the operator laptop IP to `server_name` in the vhost (e.g. `server_name undian.test 192.168.x.y;`),
     reload Nginx, then open `http://192.168.x.y/tayang/<token>`.
  Allow port 80 in Windows Firewall for *Private* networks. The public page uses host-less asset URLs,
  so both work without changing `app.baseURL`.
- The page checks status every 1 second (5 seconds if the tab is hidden) and is almost always answered with `304` and no body;
  if the connection drops, a small mark appears: "Koneksi terputus — mencoba lagi…".

---

## 8. Troubleshooting

| Symptom | Cause & fix |
|---|---|
| `php` / `composer` not recognized | Run from **Laragon Terminal**, not a regular CMD |
| `Class "Locale" not found` | `intl` extension not enabled |
| `composer install` asks for `ext-gd/zip/fileinfo` | Enable those extensions, then retry |
| `Unable to connect to the database` | MySQL not started / `.env` settings wrong. `php spark undian:install` creates the DB automatically |
| `migrate` fails with "Duplicate foreign key" | Database contains leftovers from a failed migration. Backup, then `php spark undian:reset --fresh` (new DB) or contact the developer (old DB) |
| `502 Bad Gateway` | PHP not running → Laragon Stop / Start All |
| `404` from Nginx | vhost `root` does not point at the `public/` folder, or `auto.undian.test.conf` conflicts → run `install.bat` again |
| Forgot admin password | `php spark admin:password admin` |
| `.env` changes do not apply (production) | Config cache is still old → `php spark cache:clear` (§5.5) |
| Undian screen "tidak dapat dimuat" / black | WebGL off: Chrome → Settings → System → **Use graphics acceleration** ON, check `chrome://gpu`; update GPU driver |
| Display cropped / black bars on the videotron | Acara ratio ≠ actual ratio. Check Windows & LED processor resolution, fix screen specs, check **Uji layar** |
| Card text too small | Reduce columns (Preparation → Card columns) or raise card shape; too many pemenang per screen → split the hadiah into several ronde |
| Choppy animation | Lower *Effect intensity*, turn off rays/particles, close other apps, use a laptop with a GPU |
| No sound | Click once on the screen (browser autoplay policy) or run Chrome with `--autoplay-policy=no-user-gesture-required`; press `M` |
| "Kuota hadiah sudah penuh" | All slots filled. Cancel absent pemenang to redraw |
| "Undian lain sedang berjalan" | Wait, or Preparation → **Lepas kunci** if the previous screen is already closed |
| Admin page unstyled when offline | Admin pages still use Tailwind CDN (roadmap). The undian screen itself still runs offline |
| Old hadiah images do not display | `php spark undian:fix-urls` (convert old absolute URLs to relative paths); make sure the files exist in `public\uploads\` |

Error log: `writable\logs\log-YYYY-MM-DD.log`.
