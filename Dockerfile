# syntax=docker/dockerfile:1

ARG NODE_VERSION=24.15.0
ARG PNPM_VERSION=12.25.1

################################################################################
# Base
FROM node:${NODE_VERSION}-alpine as base

WORKDIR /usr/src/app

ARG PNPM_VERSION
RUN --mount=type=cache,target=/root/.npm \
    npm install -g pnpm@${PNPM_VERSION}

################################################################################
# Dependencies
FROM base as deps

RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=pnpm-lock.yaml,target=pnpm-lock.yaml \
    --mount=type=bind,source=pnpm-workspace.yaml,target=pnpm-workspace.yaml \
    --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --prod --frozen-lockfile

################################################################################
# Build
FROM deps as build

RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=pnpm-lock.yaml,target=pnpm-lock.yaml \
    --mount=type=bind,source=pnpm-workspace.yaml,target=pnpm-workspace.yaml \
    --mount=type=cache,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

################################################################################
# Final (standalone)
FROM base as final

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

WORKDIR /usr/src/app

# Entrypoint + файли для drizzle / seed
COPY entrypoint.sh ./entrypoint.sh
COPY drizzle ./drizzle
COPY package.json drizzle.config.ts tsconfig.json ./
RUN chmod +x entrypoint.sh

# Standalone-сервер (створює server.js у корені)
COPY --from=build /usr/src/app/public ./public
COPY --from=build /usr/src/app/.next/standalone ./
COPY --from=build /usr/src/app/.next/static ./.next/static

# seed-base.ts і залежності для першого старту контейнера
COPY --from=build /usr/src/app/src ./src

# drizzle-kit / tsx потрібні в entrypoint — копіюємо node_modules з build
COPY --from=build /usr/src/app/node_modules ./node_modules

RUN chown -R node:node /usr/src/app
USER node

EXPOSE 3000

ENTRYPOINT ["./entrypoint.sh"]
CMD ["node", "server.js"]
