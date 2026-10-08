# Dokumen 2 — Desain Perombakan

> [1. Analisis](01-ANALISIS.md) · **2. Desain Perombakan** · [3. Deploy Laragon](03-DEPLOY-LARAGON.md) · [4. UI Midone](04-UI-MIDONE.md) · [5. Rencana Perubahan Layar](05-RENCANA-PERUBAHAN-LAYAR.md)

Dokumen ini menjelaskan *bagaimana* sistem baru bekerja: model data multi-acara, spesifikasi layar & rasio, layar undian 3D Babylon.js, alur undian di server, perintah CLI, dan pekerjaan lanjutan.

---

## 1. Gambaran arsitektur

```mermaid
flowchart LR
    subgraph Admin["Admin (browser operator)"]
        A1[Acara & Layar<br>/acara] --> A2[Persiapan Undian<br>/undian]
        A2 -->|pratinjau iframe| L
        A2 -->|Buka layar / jendela baru| L[Layar Undian 3D<br>/undian/layar/H/R]
    end
    L -->|POST start| S[(UndianService)]
    L -->|POST stop| S
    L -->|POST release-lock| S
    S --> DB[(MySQL 8.4<br>acara · peserta · hadiah · ronde<br>pra_pemenang · pemenang · undian_lock)]
    CLI[php spark<br>undian:install · admin:password<br>undian:reset · undian:backup] --> DB
```

Prinsip:

1. **Satu acara aktif per sesi admin.** Semua menu bekerja di dalam acara yang dipilih di navbar.
2. **Server menentukan pemenang.** Browser hanya menerima sampel nama untuk animasi; hasil undian ditarik sekali (`stop`) dan disimpan dalam satu transaksi.
3. **Tata letak dalam unit panggung, bukan piksel layar.** Tampilan identik untuk rasio yang sama, berapa pun resolusinya.
4. **Layar undian tidak butuh internet.** Semua library, font, dan suara lokal.

---

## 2. Model data multi-acara

```mermaid
erDiagram
    acara ||--o{ peserta : punya
    acara ||--o{ hadiah : punya
    acara ||--o{ ronde : punya
    acara ||--o{ pra_pemenang : punya
    acara ||--o{ pemenang : punya
    acara ||--o| undian_lock : dikunci
    acara }o--o| presets : "preset default"
    hadiah ||--o{ pemenang : ""
    peserta ||--o{ pemenang : ""
    ronde ||--o{ pemenang : ""
```

### 2.1 Tabel `acara`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `nama` | varchar(191) | mis. "Gathering Pelanggan Semarang 2026" |
| `kota`, `tempat`, `alamat` | varchar | tempat acara (mis. Semarang, Ballroom Hotel X) |
| `tanggal_mulai`, `tanggal_selesai` | date | opsional |
| `layar_jenis` | varchar(30) | `monitor` · `proyektor` · `videotron` · `led_tv` |
| `layar_rasio` | varchar(20) | preset (`16:9`, `16:10`, `4:3`, `21:9`, `2:1`, `3:1`, `32:9`, `4:1`, `1:1`, `9:16`) atau `custom` |
| `layar_rasio_w`, `layar_rasio_h` | decimal(8,3) | **rasio akhir** yang dipakai layar undian |
| `layar_lebar_px`, `layar_tinggi_px` | int | resolusi input layar / processor LED |
| `layar_lebar_m`, `layar_tinggi_m`, `pixel_pitch_mm` | decimal | ukuran fisik videotron; bila resolusi kosong → `px = m × 1000 ÷ pitch` |
| `safe_area_pct` | tinyint | margin aman tepi (%), untuk LED yang tepinya tertutup rangka |
| `layar_catatan` | text | catatan teknis (kabel, scaling processor, dll.) |
| `preset_id` | FK presets | preset tampilan default acara |
| `status` | enum | `draft` · `aktif` · `selesai` |

### 2.2 Perubahan tabel lain

| Tabel | Perubahan |
|---|---|
| `peserta`, `hadiah`, `ronde`, `pra_pemenang`, `pemenang` | kolom `acara_id` + FK `ON DELETE CASCADE` + index |
| `peserta` | unique `kupon_undian` **global → per acara** (`acara_id, kupon_undian`) |
| `undian_lock` (baru) | PK `acara_id`, `token`, `locked_by`, `locked_at` — menggantikan `draw_lock` global |
| `pemenang` | `alasan_batal`, `dibatalkan_at`, `dibatalkan_by`, `updated_at` |
| index gabungan | lihat Dokumen 1 §3.2 (D-08) |

### 2.3 Migrasi

| File | Isi | Sifat |
|---|---|---|
| `2026-10-08-000001_CreateBaseTables` | 12 tabel inti persis seperti `schema-baseline.sql` (tanpa trigger/view/tabel tak terpakai) | `CREATE TABLE IF NOT EXISTS` → aman di DB lama |
| `2026-10-08-000002_CreateAcara` | `acara`, `undian_lock`, `acara_id`, kupon per acara, hapus `draw_lock`; data lama → "Acara Utama" | idempoten (`fieldExists`, cek `information_schema`) |
| `2026-10-08-000003_PemenangBatalDanIndex` | kolom pembatalan + index gabungan | idempoten |

Semua query mentah memakai `prefixTable()` sehingga juga lolos uji dengan `DBPrefix`. Migrasi lama `2025-08-30-183450_CreateUsersTable.php` (tidak pernah bisa jalan) dihapus.

### 2.4 Acara aktif & pembatasan data otomatis

```
AuthFilter ──► pastikan_acara_aktif()          (helper acara, autoload)
                 └─ session('acara_id') valid? else pilih acara aktif terbaru

Model Peserta/Hadiah/Ronde/PraPemenang/Pemenang  use AcaraScoped
  beforeFind   → WHERE <tabel>.acara_id = acara aktif   (find/findAll/first/paginate)
  countAll*    → idem
  update/delete→ idem (data acara lain tidak bisa diubah lewat ID)
  beforeInsert → acara_id diisi otomatis

Query builder manual → filter_acara($db->table('pemenang p'), 'p.acara_id')
```

Karena itu controller CRUD lama nyaris tidak berubah: data baru otomatis masuk acara aktif, dan membuka `/hadiah/edit/5` milik acara lain menghasilkan "tidak ditemukan". Di CLI (`php spark`) filter tidak aktif.

Ganti acara: pemilih di navbar (`navbar/acara_switcher.php`) atau halaman **Acara**.

---

## 3. Lock undian per acara

```sql
INSERT IGNORE INTO undian_lock (acara_id) VALUES (?);
UPDATE undian_lock SET token = ?, locked_by = ?, locked_at = NOW()
 WHERE acara_id = ?
   AND (token IS NULL OR token = ? OR locked_at < NOW() - INTERVAL 600 SECOND);
-- affectedRows() = 1 → lock didapat
```

- Atomik di level baris; dua tab/operator di acara yang sama → hanya satu yang mendapat lock.
- Acara lain tidak terpengaruh (Semarang dan Surabaya bisa mengundi bersamaan).
- Token acak 128-bit disimpan di sesi; `stop` & `release-lock` wajib membawa token yang sama.
- Kedaluwarsa 10 menit (layar ditutup paksa). Halaman Persiapan menampilkan peringatan + tombol **Lepas kunci**.
- Saat tab layar ditutup ketika masih berputar, `navigator.sendBeacon` melepas lock.

---

## 4. Spesifikasi layar & rasio

### 4.1 Menentukan rasio

`AcaraModel::hitungRasio()` (dan versi JS identik di form):

1. Pilihan preset (mis. `32:9`) → dipakai langsung.
2. `custom` + resolusi piksel → rasio dari piksel.
3. `custom` + ukuran fisik → rasio dari meter.
4. `custom` + W:H manual.

`sederhanakan()` mencari pecahan bulat terdekat (toleransi 0,2 %, penyebut ≤ 32) agar pembulatan piksel LED tidak menghasilkan rasio aneh:

| Input | Hasil |
|---|---|
| 1920×1080, 1366×768 | 16:9 |
| 3840×1080 | 32:9 |
| 8×3 m, P3.91 → 2046×767 px | 8:3 |
| 4480×1536 | 35:12 |
| 1000×337 (tak ringkas) | 2.967:1 |

### 4.2 Panggung logis

`AcaraModel::stageSpec()` → sisi terpendek selalu **1080 unit**:

| Rasio | Panggung (unit) |
|---|---|
| 16:9 | 1920 × 1080 |
| 8:3 | 2880 × 1080 |
| 32:9 | 3840 × 1080 |
| 9:16 | 1080 × 1920 |

`public/assets/js/undian/stage.js`:

```
scale = min(lebarJendela / baseWidth, tinggiJendela / baseHeight)
.stage { width: baseWidth; height: baseHeight; transform: translate(sisa/2) scale(scale) }
```

- Semua ukuran di dalam panggung memakai variabel CSS `--su` (1/100 sisi terpendek) atau unit panggung.
- Rasio jendela ≠ rasio acara → **letterbox** hitam (mis. laptop operator 16:10 untuk videotron 3:1). Di layar videotron yang benar, panggung mengisi penuh.
- Canvas WebGL dirender di resolusi fisik: `hardwareScalingLevel = 1 / (scale × devicePixelRatio)` (dibatasi 4096 px per sisi untuk performa).
- `safe_area_pct` menjadi margin dalam di semua sisi.

### 4.3 Tata letak kartu otomatis

`UndianStage.bestGrid(n, areaW, areaH, rasioKotak)` mencoba setiap jumlah kolom 1..n dan memilih yang menghasilkan kartu terbesar. Kartu boleh lebih tinggi dari rasio ideal (sampai 60 %) bila ruang vertikal berlebih (layar portrait / sedikit pemenang). Baris terakhir yang tidak penuh diletakkan di tengah. Header hadiah: 19 % tinggi (16:9), 24 % (≥ 2,5:1), 16 % (portrait, header bertumpuk).

### 4.4 Uji layar

`/acara/uji-layar/{id}`: grid 10 su, garis margin aman, dua lingkaran (harus bulat sempurna → tidak ada distorsi scaling processor), kotak merah di 4 sudut, color bar, dan info resolusi aktual. Dipakai saat gladi di venue.

---

## 5. Halaman Persiapan Undian (`/undian`)

Menggantikan wizard lama (A-01). Satu halaman, empat bagian + pratinjau:

1. **Tempat & Layar** — acara aktif, kota/venue, jenis & rasio layar, resolusi, tombol Ubah / Uji layar / Ganti acara.
2. **Hadiah** — kartu hadiah dengan sisa kuota; hadiah penuh dinonaktifkan (petunjuk undi ulang).
3. **Ronde** — ronde `draft/open`; info slot, peserta memenuhi syarat, pra-pemenang (`GET /undian/info`).
4. **Tampilan** — preset dasar, 6 tema warna, font, format nama, efek, kolom (otomatis/manual), bentuk kartu, hitung mundur, suara, sinar, partikel, gambar hadiah, intensitas; **Simpan sebagai preset**.

Pratinjau = iframe `/undian/layar/H/R?preview=1` dengan rasio acara; perubahan opsi dikirim lewat `postMessage` tanpa memuat ulang. Tombol **Buka di jendela baru** membuka popup yang bisa digeser ke layar videotron (extended display).

---

## 6. Layar undian 3D (Babylon.js 9.27)

### 6.1 Berkas

| Berkas | Peran |
|---|---|
| `app/Views/undian/layar.php` | HTML, data awal (`window.UNDIAN`, JSON aman `JSON_HEX_*`), panel operator |
| `public/assets/css/undian-stage.css`, `undian-layar.css` | panggung & UI modern (CSS variables, `:has`, backdrop-filter), tanpa Tailwind |
| `public/assets/js/undian/stage.js` | panggung rasio tetap + `bestGrid` |
| `public/assets/js/undian/tema.js` | 6 tema + normalisasi konfigurasi preset lama/baru |
| `public/assets/js/undian/scene3d.js` | scene Babylon: latar, kartu, reel, flip, efek |
| `public/assets/js/undian/layar.js` | state machine, API, keyboard, suara, pratinjau |
| `public/assets/vendor/babylon/babylon.js` | Babylon.js 9.27.0 UMD (Apache-2.0), lokal |
| `public/assets/fonts/` | Bebas Neue, Montserrat, Inter, Orbitron (OFL), lokal |

### 6.2 Kamera terkalibrasi

Kamera perspektif di `z = −20`, `fov = 2·atan((H/100/2)/20)` (FOV vertikal tetap). Bidang `z = 0` tepat seukuran panggung: 1 unit dunia = 100 unit panggung → posisi kartu dari `bestGrid` dipetakan langsung, tetapi rotasi/flip tetap punya perspektif 3D.

### 6.3 Kartu

```
TransformNode kartu
 ├─ frame  : plane bingkai, emisif warna aksen → GlowLayer (neon)
 ├─ front  : placeholder "?" + nomor slot (DynamicTexture)
 ├─ reel   : atlas nama acak, UV di-scroll per frame (efek mesin slot)
 └─ back   : nama pemenang + kupon (dibuat saat dibuka), diputar 180°
```

- Teks digambar ke `DynamicTexture` di resolusi piksel nyata kartu (pangkat dua, maks 2048) → tajam di videotron 4K; ukuran font otomatis mengecil agar muat.
- Reel: 1–4 atlas (≤ 16 nama per atlas) dipakai bersama; tiap kartu menggeser UV-nya sendiri (`updateVerticesData`) → ringan untuk 100+ kartu.
- Material "unlit" memakai tekstur emisif + `opacityTexture` (di Babylon 9 `disableLighting` saja membuat tekstur diffuse gelap).

### 6.4 Animasi & efek

| Momen | Efek |
|---|---|
| Masuk | kartu terbang dari kedalaman, rotasi X, skala elastis (GSAP stagger) |
| Idle | latar gradien + vignette, sinar panggung berayun (additive), partikel bintang (ParticleSystem, pre-warm) |
| Mulai | hitung mundur 3-2-1, reel berakselerasi, kartu bergoyang 3D |
| Buka | reel melambat → kartu maju (z) → flip 180° `back.inOut` → ledakan partikel di kartu → kembali elastis, bingkai menjadi emas |
| Selesai | confetti 3D (SolidParticleSystem, ratusan potongan berputar), kembang api (ParticleSystem bola), fanfare |

### 6.5 Status & kontrol operator

```
idle ─Spasi─► starting ─(POST start)─► countdown ─► spinning
spinning ─S─► drawing ─(POST stop mode=one)─► revealing ─S…─► done
spinning ─A─► drawing ─(POST stop mode=all)─► (buka bertahap) ─► done
spinning ─Esc─► (POST release-lock) ─► idle          (belum ada pemenang)
done ─R / Undi lagi─► reload  (bila masih ada sisa kuota)
```

Tombol: `Spasi/Enter` mulai/buka berikutnya · `S`/`→` buka satu · `A` buka semua · `Esc` batal · `M` suara · `F` layar penuh · `H` sembunyikan panel. Panel & kursor memudar setelah 3 detik tanpa gerakan mouse; panel berada di luar panggung sehingga tidak ikut terskala.

### 6.6 Konfigurasi preset

Kunci baru (kunci lama tetap dibaca; preset lama otomatis dikonversi ke palet):

| Kunci | Nilai | Default |
|---|---|---|
| `scene.theme` | `galaxy` · `gold` · `festive` · `ocean` · `corporate` · `neon` | `galaxy` |
| `scene.rays` / `scene.stars` / `scene.showPrizeImage` | bool | `true` |
| `scene.intensity` | 0,3–1,5 | 1 |
| `layout.autoGrid` | kolom otomatis dari rasio | `true` |
| `layout.gridCols` | kolom tetap bila `autoGrid=false` | 3 |
| `layout.boxAspect` | rasio ideal kartu | 3,2 |
| `typography.slotFont` | Montserrat · Inter · Orbitron · Bebas Neue | Montserrat |
| `typography.titleFont` | font judul hadiah | Bebas Neue |
| `typography.displayFormat` | `nama` · `kupon` · `both` · `external` · `id` | `nama` |
| `animation.particleEffect` | `both` · `confetti` · `fireworks` · `none` | `both` |
| `animation.countdownEnabled` | bool | `true` |
| `sound.enabled`, `sound.volume` | bool, 0–100 | `true`, 70 |

Urutan preset yang dipakai: `?preset=` → preset hadiah → preset acara → preset `is_default` → bawaan. Opsi dari halaman Persiapan dikirim sebagai `?tampilan=` (sekali pakai, tidak disimpan).

### 6.7 Tangkapan layar

| 16:9 (6 pemenang) | 32:9 videotron (1 pemenang) | 9:16 totem (8 pemenang) |
|---|---|---|
| ![16:9](img/layar-16x9.png) | ![32:9](img/layar-32x9.png) | ![9:16](img/layar-9x16.png) |

Jendela browser 16:9 pada semua contoh — pita hitam adalah letterbox karena rasio jendela ≠ rasio acara; di layar dengan rasio yang benar panggung mengisi penuh.

| Halaman Persiapan + pratinjau | Uji layar (8:3) |
|---|---|
| ![Persiapan](img/persiapan.png) | ![Uji layar](img/uji-layar-8x3.png) |

### 6.8 Kompatibilitas & performa

- Butuh WebGL2/WebGL (Chrome/Edge terbaru, akselerasi hardware aktif). Bila gagal, layar menampilkan pesan penyebab.
- Babylon.js 8,5 MB dimuat sekali dari lokal lalu dicache browser.
- Diuji (Chromium headless, SwiftShader) pada 16:9, 8:3, 32:9, 9:16 dengan 1, 5, 8, 12, 24 kartu.

---

## 7. Alur undian di server

| Endpoint | Fungsi |
|---|---|
| `GET /undian` | halaman Persiapan |
| `GET /undian/info?hadiah_id&ronde_id` | sisa kuota, jumlah eligible, pra-pemenang |
| `GET /undian/layar/{hadiah}/{ronde}` | layar 3D (`fullscreen/…`, `mulai/…` dialihkan ke sini) |
| `POST /undian/start` | validasi acara/hadiah/ronde/kuota/eligible → ambil lock → simpan sesi bertoken → sampel nama |
| `POST /undian/stop` (`stop-one`, `stop-all`) | tentukan & simpan pemenang |
| `POST /undian/release-lock` | batalkan putaran (token) atau `force=1` lepas kunci acara |
| `GET /undian/status` | status lock acara aktif |
| `POST /undian/save-preset` | simpan tampilan sebagai preset |

`UndianService::draw()` dalam satu transaksi (`transException(true)`):

1. `SELECT hadiah … FOR UPDATE`; `slot = jumlah_default − pemenang aktif`.
2. Pra-pemenang berlaku (aturan sama dengan peserta acak, `ronde_id = ? OR NULL`) diambil lebih dulu, maksimal `slot`.
3. Sisa slot diambil acak dari peserta eligible (`NOT EXISTS` ke `pemenang`) dengan partial Fisher–Yates (`random_int`).
4. Urutan tampil diacak; `urutan_ke` lanjut dari `MAX(urutan_ke)` hadiah (tidak dobel setelah undi ulang).
5. `insertBatch` pemenang (+`acara_id`), `preset_usage`, audit log `UNDIAN_EKSEKUSI` (daftar peserta_id).
6. Lepas lock, hapus sesi.

**Undi ulang pemenang tidak hadir (K-10/K-11):** batalkan di menu Pemenang (alasan tersimpan) → slot kembali → buka layar hadiah yang sama → hanya slot kosong yang diundi; peserta yang dibatalkan boleh ikut lagi.

---

## 8. Perintah CLI

| Perintah | Fungsi |
|---|---|
| `php spark undian:install [--admin U] [--password P] [--demo]` | cek ekstensi PHP → buat database bila belum ada → migrasi semua tabel → admin pertama → data contoh |
| `php spark migrate --all` / `migrate:status` | migrasi standar CodeIgniter |
| `php spark admin:password [username] [--password P] [--nama N] [--email E]` | atur/reset password (min. 8 karakter), membuat admin bila belum ada |
| `php spark admin:password --list` | daftar admin |
| `php spark undian:reset [--scope hasil\|data\|semua] [--acara ID] [--uploads] [--no-backup] [--force]` | reset data dengan pratinjau jumlah baris + konfirmasi ketik `RESET` + backup JSON |
| `php spark undian:reset --fresh [--uploads]` | hapus SEMUA tabel (termasuk admin) lalu migrasi ulang |
| `php spark undian:backup` | `mysqldump` → `writable/backups/*.sql` (fallback JSON) |
| `php spark db:seed DemoSeeder` | 250 peserta, 4 hadiah, 2 ronde contoh di acara pertama |
| `php spark undian:fix-urls [--dry-run]` | ubah URL gambar absolut lama menjadi path relatif `uploads/...` (B-24) |

Scope reset:

| Scope | Dihapus | Tetap |
|---|---|---|
| `hasil` | pemenang, lock, riwayat preset | peserta, hadiah, ronde, pra-pemenang, acara, admin |
| `data` | `hasil` + pra-pemenang, peserta, hadiah, ronde | acara, admin, preset, template, brand |
| `semua` | semua tabel kecuali admin (acara dibuat ulang "Acara Utama") | admin |
| `--fresh` | seluruh tabel | — |

Reset per acara juga tersedia di halaman **Acara → Reset / Hapus** (ketik nama acara untuk konfirmasi).

---

## 9. Pengujian

| Test | Isi |
|---|---|
| `tests/unit/RasioLayarTest.php` | penyederhanaan rasio, hitung rasio dari preset/piksel/meter, panggung logis |
| `tests/unit/AcakPemenangTest.php` | tanpa duplikat, jumlah tepat, key bolong (regresi B-02), distribusi merata, format token |
| `tests/database/UndianServiceTest.php` (MySQL) | kuota & isolasi acara, kuota penuh ditolak lalu undi ulang setelah batal, lock per acara, hadiah acara lain ditolak, pra-pemenang mengikuti aturan, reset per acara |

```bash
vendor/bin/phpunit                       # unit (test DB dilewati bila grup tests = SQLite)
# integrasi MySQL:
env "database.tests.hostname=127.0.0.1" "database.tests.database=undian_test" \
    "database.tests.username=root" "database.tests.password=" \
    "database.tests.DBDriver=MySQLi" "database.tests.DBPrefix=t_" vendor/bin/phpunit
```

Hasil saat dokumen ditulis: **26 test, 237 assertion, semua lulus** (PHP 8.3, MySQL 8.0).

---

## 10. Pekerjaan lanjutan (roadmap)

| Prioritas | Pekerjaan |
|---|---|
| Tinggi | Aktifkan CSRF global (S-01) — layar & persiapan sudah mengirim token; perlu header di halaman CRUD lama |
| ~~Tinggi~~ | ~~Build Tailwind statis untuk halaman admin agar seluruh aplikasi jalan offline (O-08)~~ — **selesai**, lihat [Dokumen 4](04-UI-MIDONE.md) |
| Sedang | Throttle login + `session()->regenerate()` (S-04); logout via POST (S-09) |
| Sedang | Simpan path upload relatif + `UploadService` (B-24, O-06) |
| Sedang | Modul Preset dengan UI lengkap (B-16) — saat ini preset dikelola dari Persiapan |
| Sedang | Import peserta per acara dengan `insertBatch` + validasi seragam (B-21, O-03) |
| Rendah | Layar publik read-only (`/public/live/{acara}`) yang mengikuti undian operator via polling/SSE untuk layar kedua tanpa login |
| Rendah | Rekaman hasil (screenshot PNG per hadiah) & export PDF pemenang per acara |
