/**
 * Reward state read from the database: today's tasks, coins, the ranking and the numbers behind
 * achievements. Rules live in shared/utils/game.ts.
 */
import { and, asc, desc, eq, gte, isNotNull, like, lt, sql } from 'drizzle-orm'

const dayStartAt = (day: string) => new Date(`${day}T00:00:00+05:00`)

/** Progress toward every quest kind today. */
export async function questProgress(userId: number, day: string): Promise<Record<QuestKey, number>> {
  const db = useDb()
  const [act] = await db.select().from(schema.activity).where(and(eq(schema.activity.userId, userId), eq(schema.activity.day, day)))
  const lessons = await db.select({ id: schema.attempts.id, correct: schema.attempts.correct, total: sql<number>`cardinality(${schema.attempts.questionIds})` })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), sql`${schema.attempts.mode} <> 'mock'`, gte(schema.attempts.finishedAt, dayStartAt(day))))
  const rows = await db.select({ attemptId: schema.answers.attemptId, correct: schema.answers.correct })
    .from(schema.answers)
    .innerJoin(schema.attempts, eq(schema.attempts.id, schema.answers.attemptId))
    .where(and(eq(schema.attempts.userId, userId), sql`${schema.attempts.mode} <> 'mock'`, gte(schema.answers.answeredAt, dayStartAt(day))))
    .orderBy(asc(schema.answers.answeredAt))
  const byAttempt = new Map<number, boolean[]>()
  for (const r of rows) byAttempt.set(r.attemptId, [...(byAttempt.get(r.attemptId) ?? []), r.correct])
  return {
    xp: act?.xp ?? 0,
    correct: act?.correct ?? 0,
    minutes: Math.floor((act?.seconds ?? 0) / 60),
    lessons: lessons.length,
    perfect: lessons.filter(l => l.total > 0 && l.correct / l.total >= 0.9).length,
    combo: Math.max(0, ...[...byAttempt.values()].map(longestRun))
  }
}

export async function todayQuests(userId: number, day = tashkentDay()) {
  const db = useDb()
  const progress = await questProgress(userId, day)
  const claimed = await db.select({ key: schema.claims.key }).from(schema.claims)
    .where(and(eq(schema.claims.userId, userId), like(schema.claims.key, `q:${day}:%`)))
  const taken = new Set(claimed.map(c => c.key))
  return questsFor(day, userId).map(q => ({
    ...q,
    value: Math.min(progress[q.key], q.target),
    done: progress[q.key] >= q.target,
    claimed: taken.has(`q:${day}:${q.key}`)
  }))
}

/** Adds coins once for a reward key; false when it was already taken. */
export async function claimOnce(userId: number, key: string, coins: number) {
  return useDb().transaction(async (tx) => {
    const [row] = await tx.insert(schema.claims).values({ userId, key, coins }).onConflictDoNothing().returning()
    if (!row) return false
    await tx.update(schema.users).set({ coins: sql`${schema.users.coins} + ${coins}` }).where(eq(schema.users.id, userId))
    return true
  })
}

// ---------- Ranking ----------

/**
 * Everyone who earned XP in a period, ranked (activity rows from `from` to `to`, exclusive). No role
 * filter: admins who play count too, as they do in the contest tables, so their top-bar rank and
 * the leaderboard agree with the XP they see.
 */
export async function ranking(userId: number, from: string, to: string, size = 50) {
  const db = useDb()
  const xp = sql<number>`coalesce(sum(${schema.activity.xp}), 0)::int`
  const rows = await db.select({ userId: schema.users.id, name: schema.users.name, grade: schema.users.grade, xp })
    .from(schema.users)
    .innerJoin(schema.activity, and(eq(schema.activity.userId, schema.users.id), gte(schema.activity.day, from), lt(schema.activity.day, to)))
    .groupBy(schema.users.id)
    .having(sql`sum(${schema.activity.xp}) > 0`)
    .orderBy(desc(xp), asc(schema.users.id))
  const list = rows.map((r, i) => ({ ...r, rank: i + 1, me: r.userId === userId }))
  const mine = list.find(r => r.me) ?? null
  return { players: list.length, me: mine, rows: list.slice(0, size) }
}

// ---------- Achievements ----------

export async function badgeStats(userId: number) {
  const db = useDb()
  const [u] = await db.select({ xp: schema.users.xp, best: schema.users.bestStreak }).from(schema.users).where(eq(schema.users.id, userId))
  const [perfect = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), sql`${schema.attempts.mode} <> 'mock'`, isNotNull(schema.attempts.finishedAt), sql`${schema.attempts.correct} = cardinality(${schema.attempts.questionIds})`))
  const [mocks = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'mock'), isNotNull(schema.attempts.finishedAt)))
  const [topics = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.mastery)
    .where(and(eq(schema.mastery.userId, userId), sql`${schema.mastery.seen} > 0`))
  const [contests = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.plays)
    .where(and(eq(schema.plays.userId, userId), isNotNull(schema.plays.finishedAt)))
  const values: Record<BadgeKey, number> = {
    streak: u?.best ?? 0,
    xp: u?.xp ?? 0,
    perfect: perfect.n,
    topics: topics.n,
    mocks: mocks.n,
    contests: contests.n
  }
  return BADGES.map(b => ({ key: b.key, icon: b.icon, steps: b.steps, value: values[b.key], ...badgeLevel(b.steps, values[b.key]) }))
}
