import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ ids: z.array(z.number().int().positive()).max(500) })

/** Puts the course's lessons in the given order. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { ids } = await readValid(event, Body)
  await useDb().transaction(async (tx) => {
    for (const [i, id] of ids.entries()) await tx.update(schema.lessons).set({ position: i }).where(and(eq(schema.lessons.id, id), eq(schema.lessons.courseId, courseId)))
  })
  return { ok: true }
})
