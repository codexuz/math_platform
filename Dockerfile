# syntax=docker/dockerfile:1

# ── Build: the Nuxt server and bundled migrate / seed scripts ────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app
ENV NUXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY . .
RUN npx nuxt prepare && npm run build
# One file each, with their dependencies inside, so the runtime image needs no node_modules.
RUN npx esbuild scripts/migrate.ts scripts/seed-prep.ts \
      --bundle --platform=node --format=esm --target=node22 --outdir=dist-scripts \
      --out-extension:.js=.mjs \
      --banner:js="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);"

# ── Runtime ──────────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    NUXT_TELEMETRY_DISABLED=1 \
    HOST=0.0.0.0 \
    PORT=3000 \
    MIGRATIONS_DIR=/app/migrations \
    MEDIA_DIR=/app/data/media

COPY --from=build --chown=node:node /app/.output ./.output
COPY --from=build --chown=node:node /app/dist-scripts ./scripts
COPY --from=build --chown=node:node /app/server/database/migrations ./migrations
COPY --chmod=755 docker/entrypoint.sh /usr/local/bin/entrypoint.sh
# Uploads go here only when no S3 bucket is configured (mount a volume on it then).
RUN mkdir -p /app/data/media && chown -R node:node /app/data

USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1
ENTRYPOINT ["entrypoint.sh"]
