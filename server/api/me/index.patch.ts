import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object(aboutFields).partial().extend({
  name: z.string().trim().min(2).max(60).optional(),
  avatar: z.enum(AVATARS).optional(),
  locale: z.enum(['uz', 'ru', 'en']).optional(),
  dailyGoal: z.union(DAILY_GOALS.map(g => z.literal(g))).optional()
}).refine(b => (b.region === undefined && b.district === undefined) || isDistrictOf(b.region, b.district), { message: 'district', path: ['district'] })

/** Changes what the student says about themselves. A region comes with its district. */
export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const body = await readValid(event, Body)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, session.id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })

  if (Object.values(body).some(v => v !== undefined)) await db.update(schema.users).set(body).where(eq(schema.users.id, u.id))
  if (body.name) await setUserSession(event, { user: { id: u.id, name: body.name, role: u.role } })
  return { ok: true }
})
