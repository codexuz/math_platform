import { asc, eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({
  levelId: z.number().int().positive(),
  about: z.string().trim().max(2000),
  units: z.number().int().min(1).max(8),
  lessons: z.number().int().min(1).max(8),
  review: z.boolean(),
  test: z.boolean()
})

/** Plans units and lessons for a level with AI. Nothing is saved: the admin edits the plan first. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const db = useDb()
  const [row] = await db.select({ level: schema.courseLevels.title, course: schema.courses.title, subject: schema.courses.subject }).from(schema.courseLevels)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.courseLevels.courseId)).where(eq(schema.courseLevels.id, body.levelId))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const have = await db.select({ title: schema.units.title }).from(schema.units).where(eq(schema.units.levelId, body.levelId)).orderBy(asc(schema.units.position))
  const say = (t: Localized) => t.en || t.uz
  const out = await aiJson<unknown>({
    feature: 'course', system: COURSE_SYSTEM, userId: user.id, timeoutMs: 180_000,
    prompt: outlinePrompt({ ...body, subject: row.subject, course: say(row.course), level: say(row.level), have: have.map(u => say(u.title)) })
  })
  const units = toOutline(out, body)
  if (!units.length) throw createError({ statusCode: 502, statusMessage: 'The model sent no usable plan. Try again.' })
  return { units }
})
