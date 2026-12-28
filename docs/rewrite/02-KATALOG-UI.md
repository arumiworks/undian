# UI catalog for the rewrite

List of Shadcn Studio blocks that fit the lucky-draw admin panel. Full sources are
in `resources/shadcnstudio/`. Use the **radix** style.

Marketing pages (hero, pricing, testimonials, cart, map) are not used.

## Shell and navigation

Root: `resources/shadcnstudio/ss-blocks/src/registry/radix/blocks/dashboard-and-application/`

| Need | Source |
|---|---|
| admin shell | `dashboard-shell/dashboard-shell-01` … `dashboard-shell-12` |
| sidebar | `dashboard-sidebar/` |
| dashboard header | `dashboard-header/` |
| event picker | copy `ss-blocks/dashboard-shell-07/src/registry/base/components/blocks/sidebar-workspace-switcher.tsx` |

Numbered folders in `ss-blocks/` (`dashboard-shell-07`, `application-shell-06`)
contain snippets only. Full sources are in `ss-blocks/src/registry/`.

## Sign-in

| Need | Source |
|---|---|
| login page | `shadcn-studio/src/registry/radix/components/blocks/login-page-01/login-page-01.tsx` |
| login form | `shadcn-studio/src/registry/radix/components/blocks/login-page-01/login-form.tsx` |

Remove slogans, magic links, and the "Login as User/Admin" buttons. Keep username,
password, and the Masuk button.

## Data and forms

Block root: `resources/shadcnstudio/ss-blocks/src/registry/radix/`

| Need | Source |
|---|---|
| participant/prize/winner tables | `blocks/datatable/datatable-component/datatable-component-01` … `07` |
| table filter and export | `blocks/datatable/datatable-filtering/`, `datatable-export/` |
| image upload | `blocks/dashboard-and-application/file-upload/` |
| empty | `blocks/dashboard-and-application/empty-state/` |
| base components | `resources/shadcnstudio/ss-components/src/registry/radix/components/` (`button-*`, `input-*`, `select-*`, `dialog-*`, `alert-dialog-*`, `sonner-*`) |

## Theme

Start from `resources/shadcnstudio/ss-themes/modern-minimal.json` or
`clean-slate.json`. Copy the CSS variables into the application. Do not download fonts from
URLs in the theme files; use local fonts in `public/assets/fonts/`.

## What is not taken

- marketing blocks in `shadcn-studio/` (about, pricing, waitlist, public FAQ)
- `ai-chat-bubble-component`, `video-call-component`, `kanban-app`, `gantt-chart`
- globe sample data, demo brands, and Next.js APIs in `ss-blocks/src/app/api/`
