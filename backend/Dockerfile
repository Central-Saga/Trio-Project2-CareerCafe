# Stage 1: Build
FROM php:8.4-cli-alpine AS build

RUN apk add --no-cache \
        $PHPIZE_DEPS \
        libpq-dev \
        libxml2-dev \
        oniguruma-dev \
        unzip \
        curl \
    && docker-php-ext-install \
        pdo_pgsql \
        mbstring \
        xml \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apk del $PHPIZE_DEPS

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY . .

RUN mkdir -p bootstrap/cache storage/logs \
    && composer install --no-dev --optimize-autoloader

# Stage 2: Final
FROM php:8.4-cli-alpine

RUN apk add --no-cache \
        $PHPIZE_DEPS \
        libpq-dev \
        libxml2-dev \
        oniguruma-dev \
        su-exec \
    && docker-php-ext-install \
        pdo_pgsql \
        mbstring \
        xml \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apk del $PHPIZE_DEPS

WORKDIR /var/www/html

# Create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy from build (as root)
COPY --from=build /var/www/html /var/www/html

# Ensure Laravel writable paths exist with correct ownership
RUN mkdir -p /var/www/html/storage/app/public \
        /var/www/html/storage/app/private \
        /var/www/html/storage/framework/cache/data \
        /var/www/html/storage/framework/sessions \
        /var/www/html/storage/framework/views \
        /var/www/html/storage/logs \
        /var/www/html/bootstrap/cache \
    && chown -R appuser:appgroup /var/www/html/storage /var/www/html/bootstrap/cache

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["docker-entrypoint.sh"]
