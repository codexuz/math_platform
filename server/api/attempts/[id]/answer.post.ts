import { z } from 'zod'
import { and, eq, sql } from 'drizzle-orm'

const Given = z.union([z.string().max(200), z.array(z.string().max(20)).max(10), z.record(z.string().max(10), z.string().max(200))])
const Body = z.object({
  questionId: z.number().int().positive(),
  given: Given.nullable(),
  timeMs: z.number().int().min(0).max(3_600_000).default(0),
  flagged: z.boolean().optional(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
})

/**
 * Practice: marks the answer and shows the solution (one try per question).
 * Mock: saves the answer silently; it can be changed until the paper is finished.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readValid(event, Body)
  const attempt = await ownAttempt(user.id, id)
  if (attempt.finishedAt) throw createError({ statusCode: 409, statusMessage: 'finished' })
  if (!attempt.questionIds.includes(body.questionId)) throw createError({ statusCode: 400, statusMessage: 'Not in this session' })
  const [q] = await questionsByIds([body.questionId])
  if (!q) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const db = useDb()
  const mark = markAnswer(q.answer, body.given)

  if (attempt.mode === 'mock') {
    if (attempt.deadlineAt && attempt.deadlineAt.getTime() + GRACE_MS < Date.now()) {
      await finishAttempt(attempt)
      throw createError({ statusCode: 409, statusMessage: 'time_up' })
    }
    await db.insert(schema.answers).values({ attemptId: id, questionId: q.id, given: body.given, correct: mark.correct, share: mark.share, flagged: body.flagged ?? false, timeMs: body.timeMs })
      .onConflictDoUpdate({
        target: [schema.answers.attemptId, schema.answers.questionId],
        set: { given: body.given, correct: mark.correct, share: mark.share, flagged: body.flagged ?? false, answeredAt: new Date() }
      })
    return { saved: true }
  }

  const text = pickLang(q.content, body.lang)
  const reveal = { answer: describeAnswer(q.answer, q.type, text), solution: text.solution ?? '', key: choiceKey(q.answer), video: await questionVideo(q.id, body.lang) }
  const [prev] = await db.select().from(schema.answers).where(and(eq(schema.answers.attemptId, id), eq(schema.answers.questionId, q.id)))
  if (prev) return { correct: prev.correct, share: prev.share, parts: markAnswer(q.answer, prev.given).parts, xp: 0, ...reveal }

  const xp = Math.round(XP.answer * mark.share) * await xpFactor(db, user.id)
  await db.transaction(async (tx) => {
    await tx.insert(schema.answers).values({ attemptId: id, questionId: q.id, given: body.given, correct: mark.correct, share: mark.share, timeMs: body.timeMs })
    await tx.update(schema.attempts).set({ xp: sql`${schema.attempts.xp} + ${xp}` }).where(eq(schema.attempts.id, id))
    await updateMastery(tx, user.id, q.topicId, mark.share, q.difficulty)
    await noteMistake(tx, user.id, q.id, mark.correct)
    await touchDay(tx, user.id, { solved: 1, correct: mark.correct ? 1 : 0, seconds: Math.min(body.timeMs, 300_000) / 1000, xp })
  })
  return { correct: mark.correct, share: mark.share, parts: mark.parts, xp, ...reveal }
})
