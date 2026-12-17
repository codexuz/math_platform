import { and, desc, eq, gte, isNotNull, isNull, sql } from 'drizzle-orm'

/** Everything the student home needs in one call: stats, score, today's plan and weak topics. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lang = String(getQuery(event).lang || 'uz')
  const db = useDb()
  const today = tashkentDay()
  const since = addDays(today, -29)

  const days = await db.select().from(schema.activity).where(and(eq(schema.activity.userId, user.id), gte(schema.activity.day, since)))
  const month = days.reduce((m, d) => ({ solved: m.solved + d.solved, correct: m.correct + d.correct, seconds: m.seconds + d.seconds, active: m.active + (d.solved || d.xp ? 1 : 0) }), { solved: 0, correct: 0, seconds: 0, active: 0 })
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6)
    const d = days.find(x => x.day === day)
    return { day, solved: d?.solved ?? 0, xp: d?.xp ?? 0 }
  })

  const mocks = await db.select({ id: schema.attempts.id, score: schema.attempts.score, finishedAt: schema.attempts.finishedAt })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.userId, user.id), eq(schema.attempts.mode, 'mock'), isNotNull(schema.attempts.finishedAt)))
    .orderBy(desc(schema.attempts.finishedAt)).limit(20)
  const scored = mocks.filter(m => m.score)
  const latest = scored[0]
  const best = scored.reduce<number | null>((b, m) => (b === null || m.score!.scaled > b ? m.score!.scaled : b), null)

  // Today's plan: a mixed daily session, the weakest topic, then mistakes or a mock.
  const dayStart = new Date(`${today}T00:00:00+05:00`)
  const doneToday = await db.select({ mode: schema.attempts.mode, topicId: schema.attempts.topicId })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.userId, user.id), gte(schema.attempts.finishedAt, dayStart)))
  const weak = await weakTopics(user.id, 5)
  const [{ mistakes } = { mistakes: 0 }] = await db.select({ mistakes: sql<number>`count(*)::int` }).from(schema.mistakes)
    .where(and(eq(schema.mistakes.userId, user.id), isNull(schema.mistakes.resolvedAt)))
  const lastMockDays = latest?.finishedAt ? Math.floor((Date.now() - latest.finishedAt.getTime()) / 86_400_000) : null

  const plan: { key: string, done: boolean, topicId?: number, topic?: string, count?: number }[] = [
    { key: 'daily', done: doneToday.some(a => a.mode === 'daily') }
  ]
  if (weak[0]) plan.push({ key: 'topic', topicId: weak[0].id, topic: pickLang(weak[0].name, lang), done: doneToday.some(a => a.mode === 'topic' && a.topicId === weak[0]!.id) })
  if (mistakes >= 3) plan.push({ key: 'mistakes', count: mistakes, done: doneToday.some(a => a.mode === 'mistakes') })
  else if (lastMockDays === null || lastMockDays >= 7) plan.push({ key: 'mock', done: doneToday.some(a => a.mode === 'mock') })

  return {
    month: { ...month, accuracy: month.solved ? Math.round((month.correct / month.solved) * 100) : null },
    week,
    score: { latest: latest?.score?.scaled ?? null, band: latest?.score?.band ?? null, best, count: scored.length, history: scored.slice(0, 8).reverse().map(m => m.score!.scaled) },
    plan,
    mistakes,
    weak: weak.map(w => ({ id: w.id, name: pickLang(w.name, lang), level: w.level, seen: w.seen }))
  }
})
