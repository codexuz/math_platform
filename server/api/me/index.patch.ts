import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  avatar: z.enum(AVATARS).optional(),
  grade: z.number().int().min(1).max(12).nullable().optional(),
  locale: z.enum(['uz', 'ru', 'en']).optional(),
  exam: z.enum(['pm', 'ax', 'mu']).optional(),
  examDate: z.iso.date().nullable().optional(),
  target: z.number().min(0).max(100).nullable().optional(),
  /** Where the student studies; region and district are saved together. */
  place: z.object({ region: z.string().max(4).nullable(), district: z.string().max(80).nullable(), school: z.string().trim().max(120).nullable() }).optional(),
  dailyGoal: z.union(DAILY_GOALS.map(g => z.literal(g))).optional()
})

export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const body = await readValid(event, Body)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, session.id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })

  const set: Partial<typeof schema.users.$inferInsert> = {}
  if (body.name !== undefined) set.name = body.name
  if (body.avatar !== undefined) set.avatar = body.avatar
  if (body.grade !== undefined) set.grade = body.grade
  if (body.locale !== undefined) set.locale = body.locale
  if (body.dailyGoal !== undefined) set.dailyGoal = body.dailyGoal
  if (body.exam !== undefined) set.exam = body.exam
  if (body.place) {
    const place = placeOf(body.place)
    if (body.place.region && !place.region) throw createError({ statusCode: 400, statusMessage: 'region' })
    if (body.place.district && !place.district) throw createError({ statusCode: 400, statusMessage: 'district' })
    Object.assign(set, place)
  }
  if (Object.keys(set).length) await db.update(schema.users).set(set).where(eq(schema.users.id, u.id))
  if (body.examDate !== undefined || body.target !== undefined) {
    const values = { userId: u.id, exam: body.exam ?? prepExam(u.exam), examDate: body.examDate, target: body.target }
    await db.insert(schema.goals).values(values).onConflictDoUpdate({
      target: [schema.goals.userId, schema.goals.exam],
      set: Object.fromEntries(Object.entries({ examDate: body.examDate, target: body.target }).filter(([, v]) => v !== undefined))
    })
  }
  if (body.name) await setUserSession(event, { user: { id: u.id, name: body.name, role: u.role } })
  return { ok: true }
})
