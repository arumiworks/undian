# Shadcn Studio — UI source for the rewrite

Local copy of `shadcnstudio.zip` (installed 2026-12-28). Used as source material
for rewriting the admin panel to React. **Not** an application to run, and **not**
a package imported directly from pages.

Do not add a CDN, Google Fonts, or downloads from `shadcnstudio.com` while the
application is running. Fonts and icons must be local.

## Contents

| Folder | Contents |
|---|---|
| `ss-components/` | component variants (`accordion-01`, `button-01`, `data-table-01`, …) |
| `ss-blocks/` | application blocks: shell, sidebar, table, form, login, file upload |
| `ss-themes/` | 22 JSON themes (`modern-minimal`, `clean-slate`, …) |
| `shadcn-studio/` | ready-made page examples (login, register, …) |

Each registry has two styles: `src/registry/radix/` and `src/registry/base/`.
For this rewrite use **radix**, the same as default shadcn/ui.

## How to use while coding

1. Find a block in the catalog [`docs/rewrite/02-KATALOG-UI.md`](../../docs/rewrite/02-KATALOG-UI.md).
2. Copy the chosen files into the React application (`resources/js/` after scaffold).
3. Replace `@/registry/radix/...` imports with local shadcn components.
4. Rewrite all text into Indonesian. Remove brands, slogans, demo login,
   and sample data.
5. Clean up with the `deslop-ui` and `bahasa-indonesia-plain` skills.

Do not copy the entire library into the application. Take only what that page uses.

## License

Shadcn Studio: MIT for free content, plus Commons Clause. Premium content
requires a paid license. These sources are only for building the lucky-draw application in
this private repo. Do not republish the components as a library, theme, or
starter kit. See [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).
