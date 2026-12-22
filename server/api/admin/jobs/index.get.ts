import { desc, eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({ status: z.enum(['queued', 'active', 'done', 'failed']).optional(), limit: z.coerce.number().int().min(5).max(200).default(50) })

/** Recent jobs, newest first, with counts per status and the queue in use. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const f = queryValid(event, Query)
  const db = useDb()
  const rows = await db.select({
    id: schema.jobs.id, type: schema.jobs.type, status: schema.jobs.status, progress: schema.jobs.progress,
    result: schema.jobs.result, error: schema.jobs.error, attempts: schema.jobs.attempts,
    createdAt: schema.jobs.createdAt, startedAt: schema.jobs.startedAt, finishedAt: schema.jobs.finishedAt,
    // The job's input can be large (an import); the list shows only its size and a few fields.
    summary: sql<Record<string, unknown>>`${schema.jobs.data} - 'items' - 'steps' || jsonb_build_object('steps', jsonb_array_length(${schema.jobs.data}->'steps'), 'items', coalesce(jsonb_array_length(${schema.jobs.data}->'items'), null))`
  }).from(schema.jobs).where(f.status ? eq(schema.jobs.status, f.status) : undefined).orderBy(desc(schema.jobs.id)).limit(f.limit)
  const counts = await db.select({ status: schema.jobs.status, n: sql<number>`count(*)::int` }).from(schema.jobs).groupBy(schema.jobs.status)
  return {
    driver: queueDriver(),
    counts: Object.fromEntries(counts.map(c => [c.status, c.n])) as Partial<Record<'queued' | 'active' | 'done' | 'failed', number>>,
    items: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString(), startedAt: r.startedAt?.toISOString() ?? null, finishedAt: r.finishedAt?.toISOString() ?? null }))
  }
})
