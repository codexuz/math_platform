import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ ids: z.array(z.number().int().positive()).max(200) })

/** The courses in a new order (as listed). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { ids } = await readValid(event, Body)
  await useDb().transaction(async (tx) => {
    for (const [i, id] of ids.entries()) await tx.update(schema.courses).set({ position: i }).where(eq(schema.stories.id, id))
  })
  return { ok: true }
})
