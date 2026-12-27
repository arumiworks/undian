# Docker rewrite Sistem Undian

Stack rewrite jalan di VPS yang sudah memakai Docker. CodeIgniter 4 di akar repo
tidak ikut container ini.

Server aplikasi memakai FrankenPHP 1.14.3 dengan PHP 8.6. FrankenPHP menyajikan
Laravel dan berkas statis dalam satu proses. Nginx dan PHP-FPM tidak dipakai.

## Layanan

| Layanan | Image | Fungsi |
|---|---|---|
| `app` | FrankenPHP 1.14.3, PHP 8.6 | Laravel, satu-satunya port host, bawaan `8088` |
| `queue` | image yang sama | pekerja antrian |
| `scheduler` | image yang sama | jadwal Laravel |
| `mysql` | MySQL 9.7.4.1 | data |
| `redis` | Redis 8.12.2 | sesi, cache, antrian |
| `gotenberg` | Gotenberg 9 | PDF |

MySQL, Redis, dan Gotenberg hanya di jaringan internal `undian`.

## Menjalankan

1. Salin `.env.docker.example` menjadi `.env.docker`.
2. Isi kata sandi database, Redis, dan operator.
3. Buat `APP_KEY` (`php artisan key:generate --show` di folder `laravel/`, atau `openssl rand`).
4. Jalankan:

```bash
docker compose --env-file .env.docker up -d --build
```

Buka `http://localhost:8088/login`. Health check: `http://localhost:8088/health`.

Aset frontend dibangun di dalam image. VPS tidak perlu Node.js.

## Reverse proxy

Jika VPS sudah punya jaringan Docker untuk proxy:

```bash
docker compose --env-file .env.docker \
  -f docker-compose.yml -f docker-compose.proxy.yml up -d
```

Isi `UNDIAN_PROXY_NETWORK` dengan nama jaringan proxy yang sudah ada.
FrankenPHP di container mendengar HTTP di port 80. TLS ditangani proxy VPS.

## Yang tidak dilakukan container ini

- tidak mematikan aplikasi Docker lain di VPS
- tidak memakai port 80, 3306, atau 6379 di host
- tidak menjalankan CodeIgniter 4
