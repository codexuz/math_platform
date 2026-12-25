import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { REPORT_REASONS } from '#shared/utils/given'

const Body = z.object({
  reason: z.enum(REPORT_REASONS),
  note: z.string().trim().max(500).optional()
})

/**
 * A student reports a question (the flag in the answer feedback banner). One report per student
 * and question: reporting again replaces the reason and reopens it. Admins see open reports
 * in Courses → Reports and on the lesson.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const questionId = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(questionId) || questionId <= 0) throw createError({ statusCode: 400, statusMessage: 'bad_id' })
  const body = await readValid(event, Body)
  const db = useDb()
  const [q] = await db.select({ id: schema.questions.id }).from(schema.questions).where(eq(schema.questions.id, questionId))
  if (!q) throw createError({ statusCode: 404, statusMessage: 'not_found' })
  const note = body.note || null
  await db.insert(schema.questionReports)
    .values({ questionId, userId: user.id, reason: body.reason, note })
    .onConflictDoUpdate({
      target: [schema.questionReports.questionId, schema.questionReports.userId],
      set: { reason: body.reason, note, resolved: false, dismissed: false, createdAt: new Date() }
    })
  return { ok: true }
})
