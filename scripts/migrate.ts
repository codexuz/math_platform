/**
 * Applies the SQL migrations in server/database/migrations (or MIGRATIONS_DIR) with drizzle's
 * runtime migrator, so a production image can migrate without drizzle-kit.
 *
 *   npx tsx scripts/migrate.ts
 */
import 'dotenv/config'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')
const migrationsFolder = process.env.MIGRATIONS_DIR || 'server/database/migrations'

const client = postgres(url, { max: 1, onnotice: () => {} })
try {
  await migrate(drizzle(client), { migrationsFolder })
  console.log(`Migrations applied from ${migrationsFolder}.`)
} finally {
  await client.end()
}
