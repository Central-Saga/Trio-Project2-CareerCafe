#!/bin/sh
set -e

# Run migrations
php artisan migrate --force

# Link storage
php artisan storage:link

# Start application
exec php artisan serve --host=0.0.0.0 --port=8000
