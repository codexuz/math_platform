import { sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.union([
  z.object({ blockId: z.number().int().positive(), at: z.number().min(0).max(24 * 3600) }),
  z.object({ done: z.literal(true) }),
  z.object({ words: z.literal(true) })
])

/** Where the student stopped in one of the lecture's videos (sent every few seconds while playing), or that they went through all of it or through the words. */
export default defineEventHandler(async (event) => {
  const { id: userId } = await requireUser(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, Body)
  await reachLesson(userId, id)
  const db = useDb()
  if (!('blockId' in body)) {
    const now = new Date()
    const set = 'done' in body ? { completedAt: now } : { wordsAt: now }
    await db.insert(schema.lessonProgress).values({ userId, lessonId: id, ...set })
      .onConflictDoUpdate({ target: [schema.lessonProgress.userId, schema.lessonProgress.lessonId], set: { ...set, updatedAt: now } })
    return { ok: true, ...await settleLesson(userId, id) }
  }
  const pos = { [String(body.blockId)]: Math.floor(body.at) }
  await db.insert(schema.lessonProgress).values({ userId, lessonId: id, positions: pos })
    .onConflictDoUpdate({
      target: [schema.lessonProgress.userId, schema.lessonProgress.lessonId],
      set: { positions: sql`${schema.lessonProgress.positions} || ${JSON.stringify(pos)}::jsonb`, updatedAt: new Date() }
    })
  return { ok: true }
})
