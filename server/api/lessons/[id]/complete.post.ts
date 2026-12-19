import { and, eq, isNull } from 'drizzle-orm'

/** Marks the lesson finished; the first time, it gives LESSON_XP and counts for the streak. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { locked } = await openLesson(userId, id)
  if (locked) throw createError({ statusCode: 403, statusMessage: 'locked' })
  const db = useDb()
  const xp = await db.transaction(async (tx) => {
    await tx.insert(schema.lessonProgress).values({ userId, lessonId: id }).onConflictDoNothing()
    const [row] = await tx.update(schema.lessonProgress).set({ completedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(schema.lessonProgress.userId, userId), eq(schema.lessonProgress.lessonId, id), isNull(schema.lessonProgress.completedAt)))
      .returning({ lessonId: schema.lessonProgress.lessonId })
    if (!row) return 0
    const gain = LESSON_XP * await xpFactor(tx, userId)
    await touchDay(tx, userId, { xp: gain })
    return gain
  })
  return { xp }
})
