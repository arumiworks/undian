# Full rewrite plan — Laravel + React

User request 2026-12-28. The application used for events today remains
CodeIgniter 4. The rewrite is built alongside it, then cut over after testing.

Stage checklist: [`PROGRESS.md`](../../PROGRESS.md) section **Rewrite L**.

## Goal

Replace the lucky-draw application stack from CodeIgniter 4 + PHP views with:

- **Laravel 13** for the server, auth, database, uploads, export, and draw rules
- **React 19** throughout via **Inertia** for every screen: admin, draw screen, and public screen

Domain behavior that already passed UAT stays the same. What changes is the
framework and the interface.

## Decisions 2026-12-28

| Topic | Choice |
|---|---|
| deploy | Linux VPS, entire stack in Docker |
| cutover | Laravel alongside CI4 until rewrite UAT passes |
| UI bridge | Inertia |
| PHP | 8.6 |
| MySQL | 9.7 LTS |
| Redis | 8.12, PhpRedis 6.4 client |
| UI | Radix + shadcn/ui + Shadcn Studio blocks |
| icons | free Hugeicons (`@hugeicons/react` + `@hugeicons/core-free-icons`) |
| PDF | Gotenberg 9 in Docker, via `spatie/laravel-pdf` |
| Excel | PhpSpreadsheet 5.14 |
| 3D screen | Three.js + GSAP + Howler |
| JS packages | pnpm |
| asset build | GitHub Actions, Node.js 26. The VPS does not need Node.js |
| VPS network | may be online |

Laravel folder: `laravel/`. CodeIgniter stays at the repo root until the cutover stage.

## Target stack

| Layer | Choice | Notes |
|---|---|---|
| server | Laravel 13.49, PHP 8.6, FrankenPHP 1.14.3 | image `dunglas/frankenphp:1.14.3-php8.6-trixie` |
| UI | React 19, TypeScript, Inertia 3, Vite | same origin as Laravel |
| styles | Tailwind 4 + shadcn/ui radix | block source: `resources/shadcnstudio/` |
| data | MySQL 9.7 LTS | current schema kept first |
| cache/session/queue | Redis 8.12 | PhpRedis |
| PDF | Gotenberg 9 | Chromium in a separate container |
| Excel | PhpSpreadsheet 5.14 | import and export |
| 3D screen | Three.js 0.188, GSAP, Howler | built on GitHub |
| auth | Laravel session + Fortify | operator login, no self-registration |
| tests | Pest 5, PHPUnit 13, Larastan, Pint | |
| deploy | Docker Compose on the VPS | MySQL, Redis, Gotenberg are not exposed to the host |

## What does not change

Domain rules in [`CLAUDE.md`](../../CLAUDE.md) still apply after the rewrite:

1. The server decides the winners. The browser only animates.
2. Event data is bound to `acara_id`. Master data (brand, template, preset, admin) is global.
3. Draw lock per event, 128-bit token.
4. Image uploads go through one service. The DB stores relative paths.
5. Downloads go through the response. Contact details are masked in printed documents.
6. Public screen `/tayang/{token}` is GET only, with no session.
7. Active winners are not deleted. Rehearsal does not write results.
8. Documentation in English; user-facing UI/UX copy and URLs in Indonesian.

The running CI4 application continues to follow its existing rules, including local assets.

## Module map

| Now (CI4) | Later (Laravel + React) |
|---|---|
| `Auth` + Midone login | Fortify + Inertia pages |
| Dashboard, event, participants, prizes, rounds | React pages + Laravel controllers |
| pre-winners, winners, presets | same |
| brand, prize templates | master data |
| `UndianService` | Laravel service, transaction + CSPRNG |
| `layar.js` + `scene3d.js` | React page, Three.js engine |
| `/tayang/{token}` | public route, status polling |
| Excel/PDF export | PhpSpreadsheet + Gotenberg |
| `spark` install/reset/backup | `artisan` commands |

## Work order

Work in sequence. Do not turn off CI4 before the cutover stage.

### L0 — Materials (done 2026-12-28)

- skills `deslop-ui` and `bahasa-indonesia-plain`
- Shadcn Studio sources in `resources/shadcnstudio/`
- this plan document

### L1 — Scaffold

- Laravel 13 in `laravel/`, alongside CI4 until cutover
- React + Inertia + Vite + TypeScript + Tailwind 4 + shadcn/ui
- Docker Compose: FrankenPHP, queue, scheduler, MySQL 9.7, Redis 8.12, Gotenberg 9
- health check and operator login

CI4 remains what the operator uses.

### L2 — Auth and admin shell

- login, logout, attempt limit, session expiry
- admin layout from dashboard/sidebar blocks
- active event picker
- Indonesian text, no slogans

### L3 — Data

CRUD and the rules that exist now:

- events, screen specification, background
- participants + Excel/CSV import
- prizes + image/title/background upload
- rounds, pre-winners, brand, templates, presets

### L4 — Draw

- lock, start, stop, stop one/all, release lock
- `draw` in a single transaction
- rehearsal without writing winners
- public-screen broadcast after commit
- Three.js 3D screen: intro → ready → countdown → shuffle → reveal → celebrate

### L5 — Public screen and export

- `/tayang/{token}` read-only
- Excel, Gotenberg PDF, PNG result cards
- mask contact details in documents

### L6 — Cutover

- re-run the [`docs/UAT.md`](../UAT.md) checklist on the Docker VPS
- operators use Laravel + React
- CI4 code is removed after UAT passes

## Rewrite UI rules

Every new screen follows:

- [`.cursor/skills/deslop-ui/SKILL.md`](../../.cursor/skills/deslop-ui/SKILL.md)
- [`.cursor/skills/bahasa-indonesia-plain/SKILL.md`](../../.cursor/skills/bahasa-indonesia-plain/SKILL.md)

That means: little text, one primary button per screen, clear labels, no fake KPI
cards, no decorative icons.

## Docker on the VPS

The VPS already runs other applications in Docker. The lucky-draw stack uses its
own network (`undian`). Only the `app` service (FrankenPHP) opens a host port, default `8088`.

If the VPS uses a Docker reverse proxy, combine
`docker-compose.proxy.yml` and set `UNDIAN_PROXY_NETWORK` to the name of that
proxy network.

Guide: [`docs/rewrite/03-DOCKER.md`](03-DOCKER.md).
