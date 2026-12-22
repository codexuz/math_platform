import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  avatar: z.enum(AVATARS).optional(),
  grade: z.number().int().min(1).max(MAX_GRADE).nullable().optional(),
  locale: z.enum(['uz', 'ru', 'en']).optional(),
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
  if (Object.keys(set).length) await db.update(schema.users).set(set).where(eq(schema.users.id, u.id))
  // The cookie holds the account's name, not a child's.
  if (body.name && u.parentId === null) await setUserSession(event, { user: { id: u.id, name: body.name, role: u.role } })
  return { ok: true }
})
