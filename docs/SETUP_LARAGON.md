# Instalasi di Laragon + Nginx

Panduan menjalankan Sistem Undian di Windows memakai **Laragon** dengan **Nginx**, **PHP 8.3.28** dan **MySQL 8.4.3**, di alamat `http://undian.test`.

---

## 1. Prasyarat

| Komponen | Versi | Keterangan |
|---|---|---|
| Laragon | 6.x / 7.x | sudah termasuk Nginx, MySQL, Composer, Git |
| PHP | 8.3.28 NTS x64 (`php-8.3.28-nts-Win32-vs16-x64`) | minimal 8.2 |
| MySQL | 8.4.3 | bawaan Laragon |
| Composer | 2.x | bawaan Laragon (`composer -V` di Terminal Laragon) |

### Aktifkan Nginx (bukan Apache)

Laragon → **Menu → Preferences → Services & Ports** → centang **Nginx**, hapus centang **Apache** → **Start All**.

### Ekstensi PHP yang wajib aktif

Laragon → **Menu → PHP → Extensions**, pastikan tercentang:

`intl`, `mbstring`, `gd`, `mysqli`, `fileinfo`, `zip`, `curl`, `openssl`

> `intl` paling sering terlupa. Gejalanya error `Class "Locale" not found`.

---

## 2. Ambil kode & dependency

Buka **Terminal** dari Laragon (tombol *Terminal*), lalu:

```bash
cd C:\laragon\www
git clone https://github.com/arumiforge/undian.git
cd undian
composer install
```

> Folder `vendor/` tidak disimpan di git, jadi `composer install` **wajib** dijalankan setiap kali clone baru atau setelah `composer.json` berubah.

> Sejak Tahap 2, framework CodeIgniter (4.7.x) juga dipasang lewat Composer di `vendor/codeigniter4/framework` — folder `system/` sudah tidak ada di repo. Untuk checkout lama: `git pull` lalu `composer install` (bila masih ada folder `system/` sisa, boleh dihapus).

---

## 3. File `.env`

```bash
copy env .env
php spark key:generate
```

Buka `.env` dan cek nilai berikut (default sudah sesuai Laragon):

```ini
CI_ENVIRONMENT = development
app.baseURL = 'http://undian.test/'
database.default.hostname = 127.0.0.1
database.default.database = rucika_undian
database.default.username = root
database.default.password =
```

Untuk hari acara, ganti `CI_ENVIRONMENT = production` agar pesan error tidak tampil ke layar.

---

## 4. Database

### 4a. Pindah dari XAMPP (data lama ikut)

1. Di XAMPP → phpMyAdmin → database `rucika_undian` → **Export** (format SQL, struktur + data).
2. Di Laragon → **Database** (HeidiSQL) → buat database `rucika_undian` dengan collation `utf8mb4_general_ci`.
3. Import file hasil export:
   ```bash
   mysql -u root rucika_undian < rucika_undian.sql
   ```
4. Bila import gagal di bagian **VIEW** atau **TRIGGER** karena `DEFINER`, hapus teks `DEFINER=\`root\`@\`localhost\`` dari file SQL lalu import ulang. (Dump berasal dari MariaDB 10.4, sedangkan Laragon memakai MySQL 8.4.)

### 4b. Instalasi baru (tanpa data)

Sampai migrasi lengkap selesai dibuat (Tahap 3), gunakan struktur dari repo:

```bash
mysql -u root -e "CREATE DATABASE rucika_undian CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
mysql -u root rucika_undian < docs/schema-baseline.sql
```

Lalu buat akun admin pertama:

```bash
php -r "echo password_hash('GantiPasswordIni', PASSWORD_DEFAULT), PHP_EOL;"
```

```sql
INSERT INTO admin (username, password_hash, nama, email)
VALUES ('admin', '<hasil hash di atas>', 'Administrator', 'admin@undian.test');
```

---

## 5. Virtual host Nginx

1. Salin `docs/laragon/undian.test.conf` ke `C:\laragon\etc\nginx\sites-enabled\undian.test.conf`.
   Sesuaikan baris `root` bila proyek tidak di `C:\laragon\www\undian`.
2. Hapus file `auto.undian.test.conf` di folder yang sama (dibuat otomatis oleh Laragon dan bisa mengarah ke root proyek, bukan ke `public/`).
3. Laragon → **Menu → Nginx → Reload**.
4. Pastikan `undian.test` ada di file hosts (`C:\Windows\System32\drivers\etc\hosts`):
   ```
   127.0.0.1 undian.test
   ```
   Laragon biasanya menambahkannya otomatis (*Auto virtual hosts*). Jika `auto.undian.test.conf` selalu muncul kembali dan bentrok, matikan **Menu → Preferences → General → Auto virtual hosts**, lalu tambahkan baris hosts di atas secara manual (Menu → Tools → Edit hosts).

> `.htaccess` di folder `public/` hanya untuk Apache. Di Nginx, aturan rewrite-nya digantikan oleh `try_files` pada file konfigurasi di atas.

---

## 6. Perbaiki URL gambar lama

Data dari XAMPP menyimpan URL gambar lengkap, mis. `http://localhost/undian/public/uploads/hadiah/xxx.png`. Ubah ke alamat baru:

```bash
php spark undian:fix-urls --dry-run     # lihat dulu berapa baris yang terdampak
php spark undian:fix-urls               # jalankan perubahan
```

Opsi:

| Opsi | Default | Keterangan |
|---|---|---|
| `--from` | `http://localhost/undian/public/` | prefix URL lama |
| `--to` | `app.baseURL` di `.env` | prefix URL baru |
| `--dry-run` | — | hanya menghitung, tidak mengubah data |

Contoh dengan prefix lain: `php spark undian:fix-urls --from "http://localhost:8080/"`.

> Backup database dulu sebelum menjalankan tanpa `--dry-run`.

---

## 7. Cek hasil

1. Buka `http://undian.test/login` → halaman login tampil dengan CSS lengkap.
2. Login → dashboard tampil, gambar hadiah muncul.
3. Bila ada masalah, lihat log di `writable/logs/log-YYYY-MM-DD.log`.

---

## 8. Troubleshooting

| Gejala | Penyebab & solusi |
|---|---|
| `502 Bad Gateway` | PHP belum jalan / upstream salah. Restart Laragon (Stop → Start All). Bandingkan blok `location ~ \.php$` dengan file `auto.*.conf` bawaan Laragon. |
| Halaman `/login` atau menu lain `404 Not Found` dari Nginx | `root` tidak mengarah ke `public/`, atau `try_files` tidak ada. Cek file vhost. |
| Muncul daftar file / source code | `root` mengarah ke root proyek. Arahkan ke `.../undian/public`. |
| `Class "Locale" not found` | Ekstensi `intl` belum aktif. |
| `Failed opening required '.../vendor/codeigniter4/framework/system/Boot.php'` atau `vendor/autoload.php` tidak ada | Dependency belum terpasang. Jalankan `composer install`. |
| `composer install` gagal: `requires ext-gd / ext-zip / ext-fileinfo` | Aktifkan ekstensi tersebut di *Laragon → PHP → Extensions*, lalu ulangi. |
| `Your PHP version must be 8.2 or higher` | Laragon masih memakai PHP lama. Pilih PHP 8.3.28 di *Menu → PHP → Version*. |
| `Unable to connect to the database` | MySQL belum jalan, atau nama DB/user di `.env` salah. |
| Gambar hadiah tidak tampil | Jalankan `php spark undian:fix-urls` (langkah 6). |
| Error tulis file sesi/log | Pastikan folder `writable/` dapat ditulis. |
| Jam undian/pemenang selisih 7 jam dari data lama | Sebelumnya aplikasi berjalan dengan zona waktu UTC (setting `Asia/Jakarta` di file `env` tidak pernah terbaca). Data baru kini tercatat dalam WIB. |
