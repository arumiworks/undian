# Admin panel UI (derived from Midone)

CSS source for the Sistem Undian admin panel. Derived from the template **Midone – jQuery
Tailwind HTML Admin Template** (LEFT4CODE, ThemeForest item 26366820, theme
*Enigma*), then cleaned up. Only the parts that are used are kept here;
demo pages, sample images, design files (.xd), and unused dependencies
are **not** included. Audit results: [docs/perombakan/04-UI-MIDONE.md](../../docs/perombakan/04-UI-MIDONE.md).

> The Midone license is a commercial ThemeForest license (not open source).
> This repo is private; do not publish this folder or its derivatives
> without checking the terms of the purchased license.

## Contents

| File | Role |
|---|---|
| `postcss.config.js` | build via `@tailwindcss/postcss` (import, nesting, prefix & minify handled by Tailwind) |
| `src/css/app.css` | entry: preflight → base → components → utilities; `@source` list (files that are scanned) & forms plugin |
| `src/css/tailwind/theme.css` | `@theme`: Tailwind 3 color palette (hex), Midone tokens (`primary`, `theme-1/2`, `success`, …), local Inter font |
| `src/css/tailwind/compat-v3*.css` | Tailwind 3 behavior that changed in v4 (border color, placeholder, button cursor, `space-*`, `divide-*`) |
| `src/css/base/` | `_tema.css` (theme colors `:root`), `box`, `image-fit`, `zoom-in`, `scrollbar-hidden`, global |
| `src/css/themes/enigma/top-nav.css` | stacked top bar + top menu (rewritten without `@left4code/tw-starter`) |
| `src/css/components/mobile-menu.css` | mobile slide-out menu |
| `scripts/copy-vendor.mjs` | copy libraries (pinned versions) to `public/assets/vendor/` |

Build output (committed so Laragon does not need Node):

- `public/assets/css/admin.css`
- `public/assets/vendor/{fontawesome,sweetalert2,jquery,select2,flatpickr,alpinejs}/`

`public/assets/js/admin.js` (mobile menu & dropdown) is written directly, with no build.

## Build

Requires **Node 22+** (`postcss-cli` 12). Tailwind CSS **4.3.3** (pinned exactly).

```bash
cd resources/midone
npm ci
npm run build        # CSS + copy vendor
npm run build:css    # CSS only
npm run watch        # CSS, watch mode while editing views
```

**You must rebuild CSS every time you add a new Tailwind class in a view
(`app/Views/**/*.php`) or in `public/assets/js/**`.** Tailwind only
emits classes found at build time; a new class that has not been built
will have no effect. Scanned files are set with `@source` in `src/css/app.css`
(`app/Views`, `app/Helpers`, `public/assets/js`). Classes assembled in JavaScript (for example
`` `bg-${warna}-100` ``) are not detected — register them in full with
`@source inline("bg-red-100 bg-lime-100");` in `src/css/app.css` (replacement for the v3 `safelist`).
`npm run watch` rebuilds when an existing view is changed; after adding a **new file**,
run `watch` again or `npm run build:css`.

## Using in views

Admin pages `extend` the layout `app/Views/layout/admin.php`; a full example and the component list
are in [`CLAUDE.md`](../../CLAUDE.md#admin-panel-ui-rules). The layout calls
`layout/head_assets` (CSS, fonts, icons, optional libraries via `$this->setVar('libs', [...])`).

Components live in `src/css/components/ui.css` (buttons, forms, tables, badges, alerts, stat
cards, modals, empty states, CodeIgniter pager, SweetAlert2 theme) and
`src/css/themes/enigma/top-nav.css` (navbar). Components are written as plain CSS (without
`@layer`) so they always make it into the build; `@apply` may only use Tailwind utilities, not
other component classes (the `.box` base is shared with `.report-box`/`.modal-box` via selectors in
`base/_box.css`).

To change theme colors: edit the `:root` values in `src/css/base/_tema.css` (`R G B` format; see also themes
`theme-1` through `theme-4` in the original template), then `npm run build:css`.

## Tailwind 4 — notes on migrating from v3

Migrated from Tailwind 3.4.19 with the look preserved (compared pixel by
pixel at 1440 px & 390 px, all admin pages). Things to know when writing classes:

- **Minimum browsers:** Chrome/Edge 111+, Safari 16.4+, Firefox 128+ (Tailwind 4 uses
  `@property`, `color-mix()`, cascade layers for variables). The operator laptop (Windows +
  Laragon) uses the latest Chrome/Edge — safe; older browsers will show the panel without
  some transparent colors/shadows.
- **Class names that changed in v4** (use the new names): `shadow-sm` → `shadow-xs`,
  `shadow` → `shadow-sm`, `rounded-sm` → `rounded-xs`, `rounded` → `rounded-sm`,
  `blur-sm` → `blur-xs`, `blur`/`backdrop-blur` → `blur-sm`/`backdrop-blur-sm`,
  `drop-shadow-sm` → `drop-shadow-xs`, `outline-none` → `outline-hidden`,
  `ring` → `ring-3`, `bg-gradient-to-*` → `bg-linear-to-*`, `flex-shrink-*`/`flex-grow-*` →
  `shrink-*`/`grow-*`, `bg-opacity-*` etc. → `bg-black/50`, `bg-[--x]` → `bg-(--x)`.
  `shadow-sm`, `rounded-sm`, `blur-sm` **still exist but their sizes differ** from v3.
- **Color palette = the v3 palette (hex)**, not v4 oklch (`src/css/tailwind/theme.css`); new
  gradients are interpolated in oklab (`bg-linear-to-*`, a slight difference from v3 sRGB; add `/srgb`
  if you need an exact match).
- **Kept as in v3** (`compat-v3*.css`): default border color `gray-200`, placeholder
  `gray-400`, pointer cursor on buttons, 3 px blue `ring`, and `space-x/y-*` (margin-top on the
  second child and so on — so `csrf_field()` is still safe at the end of a `space-y-*` form, and child margins such as
  `.form-actions` still lose). `divide-x/y-*` uses the v4 approach + a correction for hidden elements at the end.
- `hover:` in v4 is only active on devices that support hover (`@media (hover: hover)`) —
  on phones/tablets there is no longer a hover effect that "sticks" after a tap. On a laptop it is the same.
- In `@apply` inside a component, avoid `leading-*` if the view may override text size
  with `text-*`: in v4 `leading-*` wins over the default line-height of `text-*` (write
  a plain `line-height`, see `.report-box__value`).
- No cascade layers: components & utilities are deliberately not wrapped in `@layer` so vendor CSS
  (Font Awesome, Select2, Flatpickr, SweetAlert2) and `<style>` in views compete on
  specificity as in v3. Do not add `@layer components` in these CSS files.

## Dependency security notes

`npm audit` (including dev) → **0 vulnerabilities** (as of 2026-10-08). The `braces` /
`postcss-selector-parser` advisories from `tailwindcss@3.4.x` disappeared after migrating to Tailwind 4.

Note: the build uses `@tailwindcss/postcss` + `postcss-cli`, **not** `@tailwindcss/cli` —
`@tailwindcss/cli@4.3.3` pins `@parcel/watcher@2.5.1`, which still carries
`micromatch` → `braces` (high advisory, no patched version yet).
