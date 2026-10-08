# Sistem Undian

Aplikasi undian (lucky draw) untuk acara: kelola peserta, hadiah, ronde, pra-pemenang, lalu tampilkan undian 3D di monitor, proyektor, atau videotron.

- **Multi-acara** — setiap acara (mis. *Gathering Semarang*, *Expo Surabaya*) punya tempat, spesifikasi layar, dan data sendiri; beberapa acara bisa mengundi bersamaan.
- **Layar mengikuti rasio** — 16:9, 32:9, 8:3, 9:16, atau custom dari resolusi/ukuran videotron; tampilan identik di layar berapa pun ukurannya.
- **Layar undian 3D (Babylon.js)** — kartu reel bergaya mesin slot, flip 3D, sinar panggung, confetti 3D, kembang api; 6 tema; berjalan **tanpa internet**.
- **Undian adil & aman** — pemenang ditentukan server (CSPRNG, Fisher–Yates), kuota terjaga, pra-pemenang mengikuti aturan hadiah, undi ulang untuk pemenang tidak hadir, audit log.

- **Panel admin offline** — tema Midone *Enigma*, Tailwind dibuild lokal; tanpa CDN.

Stack: CodeIgniter 4.7 · PHP 8.2+ · MySQL 8.4 · Tailwind 3.4 · Babylon.js 9.27 · GSAP · Howler.

## Instalasi (Laragon, Windows)

```bat
cd C:\laragon\www
git clone https://github.com/arumiforge/undian.git
cd undian
deploy\laragon\install.bat --demo
```

Laragon → Menu → Nginx → Reload → buka `http://undian.test/login`.

## Perintah penting

| Perintah | Fungsi |
|---|---|
| `php spark undian:install` | buat database, migrasi semua tabel, admin pertama |
| `php spark migrate --all` | migrasi baru setelah update |
| `php spark admin:password admin` | atur / reset password admin |
| `php spark undian:reset --scope hasil\|data\|semua [--acara ID]` | reset data (backup otomatis) |
| `php spark undian:backup` | backup database |
| `deploy\laragon\menu.bat` | menu operator |

## Dokumentasi

1. [Analisis kode & temuan](docs/perombakan/01-ANALISIS.md)
2. [Desain perombakan](docs/perombakan/02-DESAIN-PEROMBAKAN.md) — model data multi-acara, rasio layar, layar 3D, alur undian
3. [Deploy Laragon & operasional acara](docs/perombakan/03-DEPLOY-LARAGON.md)
4. [UI panel admin dari template Midone + audit keamanan template](docs/perombakan/04-UI-MIDONE.md) — build CSS: [resources/midone](resources/midone/README.md)

Rencana tahapan perbaikan: [docs/TAHAPAN_PERBAIKAN.md](docs/TAHAPAN_PERBAIKAN.md).

## Test

```bash
vendor/bin/phpunit
```

Test integrasi undian butuh MySQL — lihat Dokumen 2 §9.

## Lisensi pihak ketiga

Babylon.js (Apache-2.0) di `public/assets/vendor/babylon/`, font Bebas Neue / Montserrat / Inter / Orbitron (SIL OFL 1.1) di `public/assets/fonts/`.
Font Awesome Free (ikon CC BY 4.0, font SIL OFL 1.1, kode MIT), SweetAlert2, jQuery, Select2, Flatpickr, Alpine.js (MIT) di `public/assets/vendor/`.
Tampilan panel admin diturunkan dari template komersial Midone (LEFT4CODE, lisensi ThemeForest) — jangan publikasikan repo ini.
