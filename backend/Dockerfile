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

RUN composer install --no-dev --optimize-autoloader

# Stage 2: Final
FROM php:8.4-cli-alpine

RUN apk add --no-cache \
        $PHPIZE_DEPS \
        libpq-dev \
        libxml2-dev \
        oniguruma-dev \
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
RUN chown -R appuser:appgroup /var/www/html

# Copy from build
COPY --from=build --chown=appuser:appgroup /var/www/html /var/www/html

USER appuser

COPY --chown=appuser:appgroup docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["docker-entrypoint.sh"]
