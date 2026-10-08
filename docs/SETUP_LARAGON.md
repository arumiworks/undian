# Instalasi di Laragon + Nginx

Panduan lengkap dan terbaru dipindah ke **[docs/perombakan/03-DEPLOY-LARAGON.md](perombakan/03-DEPLOY-LARAGON.md)**.

Ringkas (Terminal Laragon):

```bat
cd C:\laragon\www
git clone https://github.com/arumiforge/undian.git
cd undian
deploy\laragon\install.bat --demo
```

Lalu Laragon → Menu → Nginx → Reload, buka `http://undian.test/login`.

Perintah penting:

| Perintah | Fungsi |
|---|---|
| `php spark undian:install` | buat database + migrasi semua tabel + admin pertama |
| `php spark migrate --all` | jalankan migrasi baru (setelah `git pull`) |
| `php spark admin:password admin` | atur / reset password admin |
| `php spark undian:reset --scope hasil\|data\|semua [--acara ID]` | reset data (backup otomatis) |
| `php spark undian:backup` | backup database |
| `deploy\laragon\menu.bat` | menu operator |
