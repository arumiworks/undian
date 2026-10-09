# Dokumen 5 — Rencana Perubahan Layar Undian & Data (Batch R)

> [1. Analisis](01-ANALISIS.md) · [2. Desain Perombakan](02-DESAIN-PEROMBAKAN.md) · [3. Deploy Laragon](03-DEPLOY-LARAGON.md) · [4. UI Midone](04-UI-MIDONE.md) · **5. Rencana Perubahan Layar**

Status: **selesai** — dikerjakan di PR #17–#19 (2026-10-09), lulus UAT di Laragon 2026-10-09; keputusan K-19…K-27 disetujui. *(Semula: rencana, 2026-10-08, setelah PR #13.)* Dokumen ini menerjemahkan
permintaan pengguna menjadi butir kerja `R-01…R-24`. Untuk tiap butir dicatat kondisi kode saat
ini, perubahan yang direncanakan, berkas yang disentuh, dan kriteria terima. Checklist ada di
[`PROGRESS.md`](../../PROGRESS.md) bagian *Batch R*.

---

## 1. Ringkasan permintaan

| ID | Permintaan pengguna (diringkas) | Area | PR |
|---|---|---|---|
| R-01 | Pemenang yang **dibatalkan** bisa dihapus | Admin · Pemenang | R-A |
| R-02 | Hapus **kode eksternal** di data peserta | Admin · Peserta | R-A |
| R-03 | Uji layar: hapus keterangan "lingkaran harus bulat" & "F = fullscreen" | Uji layar | R-A |
| R-04 | Hapus kotak **jumlah pemenang** ("3 pemenang") di kanan atas | Layar | R-B |
| R-05 | Hapus teks **ronde · nama acara · kota/tempat** di atas judul hadiah | Layar | R-B |
| R-06 | Hapus teks status di layar ("Siap diundi", "Mengundi…", dst.) | Layar | R-B |
| R-07 | Hapus **nomor urut / nomor peserta** di kotak nama | Layar | R-B |
| R-08 | Kotak nama **polos**: tanpa border, kilap, bingkai bercahaya, efek 3D, goyang | Layar | R-B |
| R-09 | Saat mengacak, **kotak diam — hanya teks nama yang berganti** (bukan bergulir/berputar) | Layar | R-B |
| R-10 | **Tanpa flip** kotak pemenang; efek hanya di teks | Layar | R-B |
| R-11 | **Lebar, tinggi, dan jarak** kotak nama bisa diatur | Layar · Preset | R-B |
| R-12 | Latar kotak nama: **putih polos** (bawaan) atau **gambar khusus** | Layar · Preset | R-B |
| R-13 | **Tema warna** dihapus | Preset | R-B |
| R-14 | Suara putaran **berhenti seketika** saat pemenang ditentukan / di-stop | Layar | R-B |
| R-15 | Hitung mundur 3-2-1 dengan latar **gelap & blur**, fokus ke angka | Layar | R-B |
| R-16 | Tahapan layar: **intro hadiah besar di tengah → tata letak kotak kosong → 3-2-1 → acak** | Layar | R-C |
| R-17 | Animasi **tanda tanya 3D** di kotak kosong sebelum diundi | Layar | R-C |
| R-18 | Opsi **stop otomatis satu per satu** (tidak perlu menekan stop berulang) | Layar · Preset | R-C |
| R-19 | **Preview / gladi undian**: bisa dijalankan sampai pemenang tampil, **tidak tersimpan** | Layar · Server | R-C |
| R-20 | **Ganti latar layar** dengan gambar, menyesuaikan ukuran videotron | Acara · Layar | R-D |
| R-21 | Tampilkan **ukuran gambar yang disarankan** agar tidak salah unggah | Acara · Hadiah | R-D |
| R-22 | **Sinar panggung** lebih realistis: lampu di paling atas, kepala lampu sedikit terpotong | Layar | R-D |
| R-23 | **Perbanyak kembang api & confetti** dari kiri, kanan, atas, bawah | Layar | R-D |
| R-24 | Bersihkan opsi & data yang tak terpakai lagi (format `external`, tema, kolom eksternal) | Data · Test | R-A/R-B |

Pembagian PR (urutan pengerjaan yang disarankan, masing-masing bisa di-review & diuji terpisah):

| PR | Isi | Risiko |
|---|---|---|
| **R-A** | Data & admin: R-01, R-02, R-03, sebagian R-24 | rendah — tidak menyentuh layar 3D |
| **R-B** | Tampilan dasar layar: R-04…R-15 | sedang — `scene3d.js` dibangun ulang bagian kartunya |
| **R-C** | Alur layar baru: R-16…R-19 | sedang — state machine `layar.js` + endpoint gladi |
| **R-D** | Visual panggung: R-20…R-23 | sedang — upload baru + efek |

---

## 2. Kondisi sekarang (yang relevan)

| Bagian | Lokasi | Catatan |
|---|---|---|
| Header layar | `app/Views/undian/layar.php:53-65` | `.prize-image`, `.prize-eyebrow` (ronde · acara · kota), `.prize-title`, `.prize-count` ("N pemenang") |
| Teks status | `layar.php:67` `#stageStatus` + `layar.js` `setStatus()` | "Siap diundi", "Mengundi…", "Pemenang 1 dari 3", "Selamat kepada …" |
| Hitung mundur | `layar.js` `countdown()`, CSS `.countdown` di `undian-layar.css:45` | angka di atas layar tanpa penggelap |
| Kartu | `scene3d.js` `createCard()` | 4 mesh per kartu: `frame` (bingkai bercahaya + GlowLayer), `front` (placeholder "?"), `reel` (atlas nama yang di-scroll lewat UV = efek gulungan slot), `back` (pemenang, dibuka dengan **flip** `rotation.y = π`) |
| Gaya kartu | `drawCardBase()` | gradien + kilap kaca separuh atas + border emas; `drawBadge()` = nomor slot/urutan di kiri |
| Gerak kartu | `introCards()`, `tick()` | masuk dengan rotasi X; goyang (`wobble`) saat berputar; naik-turun z setelah terbuka |
| Teks kedua | `layar.js` `fetchWinners()` | format `nama` → kupon kecil di bawah nama |
| Ukuran kotak | `UndianStage.bestGrid()` + opsi `layout.boxAspect`, `layout.gridCols` | hanya **rasio** kotak & jumlah kolom; lebar/tinggi/jarak tidak bisa diatur (jarak = 1,8% sisi pendek) |
| Suara | `layar.js` `startTicks()`/`stopTicks()` | tick berulang 140 ms **baru berhenti di `finish()`** — tetap berbunyi selama kartu dibuka satu per satu; suara `start` tidak pernah di-stop |
| Buka pemenang | `revealOne()` (S), `revealAll()` (A) | server menentukan semua pemenang pada stop pertama (`mode=one`), layar membuka satu per satu tiap tombol |
| Latar | `scene3d.js` `buildBackground()` | gradien dari palet tema (DynamicTexture), tanpa gambar. Kolom `hadiah.bg_image_url` ("Background Layar" di form hadiah) **sudah ada & bisa diunggah tetapi tidak dipakai layar** |
| Sinar panggung | `buildBackground()` | 6–9 trapesium gradien dari titik di atas panggung (`y = -8%`, tak terlihat), tanpa kepala lampu |
| Perayaan | `celebrate()` | confetti jatuh dari atas (SPS, ≤ 900 keping) + 10 kembang api acak di 12–47% tinggi |
| Tema | `tema.js` `TEMA` (6 palet), opsi `scene.theme`, pilihan di `_opsi_tampilan.php` | palet dipakai latar, kartu, sinar, confetti |
| Pratinjau | `?preview=1` / `Preset::pratinjau` | demo otomatis di iframe; **tidak** bisa dimainkan operator, tanpa server |
| Kode eksternal | `peserta.external_code` | dibuat otomatis (`PesertaModel::kodeEksternal()`, import), tampil di daftar/edit peserta, export peserta/pemenang/pra-pemenang, format tampil `external` |
| Batal pemenang | `Pemenang::batalkan`, `bulkAction` | soft-delete `dibatalkan = 1`; tidak ada aksi hapus |
| Uji layar | `app/Views/acara/uji_layar.php:41` | baris "Lingkaran harus bulat sempurna & 4 kotak merah tepat di sudut. Tekan F = fullscreen." |

---

## 3. Alur layar baru (R-16)

```
 ┌───────────┐  Spasi   ┌──────────────┐  Spasi   ┌────────────┐        ┌──────────┐
 │ 1. INTRO  │ ───────▶ │ 2. SIAP      │ ───────▶ │ 3. HITUNG  │ ─────▶ │ 4. ACAK  │
 │ gambar &  │          │ foto+judul   │ (POST    │ MUNDUR     │        │ teks nama│
 │ nama      │          │ kiri atas,   │  /start) │ latar gelap│        │ berganti │
 │ hadiah    │          │ kotak kosong │          │ + blur,    │        │ di kotak │
 │ besar di  │          │ + "?" 3D     │          │ 3 · 2 · 1  │        │ yang diam│
 │ tengah    │          └──────────────┘          └────────────┘        └────┬─────┘
 └───────────┘                                                              │
        S = stop 1 · O = otomatis 1-1 · A = buka semua · Esc = batal (sebelum stop pertama)
                                                                            ▼
                                             ┌──────────────────────────────────────┐
                                             │ 5. BUKA → 6. RAYAKAN                 │
                                             │ teks berhenti di nama pemenang       │
                                             │ (efek pada teks), lalu confetti &    │
                                             │ kembang api dari 4 sisi              │
                                             └──────────────────────────────────────┘
```

| Tahap | Panggung | Operator | Server |
|---|---|---|---|
| 1 Intro | latar + sinar; **gambar hadiah besar di tengah**, nama hadiah besar di bawahnya; muncul dengan fade/scale halus | `Spasi`/▶ "Tampilkan kotak" | — |
| 2 Siap | gambar & judul **bergeser (GSAP) ke kiri atas**; kotak nama kosong muncul (fade, tanpa rotasi) berisi **"?" 3D** beranimasi | `Spasi`/▶ "Mulai" | — |
| 3 Hitung mundur | lapisan **hitam ±70% + `backdrop-filter: blur`** menutup seluruh panggung; hanya angka 3-2-1 yang terang | — | `POST /undian/start` dikirim **di awal** tahap ini (lock + sampel nama); bila gagal, kembali ke tahap 2 dengan toast |
| 4 Acak | lapisan gelap memudar; teks di semua kotak **berganti nama** cepat; suara tick | `S` stop 1 · `O` otomatis · `A` semua · `Esc` batal | — |
| 5 Buka | per kotak: pergantian nama berhenti **di frame yang sama** dengan suara tick berhenti; nama pemenang tampil dengan efek teks | lanjut `S` / otomatis | `POST /undian/stop` sekali (tetap — server menentukan semua pemenang, aturan domain 1) |
| 6 Rayakan | confetti & kembang api 4 sisi, fanfare | `R` undi lagi (bila sisa kuota) | — |

Catatan:
- Bila `countdown` dimatikan di preset, tahap 3 dilewati (start langsung ke acak).
- Opsi preset `animation.intro` (bawaan **aktif**) — bila mati, layar langsung mulai di tahap 2.
- Tombol "Undi lagi" kembali ke tahap 2 (bukan intro) karena hadiahnya sama.
- Mode pratinjau iframe (Persiapan/Preset) memutar tahap 1→6 otomatis seperti `runDemo()` sekarang.

---

## 4. Rincian butir

### PR R-A — Data & admin

#### R-01 Hapus pemenang yang dibatalkan
- **Sekarang:** pembatalan = soft-delete; baris tetap ada selamanya (daftar & statistik "Dibatalkan").
- **Rencana:**
  - Route `POST pemenang/hapus/(:num)` → `Pemenang::hapus($id)`: hanya baris `dibatalkan = 1` di acara
    aktif (`filter_acara`); pemenang aktif ditolak dengan pesan "Batalkan dulu sebelum menghapus".
  - `bulkAction` menerima `action = hapus` (yang belum dibatalkan dilewati & dilaporkan, pola sama dengan
    `batalkan`), tetap 3 query (O-02).
  - Tombol hapus (ikon `fa-trash`, `konfirmasi(..., { bahaya: true })`) di baris berstatus *Dibatalkan*;
    tombol "Hapus" di bar aksi massal; tombol "Hapus semua yang dibatalkan" (sesuai filter aktif) di header.
  - Audit `HAPUS_PEMENANG_BATAL` / `BULK_HAPUS_PEMENANG_BATAL` berisi salinan baris (peserta, hadiah, ronde,
    alasan batal, waktu) — jejak tetap ada di `audit_log` walau barisnya hilang.
- **Dampak:** kuota & eligibility tidak berubah (keduanya sudah memakai `dibatalkan = 0`). `urutan_ke`
  pemenang baru memakai `MAX(urutan_ke)` — setelah penghapusan nomor bisa dipakai ulang; tidak masalah
  karena nomor urut tidak lagi tampil di layar (R-07), export diurutkan `created_at`.
- **Test:** hapus pemenang aktif ditolak, hapus batal berhasil + audit, isolasi acara, bulk campuran.

#### R-02 Hapus kode eksternal peserta
- **Rencana:** kolom "External Code" dihapus dari `peserta/index`, `peserta/edit`, export peserta,
  pemenang & pra-pemenang; pencarian peserta tidak lagi `orLike('external_code')`;
  `PesertaModel` & `ImportPesertaService` berhenti membuat kode; `DemoSeeder` tanpa kode.
- Format tampil `external` dihapus dari `OPSI_UI`, `_opsi_tampilan.php`, `preset/index.php`;
  `UndianService::tokenTampilan()` memperlakukan `external` lama sebagai `nama` (preset lama tetap jalan).
- **Kolom DB `peserta.external_code` dibiarkan** (nullable, index ada) — dihapus nanti bersama
  pembersihan D-02 setelah backup, agar `update.bat` tidak merusak data lama. *(Lihat K-21.)*
- **Test:** `PesertaCrudTest`, `PresetConfigTest` (nilai `external` ditolak), import tanpa kode.

#### R-03 Uji layar
- Hapus baris *"Lingkaran harus bulat sempurna & 4 kotak merah tepat di sudut. Tekan F = fullscreen."*
  di `acara/uji_layar.php:41`; komentar `Acara::ujiLayar` disesuaikan.
- Lingkaran & kotak sudut kalibrasi **tetap ada** (alatnya), hanya keterangannya yang hilang.
  Pintasan `F` ikut dihapus *(lihat K-22)*; operator memakai F11 browser.

### PR R-B — Tampilan dasar layar

#### R-04 · R-05 · R-06 Bersihkan teks di panggung
- Hapus `.prize-count` (+ CSS `.count-num/.count-label`) dan `.prize-eyebrow` dari `layar.php`.
- Hapus `#stageStatus` dari panggung. Pesan status pindah ke **panel operator** (`.op-info`, layar
  laptop saja) — operator tetap tahu "Pemenang 2 dari 5", penonton tidak melihatnya.
- `<title>` halaman tetap "Hadiah — Acara" (tidak tampil di videotron).

#### R-07 Tanpa nomor
- Hapus `drawBadge()` dari placeholder & kotak pemenang; teks nama memakai **lebar penuh** kotak.
- Teks kedua (kupon kecil di bawah nama) dihapus. Format tampil tinggal: `nama` (bawaan), `kupon`,
  `both` (= "Nama (kupon)" dalam satu baris) — tetap satu baris teks.

#### R-08 Kotak polos
Kotak menjadi **satu bidang datar statis** — tidak ada:
`frame`/`frameMat` + GlowLayer pada kotak, gradien & kilap kaca `drawCardBase()`, border emas,
`introCards()` (rotasi X), `wobble` saat berputar, naik-turun z setelah terbuka, `node.scaling` elastis.

Isi kotak = latar (R-12) dengan sudut membulat kecil (radius bisa 0) + bayangan lembut opsional.
GlowLayer tetap dipakai untuk partikel/efek teks, bukan kotak.

#### R-09 Acak = teks berganti, kotak diam
- **Sekarang:** muka `reel` men-*scroll* atlas nama secara kontinu (efek gulungan mesin slot) + kartu goyang.
- **Rencana:** setiap kotak punya 2 mesh terpisah: `box` (latar, diam) dan `label` (teks, transparan).
  Saat acak, `label` memakai atlas nama tetapi UV **melompat per baris** (diskret, mis. tiap 60–90 ms,
  interval acak per kotak agar tidak serempak) — yang terlihat adalah nama yang **berganti di tempat**,
  bukan bergulir. Atlas berisi teks saja (latar transparan), jadi latar kotak tidak ikut berubah.
- Biaya GPU tetap rendah (hanya update 8 nilai UV per kotak per lompatan; tidak menggambar ulang canvas).
- Efek pada teks saat acak (opsional, ringan): sedikit blur gerak/opacity 85% agar terasa "mengacak".

> **Alternatif yang ditimbang:** memindahkan kotak ke DOM/HTML di atas canvas (teks lebih tajam,
> gambar latar via CSS). Ditolak karena confetti/kembang api harus tampil **di depan** kotak — dengan
> kotak di DOM perlu canvas WebGL kedua di atasnya. Kotak tetap di Babylon.

#### R-10 Tanpa flip, efek di teks
- Mesh `back` & animasi `rotation.y = π` dihapus. Buka pemenang = pada **frame yang sama**: lompatan UV
  berhenti, `label` diganti tekstur nama pemenang, lalu efek **pada teks saja** (GSAP pada `label`):
  - *punch*: skala teks 1,35 → 1 (`back.out`), opacity 0 → 1, 0,45 s;
  - kilau: sapuan cahaya (shine) melintasi teks + glow teks sesaat (GlowLayer hanya untuk `label`);
  - warna teks berubah dari warna acak ke warna pemenang (mis. hitam → emas tua; di latar gambar, putih → emas).
- Partikel `burst()` kecil dari tengah teks tetap ada (bisa dimatikan lewat efek `none`).
- Pilihan efek teks di preset (`animation.textEffect`: `punch` bawaan, `shine`, `fade`) *(lihat K-23)*.

#### R-11 Ukuran & jarak kotak bisa diatur
- Opsi baru di preset (unit **panggung**, aturan domain 5 — bukan piksel layar):

  | Kunci | Arti | Rentang | Bawaan |
  |---|---|---|---|
  | `layout.sizeMode` | `auto` (seperti sekarang, `bestGrid`) / `manual` | — | `auto` |
  | `layout.boxW` | lebar kotak | 120 – 2400 | 600 |
  | `layout.boxH` | tinggi kotak | 40 – 600 | 140 |
  | `layout.gapX` | jarak antar kotak mendatar | 0 – 200 | 24 |
  | `layout.gapY` | jarak antar kotak menurun | 0 – 200 | 24 |
  | `layout.gridCols` | kolom (0 = otomatis) | 0 – 12 | 0 |

  Unit panggung = sisi pendek layar 1080 (lihat `AcaraModel::BASE_SHORT_SIDE`), jadi angka yang sama
  memberi hasil yang sama di layar berapa pun ukurannya selama rasionya sama.
- Mode `auto` memakai `gapX/gapY` juga (sekarang jarak tetap 1,8%).
- Mode `manual`: kolom = `gridCols` atau sebanyak yang muat; bila grid melebihi area, seluruh grid
  **diperkecil proporsional** agar muat dan kontrol menampilkan peringatan "kotak diperkecil 82% agar muat".
- Kontrol di `_opsi_tampilan.php`: radio Otomatis/Manual, slider + angka untuk lebar, tinggi, jarak X/Y;
  pratinjau iframe ter-update langsung (`postMessage`, sudah ada). Slider "Bentuk kartu" (`boxAspect`)
  hanya untuk mode otomatis.
- `UndianStage.bestGrid()` menerima `gapX/gapY`; fungsi baru `manualGrid()`; unit test di
  `tests/unit` tidak ada untuk JS → logika dijaga dengan pratinjau + UAT, dan `PresetConfigTest`
  untuk rentang nilai di server.

#### R-12 Latar kotak: putih polos atau gambar
- Opsi `box.bgType`: `polos` (bawaan) / `gambar`; `box.bgColor` (bawaan `#ffffff`);
  `box.bgImage` (path relatif `uploads/kotak/...`); `box.textColor` (bawaan `#111827`) &
  `box.winnerColor` (bawaan `#b45309`) — warna teks perlu diatur karena gambar bisa gelap.
- Unggah lewat **`UploadService`** (aturan domain 7) dengan profil baru `kotak`
  (`folder => 'kotak'`, maks. 5 MB, maks. 4000 px, tidak diperkecil di bawah 1600 px lebar).
  Endpoint `POST preset/upload-kotak` (mengembalikan path relatif) dipakai form Preset & Persiapan;
  `rapikanConfig()` hanya menerima `box.bgImage` yang diawali `uploads/kotak/` dan berkasnya ada.
- Gambar digambar `cover` (dipotong tengah) ke tekstur kotak, jadi tetap pas walau ukuran kotak diubah.
  Ukuran yang disarankan ditampilkan di kontrol: **rasio sama dengan kotak**, mis. kotak 600×140 →
  unggah ≥ 1200×280 px (2× agar tajam di layar 4K).
- `UploadService::KOLOM_DB` tidak berubah (path ada di JSON config preset); hapus berkas lama saat
  preset diganti gambarnya / dihapus.

#### R-13 Tema warna dihapus
- Pilihan tema di `_opsi_tampilan.php` & `opsi-tampilan.js` dihapus; `scene.theme` keluar dari `OPSI_UI`;
  swatch warna tema di kartu `preset/index.php` diganti ringkasan (latar kotak, ukuran kotak).
- `tema.js` disederhanakan: satu palet efek bawaan (sinar putih-hangat, confetti multiwarna, kembang api
  emas/putih/warna). Warna latar layar diganti gambar latar (R-20) dengan cadangan gradien gelap netral.
- Config preset lama yang punya `scene.theme` tetap terbaca (kunci diabaikan), tidak perlu migrasi.

#### R-14 Suara berhenti seketika
- Fungsi `hentikanSuaraPutaran()`: `clearInterval(tickTimer)` + `sounds.tick.stop()` + `sounds.start.stop()`.
  Dipanggil **di frame yang sama** dengan berhentinya pergantian nama (R-10), lalu `play('reveal')`.
- Mode satu per satu: setelah satu kotak berhenti, tick **berhenti** dan baru berbunyi lagi saat
  kotak lain masih mengacak setelah suara reveal selesai (±0,6 s) *(lihat K-24)*.
- Batal (`Esc`) & tutup tab juga memanggil fungsi yang sama.
- Bila suara reveal belum termuat, tick tetap berhenti (tidak menunggu berkas audio).

#### R-15 Hitung mundur latar gelap + blur
- `.countdown` mendapat lapisan `background: rgba(0,0,0,.72); backdrop-filter: blur(14px)`
  (didukung Chrome/Edge di atas canvas WebGL), muncul/hilang dengan fade 0,25 s.
- Angka 3-2-1 tetap animasi skala, glow putih-emas; tick per angka. Setelah "1" lapisan memudar dan
  tahap acak dimulai tanpa jeda.
- Babylon tetap merender di belakang (latar terlihat samar), jadi tidak ada lompatan visual.

### PR R-C — Alur layar baru

#### R-16 Tahapan intro → siap → hitung mundur → acak
Lihat §3. Implementasi di `layar.js`:
- State baru: `intro → siap → starting → countdown → spinning → drawing → revealing → done`.
- Header (gambar + judul) memakai dua posisi CSS (`.stage[data-tahap="intro"]` tengah besar,
  default kiri atas) dan dipindah dengan GSAP *Flip-like* (animasi `left/top/width` dalam unit panggung).
- Gambar hadiah intro diambil dari `hadiah.gambar_url` (sudah ada); bila tidak ada gambar, hanya nama.
- `Spasi`/`Enter` = maju satu tahap; tombol panel operator berubah label sesuai tahap
  ("Tampilkan kotak" → "Mulai" → "Stop 1").

#### R-17 Tanda tanya 3D di kotak kosong
- Di tahap 2, tiap `label` kotak berisi "?" besar yang **berputar pada sumbu Y** (kamera perspektif
  memberi kesan 3D), naik-turun pelan, glow lembut, fase acak per kotak. Hanya teks yang bergerak,
  kotak tetap diam (konsisten dengan R-08).
- Tanpa library baru (tidak memakai `CreateText` + font JSON + earcut) — cukup tekstur "?" pada bidang.
- Teks placeholder tetap bisa diganti di config (`typography.placeholderText`, mis. "?" atau "★").

#### R-18 Stop otomatis satu per satu
- Tombol & pintasan baru **`O` — Otomatis 1-1**: sekali tekan → `POST /undian/stop` (mode `one`), lalu
  layar membuka kotak satu per satu dengan jeda `animation.autoStopDelay` detik (bawaan 2, rentang 0,5–10).
- Preset `animation.stopMode`: `manual` (bawaan — perilaku sekarang, S per kotak), `otomatis`
  (tombol utama "Stop" langsung menjalankan otomatis 1-1), `semua` (buka semua sekaligus).
- Selama otomatis: `Spasi`/`P` = jeda/lanjut, `S` = buka satu berikutnya segera, `A` = sisanya sekaligus.
- Urutan buka: kiri-atas → kanan-bawah (urutan slot), sama seperti sekarang.
- Server tidak berubah: semua pemenang sudah tersimpan saat stop pertama (aturan domain 1); otomatis
  hanya mengatur jadwal tampil.

#### R-19 Preview / gladi undian (tidak tersimpan)
- **Tujuan:** operator bisa menjalankan seluruh alur di layar sebenarnya (intro → acak → stop → pemenang
  → perayaan) untuk gladi/cek tampilan, **tanpa** menyimpan pemenang, mengurangi kuota, atau
  mengunci acara.
- **Masuk:** tombol "Gladi (tidak disimpan)" di Persiapan Undian di samping "Mulai" →
  `GET undian/layar/{hadiah}/{ronde}?gladi=1`.
- **Server:** pemilihan pemenang di `UndianService::draw()` dipecah:
  - `pilihPemenang(array $hadiah, int $rondeId, int $slot): array` — pra-pemenang + Fisher–Yates
    (logika sama persis, **read-only**);
  - `draw()` memanggil `pilihPemenang()` lalu menyimpan seperti sekarang;
  - `gladi(int $acaraId, int $hadiahId, int $rondeId): array` memanggil `pilihPemenang()` dengan
    `slot = jumlah_default` (bukan sisa kuota, agar bisa gladi walau kuota penuh), **tanpa transaksi
    tulis, tanpa lock, tanpa sesi token**; mengembalikan sampel nama + pemenang.
  - Route `POST undian/gladi` → `Undian::gladi`. Audit `UNDIAN_GLADI` (siapa, hadiah, jumlah) — tanpa
    daftar nama pemenang agar tidak disangka hasil resmi.
- **Layar:** `CFG.gladi = true` → `start()`/`stop` memakai hasil `POST undian/gladi` (sekali di awal);
  panel operator berwarna jingga dengan label **"GLADI — hasil tidak disimpan"**; di panggung ada
  badge kecil "GLADI" di sudut (bisa disembunyikan `H` bersama panel?) *(lihat K-25)*;
  tombol "Undi lagi" mengulang gladi; `beforeunload` tidak memperingatkan.
- Nama asli muncul sebagai pemenang gladi. Bila tidak diinginkan, opsi "pakai nama contoh" memakai
  `DEMO_NAMES` *(lihat K-25)*.
- **Test:** `UndianServiceTest`: gladi tidak menambah baris `pemenang`/`preset_usage`, `sisa_kuota` &
  `undian_lock` tidak berubah, pra-pemenang tetap muncul di hasil gladi; `AlurAdminTest`: route gladi
  butuh login + CSRF.

### PR R-D — Visual panggung

#### R-20 Gambar latar layar undian
- **Tingkat:** latar disimpan **per acara** (karena mengikuti ukuran videotron acara) dengan
  **penimpaan per hadiah** memakai kolom yang sudah ada `hadiah.bg_image_url` (sekarang terunggah tetapi
  tidak dipakai). Urutan: latar hadiah → latar acara → gradien gelap bawaan.
- Migrasi `2026-10-xx-000005_AcaraLatarLayar`: kolom `acara.bg_layar_url VARCHAR(1024) NULL`
  (idempoten, pola migrasi 1–4); tambahkan ke `UploadService::KOLOM_DB['acara']` agar ikut
  `relatifkanDatabase()`.
- Unggah di form **Acara** (bagian "Layar") lewat `UploadService` profil baru `latar`
  (`folder => 'latar'`, maks. 50 MB, maks. 16384 px). Profil `latar` **tidak memperkecil** di bawah
  resolusi target acara (profil `hadiah_bg` sekarang memperkecil ke 1920 px — terlalu kecil untuk
  videotron 3:1 / 4K) → `UploadService::simpan()` menerima lebar target opsional.
- Layar: latar digambar sebagai tekstur pada bidang `bg` di `buildBackground()` (menggantikan gradien),
  mode `cover` (dipotong tengah bila rasio sedikit berbeda), opsi penggelap `scene.bgDim` 0–80%
  (bawaan 30%) agar teks & sinar tetap kontras. Tekstur dimuat sebelum `boot()` selesai (offline,
  file lokal) — bila gagal dimuat, kembali ke gradien.
- Pratinjau di form acara & Persiapan memakai gambar yang sama.

#### R-21 Ukuran gambar yang disarankan
Di samping setiap unggahan latar ditampilkan **ukuran yang disarankan** dari spesifikasi layar acara,
dan unggahan **divalidasi rasionya**:

- Bila acara punya resolusi piksel (`layar_lebar_px × layar_tinggi_px`, atau dihitung dari ukuran
  fisik ÷ pixel pitch) → saran = **tepat resolusi itu**, mis. videotron 8×3 m P3.91 → **2046 × 767 px**.
- Bila tidak, saran dari rasio (sisi pendek 1080, ×2 untuk tajam):

  | Rasio | Minimal (px) | Disarankan (px) |
  |---|---|---|
  | 16:9 | 1920 × 1080 | 3840 × 2160 |
  | 16:10 | 1728 × 1080 | 1920 × 1200 / 3840 × 2400 |
  | 4:3 | 1440 × 1080 | 2880 × 2160 |
  | 21:9 | 2520 × 1080 | 5040 × 2160 |
  | 2:1 | 2160 × 1080 | 4320 × 2160 |
  | 3:1 | 3240 × 1080 | 6480 × 2160 |
  | 32:9 | 3840 × 1080 | 7680 × 2160 |
  | 4:1 | 4320 × 1080 | 8640 × 2160 |
  | 1:1 | 1080 × 1080 | 2160 × 2160 |
  | 9:16 | 1080 × 1920 | 2160 × 3840 |

- Validasi di server (`UploadService` aturan baru `rasio_layar`): rasio gambar menyimpang **> 3 %**
  dari rasio acara → **ditolak** dengan pesan "Gambar 1920×1080 (16:9) tidak cocok untuk layar 3:1.
  Gunakan 3240×1080 px atau lebih besar." Resolusi di bawah minimal → **diterima dengan peringatan**
  (gambar akan tampak buram). Validasi yang sama di browser (sebelum unggah) untuk umpan balik cepat.
- Teks bantuan menyebut format (JPG/PNG), ukuran berkas maks., dan tips: "area aman 4% di tepi
  (safe area) jangan berisi teks penting".
- Rasio acara diubah setelah latar diunggah → halaman acara menampilkan peringatan "latar tidak cocok
  dengan rasio baru".
- Latar per hadiah (form hadiah) mendapat keterangan & validasi yang sama berdasarkan acara aktif.
- Kotak nama (R-12) dan gambar hadiah juga diberi saran ukuran.

#### R-22 Sinar panggung realistis
- **Sekarang:** trapesium gradien bertitik asal di luar panggung, tidak ada kepala lampu → terlihat
  seperti tempelan.
- **Rencana:**
  - **Kepala lampu** (tekstur moving-head/par: rumah lampu gelap + lensa terang + lens flare) dipasang di
    tepi **paling atas**, ±35–45% badannya **terpotong** tepi panggung, sehingga terasa lampu rig di luar
    bingkai.
  - **Berkas cahaya** berawal dari lensa: kerucut dengan tepi lembut (falloff Gaussian melintang +
    memudar sepanjang berkas), inti lebih terang, additive, alfa rendah; sedikit noise/debu
    (partikel kecil melayang di dalam berkas) untuk kesan kabut panggung.
  - Gerak sapuan pelan & tidak serempak (fase acak, kecepatan berbeda), sesekali berkedip/intensitas
    berdenyut halus; saat perayaan sinar menyapu lebih cepat dan berganti warna.
  - Jumlah lampu dari lebar panggung (16:9 → 5–6, 3:1 → 9–10); warna putih-hangat bawaan + aksen.
  - Sinar tetap di **belakang kotak** (z) agar tidak menutupi nama.
- Tekstur kepala lampu & berkas digambar prosedural (canvas) atau PNG lokal di
  `public/assets/img/undian/` — tanpa unduhan eksternal (aturan domain 4).

#### R-23 Kembang api & confetti lebih banyak, 4 sisi
- **Confetti:**
  - hujan dari **atas** (sekarang) + **meriam confetti dari sudut kiri-bawah & kanan-bawah** menembak ke
    atas-tengah + semburan dari **sisi kiri & kanan** + semburan dari **bawah tengah**;
  - 2–3 gelombang (0 s, 1,2 s, 2,5 s), jumlah keping total sampai ±2.500 (SPS, dibatasi intensitas &
    ukuran panggung agar laptop operator tetap 60 fps);
  - bentuk campuran (persegi panjang, pita panjang berputar, lingkaran kecil), gravitasi & hambatan udara.
- **Kembang api:** 18–24 ledakan (sekarang 10) tersebar kiri/kanan/atas, beberapa ledakan ganda
  (*crossette*), ekor roket naik dari bawah sebelum meledak, sparkle sisa yang berkelip.
- Satu kali buka satu kotak (mode 1-1) = semburan kecil dari kiri & kanan; perayaan penuh setelah
  kotak terakhir.
- Slider intensitas yang ada mengatur jumlah; uji performa di 3:1 (3240×1080) & 4K: target ≥ 50 fps
  di laptop operator (Intel Iris Xe / setara).

---

## 5. Perubahan config preset (`PresetModel::OPSI_UI`)

| Kunci | Status | Nilai |
|---|---|---|
| `scene.theme` | **dihapus** (R-13) | — |
| `typography.displayFormat` | diubah (R-02) | `nama`, `kupon`, `both` (tanpa `external`) |
| `layout.sizeMode` | baru (R-11) | `auto`, `manual` |
| `layout.boxW` / `layout.boxH` | baru (R-11) | `int:120:2400` / `int:40:600` |
| `layout.gapX` / `layout.gapY` | baru (R-11) | `int:0:200` |
| `layout.gridCols` | diubah | `int:0:12` (0 = otomatis; `layout.autoGrid` digabung ke sini) |
| `box.bgType` | baru (R-12) | `polos`, `gambar` |
| `box.bgColor`, `box.textColor`, `box.winnerColor` | baru (R-12) | warna hex `#rrggbb` (jenis aturan baru `hex`) |
| `box.bgImage` | baru (R-12) | path `uploads/kotak/...` (jenis aturan baru `upload:kotak`) |
| `animation.intro` | baru (R-16) | bool |
| `animation.stopMode` | baru (R-18) | `manual`, `otomatis`, `semua` |
| `animation.autoStopDelay` | baru (R-18) | `float:0.5:10` |
| `animation.textEffect` | baru (R-10) | `punch`, `shine`, `fade` |
| `scene.bgDim` | baru (R-20) | `int:0:80` |

`rapikanConfig()` mendapat jenis aturan `hex` dan `upload:<folder>`; `OPSI_UI` sudah memakai grup
2 tingkat (`grup.kunci`), grup baru `box` cukup ditambahkan. `PresetConfigTest` diperluas.

---

## 6. Berkas yang disentuh (perkiraan)

| PR | Berkas |
|---|---|
| R-A | `app/Controllers/Pemenang.php`, `app/Views/pemenang/index.php`, `app/Config/Routes.php`, `app/Controllers/Peserta.php`, `app/Views/peserta/{index,edit}.php`, `app/Models/PesertaModel.php`, `app/Services/ImportPesertaService.php`, `app/Controllers/{Pemenang,PraPemenang}.php` (export), `app/Database/Seeds/DemoSeeder.php`, `app/Services/UndianService.php` (`tokenTampilan`), `app/Views/acara/uji_layar.php`, test terkait |
| R-B | `public/assets/js/undian/{scene3d,layar,tema,opsi-tampilan,stage}.js`, `app/Views/undian/{layar,_opsi_tampilan}.php`, `public/assets/css/undian-layar.css`, `app/Models/PresetModel.php`, `app/Controllers/Preset.php` (upload kotak), `app/Services/UploadService.php` (profil `kotak`), `app/Views/preset/index.php`, `admin.css` (build) |
| R-C | `public/assets/js/undian/{layar,scene3d,persiapan}.js`, `app/Views/undian/{layar,persiapan}.php`, `app/Services/UndianService.php` (`pilihPemenang`, `gladi`), `app/Controllers/Undian.php`, `app/Config/Routes.php`, test terkait |
| R-D | migrasi `…000005_AcaraLatarLayar`, `app/Models/AcaraModel.php` (`allowedFields`, `ukuranLatarDisarankan()`), `app/Controllers/{Acara,Hadiah}.php`, `app/Views/acara/form.php`, `app/Views/hadiah/{tambah,edit}.php`, `app/Services/UploadService.php` (profil `latar`, aturan `rasio_layar`), `public/assets/js/undian/scene3d.js`, aset `public/assets/img/undian/` |

Setiap PR: centang butir di `PROGRESS.md`, baris *Riwayat*, `CHANGELOG.md` (*Belum dirilis*), dan
bagian *Status* di `CLAUDE.md` bila aturan/arsitektur berubah (mis. aturan "kotak polos, efek di teks",
latar per acara).

---

## 7. Pengujian & kriteria selesai

- **Otomatis:** `vendor/bin/phpunit` lengkap dengan MySQL (R-01 hapus, R-02 import/form, R-19 gladi
  tidak menulis, R-20 migrasi idempoten & upload rasio, `rapikanConfig` nilai baru/lama), `composer cs`,
  `php -l`, `npm run build` (aset sama dengan commit).
- **Manual di browser** (1440 px & 390 px untuk panel admin; layar undian di 16:9, 3:1, 9:16):
  1. Alur penuh intro → siap → 3-2-1 (latar gelap blur) → acak (kotak diam, teks berganti) → stop 1,
     otomatis 1-1, buka semua → perayaan 4 sisi.
  2. Suara tick berhenti pada frame yang sama dengan berhentinya nama (rekam layar + audio, cek
     selisih < 50 ms).
  3. Tidak ada nomor, jumlah pemenang, ronde/acara/kota, maupun teks status di panggung.
  4. Ukuran & jarak kotak manual, latar kotak putih & gambar, pratinjau ter-update langsung.
  5. Gladi: pemenang tampil, `pemenang`/kuota/lock tidak berubah, label "GLADI" di panel.
  6. Latar per acara & per hadiah, unggahan rasio salah ditolak dengan saran ukuran.
  7. Tanpa request eksternal & tanpa error JS; ≥ 50 fps saat perayaan di laptop operator.
- **UAT di Laragon** bersama Tahap 8: satu acara penuh memakai alur baru di videotron sebenarnya.

---

## 8. Keputusan yang perlu dikonfirmasi pengguna

Usulan bawaan dipakai bila tidak ada jawaban lain; nomor melanjutkan K-01…K-18.
**Semua usulan di bawah disetujui pengguna saat UAT 2026-10-09.**

| ID | Pertanyaan | Usulan |
|---|---|---|
| K-19 | Latar layar disimpan di mana? | **Per acara**, ditimpa latar per hadiah bila ada (kolom `hadiah.bg_image_url` sudah ada) |
| K-20 | Hapus pemenang batal = hapus permanen atau arsip? | **Hapus permanen**, salinan data disimpan di `audit_log` |
| K-21 | Kolom DB `peserta.external_code` dihapus sekarang? | **Belum** — disembunyikan & tidak diisi; dihapus bersama D-02 setelah backup |
| K-22 | Uji layar: tombol `F` ikut dihapus atau hanya teksnya? | **Keduanya dihapus**; fullscreen lewat F11 browser |
| K-23 | Efek teks pemenang bawaan | **`punch`** (teks membesar lalu mengecil ke ukuran normal + kilau singkat) |
| K-24 | Mode 1-1: tick berbunyi lagi untuk kotak yang masih mengacak? | **Ya**, setelah suara reveal (±0,6 s); bisa dimatikan |
| K-25 | Gladi: nama peserta asli atau nama contoh? Badge "GLADI" di panggung? | **Nama asli** (gladi realistis), badge kecil di sudut panggung **aktif** (agar penonton tidak mengira hasil resmi bila layar sudah tersambung) |
| K-26 | Kotak nama: sudut membulat atau persegi? | **Membulat kecil** (radius 12 unit panggung), bisa 0 lewat preset |
| K-27 | Mode pratinjau iframe di Persiapan/Preset juga memutar intro? | **Ya** (demo memutar seluruh tahap), agar operator melihat hasil akhirnya |
