/**
 * Sessions of questions: practice (topic, daily, mistakes, an exercise, a review) marks each
 * answer at once; a test (and an exercise set so) keeps answers silent until it is finished or its time runs out,
 * then scores it, one mark a question.
 */
import { and, asc, desc, eq, inArray, isNull, notInArray, sql } from 'drizzle-orm'

export const PRACTICE_SIZE = 10
/** A test still accepts answers this long after its deadline (slow networks). */
export const GRACE_MS = 30_000

/** The school a student prepares for (older Milliy sertifikat accounts count as PM). */
export async function userExam(userId: number) {
  const [u] = await useDb().select({ exam: schema.users.exam }).from(schema.users).where(eq(schema.users.id, userId))
  return prepExam(u?.exam)
}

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

/** Topic ids under a topic (itself, and its children when it is a strand). */
export async function topicFamily(topicId: number) {
  const rows = await useDb().select({ id: schema.topics.id }).from(schema.topics)
    .where(sql`${schema.topics.id} = ${topicId} or ${schema.topics.parentId} = ${topicId}`)
  return rows.map(r => r.id)
}

/** Question ids this student answered right in the last `days` days. */
async function recentlyRight(userId: number, days: number) {
  const rows = await useDb().selectDistinct({ id: schema.answers.questionId }).from(schema.answers)
    .innerJoin(schema.attempts, eq(schema.attempts.id, schema.answers.attemptId))
    .where(and(eq(schema.attempts.userId, userId), eq(schema.answers.correct, true), sql`${schema.answers.answeredAt} > now() - make_interval(days => ${days})`))
  return rows.map(r => r.id)
}

async function pickFromTopics(userId: number, topicIds: number[], count: number, avoid: number[] = []) {
  if (!topicIds.length || count <= 0) return []
  const skip = [...new Set([...(await recentlyRight(userId, 7)), ...avoid])]
  const where = [eq(schema.questions.status, 'published'), inArray(schema.questions.topicId, topicIds)]
  const first = await useDb().select({ id: schema.questions.id }).from(schema.questions)
    .where(and(...where, skip.length ? notInArray(schema.questions.id, skip) : undefined))
    .orderBy(sql`random()`).limit(count)
  if (first.length >= count) return first.map(r => r.id)
  // Not enough new ones: allow repeats of questions already answered right.
  const more = await useDb().select({ id: schema.questions.id }).from(schema.questions)
    .where(and(...where, first.length || avoid.length ? notInArray(schema.questions.id, [...first.map(r => r.id), ...avoid]) : undefined))
    .orderBy(sql`random()`).limit(count - first.length)
  return [...first, ...more].map(r => r.id)
}

/** The weakest topics first; a topic never practised counts as a little below the middle. */
export async function weakTopics(userId: number, limit: number) {
  const db = useDb()
  const exam = await userExam(userId)
  const rows = await db.select({ id: schema.topics.id, name: schema.topics.name, level: schema.mastery.level, seen: schema.mastery.seen })
    .from(schema.topics)
    .leftJoin(schema.mastery, and(eq(schema.mastery.topicId, schema.topics.id), eq(schema.mastery.userId, userId)))
    .where(sql`${schema.topics.parentId} is not null and ${exam} = any(${schema.topics.exams}) and exists (select 1 from questions q where q.topic_id = ${schema.topics.id} and q.status = 'published')`)
  return rows
    .map(r => ({ id: r.id, name: r.name, level: r.level ?? 0, seen: r.seen ?? 0, weight: r.seen ? (r.level ?? 0) : 0.35 }))
    .sort((a, b) => a.weight - b.weight || a.id - b.id)
    .slice(0, limit)
}

export async function startAttempt(userId: number, input: { mode: 'topic', topicId: number } | { mode: 'daily' } | { mode: 'mistakes' } | { mode: 'lesson', lessonId: number, again?: boolean } | { mode: 'test', lessonId: number } | { mode: 'exercise', exerciseId: number }) {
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
    const live = new Set((await db.select({ id: schema.questions.id }).from(schema.questions)
      .where(and(inArray(schema.questions.id, lesson.testQuestionIds.length ? lesson.testQuestionIds : [0]), eq(schema.questions.status, 'published')))).map(r => r.id))
    const ids = lesson.testQuestionIds.filter(id => live.has(id))
    if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
    const [a] = await db.insert(schema.attempts).values({
      userId, mode: 'test', lessonId: lesson.id, questionIds: ids,
      deadlineAt: new Date(Date.now() + lesson.testMinutes * 60_000)
    }).returning({ id: schema.attempts.id })
    return a!.id
  }
  if (input.mode === 'lesson') {
    // Some of the unit's problems (published ones only). An unfinished try goes on.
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
    const wanted = await unitProblems(lesson.unitId)
    const live = new Set((await db.select({ id: schema.questions.id }).from(schema.questions)
      .where(and(inArray(schema.questions.id, wanted.length ? wanted : [0]), eq(schema.questions.status, 'published')))).map(r => r.id))
    const ids = shuffle(wanted.filter(id => live.has(id)), Math.random).slice(0, PRACTICE_SIZE)
    if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
    const [a] = await db.insert(schema.attempts).values({ userId, mode: 'lesson', lessonId: lesson.id, questionIds: ids }).returning({ id: schema.attempts.id })
    return a!.id
  }
  let ids: number[] = []
  let topicId: number | null = null
  if (input.mode === 'topic') {
    topicId = input.topicId
    ids = await pickFromTopics(userId, await topicFamily(input.topicId), PRACTICE_SIZE)
  } else if (input.mode === 'daily') {
    const weak = await weakTopics(userId, 3)
    const split = [4, 3, 3]
    for (const [i, t] of weak.entries()) ids.push(...await pickFromTopics(userId, [t.id], split[i]!, ids))
    if (ids.length < PRACTICE_SIZE) {
      const exam = await userExam(userId)
      const all = (await db.select({ id: schema.topics.id }).from(schema.topics).where(sql`${exam} = any(${schema.topics.exams})`)).map(r => r.id)
      ids.push(...await pickFromTopics(userId, all, PRACTICE_SIZE - ids.length, ids))
    }
  } else {
    const rows = await db.select({ id: schema.mistakes.questionId }).from(schema.mistakes)
      .innerJoin(schema.questions, eq(schema.questions.id, schema.mistakes.questionId))
      .where(and(eq(schema.mistakes.userId, userId), isNull(schema.mistakes.resolvedAt), eq(schema.questions.status, 'published')))
      .orderBy(desc(schema.mistakes.lastWrongAt)).limit(PRACTICE_SIZE)
    ids = rows.map(r => r.id)
  }
  if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
  const [a] = await db.insert(schema.attempts).values({ userId, mode: input.mode, topicId, questionIds: ids }).returning({ id: schema.attempts.id })
  return a!.id
}

export async function attemptAnswers(attemptId: number) {
  return useDb().select().from(schema.answers).where(eq(schema.answers.attemptId, attemptId)).orderBy(asc(schema.answers.answeredAt))
}

/**
 * Closes an attempt. One handed in as a whole is scored now: every answered question moves mastery,
 * wrong ones go to the mistakes list. A try at an exercise then counts for its lesson; written
 * answers wait for a teacher or AI first.
 */
export async function finishAttempt(attempt: typeof schema.attempts.$inferSelect) {
  if (attempt.finishedAt) return attempt
  const db = useDb()
  const x = await exerciseOf(attempt)
  const answers = await attemptAnswers(attempt.id)
  const byQ = new Map(answers.map(a => [a.questionId, a]))
  const score = scoreTest(attempt.questionIds.map(id => byQ.get(id)?.share ?? 0))
  const correct = answers.filter(a => a.correct).length
  const written = answers.filter(a => !a.marked)
  const waiting = written.length > 0
  const factor = await xpFactor(db, attempt.userId)
  // Doing an exercise again after passing it is good practice, but the bonus for a finished one is paid once.
  const bonus = x && (await standings(attempt.userId, [x])).get(x.id)?.passed ? 0 : XP.session
  const now = new Date()
  const late = !!x?.dueAt && Math.min(now.getTime(), attempt.deadlineAt?.getTime() ?? Infinity) > x.dueAt.getTime()
  const kept = { finishedAt: now, correct, waiting, late, ...(x ? { score } : {}) }

  const row = await db.transaction(async (tx) => {
    const close = async (set: object) => (await tx.update(schema.attempts).set({ ...kept, ...set }).where(and(eq(schema.attempts.id, attempt.id), isNull(schema.attempts.finishedAt))).returning())[0]
    let row: typeof attempt | undefined
    if (attempt.mode !== 'test') {
      const done = answers.length >= attempt.questionIds.length
      const xp = done ? (bonus + (bonus && correct === attempt.questionIds.length ? PERFECT_BONUS : 0)) * factor : 0
      row = await close({ xp: sql`${schema.attempts.xp} + ${xp}` })
      if (row && xp) await touchDay(tx, attempt.userId, { xp })
    } else {
      const answered = answers.filter(a => !isBlank(a.given))
      const seconds = Math.max(0, (Math.min(now.getTime(), attempt.deadlineAt?.getTime() ?? Infinity) - attempt.startedAt.getTime()) / 1000)
      // An exercise pays what it would have paid question by question.
      const xp = Math.round(x ? (answered.length ? bonus : 0) + XP.answer * score.raw : XP.test + score.raw) * factor
      row = await close({ score, xp })
      if (!row) return
      const qById = new Map((await questionsByIds(attempt.questionIds)).map(q => [q.id, q]))
      for (const a of answered) {
        const q = qById.get(a.questionId)
        if (!q || !a.marked) continue
        await updateMastery(tx, attempt.userId, q.topicId, a.share, q.difficulty)
        await noteMistake(tx, attempt.userId, q.id, a.correct)
      }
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
