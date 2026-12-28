---
name: rewrite-laravel-react
description: >
  Guide for rewriting Sistem Undian from CodeIgniter 4 to Laravel 13 + Inertia + React 19.
  Use when planning, scaffolding, or working on a rewrite module,
  Shadcn Studio, Docker VPS, or migrating admin/draw screens.
---

# Rewrite Laravel + React

Read [`docs/rewrite/01-RENCANA.md`](../../../docs/rewrite/01-RENCANA.md)
and the **Rewrite L** section in [`PROGRESS.md`](../../../PROGRESS.md) first.

Repository docs and skills are in English. User-facing UI/UX copy and URLs stay in Indonesian.

## Status

The running application is still CodeIgniter 4. Do not change the CI4 draw flow
unless the user asks for a fix in the current application.

## When working on rewrite UI

1. Follow the `deslop-ui` and `bahasa-indonesia-plain` skills.
2. Take blocks from `resources/shadcnstudio/` according to
   [`docs/rewrite/02-KATALOG-UI.md`](../../../docs/rewrite/02-KATALOG-UI.md).
3. Use the `radix` style. Copy into the React application. Do not import directly from
   the source folder at runtime.
4. Rewrite text into Indonesian. Remove Shadcn Studio brands, slogans,
   and demo data.
5. Hugeicons and scripts are built on GitHub. Do not download from
   `shadcnstudio.com` at runtime.

## Domain rules

Do not loosen the rules in `CLAUDE.md`: the server decides winners, data
is bound to the event, lock per event, public screen is read-only, rehearsal does not write
results.

## Restrictions for this stage

- do not create videos or design previews unless asked
- do not turn off CI4 before the cutover stage and rewrite UAT
- do not republish Shadcn Studio sources as a library
