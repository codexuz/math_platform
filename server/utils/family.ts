/**
 * Children's profiles: rows of `users` with a `parentId`, so XP, streaks and the ranking work for
 * them as for anyone. The app sends the profile in `X-Profile` with the parent's token.
 */
import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'

export const ChildBody = z.object({
  /** A nickname: the ranking shows it. */
  name: z.string().trim().min(2).max(20),
  avatar: z.enum(AVATARS),
  grade: z.number().int().min(1).max(MAX_GRADE),
  courseId: z.number().int().positive().optional(),
  dailyGoal: z.union(DAILY_GOALS.map(g => z.literal(g))).optional(),
  exam: z.enum(['pm', 'ax', 'mu']).optional()
})

export async function addChild(parentId: number, body: z.infer<typeof ChildBody>) {
  return useDb().transaction(async (tx) => {
    // Locked, so two requests at once cannot pass the limit together.
    const [parent] = await tx.select().from(schema.users).where(eq(schema.users.id, parentId)).for('update')
    if (!parent) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
    const [{ n } = { n: 0 }] = await tx.select({ n: sql<number>`count(*)::int` }).from(schema.users).where(eq(schema.users.parentId, parentId))
    if (n >= CHILDREN_MAX) throw createError({ statusCode: 409, statusMessage: 'too_many' })
    const exam = body.exam ?? prepExam(parent.exam)
    const [child] = await tx.insert(schema.users).values({
      name: body.name, avatar: body.avatar, grade: body.grade, courseId: body.courseId, dailyGoal: body.dailyGoal, exam,
      parentId, locale: parent.locale, onboardedAt: new Date()
    }).returning({ id: schema.users.id })
    await tx.insert(schema.goals).values({ userId: child!.id, exam })
    return child!.id
  })
}

/** Whether the learner is a child's profile (no AI tutor for them). */
export async function isChild(userId: number) {
  const [u] = await useDb().select({ parentId: schema.users.parentId }).from(schema.users).where(eq(schema.users.id, userId))
  return !!u?.parentId
}
