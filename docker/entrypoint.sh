#!/bin/sh
# Migrate, seed the school bank on first start (the seed skips work that is already done),
# then run the Nuxt server.
set -e

node /app/scripts/migrate.mjs

if [ "${SEED_ON_START:-true}" = "true" ]; then
  node /app/scripts/seed-prep.mjs
fi

exec node /app/.output/server/index.mjs
