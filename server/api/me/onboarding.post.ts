import { eq } from 'drizzle-orm'

/** A new student's onboarding answers: who they are, where they study, the exam and the goal. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const body = await readValid(event, OnbAnswers)
  const db = useDb()
  const [u] = await db.update(schema.users)
    .set({ name: body.name, grade: body.grade ?? null, exam: body.exam, ...placeOf(body), onboardedAt: new Date() })
    .where(eq(schema.users.id, id)).returning()
  if (!u) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  await db.transaction(async (tx) => {
    await tx.delete(schema.goals).where(eq(schema.goals.userId, id))
    await tx.insert(schema.goals).values({ userId: id, exam: body.exam, examDate: body.examDate ?? null, target: body.target ?? null })
  })
  await setUserSession(event, { user: { id: u.id, name: u.name, role: u.role, onboarded: true } })
  return { ok: true }
})
