import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ levelId: z.number().int().positive(), ids: z.array(z.number().int().positive()).max(500) })

/** Puts a level's mock tests in the given order. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { levelId, ids } = await readValid(event, Body)
  const m = schema.mockTests
  await useDb().transaction(async (tx) => {
    for (const [position, id] of ids.entries()) await tx.update(m).set({ position }).where(and(eq(m.id, id), eq(m.courseId, courseId), eq(m.levelId, levelId)))
  })
  return { ok: true }
})
