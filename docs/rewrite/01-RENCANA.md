# Rencana rewrite penuh — Laravel + React

Permintaan pengguna 2026-12-28. Aplikasi yang dipakai acara hari ini tetap
CodeIgniter 4. Rewrite dikerjakan di sampingnya, lalu dipotong setelah uji.

Checklist tahap: [`PROGRESS.md`](../../PROGRESS.md) bagian **Rewrite L**.

## Tujuan

Ganti stack aplikasi undian dari CodeIgniter 4 + tampilan PHP menjadi:

- **Laravel 13** untuk server, auth, database, unggah, export, dan aturan undian
- **React 19** penuh untuk semua layar: admin, layar undian, dan layar publik

Perilaku domain yang sudah lulus UAT tetap sama. Yang diganti adalah kerangka
dan antarmuka.

## Stack target

| Lapisan | Pilihan | Catatan |
|---|---|---|
| server | Laravel 13.x, PHP 8.2+ | rilis stabil saat rencana ini ditulis: 13.49.0 |
| UI | React 19.3 + TypeScript + Vite | SPA satu origin dengan Laravel |
| gaya | Tailwind 4 + shadcn/ui | sumber blok: `resources/shadcnstudio/` |
| data | MySQL 8.4 / MariaDB 10.11 | skema sekarang dipertahankan dulu |
| layar 3D | Babylon.js, GSAP, Howler | tetap lokal, tanpa CDN |
| auth | sesi Laravel + cookie CSRF | sama seperti sekarang: login operator |
| deploy | Laragon, Windows, offline | tanpa internet di laptop acara |

React penuh artinya tidak ada halaman Blade untuk admin. Laravel mengirim JSON
dan berkas unduhan. React yang menggambar layar.

## Yang tidak berubah

Aturan di [`CLAUDE.md`](../../CLAUDE.md) tetap berlaku setelah rewrite:

1. Server yang menentukan pemenang. Browser hanya menganimasikan.
2. Data acara terikat `acara_id`. Master (brand, template, preset, admin) global.
3. Lock undian per acara, token 128-bit.
4. Semua aset lokal. Tidak ada CDN.
5. Unggah gambar lewat satu layanan. DB menyimpan path relatif.
6. Unduhan lewat response, bukan `header()` + `exit`. Kontak disamarkan di dokumen cetak.
7. Layar publik `/tayang/{token}` hanya GET, tanpa sesi.
8. Pemenang aktif tidak dihapus. Gladi tidak menulis hasil.
9. UI dan dokumen dalam Bahasa Indonesia.

## Peta modul

| Sekarang (CI4) | Nanti (Laravel + React) |
|---|---|
| `Auth` + login Midone | `POST /login`, halaman React login |
| Dashboard, acara, peserta, hadiah, ronde | halaman React + API resource |
| pra-pemenang, pemenang, preset | sama |
| brand, template hadiah | data master |
| `UndianService` | service Laravel, transaksi + CSPRNG |
| `layar.js` + `scene3d.js` | halaman React layar, mesin 3D tetap |
| `/tayang/{token}` | rute publik React, polling status |
| export Excel/PDF | unduhan Laravel |
| `spark` install/reset/backup | perintah `artisan` |

## Urutan kerja

Kerjakan berurutan. Jangan mematikan CI4 sebelum tahap potong.

### L0 — Bahan (selesai 2026-12-28)

- skill `deslop-ui` dan `bahasa-indonesia-plain`
- sumber Shadcn Studio di `resources/shadcnstudio/`
- dokumen rencana ini

Tidak ada preview, video, atau scaffold aplikasi di tahap ini.

### L1 — Kerangka

- Laravel 13 di repo, berdampingan dengan CI4 sampai potong
- React + Vite + TypeScript + Tailwind 4 + shadcn/ui
- koneksi ke database yang sama
- health check dan login kosong

CI4 tetap yang dipakai operator.

### L2 — Auth dan kerangka admin

- login, logout, batas percobaan, sesi habis
- layout admin dari blok dashboard/sidebar
- pemilih acara aktif
- teks Indonesia, tanpa slogan

### L3 — Data

CRUD dan aturan yang sekarang ada:

- acara, spesifikasi layar, latar
- peserta + import Excel/CSV
- hadiah + unggah gambar/judul/latar
- ronde, pra-pemenang, brand, template, preset

Filter, pencarian, dan aksi massal mengikuti perilaku sekarang.

### L4 — Undian

- lock, start, stop, stop satu/semua, lepas kunci
- `draw` dalam satu transaksi
- gladi tanpa menulis pemenang
- siaran layar publik setelah commit
- layar 3D: intro → siap → hitung → acak → buka → rayakan

### L5 — Layar publik dan export

- `/tayang/{token}` read-only
- Excel, PDF, kartu hasil PNG
- samarkan kontak di dokumen

### L6 — Potong

- UAT ulang daftar [`docs/UAT.md`](../UAT.md) di Laragon
- operator memakai Laravel + React
- kode CI4 dihapus setelah UAT lulus

## Aturan UI rewrite

Setiap layar baru mengikuti:

- [`.cursor/skills/deslop-ui/SKILL.md`](../../.cursor/skills/deslop-ui/SKILL.md)
- [`.cursor/skills/bahasa-indonesia-plain/SKILL.md`](../../.cursor/skills/bahasa-indonesia-plain/SKILL.md)

Artinya: sedikit teks, satu tombol utama per layar, label jelas, tanpa kartu KPI
palsu, tanpa ikon hiasan.

## Keputusan yang masih terbuka

Belum diputuskan, jangan diasumsikan saat coding:

- lokasi folder Laravel di repo (akar, atau `backend/` + `frontend/`)
- apakah Midone dibuang seluruhnya di hari pertama scaffold
- apakah Babylon tetap berkas JS lama, atau dibungkus komponen React

Tanyakan sebelum mulai L1.
