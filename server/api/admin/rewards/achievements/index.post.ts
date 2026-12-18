/** Adds an achievement. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, AchievementDefBody)
  const [row] = await useDb().insert(schema.achievementDefs).values(body).returning({ id: schema.achievementDefs.id })
  return row
})
