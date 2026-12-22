import { and, eq } from 'drizzle-orm'

/** The signed-in student: profile, goal, XP and the streak as it stands today. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id))
  if (!u) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  }
  const exam = prepExam(u.exam)
  const [goal] = await db.select().from(schema.goals).where(and(eq(schema.goals.userId, id), eq(schema.goals.exam, exam)))
  return {
    id: u.id,
    name: u.name,
    phone: u.phone,
    telegram: u.telegramSub ? { username: u.telegramUsername, id: u.telegramId } : null,
    role: u.role,
    child: u.parentId !== null,
    avatar: u.avatar,
    courseId: u.courseId,
    dailyGoal: u.dailyGoal,
    grade: u.grade,
    place: { region: u.region, district: u.district, school: u.school },
    locale: u.locale,
    exam,
    xp: u.xp,
    streak: visibleStreak(u.lastActiveDay, tashkentDay(), u.streak, u.freezes),
    coins: u.coins,
    bestStreak: u.bestStreak,
    activeToday: u.lastActiveDay === tashkentDay(),
    goal: { examDate: goal?.examDate ?? null, target: goal?.target ?? null }
  }
})
