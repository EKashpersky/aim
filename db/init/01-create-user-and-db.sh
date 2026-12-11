#!/bin/sh
set -e

# Офіційний образ уже створює $POSTGRES_USER / $POSTGRES_DB з env.
# Скрипт ідемпотентний: не падає, якщо користувач або БД уже є.
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "postgres" <<-EOSQL
  DO \$\$
  BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${POSTGRES_USER}') THEN
      EXECUTE format('CREATE USER %I WITH PASSWORD %L', '${POSTGRES_USER}', '${POSTGRES_PASSWORD}');
    END IF;
  END
  \$\$;
EOSQL

db_exists="$(psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "postgres" -Atc \
  "SELECT 1 FROM pg_database WHERE datname = '${POSTGRES_DB}'")"

if [ "$db_exists" != "1" ]; then
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "postgres" \
    -c "CREATE DATABASE ${POSTGRES_DB} OWNER ${POSTGRES_USER}"
fi

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "postgres" \
  -c "GRANT ALL PRIVILEGES ON DATABASE ${POSTGRES_DB} TO ${POSTGRES_USER}"
