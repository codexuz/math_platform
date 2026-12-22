import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ outcome: z.enum(['fixed', 'dismissed', 'open']) })

/** Closes every open report of a question together: it was fixed, or there was no mistake. "Open" takes that back. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { outcome } = await readValid(event, Body)
  const r = schema.questionReports
  const rows = await useDb().update(r).set({ resolved: outcome !== 'open', dismissed: outcome === 'dismissed' })
    .where(and(eq(r.questionId, id), eq(r.resolved, outcome === 'open'))).returning({ id: r.id })
  return { closed: rows.length }
})
