# a-crm

Невеликий CRM для обліку приходів і товарів: приходи з позиціями, каталог продуктів з фото, налаштування мови/валюти. Next.js (App Router), PostgreSQL, Drizzle, Bootstrap, next-intl (`en` / `uk`).

Схема БД: [dbdiagram](https://dbdiagram.io/d/aim-6b1475ffef7ee31928904c6f)

## Вимоги

- Node.js 20+, [pnpm](https://pnpm.io)
- PostgreSQL (локально або через Docker)
- Файл `.env.local` у корені (див. приклад нижче)

```env
JWT_SECRET=your_jwt_secret_key
DATABASE_URL=postgresql://aim_user:aim_pwd@localhost:5432/aim_db

POSTGRES_USER=aim_user
POSTGRES_PASSWORD=aim_pwd
POSTGRES_DB=aim_db
```

Для Docker-сервісу застосунку в `DATABASE_URL` хост має бути `postgres`, не `localhost`.

## Запуск через Docker

Піднімає Postgres і застосунок. При першому старті entrypoint робить міграції і `seed-base`.

```bash
docker compose up --build
```

Користувач і БД створюються з `POSTGRES_*` у `.env.local`. Міграції і seed — у entrypoint при першому старті.

Відкрити [http://localhost:3000](http://localhost:3000).

## Локальна розробка

1. Підняти Postgres (наприклад лише БД з compose):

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

Повторний seed з тими самими серійними номерами впаде — це очікувано. З UI seed також доступний у налаштуваннях.

## Скрипти

| Команда | Що робить |
| --- | --- |
| `pnpm run dev` | Dev-сервер (`tsx server.ts`, порт 3000) |
| `pnpm run build` | Production-збірка |
| `pnpm run start` | Production через той самий custom server |
