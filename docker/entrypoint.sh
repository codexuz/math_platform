#!/bin/sh
# Migrate, then run the Nuxt server.
set -e

node /app/scripts/migrate.mjs

exec node /app/.output/server/index.mjs
