/**
 * Reward state read from the database: today's tasks and the achievements (both defined by admins),
 * coins, the ranking. Rules live in shared/utils/game.ts.
 */
import { and, asc, eq, gte, inArray, isNotNull, isNull, like, lt, sql } from 'drizzle-orm'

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

const STANDINGS_MS = 30_000
const standings = new Map<string, { until: number, read: Promise<Standings> }>()

/**
 * Everyone's XP over the days from `from` to `to` (exclusive), read at most every 30 seconds however
 * many ask: adding up all learners' days for each visit is what slowed the home page as users grew.
 */
function standingsOf(from: string, to: string) {
  const key = `${from} ${to}`
  const now = Date.now()
  const hit = standings.get(key)
  if (hit && hit.until > now) return hit.read
  for (const [k, v] of standings) if (v.until <= now) standings.delete(k)
  const a = schema.activity
  const xp = sql<number>`sum(${a.xp})::int`
  const read = useDb().select({ userId: a.userId, xp }).from(a).where(and(gte(a.day, from), lt(a.day, to)))
    .groupBy(a.userId).having(sql`sum(${a.xp}) > 0`).then(toStandings)
  standings.set(key, { until: now + STANDINGS_MS, read })
  read.catch(() => standings.delete(key))
  return read
}

/** The learner's own XP over the same days, as it is right now. */
async function xpBetween(userId: number, from: string, to: string) {
  const a = schema.activity
  const [r] = await useDb().select({ xp: sql<number>`coalesce(sum(${a.xp}), 0)::int` }).from(a).where(and(eq(a.userId, userId), gte(a.day, from), lt(a.day, to)))
  return r?.xp ?? 0
}

/** Only the learner's place, for the top bar: no names are read. */
export async function rankOf(userId: number, from: string, to: string) {
  const [s, xp] = await Promise.all([standingsOf(from, to), xpBetween(userId, from, to)])
  return { ...standingIn(s, userId, xp), xp }
}

/**
 * The XP ranking over a period (days from `from` to `to`, exclusive). No role
 * filter: admins who play count too, so their top-bar rank and
 * the leaderboard agree with the XP they see.
 */
export async function ranking(userId: number, from: string, to: string, size = 50) {
  const [s, xp] = await Promise.all([standingsOf(from, to), xpBetween(userId, from, to)])
  const { rank, players } = standingIn(s, userId, xp)
  const top = topOf(s, userId, xp, size)
  const u = schema.users
  const people = new Map((await useDb().select({ userId: u.id, name: u.name, avatar: u.avatar, grade: u.grade }).from(u)
    .where(inArray(u.id, [...new Set([...top.map(r => r.userId), userId])]))).map(p => [p.userId, p]))
  // Someone deleted within the last half minute is left out.
  const row = (r: { userId: number, xp: number, rank: number }) => {
    const p = people.get(r.userId)
    return p ? [{ ...p, xp: r.xp, rank: r.rank, me: r.userId === userId }] : []
  }
  return { players, me: rank === null ? null : row({ userId, xp, rank })[0] ?? null, rows: top.flatMap(row) }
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
  const values: Record<BadgeKey, number> = {
    streak: u?.best ?? 0,
    xp: u?.xp ?? 0,
    perfect: perfect.n + clean.n,
    lessons: levels.n,
    tests: tests.n
  }
  const defs = await db.select().from(schema.achievementDefs).where(eq(schema.achievementDefs.active, true))
    .orderBy(asc(schema.achievementDefs.position), asc(schema.achievementDefs.id))
  return defs.map((b) => {
    const steps = [...b.steps].sort((x, y) => x - y)
    const value = values[b.metric] ?? 0
    return { id: b.id, metric: b.metric, icon: b.icon, color: b.color, name: b.name, hint: b.hint, steps, value, ...badgeLevel(steps, value) }
  })
}
