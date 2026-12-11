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
  # Call bins directly to avoid pnpm approve-builds / verifyDepsBeforeRun
  ./node_modules/.bin/drizzle-kit migrate
  if ./node_modules/.bin/tsx src/db/seed-base.ts; then
    echo "Seed completed"
  else
    echo "Seed failed or already applied — continuing"
  fi

  touch "$MARKER_FILE"

  echo "Database initialized first time"
else
  echo "Database initialized"
fi



echo "Starting Next.js server..."
exec "$@"
