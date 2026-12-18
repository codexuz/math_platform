import { asc } from 'drizzle-orm'

/** Everything on the admin Rewards page: daily tasks, how many a day, achievements. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const [quests, achievements, settings] = await Promise.all([
    questDefs(),
    useDb().select().from(schema.achievementDefs).orderBy(asc(schema.achievementDefs.position), asc(schema.achievementDefs.id)),
    questSettings()
  ])
  return { quests, achievements, perDay: settings.perDay }
})
