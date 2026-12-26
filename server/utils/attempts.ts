/**
 * Tries at questions: practice (an exercise, a review) marks each answer at once; a test (and an
 * exercise set so) keeps answers silent until it is finished or its time runs out, then scores it.
 * Each question counts for the points its teacher gave it.
 */
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'

export const PRACTICE_SIZE = 10
/** A test still accepts answers this long after its deadline (slow networks). */
export const GRACE_MS = 30_000

export async function ownAttempt(userId: number, id: number) {
  const [a] = await useDb().select().from(schema.attempts).where(and(eq(schema.attempts.id, id), eq(schema.attempts.userId, userId)))
  if (!a) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return a
}

export async function questionsByIds(ids: number[]) {
  if (!ids.length) return []
  const rows = await useDb().select().from(schema.questions).where(inArray(schema.questions.id, ids))
  const byId = new Map(rows.map(r => [r.id, r]))
  return ids.map(id => byId.get(id)).filter((q): q is NonNullable<typeof q> => !!q)
}

/** The questions of a try as it asks them: mixed the same way each time it is opened, marked or looked through. */
export async function attemptQuestions(attempt: Pick<typeof schema.attempts.$inferSelect, 'id' | 'questionIds' | 'mixed'>, only?: number) {
  return (await questionsByIds(only ? [only] : attempt.questionIds)).map(q => arrange(q, attempt.id * 7919 + q.id, attempt.mixed))
}

export async function startAttempt(userId: number, input: { mode: 'lesson', lessonId: number, again?: boolean } | { mode: 'test', lessonId: number } | { mode: 'exercise', exerciseId: number }) {
  const db = useDb()
  if (input.mode === 'exercise') return startExercise(userId, input.exerciseId)
  if (input.mode === 'test') {
    // Timed, saved silently and scored at the end. An unfinished one with time left goes on.
    const { lesson } = await reachLesson(userId, input.lessonId)
    const [open] = await db.select().from(schema.attempts)
      .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'test'), eq(schema.attempts.lessonId, lesson.id), isNull(schema.attempts.exerciseId), isNull(schema.attempts.finishedAt)))
      .orderBy(desc(schema.attempts.startedAt)).limit(1)
    if (open && open.deadlineAt && open.deadlineAt.getTime() + GRACE_MS > Date.now()) return open.id
    if (open) await finishAttempt(open)
    const ids = (await testQuestions([lesson.id])).get(lesson.id) ?? []
    if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
    const [a] = await db.insert(schema.attempts).values({
      userId, mode: 'test', lessonId: lesson.id, questionIds: ids,
      deadlineAt: new Date(Date.now() + lesson.testMinutes * 60_000)
    }).returning({ id: schema.attempts.id })
    return a!.id
  }
  // Some of the unit's problems. An unfinished try goes on.
  const { lesson } = await reachLesson(userId, input.lessonId)
  if (lesson.kind !== 'review') {
    // A lesson: the first of its exercises with questions that is not passed yet.
    const own = (await exercisesOf([lesson.id])).filter(x => x.form !== 'game')
    const at = await standings(userId, own)
    const next = own.find(x => !at.get(x.id)?.passed) ?? own[0]
    if (!next) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
    return startExercise(userId, next.id)
  }
  if (!input.again) {
    const [open] = await db.select({ id: schema.attempts.id }).from(schema.attempts)
      .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'lesson'), eq(schema.attempts.lessonId, lesson.id), isNull(schema.attempts.exerciseId), isNull(schema.attempts.finishedAt)))
      .orderBy(desc(schema.attempts.startedAt)).limit(1)
    if (open) return open.id
  }
  const ids = shuffle(await unitProblems(lesson.unitId), Math.random).slice(0, PRACTICE_SIZE)
  if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
  const [a] = await db.insert(schema.attempts).values({ userId, mode: 'lesson', lessonId: lesson.id, questionIds: ids }).returning({ id: schema.attempts.id })
  return a!.id
}

export async function attemptAnswers(attemptId: number) {
  return useDb().select().from(schema.answers).where(eq(schema.answers.attemptId, attemptId)).orderBy(asc(schema.answers.answeredAt))
}

/**
 * Closes an attempt and scores it. A try at an exercise then counts for its lesson; written answers
 * wait for a teacher or AI first. A question deleted while the try was open no longer counts.
 */
export async function finishAttempt(attempt: typeof schema.attempts.$inferSelect) {
  if (attempt.finishedAt) return attempt
  const db = useDb()
  const x = await exerciseOf(attempt)
  const answers = await attemptAnswers(attempt.id)
  const byQ = new Map(answers.map(a => [a.questionId, a]))
  const questions = await questionsByIds(attempt.questionIds)
  const score = scoreTest(questions.map(q => ({ share: byQ.get(q.id)?.share ?? 0, points: q.points })))
  const correct = answers.filter(a => a.correct).length
  const written = answers.filter(a => !a.marked)
  const waiting = written.length > 0
  const factor = await xpFactor(db, attempt.userId)
  // Doing an exercise again after passing it is good practice, but the bonus for a finished one is paid once.
  const bonus = x && (await standings(attempt.userId, [x])).get(x.id)?.passed ? 0 : XP.session
  const now = new Date()
  const late = !!x?.dueAt && Math.min(now.getTime(), attempt.deadlineAt?.getTime() ?? Infinity) > x.dueAt.getTime()
  const kept = { finishedAt: now, questionIds: questions.map(q => q.id), correct, waiting, late, ...(x ? { score } : {}) }

  const row = await db.transaction(async (tx) => {
    const close = async (set: object) => (await tx.update(schema.attempts).set({ ...kept, ...set }).where(and(eq(schema.attempts.id, attempt.id), isNull(schema.attempts.finishedAt))).returning())[0]
    let row: typeof attempt | undefined
    if (attempt.mode !== 'test') {
      const done = answers.length >= questions.length
      const xp = done ? (bonus + (bonus && correct === questions.length ? PERFECT_BONUS : 0)) * factor : 0
      row = await close({ xp: sql`${schema.attempts.xp} + ${xp}` })
      if (row && xp) await touchDay(tx, attempt.userId, { xp })
    } else {
      const answered = answers.filter(a => !isBlank(a.given))
      const seconds = Math.max(0, (Math.min(now.getTime(), attempt.deadlineAt?.getTime() ?? Infinity) - attempt.startedAt.getTime()) / 1000)
      // An exercise pays what it would have paid question by question.
      const earned = answers.reduce((n, a) => n + a.share, 0)
      const xp = Math.round(x ? (answered.length ? bonus : 0) + XP.answer * earned : XP.test + earned) * factor
      row = await close({ score, xp })
      if (!row) return
      await touchDay(tx, attempt.userId, { solved: answered.length, correct, seconds: Math.min(seconds, 3 * 3600), xp })
    }
    if (row && x) await noteResult(tx, attempt.userId, x, score.scaled, !waiting)
    return row
  })
  if (row && waiting && x && x.settings.marking !== 'teacher' && (await aiSettings()).provider) await enqueue('ai.mark', { attemptId: attempt.id }).catch(e => console.error('[marking]', e))
  return row ?? attempt
}

/** Finishes a try whose time (and grace) has run out. */
export async function closeIfExpired(attempt: typeof schema.attempts.$inferSelect) {
  if (!attempt.finishedAt && attempt.deadlineAt && attempt.deadlineAt.getTime() + GRACE_MS < Date.now()) {
    const closed = await finishAttempt(attempt)
    if (closed.lessonId) await settleLesson(closed.userId, closed.lessonId)
    return closed
  }
  return attempt
}

const GivenBody = z.union([z.string().max(ESSAY_CHARS), z.array(z.string().max(20)).max(10), z.record(z.string().max(10), z.string().max(200))])
/** An answer on its way in. */
export const AnswerBody = z.object({
  questionId: z.number().int().positive(),
  given: GivenBody.nullable(),
  timeMs: z.number().int().min(0).max(3_600_000).default(0),
  flagged: z.boolean().optional(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
})

type Asked = { id: number, type: QuestionType, points: number, content: QuestionContent, answer: AnswerKey }
/** The questions of a finished try with how each was answered; `open`: the right answers may be shown. */
export function resultItems(questions: Asked[], answers: { questionId: number, given: Given | null, correct: boolean, share: number, marked?: boolean, feedback?: string | null }[], lang: Lang, open = true): ResultItem[] {
  const byQ = new Map(answers.map(a => [a.questionId, a]))
  return questions.map((q, i) => {
    const a = byQ.get(q.id)
    const text = pickLang(q.content, lang)
    return {
      n: i + 1,
      question: toPublic(q, lang),
      givenRaw: a?.given ?? null,
      key: open ? choiceKey(q.answer) : null,
      given: describeGiven(a?.given, q.type, text, lang),
      blank: isBlank(a?.given),
      correct: a?.correct ?? false,
      share: a?.share ?? 0,
      waiting: a?.marked === false,
      feedback: a?.feedback ?? null,
      answer: open ? describeAnswer(q.answer, q.type, text, lang) : '',
      solution: open ? text.solution ?? '' : ''
    }
  })
}
