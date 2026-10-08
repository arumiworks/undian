# Dokumen 1 — Analisis Kode & Temuan

> Bagian dari dokumen perombakan Sistem Undian (`arumiforge/undian`):
> **1. Analisis** · [2. Desain Perombakan](02-DESAIN-PEROMBAKAN.md) · [3. Deploy Laragon](03-DEPLOY-LARAGON.md) · [4. UI Midone](04-UI-MIDONE.md) · [5. Rencana Perubahan Layar](05-RENCANA-PERUBAHAN-LAYAR.md)
>
> Tanggal: 2026-10-08 · Basis: `efdb699` (setelah Tahap 2, CodeIgniter 4.7.4) · Rencana induk: [`docs/TAHAPAN_PERBAIKAN.md`](../TAHAPAN_PERBAIKAN.md)

---

## 1. Gambaran aplikasi sebelum perombakan

| Lapisan | Isi | Catatan |
|---|---|---|
| Framework | CodeIgniter 4.7.4 (Composer), PHP ≥ 8.2 | sudah dirapikan di Tahap 2 |
| Database | `rucika_undian`, 17 tabel + 1 view (dump `docs/schema-baseline.sql`) | tidak bisa dibangun ulang dari migrasi |
| Modul admin | Peserta, Hadiah, Template Hadiah, Brand, Ronde, Pra-pemenang, Pemenang, Dashboard | Tailwind Play CDN di setiap view |
| Undian | `Undian` controller → `UndianService` → `wizard.php` (2.151 baris) → `layar_fullscreen.php` (1.155 baris) + 4 modul JS + `undian.js` (790 baris, duplikat) | GSAP/Howler/particles.js/SweetAlert dari CDN |
| Konsep acara | **tidak ada** — satu database = satu acara | lock undian global (`draw_lock` id=1) |

Alur lama: wizard (pilih hadiah → ronde → preset → kustomisasi) → layar fullscreen 16:9 → `start` → `stopOne/stopAll` → simpan pemenang.

---

## 2. Temuan baru (analisis ini)

Tingkat: 🔴 kritis · 🟠 tinggi · 🟡 sedang · ⚪ rendah

| ID | Sev | Lokasi | Temuan |
|---|---|---|---|
| A-01 | 🔴 | `wizard.php:1574-1578` | Navigasi langkah wizard rusak: JS menyembunyikan `.step-content` (tidak ada di HTML) dan menampilkan `#step-N` yang ternyata **indikator**, bukan konten (`#content-step-N`). Wizard tidak pernah pindah dari langkah 1. |
| A-02 | 🔴 | `layar_fullscreen.php:46-56`, `renderer.js` | Layar dikunci **16:9** (`max-width: calc(100vh*16/9)`), ukuran kotak dalam **piksel tetap** (400×140, font 28px). Di videotron 3:1 / 32:9 / portrait, tampilan terpotong atau kosong; di layar 4K tampil kecil. |
| A-03 | 🔴 | `UndianService::acquireLock` | Lock **global** (`draw_lock` id=1): hanya satu undian di seluruh sistem; tidak atomik (SELECT lalu UPDATE). |
| A-04 | 🟠 | skema DB | Tidak ada dimensi **acara/tempat**. Data Semarang dan Surabaya bercampur; kupon unik global sehingga daftar kupon yang sama tidak bisa dipakai di dua acara. |
| A-05 | 🟠 | `app/Database/Migrations` | Hanya satu migrasi, nama file ≠ nama class (B-25), dan tidak membuat tabel inti → `php spark migrate` tidak bisa membangun database. |
| A-06 | 🟠 | — | Tidak ada perintah untuk mengatur password admin (harus `password_hash` manual + SQL) dan tidak ada cara aman mereset data antar-acara. |
| A-07 | 🟠 | `layar_fullscreen.php:9-24` | 11 aset dari CDN (Tailwind Play, GSAP + 4 plugin, Howler, canvas-confetti, SweetAlert2, animate.css, particles.js, Font Awesome, Google Fonts). Venue tanpa internet = layar undian rusak. |
| A-08 | 🟡 | `public/assets/js` | Dua controller JS (`undian.js` vs `modules/*`), animasi berbasis `setInterval` per kotak + CSS keyframe; banyak efek (particles.js, animate.css) dimuat tapi tidak dipakai. |
| A-09 | 🟡 | `UndianService::executeDrawWithAnimation` | `urutan_ke` selalu mulai dari 1 tiap undian → nomor pemenang **ganda** setelah undi ulang. (Ditemukan ulang oleh test integrasi pada kode baru dan diperbaiki dengan `MAX(urutan_ke)+1`.) |
| A-10 | 🟡 | `Pemenang::batalkan` | Alasan pembatalan hanya masuk audit log; kolom `alasan_batal/dibatalkan_at/dibatalkan_by` tidak ada (D-03). |
| A-11 | ⚪ | `admin_footer.php` | Memuat `undian.js` padahal layout ini tidak dipakai view mana pun. |

---

## 3. Status temuan lama (dari `TAHAPAN_PERBAIKAN.md`) setelah perombakan ini

✅ = selesai di perombakan ini · ⏳ = masih terbuka (lihat roadmap di Dokumen 2 §9)

### 3.1 Alur undian

| ID | Status | Penyelesaian |
|---|---|---|
| B-01 endpoint camelCase 404 | ✅ | JS lama dihapus; layar baru memakai `start`, `stop`, `release-lock` (route `stop-one`/`stop-all` tetap ada) |
| B-02 indeks bolong → pemenang `null` | ✅ | `UndianService::ambilAcak()` — partial Fisher–Yates, `array_values` + `random_int`; ada test regresi |
| B-03 kuota terlampaui | ✅ | jumlah diundi = `jumlah_default − pemenang aktif`, dihitung ulang di transaksi dengan `SELECT … FOR UPDATE` |
| B-04 pra-pemenang abaikan aturan | ✅ | `praPemenangBerlaku()` memakai query eligibility yang sama (flag hadiah, peserta aktif, belum menang) |
| B-05 preset tidak dimuat | ✅ | `resolvePreset()`: pilihan → preset hadiah → preset acara → default |
| B-06 lock tidak atomik | ✅ | `undian_lock` per acara, `UPDATE … WHERE token IS NULL OR kedaluwarsa` + token sesi |
| B-07 `version` di-increment | ✅ | dihapus; pemakaian dicatat di `preset_usage` saja |
| B-08 sesi lama diprioritaskan | ✅ | sesi undian bertoken; request tanpa token valid ditolak |
| B-09 semua peserta dikirim ke browser | ✅ | hanya sampel acak ≤150 nama untuk animasi; pemenang ditentukan server |
| B-10 `$rondeId` diabaikan | ✅ | pra-pemenang per ronde (`ronde_id = ? OR NULL`); aturan menang mengikuti flag hadiah (K-04) |
| B-11 endpoint wizard salah | ✅ | wizard diganti halaman Persiapan |

### 3.2 Modul lain, routing, skema

| ID | Status | Catatan |
|---|---|---|
| B-13 `getMethod() !== 'post'` | ✅ | `is('post')` |
| B-14 route `hadiah/hadiah/bulk-delete` | ✅ | `hadiah/bulk-delete` |
| B-15 route ke controller tidak ada | ✅ | route `templates`, `reports`, `settings`, `audit`, `api/*`, `public/*`, `dev/*`, `hadiah/upload-image|apply-template|by-ronde` dihapus |
| B-16 modul Preset tanpa view | ✅ (sementara) | route `preset/*` dihapus; preset dibuat dari halaman Persiapan |
| B-18 dashboard ambil semua pemenang | ✅ | `getLatest(10)` |
| B-19 view `dashboard/ringkasan` | ✅ | route dihapus |
| B-20 `Api\Stats` | ✅ | `countAllResults`, `ronde.status = open`; route dipindah ke dalam filter `auth` (S-03) |
| B-25 migrasi rusak | ✅ | 3 migrasi baru, idempoten |
| B-26 seeder `InitialSeeder` | ✅ | `DemoSeeder` + `php spark undian:install` |
| B-28 `Views/Auth` vs `auth` | ✅ | folder diganti `auth` (penting untuk Linux) |
| D-01 MariaDB → MySQL 8 | ✅ | migrasi tanpa trigger/view/`DEFINER`; diuji di MySQL 8.0 |
| D-02 tabel tak terpakai | ✅ | tidak dibuat di instalasi baru; di DB lama dibiarkan (`draw_lock` dihapus) |
| D-03 kolom pembatalan | ✅ | `alasan_batal`, `dibatalkan_at`, `dibatalkan_by`, `updated_at` |
| D-07 engine/charset | ✅ | instalasi baru `InnoDB utf8mb4` |
| D-08 / O-05 index gabungan | ✅ | `pemenang(hadiah_id,dibatalkan)`, `(peserta_id,dibatalkan)`, `(acara_id,dibatalkan)`, `pra_pemenang(hadiah_id,ronde_id)`, `peserta(acara_id,aktif)` |
| O-07 / O-08 JS ganda & CDN (layar undian) | ✅ | layar undian 100% aset lokal (Babylon.js, GSAP, Howler, font) |
| O-09 file catatan di `Views` | ✅ | dipindah ke `docs/catatan-desain/`, lalu dihapus (PR #7) |
| B-12 | ✅ | kolom `is_active`/`category` ada di migrasi `CreateBaseTables` |
| B-17 | ✅ | PR #5 — upload di edit hadiah memakai route yang benar |
| B-21–B-24, B-27, B-29, D-04–D-06 | ⏳ | di luar cakupan perombakan ini — lihat [`PROGRESS.md`](../../PROGRESS.md) |
| S-01 CSRF global, S-04 throttle login, S-05–S-09 | ⏳ | Tahap 6 (keamanan) — layar baru sudah mengirim token CSRF di body & header agar siap saat filter diaktifkan |
| O-08 Tailwind CDN di halaman admin | ✅ | PR #4 — build Tailwind lokal (`resources/midone`), semua library admin lokal |

---

## 4. Pemetaan permintaan → solusi

| Permintaan | Solusi | Detail |
|---|---|---|
| Deploy di Laragon Windows | `deploy/laragon/install.bat`, `update.bat`, `menu.bat`, vhost Nginx | Dokumen 3 |
| `php spark` migrate semua tabel | `php spark migrate --all` (3 migrasi) atau `php spark undian:install` (buat DB + migrasi + admin) | Dokumen 3 §3 |
| Atur password admin | `php spark admin:password [username] [--password]` | membuat akun bila belum ada |
| Reset semua data | `php spark undian:reset --scope hasil|data|semua [--acara ID]`, `--fresh`, backup JSON otomatis | juga dari halaman Acara |
| Undian tidak dikunci untuk 1 acara | Multi-acara + lock **per acara** | Dokumen 2 §2–3 |
| Tempat acara (mis. Semarang) + spesifikasi layar/videotron | Tabel `acara` (kota, venue, jenis layar, rasio, resolusi, ukuran fisik, pixel pitch, margin aman) + halaman Persiapan langkah 1 | Dokumen 2 §4 |
| Tampilan akhir mengikuti rasio, berapa pun ukurannya | Panggung logis (sisi pendek 1080) + skala uniform + letterbox, WebGL dirender di resolusi asli | Dokumen 2 §5 |
| Perbaiki animasi & CSS usang, library 3D | Babylon.js 9.27 (pilihan wawancara): kartu 3D reel-slot, flip, glow, partikel, kembang api, confetti 3D | Dokumen 2 §6 |
| Dokumen perombakan 3 bagian | Dokumen 1–3 ini | — |

---

## 5. Keputusan dari sesi wawancara

| ID | Pertanyaan | Jawaban |
|---|---|---|
| K-15 | Cakupan data "acara" | **Terpisah per acara** — peserta, hadiah, ronde, pra-pemenang, pemenang punya `acara_id`; data lama masuk "Acara Utama" |
| K-16 | Arti "tidak dikunci untuk 1 acara" | **Lock per acara** — beberapa acara bisa mengundi bersamaan; di dalam satu acara hanya satu undian berjalan |
| K-17 | Library 3D | **Babylon.js** |
| K-18 | Pembagian dokumen | **Analisis / Desain / Deploy** |
