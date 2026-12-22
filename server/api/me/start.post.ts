import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Body = z.object({
  who: z.enum(['me', 'child']),
  locale: z.enum(['uz', 'ru', 'en']).default('uz'),
  profile: ChildBody,
  /** For exam preparation: where the student studies and when the exam is. */
  place: PlaceBody.optional(),
  examDate: z.iso.date().nullable().optional()
})

/**
 * The first questions, in the app and on the website: who will play (the account's owner or a
 * child), with a nickname, an animal, the grade, the first course and the daily goal. Answers with
 * the profile to play as; the website's session plays as it from here on.
 */
export default defineEventHandler(async (event) => {
  const { id } = await requireAccount(event)
  const { who, locale, profile, place, examDate } = await readValid(event, Body)
  const db = useDb()
  if (profile.courseId) {
    const [c] = await db.select({ id: schema.courses.id }).from(schema.courses).where(eq(schema.courses.id, profile.courseId))
    if (!c) throw createError({ statusCode: 400, statusMessage: 'course' })
  }
  // First, so a child's profile starts in the same language.
  await db.update(schema.users).set({ locale }).where(eq(schema.users.id, id))
  const profileId = who === 'child' ? await addChild(id, profile) : id
  await db.update(schema.users).set({ ...(who === 'me' ? profile : { role: sql`case when ${schema.users.role} = 'student' then 'parent' else ${schema.users.role} end` }), onboardedAt: new Date() }).where(eq(schema.users.id, id))
  if (place) await db.update(schema.users).set(placeOf(place)).where(eq(schema.users.id, profileId))
  if (examDate) {
    await db.insert(schema.goals).values({ userId: profileId, exam: profile.exam ?? 'pm', examDate })
      .onConflictDoUpdate({ target: [schema.goals.userId, schema.goals.exam], set: { examDate } })
  }
  if ((await getUserSession(event).catch(() => null))?.user) {
    const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id))
    await setUserSession(event, { user: { id, name: u!.name, role: u!.role, onboarded: true } })
    await playAs(event, profileId)
  }
  return { profileId }
})
