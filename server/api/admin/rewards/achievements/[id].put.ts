import { eq } from 'drizzle-orm'

/** Changes an achievement; students' levels follow the new steps straight away. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const body = await readValid(event, AchievementDefBody)
  const [row] = await useDb().update(schema.achievementDefs).set(body).where(eq(schema.achievementDefs.id, id)).returning({ id: schema.achievementDefs.id })
  if (!row) throw createError({ statusCode: 404, statusMessage: 'No such achievement.' })
  return row
})
