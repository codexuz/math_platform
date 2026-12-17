import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from '../database/schema'

let client: ReturnType<typeof postgres> | undefined
let instance: ReturnType<typeof drizzle<typeof schema>> | undefined

/** One connection pool per server process. */
export function useDb() {
  if (!instance) {
    const url = useRuntimeConfig().databaseUrl || process.env.DATABASE_URL
    if (!url) throw createError({ statusCode: 500, statusMessage: 'DATABASE_URL is not set' })
    client = postgres(url, { max: 10, idle_timeout: 30 })
    instance = drizzle(client, { schema })
  }
  return instance
}

export { schema }
export type Db = ReturnType<typeof useDb>
