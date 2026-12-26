import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ ids: z.array(z.number().int().positive()).max(500) })

/** Puts a course's mock tests in the given order. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { ids } = await readValid(event, Body)
  const m = schema.mockTests
  await useDb().transaction(async (tx) => {
    for (const [position, id] of ids.entries()) await tx.update(m).set({ position }).where(and(eq(m.id, id), eq(m.courseId, courseId)))
  })
  return { ok: true }
})
