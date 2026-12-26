import { and, asc, eq, gt, sql } from 'drizzle-orm'

/** Copies a mock test as a hidden one right after it, with questions of its own. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { mock } = await mockInCourse(idParam(getRouterParam(event, 'id')))
  const m = schema.mockTests
  return useDb().transaction(async (tx) => {
    await tx.update(m).set({ position: sql`${m.position} + 1` }).where(and(eq(m.courseId, mock.courseId), gt(m.position, mock.position)))
    const { id, createdAt: _, updatedAt: __, ...fields } = mock
    const title = Object.fromEntries(Object.entries(mock.title).map(([k, v]) => [k, `${v} (2)`.slice(-160)])) as Localized
    const [row] = await tx.insert(m).values({ ...fields, title, status: 'draft', position: mock.position + 1 }).returning({ id: m.id })
    const own = await tx.select().from(schema.mockQuestions).where(eq(schema.mockQuestions.mockId, id)).orderBy(asc(schema.mockQuestions.position), asc(schema.mockQuestions.id))
    await addMockQuestions(tx, row!.id, own, user.id)
    return row
  })
})
