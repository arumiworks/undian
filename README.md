# Sistem Undian

A lucky-draw application for events: manage Peserta (participants), Hadiah (prizes), Ronde (rounds), and pra-pemenang (pre-selected winners), then show a 3D Undian (draw) on a monitor, projector, or videotron (LED video wall).

- **Multi-event** — each acara (event) (e.g. *Gathering Semarang*, *Expo Surabaya*) has its own venue, screen specification, and data; several events can draw at the same time.
- **Screen follows aspect ratio** — 16:9, 32:9, 8:3, 9:16, or custom from videotron resolution/size; the display is identical on screens of any size.
- **3D draw screen (Babylon.js)** — slot-machine-style reel cards, 3D flip, stage lights, 3D confetti, fireworks; 6 themes; runs **without internet**.
- **Fair and secure draw** — winners are chosen by the server (CSPRNG, Fisher–Yates), quotas are enforced, pre-selected winners follow prize rules, redraw for absent winners, audit log.

- **Offline admin panel** — Midone *Enigma* theme, Tailwind built locally; no CDN.

Stack: CodeIgniter 4.7 · PHP 8.2+ · MySQL 8.4 · Tailwind 4.3 · Babylon.js 9.27 · GSAP · Howler.

## Installation (Laragon, Windows)

```bat
cd C:\laragon\www
git clone https://github.com/arumiforge/undian.git
cd undian
deploy\laragon\install.bat --demo
```

Laragon → Menu → Nginx → Reload → open `http://undian.test/masuk`.

## Important commands

| Command | Purpose |
|---|---|
| `php spark undian:install` | create the database, migrate all tables, first admin |
| `php spark migrate --all` | new migrations after an update |
| `php spark admin:password admin` | set / reset the admin password |
| `php spark undian:reset --scope hasil\|data\|semua [--acara ID]` | reset data (automatic backup) |
| `php spark undian:backup` | back up the database |
| `deploy\laragon\menu.bat` | operator menu |

## Documentation

1. [Code analysis & findings](docs/perombakan/01-ANALISIS.md)
2. [Redesign](docs/perombakan/02-DESAIN-PEROMBAKAN.md) — multi-event data model, screen aspect ratio, 3D screen, draw flow
3. [Laragon deploy & event operations](docs/perombakan/03-DEPLOY-LARAGON.md)
4. [Admin panel UI from the Midone template + template security audit](docs/perombakan/04-UI-MIDONE.md) — CSS build: [resources/midone](resources/midone/README.md)

Fix-stage plan: [docs/TAHAPAN_PERBAIKAN.md](docs/TAHAPAN_PERBAIKAN.md).

## Tests

```bash
composer test                 # unit + feature; DB tests are skipped (with a message) without MySQL
composer cs                   # code style (php-cs-fixer, CodeIgniter4 standard)

# Full run, including tests/database (login, CRUD, draw flow over HTTP) — needs MySQL/MariaDB:
env database.tests.DBDriver=MySQLi database.tests.hostname=localhost database.tests.database=tests \
    database.tests.username=tests_user database.tests.password= database.tests.DBPrefix= \
    UNDIAN_TEST_DB_WAJIB=1 vendor/bin/phpunit
```

`UNDIAN_TEST_DB_WAJIB=1` turns skipped DB tests into failures (used by CI).
GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) uses Ubuntu 26.04.
That job runs `php -l`, `composer audit`, `composer cs`, PHPUnit with MySQL 8.4 (PHP 8.2 & 8.3),
and checks that `public/assets` (admin CSS & local vendor) matches the result of `npm run build` on Node 26.
Renovate updates dependencies via [`renovate.json`](renovate.json).
Change history: [`CHANGELOG.md`](CHANGELOG.md).

## License

Proprietary — copyright of the project owner, all rights reserved (see [`LICENSE`](LICENSE)).
This repo is **private**; do not publish it, among other reasons because it contains derivatives of the
commercial Midone template (ThemeForest license).

Third-party components (CodeIgniter MIT, Babylon.js Apache-2.0, GSAP Standard License,
Font Awesome Free, SIL OFL fonts, and others) remain under their own licenses — the full
list with versions is in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
