# Rencana rewrite penuh — Laravel + React

Permintaan pengguna 2026-12-28. Aplikasi yang dipakai acara hari ini tetap
CodeIgniter 4. Rewrite dikerjakan di sampingnya, lalu dipotong setelah uji.

Checklist tahap: [`PROGRESS.md`](../../PROGRESS.md) bagian **Rewrite L**.

## Tujuan

Ganti stack aplikasi undian dari CodeIgniter 4 + tampilan PHP menjadi:

- **Laravel 13** untuk server, auth, database, unggah, export, dan aturan undian
- **React 19** penuh lewat **Inertia** untuk semua layar: admin, layar undian, dan layar publik

Perilaku domain yang sudah lulus UAT tetap sama. Yang diganti adalah kerangka
dan antarmuka.

## Keputusan 2026-12-28

| Topik | Pilihan |
|---|---|
| deploy | VPS Linux, seluruh stack di Docker |
| potong | Laravel di samping CI4 sampai UAT rewrite lulus |
| jembatan UI | Inertia |
| PHP | 8.6 |
| MySQL | 9.7 LTS |
| Redis | 8.12, klien PhpRedis 6.4 |
| UI | Radix + shadcn/ui + blok Shadcn Studio |
| ikon | Hugeicons gratis (`@hugeicons/react` + `@hugeicons/core-free-icons`) |
| PDF | Gotenberg 9 di Docker, lewat `spatie/laravel-pdf` |
| Excel | PhpSpreadsheet 5.14 |
| layar 3D | Three.js + GSAP + Howler |
| paket JS | pnpm |
| build aset | GitHub Actions, Node.js 26. VPS tidak perlu Node.js |
| jaringan VPS | boleh online |

Folder Laravel: `laravel/`. CodeIgniter tetap di akar repo sampai tahap potong.

## Stack target

| Lapisan | Pilihan | Catatan |
|---|---|---|
| server | Laravel 13.49, PHP 8.6, FrankenPHP 1.14.3 | image `dunglas/frankenphp:1.14.3-php8.6-trixie` |
| UI | React 19, TypeScript, Inertia 3, Vite | satu origin dengan Laravel |
| gaya | Tailwind 4 + shadcn/ui radix | sumber blok: `resources/shadcnstudio/` |
| data | MySQL 9.7 LTS | skema sekarang dipertahankan dulu |
| cache/sesi/antrian | Redis 8.12 | PhpRedis |
| PDF | Gotenberg 9 | Chromium di container terpisah |
| Excel | PhpSpreadsheet 5.14 | impor dan ekspor |
| layar 3D | Three.js 0.188, GSAP, Howler | dibangun di GitHub |
| auth | sesi Laravel + Fortify | login operator, tanpa daftar mandiri |
| tes | Pest 5, PHPUnit 13, Larastan, Pint | |
| deploy | Docker Compose di VPS | MySQL, Redis, Gotenberg tidak dibuka ke host |

## Yang tidak berubah

Aturan domain di [`CLAUDE.md`](../../CLAUDE.md) tetap berlaku setelah rewrite:

1. Server yang menentukan pemenang. Browser hanya menganimasikan.
2. Data acara terikat `acara_id`. Master (brand, template, preset, admin) global.
3. Lock undian per acara, token 128-bit.
4. Unggah gambar lewat satu layanan. DB menyimpan path relatif.
5. Unduhan lewat response. Kontak disamarkan di dokumen cetak.
6. Layar publik `/tayang/{token}` hanya GET, tanpa sesi.
7. Pemenang aktif tidak dihapus. Gladi tidak menulis hasil.
8. UI dan dokumen dalam Bahasa Indonesia.

Aplikasi CI4 yang sedang jalan tetap mengikuti aturan lamanya, termasuk aset lokal.

## Peta modul

| Sekarang (CI4) | Nanti (Laravel + React) |
|---|---|
| `Auth` + login Midone | Fortify + halaman Inertia |
| Dashboard, acara, peserta, hadiah, ronde | halaman React + controller Laravel |
| pra-pemenang, pemenang, preset | sama |
| brand, template hadiah | data master |
| `UndianService` | service Laravel, transaksi + CSPRNG |
| `layar.js` + `scene3d.js` | halaman React, mesin Three.js |
| `/tayang/{token}` | rute publik, polling status |
| export Excel/PDF | PhpSpreadsheet + Gotenberg |
| `spark` install/reset/backup | perintah `artisan` |

## Urutan kerja

Kerjakan berurutan. Jangan mematikan CI4 sebelum tahap potong.

### L0 — Bahan (selesai 2026-12-28)

- skill `deslop-ui` dan `bahasa-indonesia-plain`
- sumber Shadcn Studio di `resources/shadcnstudio/`
- dokumen rencana ini

### L1 — Kerangka

- Laravel 13 di `laravel/`, berdampingan dengan CI4 sampai potong
- React + Inertia + Vite + TypeScript + Tailwind 4 + shadcn/ui
- Docker Compose: FrankenPHP, queue, scheduler, MySQL 9.7, Redis 8.12, Gotenberg 9
- health check dan login operator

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

### L4 — Undian

- lock, start, stop, stop satu/semua, lepas kunci
- `draw` dalam satu transaksi
- gladi tanpa menulis pemenang
- siaran layar publik setelah commit
- layar 3D Three.js: intro → siap → hitung → acak → buka → rayakan

### L5 — Layar publik dan export

- `/tayang/{token}` read-only
- Excel, PDF Gotenberg, kartu hasil PNG
- samarkan kontak di dokumen

### L6 — Potong

- UAT ulang daftar [`docs/UAT.md`](../UAT.md) di VPS Docker
- operator memakai Laravel + React
- kode CI4 dihapus setelah UAT lulus

## Aturan UI rewrite

Setiap layar baru mengikuti:

- [`.cursor/skills/deslop-ui/SKILL.md`](../../.cursor/skills/deslop-ui/SKILL.md)
- [`.cursor/skills/bahasa-indonesia-plain/SKILL.md`](../../.cursor/skills/bahasa-indonesia-plain/SKILL.md)

Artinya: sedikit teks, satu tombol utama per layar, label jelas, tanpa kartu KPI
palsu, tanpa ikon hiasan.

## Docker di VPS

VPS sudah menjalankan aplikasi lain di Docker. Stack undian memakai jaringan
sendiri (`undian`). Hanya layanan `app` (FrankenPHP) yang membuka port host, bawaannya `8088`.

Jika VPS memakai reverse proxy Docker, gabungkan
`docker-compose.proxy.yml` dan isi `UNDIAN_PROXY_NETWORK` dengan nama jaringan
proxy itu.

Panduan: [`docs/rewrite/03-DOCKER.md`](03-DOCKER.md).
