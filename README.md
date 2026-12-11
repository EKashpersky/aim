# a-crm

Невеликий CRM для обліку приходів і товарів: приходи з позиціями, каталог продуктів з фото, налаштування мови/валюти. Next.js (App Router), PostgreSQL, Drizzle, Bootstrap, next-intl (`en` / `uk`).

Схема БД: [dbdiagram](https://dbdiagram.io/d/aim-6b1475ffef7ee31928904c6f)

## Запуск (Docker)

Потрібен `.env.local` у корені. Для compose хост у `DATABASE_URL` — `postgres`:

```env
JWT_SECRET=your_jwt_secret_key
DATABASE_URL=postgresql://aim_user:aim_pwd@postgres:5432/aim_db

POSTGRES_USER=aim_user
POSTGRES_PASSWORD=aim_pwd
POSTGRES_DB=aim_db
```

```bash
docker compose up --build
```

Відкрити [http://localhost:3000](http://localhost:3000).

## Локальна розробка

Другий варіант — застосунок на хості, Postgres у Docker.

1. Підняти Postgres:

```bash
docker compose up postgres -d
```

2. У `.env.local` використати `localhost` у `DATABASE_URL`.

3. Встановити залежності, міграції, seed, dev-сервер:

```bash
pnpm install
pnpm exec drizzle-kit migrate
pnpm tsx src/db/seed-base.ts
pnpm run dev
```

Додаток: [http://localhost:3000](http://localhost:3000).

### Скрипти

| Команда | Що робить |
| --- | --- |
| `pnpm run dev` | Dev-сервер (`tsx server.ts`, порт 3000) |
| `pnpm run build` | Production-збірка |
| `pnpm run start` | Production через той самий custom server |
