import { and, asc, eq, gte, isNotNull } from 'drizzle-orm'

/** Progress over time: daily activity, test scores, accuracy by topic and by question type. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lang = String(getQuery(event).lang || 'uz')
  const db = useDb()
  const today = tashkentDay()
  const since = addDays(today, -29)
  const rows = await db.select().from(schema.activity).where(and(eq(schema.activity.userId, user.id), gte(schema.activity.day, since)))
  const days = Array.from({ length: 30 }, (_, i) => {
    const day = addDays(since, i)
    const d = rows.find(r => r.day === day)
    return { day, solved: d?.solved ?? 0, correct: d?.correct ?? 0, minutes: Math.round((d?.seconds ?? 0) / 60), xp: d?.xp ?? 0 }
  })
  const tests = await db.select({ id: schema.attempts.id, score: schema.attempts.score, finishedAt: schema.attempts.finishedAt, title: schema.lessons.title })
    .from(schema.attempts).innerJoin(schema.lessons, eq(schema.lessons.id, schema.attempts.lessonId))
    .where(and(eq(schema.attempts.userId, user.id), eq(schema.attempts.mode, 'test'), isNotNull(schema.attempts.finishedAt)))
    .orderBy(asc(schema.attempts.finishedAt))

  const byType = await db.select({ type: schema.questions.type, correct: schema.answers.correct, share: schema.answers.share })
    .from(schema.answers)
    .innerJoin(schema.attempts, eq(schema.attempts.id, schema.answers.attemptId))
    .innerJoin(schema.questions, eq(schema.questions.id, schema.answers.questionId))
    .where(eq(schema.attempts.userId, user.id))
  const types = new Map<string, { n: number, earned: number }>()
  for (const r of byType) {
    const t = types.get(r.type) ?? { n: 0, earned: 0 }
    t.n++
    t.earned += r.share
    types.set(r.type, t)
  }

  const mastery = await db.select({ id: schema.topics.id, name: schema.topics.name, level: schema.mastery.level, seen: schema.mastery.seen, correct: schema.mastery.correct })
    .from(schema.mastery).innerJoin(schema.topics, eq(schema.topics.id, schema.mastery.topicId))
    .where(eq(schema.mastery.userId, user.id))

  return {
    days,
    tests: tests.filter(x => x.score).map(x => ({ id: x.id, title: pickLang(x.title, lang), at: x.finishedAt!.toISOString(), scaled: x.score!.scaled, raw: x.score!.raw, max: x.score!.max })),
    types: [...types.entries()].map(([type, t]) => ({ type, answered: t.n, accuracy: Math.round((t.earned / t.n) * 100) })),
    topics: mastery.map(m => ({ id: m.id, name: pickLang(m.name, lang), level: m.level, seen: m.seen, accuracy: m.seen ? Math.round((m.correct / m.seen) * 100) : 0 })).sort((a, b) => a.level - b.level)
  }
})
