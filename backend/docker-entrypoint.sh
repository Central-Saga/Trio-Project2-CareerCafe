#!/bin/sh
set -e

# Generate APP_KEY if not set (shared via compose env in normal setup)
if [ -z "$APP_KEY" ]; then
    echo "Generating APP_KEY..."
    export APP_KEY=$(php artisan key:generate --show --no-ansi)
fi

# Fix permissions for writable dirs
chown -R appuser:appgroup /var/www/html/storage /var/www/html/bootstrap/cache 2>/dev/null || true

# Run migrations
su-exec appuser php artisan migrate --force

# Link storage (relative symlink, created as root)
rm -f /var/www/html/public/storage
ln -sfn ../storage/app/public /var/www/html/public/storage

# Start application as non-root
if [ "$#" -gt 0 ]; then
    exec su-exec appuser "$@"
fi

exec su-exec appuser php artisan serve --host=0.0.0.0 --port=8000