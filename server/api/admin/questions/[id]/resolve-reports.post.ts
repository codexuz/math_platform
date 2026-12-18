import { and, eq } from 'drizzle-orm'

/** Marks a question's open student reports as dealt with (after fixing it, or when they are wrong). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const rows = await useDb().update(schema.questionReports).set({ resolved: true })
    .where(and(eq(schema.questionReports.questionId, id), eq(schema.questionReports.resolved, false)))
    .returning({ id: schema.questionReports.id })
  return { resolved: rows.length }
})
