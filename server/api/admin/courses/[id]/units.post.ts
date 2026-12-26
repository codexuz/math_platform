import { eq, sql } from 'drizzle-orm'

const Body = UnitBody.partial()

/** Adds a unit at the end of a course. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const courseId = idParam(getRouterParam(event, 'id'))
  const { title = NEW_UNIT, image, emoji = '', chestCoins } = await readValid(event, Body)
  await subjectOf(courseId)
  const db = useDb()
  const [{ next } = { next: 0 }] = await db.select({ next: sql<number>`coalesce(max(${schema.units.position}) + 1, 0)::int` }).from(schema.units).where(eq(schema.units.courseId, courseId))
  const [row] = await db.insert(schema.units).values({ courseId, title, image, emoji, chestCoins, position: next }).returning({ id: schema.units.id })
  return row
})
