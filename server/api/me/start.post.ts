import { eq } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({ locale: z.enum(['uz', 'ru', 'en']).default('uz'), profile: ProfileBody })

/**
 * The first questions, in the app and on the website: a nickname, an animal, gender, date of birth,
 * where the learner studies, the grade, the first course and the daily goal.
 */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { locale, profile } = await readValid(event, Body)
  const db = useDb()
  if (profile.courseId) {
    const [c] = await db.select({ id: schema.courses.id }).from(schema.courses).where(eq(schema.courses.id, profile.courseId))
    if (!c) throw createError({ statusCode: 400, statusMessage: 'course' })
  }
  const [u] = await db.update(schema.users).set({ ...profile, locale, onboardedAt: new Date() }).where(eq(schema.users.id, id)).returning()
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  if ((await getUserSession(event).catch(() => null))?.user) await setUserSession(event, { user: { id, name: u.name, role: u.role, onboarded: true } })
  return { ok: true }
})
