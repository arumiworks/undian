# Docker for the Sistem Undian rewrite

The rewrite stack runs on a VPS that already uses Docker. CodeIgniter 4 at the repo
root is not part of this container setup.

The application server uses FrankenPHP 1.14.3 with PHP 8.6. FrankenPHP serves
Laravel and static files in one process. Nginx and PHP-FPM are not used.

## Services

| Service | Image | Role |
|---|---|---|
| `app` | FrankenPHP 1.14.3, PHP 8.6 | Laravel, the only host port, default `8088` |
| `queue` | same image | queue worker |
| `scheduler` | same image | Laravel scheduler |
| `mysql` | MySQL 9.7.4.1 | data |
| `redis` | Redis 8.12.2 | session, cache, queue |
| `gotenberg` | Gotenberg 9 | PDF |

MySQL, Redis, and Gotenberg are only on the internal `undian` network.

## Running

1. Copy `.env.docker.example` to `.env.docker`.
2. Fill in the database, Redis, and operator passwords.
3. Create `APP_KEY` (`php artisan key:generate --show` in the `laravel/` folder, or `openssl rand`).
4. Run:

```bash
docker compose --env-file .env.docker up -d --build
```

Open `http://localhost:8088/masuk`. Health check: `http://localhost:8088/health`.

Frontend assets are built inside the image. The VPS does not need Node.js.

## Reverse proxy

If the VPS already has a Docker network for a proxy:

```bash
docker compose --env-file .env.docker \
  -f docker-compose.yml -f docker-compose.proxy.yml up -d
```

Set `UNDIAN_PROXY_NETWORK` to the name of the existing proxy network.
FrankenPHP in the container listens for HTTP on port 80. TLS is handled by the VPS proxy.

## What these containers do not do

- they do not stop other Docker applications on the VPS
- they do not use host ports 80, 3306, or 6379
- they do not run CodeIgniter 4
