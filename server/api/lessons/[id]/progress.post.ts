import { sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.union([
  z.object({ blockId: z.number().int().positive(), at: z.number().min(0).max(24 * 3600) }),
  z.object({ done: z.literal(true) })
])

/** Where the student stopped in one of the lecture's videos (sent every few seconds while playing), or that they went through all of it. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, Body)
  const { locked } = await openLesson(userId, id)
  if (locked) throw createError({ statusCode: 403, statusMessage: 'locked' })
  const db = useDb()
  if ('done' in body) {
    const now = new Date()
    await db.insert(schema.lessonProgress).values({ userId, lessonId: id, completedAt: now })
      .onConflictDoUpdate({ target: [schema.lessonProgress.userId, schema.lessonProgress.lessonId], set: { completedAt: now, updatedAt: now } })
    return { ok: true }
  }
  const pos = { [String(body.blockId)]: Math.floor(body.at) }
  await db.insert(schema.lessonProgress).values({ userId, lessonId: id, positions: pos })
    .onConflictDoUpdate({
      target: [schema.lessonProgress.userId, schema.lessonProgress.lessonId],
      set: { positions: sql`${schema.lessonProgress.positions} || ${JSON.stringify(pos)}::jsonb`, updatedAt: new Date() }
    })
  return { ok: true }
})
