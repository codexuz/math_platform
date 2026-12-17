import { and, eq, gte } from 'drizzle-orm'

/** The rewards summary for the top bar and the home page: coins, goal, streak week, tasks, rank. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const db = useDb()
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  const today = tashkentDay()
  const monday = weekStart(today)
  const days = await db.select({ day: schema.activity.day, xp: schema.activity.xp, solved: schema.activity.solved })
    .from(schema.activity).where(and(eq(schema.activity.userId, id), gte(schema.activity.day, monday)))
  const todayRow = days.find(d => d.day === today)
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i)
    const d = days.find(x => x.day === day)
    return { day, active: !!(d && (d.xp || d.solved)), today: day === today, future: day > today }
  })
  const rank = await ranking(id, monday, addDays(monday, 7), 0)
  return {
    coins: u.coins,
    freezes: u.freezes,
    boostUntil: u.boostUntil && u.boostUntil.getTime() > Date.now() ? u.boostUntil.toISOString() : null,
    dailyGoal: u.dailyGoal,
    todayXp: todayRow?.xp ?? 0,
    xp: u.xp,
    streak: visibleStreak(u.lastActiveDay, today, u.streak, u.freezes),
    activeToday: u.lastActiveDay === today,
    week,
    quests: await todayQuests(id, today),
    rank: { rank: rank.me?.rank ?? null, xp: rank.me?.xp ?? 0, players: rank.players }
  }
})
