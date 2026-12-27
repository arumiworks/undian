# Shadcn Studio — sumber UI rewrite

Salinan lokal dari `shadcnstudio.zip` (dipasang 2026-12-28). Dipakai sebagai bahan
rewrite panel admin ke React. **Bukan** aplikasi yang dijalankan, dan **bukan**
paket yang di-import langsung dari halaman.

Jangan menambah CDN, Google Fonts, atau unduhan dari `shadcnstudio.com` saat
aplikasi jalan. Font dan ikon harus lokal.

## Isi

| Folder | Isi |
|---|---|
| `ss-components/` | varian komponen (`accordion-01`, `button-01`, `data-table-01`, …) |
| `ss-blocks/` | blok aplikasi: shell, sidebar, tabel, form, login, unggah berkas |
| `ss-themes/` | 22 tema JSON (`modern-minimal`, `clean-slate`, …) |
| `shadcn-studio/` | contoh halaman siap pakai (login, register, …) |

Setiap registry punya dua gaya: `src/registry/radix/` dan `src/registry/base/`.
Untuk rewrite ini pakai **radix**, sama dengan shadcn/ui bawaan.

## Cara pakai saat coding

1. Cari blok di katalog [`docs/rewrite/02-KATALOG-UI.md`](../../docs/rewrite/02-KATALOG-UI.md).
2. Salin berkas yang dipilih ke aplikasi React (`resources/js/` setelah scaffold).
3. Ganti impor `@/registry/radix/...` ke komponen shadcn lokal.
4. Tulis ulang semua teks ke Bahasa Indonesia. Hapus merek, slogan, login demo,
   dan data contoh.
5. Rapikan dengan skill `deslop-ui` dan `bahasa-indonesia-plain`.

Jangan menyalin seluruh pustaka ke aplikasi. Ambil yang dipakai halaman itu saja.

## Lisensi

Shadcn Studio: MIT untuk konten gratis, plus Commons Clause. Konten premium
butuh lisensi berbayar. Sumber ini hanya untuk membangun aplikasi undian di
repo privat. Jangan menerbitkan ulang komponen sebagai pustaka, tema, atau
starter kit. Lihat [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).
