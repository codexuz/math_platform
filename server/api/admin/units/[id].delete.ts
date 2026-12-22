import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'

/** Deletes a unit with its steps. `steps` is how many steps the admin was told would go. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { steps } = queryValid(event, z.object({ steps: z.coerce.number().int().min(0) }))
  if (await stepsIn(sql`${schema.units.id} = ${id}`) !== steps) throw createError({ statusCode: 409, statusMessage: 'The unit has changed. Look again before deleting it.' })
  await useDb().delete(schema.units).where(eq(schema.units.id, id))
  return { ok: true }
})
