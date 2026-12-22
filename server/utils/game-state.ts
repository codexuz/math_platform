/**
 * Reward state read from the database: today's tasks and the achievements (both defined by admins),
 * coins, the ranking. Rules live in shared/utils/game.ts.
 */
import { and, asc, desc, eq, gte, isNotNull, isNull, like, lt, sql } from 'drizzle-orm'

const dayStartAt = (day: string) => new Date(`${day}T00:00:00+05:00`)

/** Progress toward every quest kind today. */
export async function questProgress(userId: number, day: string): Promise<Record<QuestKey, number>> {
  const db = useDb()
  const [act] = await db.select().from(schema.activity).where(and(eq(schema.activity.userId, userId), eq(schema.activity.day, day)))
  const lessons = await db.select({ id: schema.attempts.id, correct: schema.attempts.correct, total: sql<number>`cardinality(${schema.attempts.questionIds})` })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), sql`${schema.attempts.mode} <> 'test'`, gte(schema.attempts.finishedAt, dayStartAt(day))))
  const rows = await db.select({ attemptId: schema.answers.attemptId, correct: schema.answers.correct })
    .from(schema.answers)
    .innerJoin(schema.attempts, eq(schema.attempts.id, schema.answers.attemptId))
    .where(and(eq(schema.attempts.userId, userId), sql`${schema.attempts.mode} <> 'test'`, gte(schema.answers.answeredAt, dayStartAt(day))))
    .orderBy(asc(schema.answers.answeredAt))
  const plays = await db.select({ correct: schema.levelPlays.correct, total: schema.levelPlays.total, combo: schema.levelPlays.combo }).from(schema.levelPlays)
    .where(and(eq(schema.levelPlays.userId, userId), gte(schema.levelPlays.finishedAt, dayStartAt(day))))
  const byAttempt = new Map<number, boolean[]>()
  for (const r of rows) byAttempt.set(r.attemptId, [...(byAttempt.get(r.attemptId) ?? []), r.correct])
  return {
    xp: act?.xp ?? 0,
    correct: act?.correct ?? 0,
    minutes: Math.floor((act?.seconds ?? 0) / 60),
    lessons: lessons.length + plays.length,
    perfect: lessons.filter(l => l.total > 0 && l.correct / l.total >= 0.9).length + plays.filter(p => p.total > 0 && p.correct / p.total >= 0.9).length,
    combo: Math.max(0, ...plays.map(p => p.combo), ...[...byAttempt.values()].map(longestRun))
  }
}

/** Admin settings for daily tasks. */
export const questSettings = () => getSetting('quests', { perDay: QUESTS_PER_DAY })

/** Every task admins defined, in their order. */
export async function questDefs() {
  return useDb().select().from(schema.questDefs).orderBy(asc(schema.questDefs.position), asc(schema.questDefs.id))
}

/** Today's tasks (as admins set them) with the student's progress and whether the coins were taken. */
export async function todayQuests(userId: number, day = tashkentDay()) {
  const db = useDb()
  const [defs, { perDay }, progress] = await Promise.all([questDefs(), questSettings(), questProgress(userId, day)])
  const claimed = await db.select({ key: schema.claims.key }).from(schema.claims)
    .where(and(eq(schema.claims.userId, userId), like(schema.claims.key, `q:${day}:%`)))
  const taken = new Set(claimed.map(c => c.key))
  return pickQuests(defs, day, userId, perDay).map(q => ({
    id: q.id,
    metric: q.metric,
    target: q.target,
    coins: q.coins,
    icon: q.icon,
    title: q.title,
    value: Math.min(progress[q.metric] ?? 0, q.target),
    done: (progress[q.metric] ?? 0) >= q.target,
    claimed: taken.has(`q:${day}:${q.id}`)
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
  const rows = await db.select({ userId: schema.users.id, name: schema.users.name, avatar: schema.users.avatar, grade: schema.users.grade, xp })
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
    .where(and(eq(schema.attempts.userId, userId), sql`${schema.attempts.mode} <> 'test'`, isNotNull(schema.attempts.finishedAt), sql`${schema.attempts.correct} = cardinality(${schema.attempts.questionIds})`))
  const [clean = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.levelPlays)
    .where(and(eq(schema.levelPlays.userId, userId), isNotNull(schema.levelPlays.finishedAt), sql`${schema.levelPlays.total} > 0 and ${schema.levelPlays.correct} = ${schema.levelPlays.total}`))
  const [levels = { n: 0 }] = await db.select({ n: sql<number>`(select count(*)::int from lesson_progress p where p.user_id = ${userId} and p.done_at is not null) + (select count(*)::int from level_results r where r.user_id = ${userId})` }).from(sql`(select 1) x`)
  const [tests = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'test'), isNull(schema.attempts.exerciseId), isNotNull(schema.attempts.finishedAt)))
  const [topics = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.mastery)
    .where(and(eq(schema.mastery.userId, userId), sql`${schema.mastery.seen} > 0`))
  const [contests = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.plays)
    .where(and(eq(schema.plays.userId, userId), isNotNull(schema.plays.finishedAt)))
  const values: Record<BadgeKey, number> = {
    streak: u?.best ?? 0,
    xp: u?.xp ?? 0,
    perfect: perfect.n + clean.n,
    topics: topics.n + levels.n,
    tests: tests.n,
    contests: contests.n
  }
  const defs = await db.select().from(schema.achievementDefs).where(eq(schema.achievementDefs.active, true))
    .orderBy(asc(schema.achievementDefs.position), asc(schema.achievementDefs.id))
  // Contests belong to exam preparation: without it their badge could not be earned.
  return defs.filter(b => EXAM_PREP || b.metric !== 'contests').map((b) => {
    const steps = [...b.steps].sort((x, y) => x - y)
    const value = values[b.metric] ?? 0
    return { id: b.id, metric: b.metric, icon: b.icon, color: b.color, name: b.name, hint: b.hint, steps, value, ...badgeLevel(steps, value) }
  })
}
