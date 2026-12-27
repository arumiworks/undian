# Katalog UI untuk rewrite

Daftar blok Shadcn Studio yang cocok untuk panel admin undian. Sumber lengkap ada
di `resources/shadcnstudio/`. Ambil gaya **radix**.

Halaman pemasaran (hero, harga, testimoni, keranjang, peta) tidak dipakai.

## Shell dan navigasi

Akar: `resources/shadcnstudio/ss-blocks/src/registry/radix/blocks/dashboard-and-application/`

| Kebutuhan | Sumber |
|---|---|
| kerangka admin | `dashboard-shell/dashboard-shell-01` … `dashboard-shell-12` |
| sidebar | `dashboard-sidebar/` |
| kepala dasbor | `dashboard-header/` |
| pemilih acara | tiru `ss-blocks/dashboard-shell-07/src/registry/base/components/blocks/sidebar-workspace-switcher.tsx` |

Folder bernomor di `ss-blocks/` (`dashboard-shell-07`, `application-shell-06`)
hanya berisi potongan. Sumber lengkap ada di `ss-blocks/src/registry/`.

## Masuk

| Kebutuhan | Sumber |
|---|---|
| halaman login | `shadcn-studio/src/registry/radix/components/blocks/login-page-01/login-page-01.tsx` |
| formulir login | `shadcn-studio/src/registry/radix/components/blocks/login-page-01/login-form.tsx` |

Buang slogan, magic link, dan tombol "Login as User/Admin". Sisakan nama
pengguna, kata sandi, dan tombol Masuk.

## Data dan formulir

Akar blok: `resources/shadcnstudio/ss-blocks/src/registry/radix/`

| Kebutuhan | Sumber |
|---|---|
| tabel peserta/hadiah/pemenang | `blocks/datatable/datatable-component/datatable-component-01` … `07` |
| filter dan ekspor tabel | `blocks/datatable/datatable-filtering/`, `datatable-export/` |
| unggah gambar | `blocks/dashboard-and-application/file-upload/` |
| kosong | `blocks/dashboard-and-application/empty-state/` |
| komponen dasar | `resources/shadcnstudio/ss-components/src/registry/radix/components/` (`button-*`, `input-*`, `select-*`, `dialog-*`, `alert-dialog-*`, `sonner-*`) |

## Tema

Mulai dari `resources/shadcnstudio/ss-themes/modern-minimal.json` atau
`clean-slate.json`. Salin variabel CSS ke aplikasi. Jangan mengunduh font dari
URL di berkas tema; pakai font lokal di `public/assets/fonts/`.

## Yang tidak diambil

- blok pemasaran di `shadcn-studio/` (about, pricing, waitlist, FAQ publik)
- `ai-chat-bubble-component`, `video-call-component`, `kanban-app`, `gantt-chart`
- data contoh globe, merek demo, dan API Next.js di `ss-blocks/src/app/api/`
