---
name: rewrite-laravel-react
description: >
  Panduan rewrite Sistem Undian dari CodeIgniter 4 ke Laravel 13 + Inertia + React 19.
  Pakai saat merencanakan, men-scaffold, atau mengerjakan modul rewrite,
  Shadcn Studio, Docker VPS, atau migrasi layar admin/undian.
---

# Rewrite Laravel + React

Baca dulu [`docs/rewrite/01-RENCANA.md`](../../../docs/rewrite/01-RENCANA.md)
dan bagian **Rewrite L** di [`PROGRESS.md`](../../../PROGRESS.md).

## Status

Aplikasi yang jalan masih CodeIgniter 4. Jangan mengubah alur undian CI4
kecuali pengguna meminta perbaikan pada aplikasi sekarang.

## Saat mengerjakan UI rewrite

1. Ikuti skill `deslop-ui` dan `bahasa-indonesia-plain`.
2. Ambil blok dari `resources/shadcnstudio/` sesuai
   [`docs/rewrite/02-KATALOG-UI.md`](../../../docs/rewrite/02-KATALOG-UI.md).
3. Pakai gaya `radix`. Salin ke aplikasi React. Jangan import langsung dari
   folder sumber saat runtime.
4. Tulis ulang teks ke Bahasa Indonesia. Hapus merek Shadcn Studio, slogan,
   dan data demo.
5. Ikon Hugeicons dan skrip dibangun di GitHub. Jangan mengunduh dari
   `shadcnstudio.com` saat runtime.

## Aturan domain

Jangan longgarkan aturan di `CLAUDE.md`: server menentukan pemenang, data
terikat acara, lock per acara, layar publik read-only, gladi tidak menulis
hasil.

## Larangan tahap ini

- jangan membuat video atau preview desain kecuali diminta
- jangan mematikan CI4 sebelum tahap potong dan UAT rewrite
- jangan menerbitkan ulang sumber Shadcn Studio sebagai pustaka
