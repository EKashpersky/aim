#!/bin/sh
set -e

echo "=== AIM container starting ==="

# Wait for postgres to be ready
if [ -n "$DATABASE_URL" ]; then
  echo "Waiting for PostgreSQL..."
  sleep 3
fi



MARKER_FILE="/usr/src/app/data/.drizzle-migrated"
mkdir -p /usr/src/app/data
if [ ! -f "$MARKER_FILE" ]; then
  pnpm exec drizzle-kit migrate

  pnpm tsx src/db/seed-base.ts

  touch "$MARKER_FILE"

  echo "Database initialized first time"
else
  echo "Database initialized"
fi



echo "Starting Next.js server..."
exec "$@"
