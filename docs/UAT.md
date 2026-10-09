# Daftar periksa UAT — Sistem Undian di Laragon

Untuk **Tahap 1** (uji nyata di Laragon) dan **Tahap 8** (UAT) di [`PROGRESS.md`](../PROGRESS.md). Dijalankan di laptop operator
(Windows + Laragon, PHP 8.3, MySQL 8.4) yang tersambung ke layar acara. Langkah teknis rinci: [Dokumen 3](perombakan/03-DEPLOY-LARAGON.md).

Cara pakai: kerjakan berurutan, isi kolom **OK?** (✔ / ✘) dan **Catatan** (apa yang terlihat, pesan galat, screenshot).
Setiap ✘ → laporkan nomor langkahnya. Bila semua ✔, centang butir Tahap 1 & 8 di `PROGRESS.md`.

| Tanggal uji | Laptop / CPU / GPU | Browser (versi) | Layar acara (resolusi, rasio) | Penguji |
|---|---|---|---|---|
| | | | | |

> **Hasil UAT 2026-10-09: LULUS** — pengguna melaporkan semua pemeriksaan bagian A–J OK, dan semua keputusan
> K-19…K-27 di bagian K disetujui. Tahap 1 & 8 di `PROGRESS.md` ditutup. Tabel di bawah tetap dipakai untuk UAT
> berikutnya (mis. sebelum acara besar atau setelah pembaruan).
>
> **UAT ulang 2026-10-09 setelah `update.bat` (PR #22, migrasi 000013): LULUS** — bagian A–J semua OK.

---

## A. Instalasi bersih (Tahap 1)

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| A1 | Laragon: Nginx aktif, Apache mati, PHP 8.3, ekstensi `intl mbstring gd mysqli fileinfo zip curl openssl` (Dok. 3 §1) | Start All tanpa galat | | |
| A2 | Terminal Laragon: `git clone …` lalu `deploy\laragon\install.bat --demo` | Selesai tanpa `[GAGAL]`; diminta username & password admin | | |
| A3 | Nginx → Reload, buka `http://undian.test/login` | Halaman login tampil, tanpa request ke internet (matikan Wi-Fi untuk memastikan) | | |
| A4 | Login dengan admin yang dibuat | Masuk dashboard; data contoh (250 peserta, 4 hadiah, 2 ronde) ada | | |
| A5 | 5× login dengan password salah | Percobaan ke-6 ditolak sementara (kunci 10 menit; buka: `php spark cache:clear`) | | |
| A6 | `chrome://gpu` | WebGL2: *Hardware accelerated* | | |

## B. Update dari versi lama (Tahap 1)

Pakai salinan database server lama (jangan database produksi asli).

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| B1 | Import dump lama ke `rucika_undian` (Dok. 3 §4) lalu `deploy\laragon\update.bat` | Backup dibuat di `writable\backups\` **sebelum** migrasi; migrasi selesai | | |
| B2 | Cek data lama | Semua data masuk "Acara Utama"; gambar hadiah lama tampil | | |
| B3 | Cek tabel lama | `animation_presets`, `background_presets`, `sound_effects`, `undian_presets`, view `v_winner_statistics` sudah tidak ada; isi yang tidak kosong tersimpan di `writable\backups\d02-tabel-lama-*.json` | | |
| B4 | Jalankan `update.bat` sekali lagi | Tidak ada galat (migrasi idempoten) | | |

## C. Acara, layar & latar

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| C1 | Acara → edit: kota, venue, tanggal, spesifikasi layar (videotron: resolusi input atau ukuran fisik + pitch) | Rasio & "ukuran latar disarankan" sesuai layar | | |
| C2 | Unggah latar dengan rasio **salah** (mis. 1920×1080 untuk layar 3:1) | Ditolak dengan pesan berisi ukuran yang disarankan | | |
| C3 | Unggah latar dengan rasio benar | Tersimpan, pratinjau dengan garis area aman tampil | | |
| C4 | Acara → **Uji layar** di videotron, layar penuh **F11** | Lingkaran bulat, 4 kotak merah tepat di sudut, margin aman terlihat | | |

## D. Data peserta, hadiah, ronde, pra-pemenang

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| D1 | Import peserta dari berkas acara sebenarnya (XLSX/XLS/CSV) | Jumlah sesuai; baris bermasalah dilaporkan per baris | | |
| D2 | Import template lama yang masih punya kolom "Kode Eksternal" | Tetap berhasil (kolom itu diabaikan) | | |
| D3 | Export peserta lalu import ulang berkas itu ke acara uji | Berhasil; kupon kembar ditolak | | |
| D4 | Hadiah: tambah dengan gambar + latar per hadiah (rasio dicek) + preset tampilan | Tersimpan, tampil di daftar | | |
| D5 | Ronde: tambah, buka/tutup | Status berubah | | |
| D6 | Pra-pemenang: tambah, lalu tambah peserta yang sama lagi untuk hadiah & ronde yang sama | Kedua kali ditolak dengan pesan rapi | | |

## E. Preset tampilan & gladi

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| E1 | Preset → atur ukuran/jarak kotak (manual), latar kotak gambar, efek teks, "Redupkan latar", stop otomatis | Pratinjau berubah langsung | | |
| E2 | Persiapan Undian → pilih hadiah & ronde → **Gladi (hasil tidak disimpan)** di videotron | Badge "GLADI"; alur penuh berjalan; menu Pemenang **tidak** bertambah | | |

## F. Undian di layar acara (Tahap 8)

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| F1 | Persiapan → **Buka di jendela baru** → geser ke videotron → **F** | Layar penuh, intro: gambar & nama hadiah besar; lampu panggung di tepi atas; latar acara/hadiah tampil | | |
| F2 | `Spasi` | Judul ke kiri atas, kotak kosong berisi "?" | | |
| F3 | `Spasi` | Hitung mundur 3-2-1 dengan latar gelap & blur, lalu nama berganti di dalam kotak yang diam | | |
| F4 | `S` lalu `O` | `S` membuka 1 kotak; `O` membuka sisanya satu per satu berjeda; suara putaran berhenti tepat saat nama berhenti | | |
| F5 | Perayaan | Confetti dari atas, sudut bawah, kiri-kanan, bawah; kembang api; **tidak patah-patah** | | |
| F6 | Setelah perayaan: buka konsol (F12) → ketik `undianScene.statFps` | `rata` ≥ 50 (catat `min`/`rata`/`faktor`) | | |
| F7 | `R` (bila kuota tersisa) lalu `A` | Undi lagi untuk slot tersisa; `A` membuka semua | | |
| F8 | Panel: `H` sembunyikan / tampilkan, `M` suara | Berfungsi | | |
| F9 | Ulangi F1–F5 untuk hadiah dengan banyak pemenang (mis. 50–100) | Nama tetap terbaca, layar tidak tersendat | | |
| F10 | Biarkan layar undian terbuka > 30 menit di tahap siap, lalu `Spasi` | Undian tetap berjalan (sesi dijaga hidup) | | |

## G. Layar publik (layar kedua)

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| G1 | Persiapan → Layar publik → **Aktifkan** → **Salin** URL | URL `/tayang/<token>` tersalin | | |
| G2 | Buka URL di monitor kedua laptop yang sama, lalu undi | Mengikuti: menunggu → mengundi → pemenang (hanya yang sudah dibuka operator) | | |
| G3 | Buka dari laptop/HP lain di jaringan (Dok. 3 §7.5: hosts **atau** IP di `server_name`, firewall port 80) | Tampil & mengikuti undian | | |
| G4 | Cabut kabel jaringan perangkat kedua sebentar | Tanda "Koneksi terputus — mencoba lagi…", pulih sendiri | | |
| G5 | **Buat ulang token** | URL lama → 404; URL baru jalan | | |

## H. Batal, undi ulang, hapus

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| H1 | Pemenang → batalkan satu pemenang (isi alasan) | Status "Dibatalkan" | | |
| H2 | Buka lagi layar hadiah yang sama → undi | Hanya slot kosong yang diundi | | |
| H3 | Hapus pemenang berstatus dibatalkan (satuan / "Hapus yang dibatalkan") | Terhapus; pemenang aktif tidak bisa dihapus | | |

## I. Export & rekaman hasil

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| I1 | Export pemenang Excel (CSV sudah dihapus) | Terbuka di Excel; kontak/kupon dengan 0 di depan utuh; lembar Semua Pemenang, Ringkasan & per hadiah; jam sesuai waktu menang | | |
| I2 | Export PDF | Per hadiah, kop acara, nomor halaman; **kontak disamarkan** | | |
| I3 | Export → "PDF + kontak lengkap" | Kontak lengkap + label "hanya untuk arsip panitia" | | |
| I4 | Rekaman Hasil → PNG 16:9 & 1:1 per hadiah | Gambar rapi, tanpa kontak | | |
| I5 | `php spark undian:backup` | Berkas backup di `writable\backups\` | | |

## J. Sesi & keamanan

| # | Langkah | Hasil yang diharapkan | OK? | Catatan |
|---|---|---|---|---|
| J1 | Set `.env` `undian.sessionTimeout = 60`, `php spark cache:clear`, buka halaman Pemenang, tunggu > 1 menit, lalu klik verifikasi/aksi | Muncul "Sesi telah berakhir … Membuka halaman login…", lalu halaman login (kembalikan nilai `.env` setelahnya) | | |
| J2 | Logout dari menu akun, lalu buka `http://undian.test/peserta` | Diarahkan ke halaman login | | |
| J3 | `.env` `CI_ENVIRONMENT = production` lalu buka beberapa halaman | Tanpa toolbar debug; halaman normal | | |

## K. Keputusan yang dipakai (Dokumen 5 §8)

Batch R memakai usulan bawaan. Tandai ✘ bila ingin berbeda:

| ID | Keputusan yang dipakai | Setuju? (UAT 2026-10-09) |
|---|---|---|
| K-19 | Latar layar per acara, ditimpa latar per hadiah | ✔ setuju |
| K-20 | Hapus pemenang batal = hapus permanen, salinan di log audit | ✔ setuju |
| K-21 | Kolom `peserta.external_code` disimpan dulu (tidak dipakai), dihapus nanti setelah backup | ✔ setuju |
| K-22 | Uji layar tanpa tombol F (pakai F11) | ✔ setuju |
| K-23 | Efek teks pemenang bawaan `punch` | ✔ setuju |
| K-24 | Mode 1-1: tick berbunyi lagi setelah tiap pemenang (bisa dimatikan di preset) | ✔ setuju |
| K-25 | Gladi memakai nama peserta asli + badge "GLADI" | ✔ setuju |
| K-26 | Sudut kotak nama membulat kecil (12, bisa 0 di preset) | ✔ setuju |
| K-27 | Pratinjau Persiapan/Preset memutar seluruh tahap termasuk intro | ✔ setuju |
