# syntax=docker/dockerfile:1.12

# Aset butuh PHP 8.6 karena Wayfinder memanggil `php artisan` saat `pnpm run build`.
# Node 26 slim tidak menyertakan corepack; pnpm dipasang lewat npm.
FROM dunglas/frankenphp:1.14.3-php8.6-trixie AS assets
WORKDIR /app

COPY --from=node:26.15.1-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:26.15.1-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -sf ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -sf ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
    && npm install -g pnpm@12.31.0

RUN install-php-extensions mbstring gd zip intl \
    && rm -rf /var/lib/apt/lists/*

COPY laravel/composer.json laravel/composer.lock ./
COPY --from=composer:2.11 /usr/bin/composer /usr/bin/composer
RUN composer install --no-dev --no-interaction --no-scripts --prefer-dist --optimize-autoloader

COPY laravel/package.json laravel/pnpm-lock.yaml laravel/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY laravel/ ./
RUN composer dump-autoload --optimize --no-dev \
    && pnpm run build

FROM dunglas/frankenphp:1.14.3-php8.6-trixie AS vendor
WORKDIR /app
RUN install-php-extensions mbstring gd zip intl \
    && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2.11 /usr/bin/composer /usr/bin/composer
COPY laravel/composer.json laravel/composer.lock ./
RUN composer install --no-dev --no-interaction --no-scripts --prefer-dist --optimize-autoloader
COPY laravel/ ./
RUN composer dump-autoload --optimize --no-dev

FROM dunglas/frankenphp:1.14.3-php8.6-trixie AS app
WORKDIR /app

RUN install-php-extensions pdo_mysql gd intl zip bcmath pcntl mbstring redis:6.4.0 \
    && rm -rf /var/lib/apt/lists/* \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY docker/php/php.ini /usr/local/etc/php/conf.d/undian.ini
COPY docker/frankenphp/Caddyfile /etc/frankenphp/Caddyfile
COPY docker/php/entrypoint.sh /usr/local/bin/undian-entrypoint
RUN chmod +x /usr/local/bin/undian-entrypoint

COPY --from=vendor /app /app
COPY --from=assets /app/public/build /app/public/build

RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

ENV SERVER_NAME=:80
EXPOSE 80

ENTRYPOINT ["undian-entrypoint"]
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
