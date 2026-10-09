# Dokumen 3 — Deploy di Laragon (Windows) & Operasional Acara

> [1. Analisis](01-ANALISIS.md) · [2. Desain Perombakan](02-DESAIN-PEROMBAKAN.md) · **3. Deploy Laragon** · [4. UI Midone](04-UI-MIDONE.md) · [5. Rencana Perubahan Layar](05-RENCANA-PERUBAHAN-LAYAR.md)

Target: Windows + **Laragon** (Nginx, PHP 8.3, MySQL 8.4) di alamat `http://undian.test`.

---

## 1. Prasyarat

| Komponen | Versi | Cek |
|---|---|---|
| Laragon | 6.x / 7.x (Full) | sudah termasuk Nginx, MySQL, Composer, Git |
| PHP | 8.3.x NTS x64 (minimal 8.2) | *Menu → PHP → Version* |
| MySQL | 8.4 (MariaDB 10.6+ juga bisa) | *Menu → MySQL* |
| Ekstensi PHP | `intl`, `mbstring`, `gd`, `mysqli`, `fileinfo`, `zip`, `curl`, `openssl` | *Menu → PHP → Extensions* |
| Browser layar undian | Chrome / Edge terbaru, akselerasi hardware aktif | `chrome://gpu` → WebGL2: *Hardware accelerated* |

Aktifkan Nginx: *Menu → Preferences → Services & Ports* → centang **Nginx**, matikan **Apache** → **Start All**.

---

## 2. Instalasi cepat (disarankan)

Buka **Terminal** dari Laragon (agar `php`, `composer`, `mysql` ada di PATH):

```bat
cd C:\laragon\www
git clone https://github.com/arumiforge/undian.git
cd undian
deploy\laragon\install.bat --demo
```

`install.bat` melakukan (aman dijalankan ulang):

1. Cek PHP ≥ 8.2 dan Composer.
2. `composer install`.
3. Membuat `.env` dari template `env` (bila belum ada) + `php spark key:generate`.
4. `php spark undian:install` → cek ekstensi → **buat database** `rucika_undian` bila belum ada → **migrasi semua tabel** → minta **username & password admin** pertama (bila belum ada admin).
5. Menyalin `docs/laragon/undian.test.conf` ke `C:\laragon\etc\nginx\sites-enabled\` (path `root` disesuaikan otomatis) dan menghapus `auto.undian.test.conf`.

Lalu: *Laragon → Menu → Nginx → Reload*, buka **http://undian.test/login**.

Opsi: `--demo` (isi 250 peserta, 4 hadiah, 2 ronde contoh) · `--no-vhost` (jangan salin konfigurasi Nginx). Folder Laragon lain: `set LARAGON_ROOT=D:\laragon` sebelum menjalankan.

Bila `undian.test` belum ada di hosts: *Menu → Tools → Edit hosts* → tambah `127.0.0.1 undian.test`.

---

## 3. Instalasi manual (langkah demi langkah)

```bat
cd C:\laragon\www\undian
composer install
copy env .env
php spark key:generate
```

Periksa `.env` (default sudah cocok untuk Laragon):

```ini
CI_ENVIRONMENT = development        ; ganti production saat hari acara
app.baseURL = 'http://undian.test/'
database.default.hostname = 127.0.0.1
database.default.database = rucika_undian
database.default.username = root
database.default.password =
```

Database & tabel:

```bat
php spark undian:install                    :: buat DB + migrasi + admin pertama
:: atau langkah terpisah:
php spark db:create rucika_undian
php spark migrate --all
php spark migrate:status                    :: semua migrasi harus berstatus "Migrated On"
php spark admin:password admin              :: buat/atur password admin
php spark db:seed DemoSeeder                :: (opsional) data contoh
```

Virtual host: salin `docs/laragon/undian.test.conf` ke `C:\laragon\etc\nginx\sites-enabled\`, sesuaikan baris `root` ke `.../undian/public`, lalu *Nginx → Reload*.

---

## 4. Pindah dari instalasi lama (XAMPP / database lama)

1. Backup: phpMyAdmin XAMPP → Export `rucika_undian` (struktur + data) dan salin folder `public/uploads`.
2. Laragon → buat database `rucika_undian` (`utf8mb4_general_ci`) → import file SQL. Bila gagal di VIEW/TRIGGER, hapus teks ``DEFINER=`root`@`localhost` `` lalu ulangi.
3. Jalankan migrasi — **data lama tidak dihapus**, tabel yang sudah ada dilewati:
   ```bat
   php spark migrate --all
   ```
   Hasilnya: tabel `acara` dibuat, semua data lama masuk **"Acara Utama"**, kupon menjadi unik per acara, `draw_lock` lama diganti `undian_lock`, dan URL gambar lama (`http://localhost/undian/public/uploads/...`) diubah menjadi path relatif `uploads/...` sehingga tampil di host mana pun.
4. *(Hanya bila data di-import ulang setelah migrasi)* `php spark undian:fix-urls --dry-run` lalu `php spark undian:fix-urls`.
5. Buka menu **Acara** → edit "Acara Utama": isi kota, venue, dan spesifikasi layar.

> Jangan menjalankan `php spark migrate:rollback` di database produksi — rollback migrasi dasar menghapus tabel.

---

## 5. Perintah pengelolaan (`php spark`)

### 5.1 Password admin

```bat
php spark admin:password                         :: tanya username & password
php spark admin:password admin                   :: reset password user "admin"
php spark admin:password operator --password "RahasiaBaru123" --nama "Operator Semarang"
php spark admin:password --list                  :: daftar admin
```

Password minimal 8 karakter. Bila username belum ada, akun dibuat. Setiap perubahan tercatat di `audit_log`.

### 5.2 Reset data

Setiap reset menampilkan jumlah baris yang akan dihapus, meminta mengetik `RESET`, dan membuat backup JSON di `writable/backups/`.

```bat
php spark undian:reset                           :: hasil undian (pemenang) semua acara
php spark undian:reset --acara 2                 :: hasil undian acara #2 saja
php spark undian:reset --scope data --acara 2    :: semua data acara #2 (peserta, hadiah, ronde, pemenang)
php spark undian:reset --scope semua             :: semua data kecuali akun admin
php spark undian:reset --scope semua --uploads   :: + hapus file upload (gambar hadiah, avatar)
php spark undian:reset --fresh                   :: hapus SEMUA tabel termasuk admin, lalu migrasi ulang
```

Tambahkan `--force` untuk skrip tanpa konfirmasi, `--no-backup` untuk melewati backup. ID acara terlihat di URL halaman Acara (`/acara/edit/2`) atau dari menu operator.

Dari web: **Acara → Reset / Hapus** (pilih "Hasil undian saja" atau "Semua data acara", ketik nama acara).

### 5.3 Backup & update

```bat
php spark undian:backup                          :: mysqldump → writable\backups\db-rucika_undian-YYYYMMDD-HHMMSS.sql
deploy\laragon\update.bat                        :: backup → git pull → composer install --no-dev → migrate --all → cache:clear
```

Restore backup SQL: `mysql -u root rucika_undian < writable\backups\db-....sql`.

### 5.4 Menu operator

`deploy\laragon\menu.bat` — menu angka untuk: instal/migrasi, atur password admin, daftar admin, backup, reset hasil (semua/satu acara), reset data satu acara, reset semua, instal ulang total.

### 5.5 Optimasi produksi (OPcache & cache config)

Untuk laptop acara (`CI_ENVIRONMENT = production`):

1. **OPcache** — Laragon: *Menu → PHP → php.ini*, pastikan baris berikut aktif (tanpa `;` di depan), lalu *Reload*:

   ```ini
   zend_extension=opcache
   opcache.enable=1
   opcache.memory_consumption=128
   opcache.interned_strings_buffer=16
   opcache.max_accelerated_files=20000
   opcache.validate_timestamps=1   ; tetap 1: update.bat mengganti kode lewat git pull
   opcache.revalidate_freq=2
   ```

   Cek di browser: `phpinfo()` bagian *Zend OPcache* → *Opcode Caching: Up and Running*
   (`php -i` di terminal memeriksa PHP CLI, bukan PHP yang dipakai web).
2. **Cache config & FileLocator CodeIgniter** aktif otomatis untuk request web bila
   `CI_ENVIRONMENT = production` (`app/Config/Optimize.php`, setara `php spark optimize`
   tanpa mengubah berkas yang di-commit). Jangan jalankan `php spark optimize` di laptop
   operator — perintah itu menulis ulang `app/Config/Optimize.php` sehingga `git pull` bentrok.
   **Setelah mengubah `.env` di production jalankan `php spark cache:clear`**; `update.bat`
   sudah menjalankannya.
3. `install.bat` / `update.bat` memasang dependency dengan `composer install --no-dev
   --optimize-autoloader`. Pengembang yang perlu menjalankan test cukup `composer install`.

---

## 6. Menyiapkan acara & layar

1. **Acara → Tambah Acara**: nama, kota (mis. *Semarang*), venue, tanggal.
2. **Spesifikasi layar**:
   - Monitor/TV/proyektor biasa → pilih rasio preset (16:9, 16:10, 4:3, 21:9).
   - Videotron → pilih *Custom*, isi **resolusi input** dari processor LED (mis. 2048×768) **atau** ukuran fisik + pixel pitch (mis. 8 × 3 m, P3.91). Rasio dihitung otomatis (8:3).
   - Dua layar berdampingan → 32:9; totem portrait → 9:16.
   - Margin aman 3–5 % bila tepi LED tertutup rangka/dekor.
3. Kotak "Pratinjau rasio" menunjukkan rasio akhir, panggung logis, dan peringatan bila resolusi tidak sesuai rasio.
4. **Jadikan aktif** — semua menu (peserta, hadiah, ronde, pemenang, undian) kini bekerja di acara ini. Import/tambah peserta & hadiah seperti biasa.

---

## 7. Hari acara — sambungan ke videotron

### 7.1 Pengaturan Windows

1. Sambungkan HDMI/DP laptop → processor LED/videotron.
2. *Settings → Display*: **Extend these displays**. Layar videotron: resolusi = resolusi input processor (mis. 2048×768), **Scale 100 %**.
3. Matikan sleep/screensaver, mode pesawat untuk notifikasi, sambungkan charger.
4. `.env`: `CI_ENVIRONMENT = production` (tanpa toolbar debug & pesan error).

### 7.2 Kalibrasi

1. **Acara → Uji layar** → pindahkan jendela ke videotron → layar penuh dengan **F11** (tombol F di halaman ini dihapus, K-22).
2. Periksa: lingkaran bulat sempurna (tidak lonjong), 4 kotak merah tepat di sudut, garis kuning margin aman terlihat, color bar normal.
3. Lonjong → resolusi/scaling processor LED salah; kotak sudut terpotong → naikkan margin aman.

### 7.3 Menjalankan undian

1. **Mulai Undian** (menu) → periksa bagian *Tempat & Layar* → pilih **hadiah** → **ronde** → atur **tampilan** (lihat pratinjau dengan rasio videotron).
2. *(Disarankan sebelum acara)* **Gladi (hasil tidak disimpan)** — menjalankan seluruh alur di layar sebenarnya dengan nama peserta asli;
   badge "GLADI" tampil di sudut panggung; kuota, pemenang, kunci, dan layar publik **tidak berubah**.
3. Pilih salah satu:
   - **Buka layar undian** (satu layar: laptop = layar utama yang di-mirror), atau
   - **Buka di jendela baru** → geser jendela ke videotron → **F** (layar penuh). Operator tetap memegang keyboard laptop.
4. Alur layar: **intro** (gambar & nama hadiah besar) → `Spasi` → **siap** (kotak kosong berisi "?") → `Spasi` → hitung mundur 3-2-1
   → **acak** → buka pemenang → perayaan.
   Kontrol: `Spasi` maju tahap · `S` buka satu · `O` otomatis satu per satu (`P` jeda) · `A` buka semua · `Esc` batalkan putaran
   (sebelum pemenang ditentukan) · `M` suara · `H` sembunyikan panel · `R` undi lagi (bila masih ada sisa kuota).
   Perilaku bawaan tombol Stop, jeda otomatis, intro & hitung mundur diatur di preset tampilan.
5. Pemenang ditentukan server sekali saat stop pertama (semua slot), lalu dibuka satu per satu di layar. Hasil ada di menu
   **Pemenang** (export Excel/CSV/PDF, kartu hasil PNG per hadiah).
6. Sesi admin dijaga tetap hidup selama layar undian terbuka. Bila tetap berakhir (mis. laptop tidur), layar menampilkan pesan —
   login ulang di tab lain lalu muat ulang layar (F5); layar tidak pindah ke halaman login di depan penonton.
7. **Pemenang tidak hadir** → menu Pemenang → *Batalkan* (isi alasan) → buka lagi layar hadiah yang sama → hanya slot kosong yang diundi.
   Pemenang yang sudah dibatalkan boleh dihapus permanen (salinannya tetap di log audit).

Alternatif kiosk (tanpa bilah browser) untuk layar kedua di koordinat x=1920:

```bat
"C:\Program Files\Google\Chrome\Application\chrome.exe" --app=http://undian.test/undian --window-position=1920,0 --start-fullscreen --autoplay-policy=no-user-gesture-required
```

### 7.4 Beberapa acara sekaligus

Setiap acara punya kunci undian sendiri. Operator Semarang dan Surabaya (login di PC masing-masing ke server yang sama) bisa mengundi bersamaan; dua operator di **acara yang sama** tidak bisa mengundi bersamaan — yang kedua mendapat pesan "Undian lain sedang berjalan". Bila layar undian tertutup paksa saat berputar, kunci lepas otomatis (beacon) atau dalam 10 menit; atau klik **Lepas kunci** di halaman Persiapan.

### 7.5 Layar publik (layar kedua)

Layar publik read-only mengikuti undian acara aktif (menunggu → mengundi → pemenang) tanpa login dan tanpa
tombol kendali — untuk monitor/videotron kedua atau laptop lain. Aktifkan di **Persiapan Undian → Layar publik
(layar kedua)**, lalu salin URL `/tayang/<token>`. Token bisa dibuat ulang (URL lama langsung mati) atau
dinonaktifkan. Pemenang baru tampil setelah tersimpan dan dibuka di layar operator.

- **Monitor kedua di laptop yang sama:** buka URL di jendela browser baru, geser ke monitor itu, tekan **F**.
- **Perangkat lain di jaringan (LAN):** nama `undian.test` hanya dikenal laptop operator, dan vhost Nginx
  (`docs/laragon/undian.test.conf`) hanya menjawab `server_name undian.test`. Pilih salah satu:
  1. di perangkat lain, tambahkan baris `192.168.x.y undian.test` (IP laptop operator) ke berkas *hosts*
     (Windows: `C:\Windows\System32\drivers\etc\hosts`), lalu buka `http://undian.test/tayang/<token>`; atau
  2. tambahkan IP laptop operator ke `server_name` di vhost (mis. `server_name undian.test 192.168.x.y;`),
     reload Nginx, lalu buka `http://192.168.x.y/tayang/<token>`.
  Izinkan port 80 di Windows Firewall untuk jaringan *Private*. Halaman publik memakai alamat aset tanpa host,
  jadi keduanya jalan tanpa mengubah `app.baseURL`.
- Halaman memeriksa status tiap 1 detik (5 detik bila tab tersembunyi) dan hampir selalu dijawab `304` tanpa isi;
  bila koneksi putus muncul tanda kecil "Koneksi terputus — mencoba lagi…".

---

## 8. Troubleshooting

| Gejala | Penyebab & solusi |
|---|---|
| `php` / `composer` tidak dikenali | Jalankan dari **Terminal Laragon**, bukan CMD biasa |
| `Class "Locale" not found` | Ekstensi `intl` belum aktif |
| `composer install` minta `ext-gd/zip/fileinfo` | Aktifkan ekstensi tersebut lalu ulangi |
| `Unable to connect to the database` | MySQL belum Start / setting `.env` salah. `php spark undian:install` membuat DB otomatis |
| `migrate` gagal "Duplicate foreign key" | Database berisi sisa migrasi gagal. Backup, lalu `php spark undian:reset --fresh` (DB baru) atau hubungi pengembang (DB lama) |
| `502 Bad Gateway` | PHP belum jalan → Laragon Stop / Start All |
| `404` dari Nginx | `root` vhost tidak ke folder `public/`, atau `auto.undian.test.conf` bentrok → jalankan ulang `install.bat` |
| Lupa password admin | `php spark admin:password admin` |
| Perubahan `.env` tidak berlaku (production) | Cache config masih lama → `php spark cache:clear` (§5.5) |
| Layar undian "tidak dapat dimuat" / hitam | WebGL mati: Chrome → Settings → System → **Use graphics acceleration** ON, cek `chrome://gpu`; update driver GPU |
| Tampilan terpotong / ada pita hitam di videotron | Rasio acara ≠ rasio sebenarnya. Periksa resolusi Windows & processor LED, perbaiki spesifikasi layar, cek **Uji layar** |
| Teks kartu terlalu kecil | Kurangi kolom (Persiapan → Kolom kartu) atau naikkan bentuk kartu; terlalu banyak pemenang per layar → pecah hadiah menjadi beberapa ronde |
| Animasi patah-patah | Turunkan *Intensitas efek*, matikan sinar/partikel, tutup aplikasi lain, pakai laptop dengan GPU |
| Tidak ada suara | Klik sekali di layar (kebijakan autoplay browser) atau jalankan Chrome dengan `--autoplay-policy=no-user-gesture-required`; tekan `M` |
| "Kuota hadiah sudah penuh" | Semua slot terisi. Batalkan pemenang tidak hadir untuk undi ulang |
| "Undian lain sedang berjalan" | Tunggu, atau Persiapan → **Lepas kunci** bila layar sebelumnya sudah ditutup |
| Halaman admin tanpa styling saat offline | Halaman admin masih memakai Tailwind CDN (roadmap). Layar undian sendiri tetap berjalan offline |
| Gambar hadiah lama tidak tampil | `php spark undian:fix-urls` (ubah URL absolut lama menjadi path relatif); pastikan berkasnya ada di `public\uploads\` |

Log error: `writable\logs\log-YYYY-MM-DD.log`.
