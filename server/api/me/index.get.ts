import { eq } from 'drizzle-orm'

/** The signed-in student: profile, XP and the streak as it stands today. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id))
  if (!u) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  }
  const courses = await openCourses()
  const course = courseOf(u, courses)
  return {
    id: u.id,
    name: u.name,
    phone: u.phone,
    /** Whether a password is set (for the iPhone app). */
    password: !!u.passwordHash,
    telegram: u.telegramSub ? { username: u.telegramUsername, id: u.telegramId } : null,
    google: u.googleSub ? { email: u.googleEmail } : null,
    role: u.role,
    avatar: u.avatar,
    courseId: u.courseId,
    /** What the open course teaches: a language or maths. */
    subject: course?.subject ?? null,
    grade: u.grade,
    gender: u.gender,
    birthDate: u.birthDate,
    region: u.region,
    district: u.district,
    school: u.school,
    locale: u.locale,
    xp: u.xp,
    streak: visibleStreak(u.lastActiveDay, tashkentDay(), u.streak, u.freezes),
    coins: u.coins,
    bestStreak: u.bestStreak,
    activeToday: u.lastActiveDay === tashkentDay()
  }
})
