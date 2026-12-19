/**
 * Sessions of questions: practice (topic, daily, mistakes, a topic's exercises) marks each answer
 * at once; a mock (a mock test, or a topic's test) keeps answers silent until it is finished or
 * its time runs out, then scores the paper with the exam template (a topic's test: one point a
 * question).
 */
import { and, asc, desc, eq, inArray, isNull, notInArray, sql } from 'drizzle-orm'

export const PRACTICE_SIZE = 10
/** A mock still accepts answers this long after its deadline (slow networks). */
export const GRACE_MS = 30_000

/** The school a student prepares for (older Milliy sertifikat accounts count as PM). */
export async function userExam(userId: number) {
  const [u] = await useDb().select({ exam: schema.users.exam }).from(schema.users).where(eq(schema.users.id, userId))
  return prepExam(u?.exam)
}

export async function getTemplate(key: string) {
  const [t] = await useDb().select().from(schema.examTemplates).where(eq(schema.examTemplates.key, key))
  if (!t) throw createError({ statusCode: 500, statusMessage: `No exam template ${key}` })
  return t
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

export async function startAttempt(userId: number, input: { mode: 'topic', topicId: number } | { mode: 'daily' } | { mode: 'mistakes' } | { mode: 'mock', testId: number } | { mode: 'lesson', lessonId: number, again?: boolean } | { mode: 'quiz', lessonId: number }) {
  const db = useDb()
  if (input.mode === 'quiz') {
    // A topic's test: its own questions, timed, saved silently and scored at the end (run like a
    // mock with no exam format). An unfinished one with time left goes on.
    const { lesson, locked } = await openLesson(userId, input.lessonId)
    if (locked) throw createError({ statusCode: 403, statusMessage: 'locked' })
    const [open] = await db.select().from(schema.attempts)
      .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'mock'), eq(schema.attempts.lessonId, lesson.id), isNull(schema.attempts.finishedAt)))
      .orderBy(desc(schema.attempts.startedAt)).limit(1)
    if (open && open.deadlineAt && open.deadlineAt.getTime() + GRACE_MS > Date.now()) return open.id
    if (open) await finishAttempt(open)
    const live = new Set((await db.select({ id: schema.questions.id }).from(schema.questions)
      .where(and(inArray(schema.questions.id, lesson.testQuestionIds.length ? lesson.testQuestionIds : [0]), eq(schema.questions.status, 'published')))).map(r => r.id))
    const ids = lesson.testQuestionIds.filter(id => live.has(id))
    if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
    const [a] = await db.insert(schema.attempts).values({
      userId, mode: 'mock', lessonId: lesson.id, questionIds: ids,
      deadlineAt: new Date(Date.now() + lesson.testMinutes * 60_000)
    }).returning({ id: schema.attempts.id })
    return a!.id
  }
  if (input.mode === 'lesson') {
    // A lesson's problems: in the teacher's order (published ones only). An unfinished try goes on.
    const { lesson, locked } = await openLesson(userId, input.lessonId)
    if (locked) throw createError({ statusCode: 403, statusMessage: 'locked' })
    if (!input.again) {
      const [open] = await db.select({ id: schema.attempts.id }).from(schema.attempts)
        .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.mode, 'lesson'), eq(schema.attempts.lessonId, lesson.id), isNull(schema.attempts.finishedAt)))
        .orderBy(desc(schema.attempts.startedAt)).limit(1)
      if (open) return open.id
    }
    const live = new Set((await db.select({ id: schema.questions.id }).from(schema.questions)
      .where(and(inArray(schema.questions.id, lesson.questionIds.length ? lesson.questionIds : [0]), eq(schema.questions.status, 'published')))).map(r => r.id))
    const ids = lesson.questionIds.filter(id => live.has(id))
    if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
    const [a] = await db.insert(schema.attempts).values({ userId, mode: 'lesson', lessonId: lesson.id, questionIds: ids }).returning({ id: schema.attempts.id })
    return a!.id
  }
  if (input.mode === 'mock') {
    const [test] = await db.select().from(schema.tests).where(and(eq(schema.tests.id, input.testId), eq(schema.tests.status, 'published')))
    if (!test) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    // Carry on with an unfinished paper of the same test rather than starting over.
    const [open] = await db.select().from(schema.attempts)
      .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.testId, test.id), isNull(schema.attempts.finishedAt)))
      .orderBy(desc(schema.attempts.startedAt)).limit(1)
    if (open && open.deadlineAt && open.deadlineAt.getTime() + GRACE_MS > Date.now()) return open.id
    if (open) await finishAttempt(open)
    const tpl = await getTemplate(test.exam)
    const [a] = await db.insert(schema.attempts).values({
      userId, mode: 'mock', testId: test.id, questionIds: test.questionIds,
      deadlineAt: new Date(Date.now() + tpl.timeMin * 60_000)
    }).returning({ id: schema.attempts.id })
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
 * Closes an attempt. A mock is scored with its template; every answered question then moves
 * mastery, wrong ones go to the mistakes list, and the paper earns XP.
 */
export async function finishAttempt(attempt: typeof schema.attempts.$inferSelect) {
  if (attempt.finishedAt) return attempt
  const db = useDb()
  const answers = await attemptAnswers(attempt.id)
  const user = await db.select({ locale: schema.users.locale }).from(schema.users).where(eq(schema.users.id, attempt.userId)).then(r => r[0])

  if (attempt.mode !== 'mock') {
    const done = answers.length >= attempt.questionIds.length
    const correct = answers.filter(a => a.correct).length
    const perfect = done && correct === attempt.questionIds.length
    const xp = done ? (XP.session + (perfect ? PERFECT_BONUS : 0)) * await xpFactor(db, attempt.userId) : 0
    return db.transaction(async (tx) => {
      const [row] = await tx.update(schema.attempts).set({ finishedAt: new Date(), correct, xp: sql`${schema.attempts.xp} + ${xp}` })
        .where(and(eq(schema.attempts.id, attempt.id), isNull(schema.attempts.finishedAt))).returning()
      if (row && xp) await touchDay(tx, attempt.userId, { xp })
      return row ?? attempt
    })
  }

  const byQ = new Map(answers.map(a => [a.questionId, a]))
  const shares = attempt.questionIds.map(id => byQ.get(id)?.share ?? 0)
  let score: AttemptScore
  if (!attempt.testId && attempt.lessonId) {
    // A topic's test: one point a question, as a percentage.
    const raw = Math.round(shares.reduce((n, x) => n + x, 0) * 10) / 10
    const max = attempt.questionIds.length
    score = { raw, max, scaled: max ? Math.round(raw / max * 100) : 0, band: null, bySection: [] }
  } else {
    const test = attempt.testId ? (await db.select().from(schema.tests).where(eq(schema.tests.id, attempt.testId)))[0] : undefined
    const tpl = await getTemplate(test?.exam ?? 'pm-screen')
    score = scoreTest(tpl.sections, tpl.scale, shares, user?.locale ?? 'uz')
  }
  const questions = await questionsByIds(attempt.questionIds)
  const qById = new Map(questions.map(q => [q.id, q]))
  const answered = answers.filter(a => !isBlank(a.given))
  const correct = answers.filter(a => a.correct).length
  const end = Math.min(Date.now(), (attempt.deadlineAt?.getTime() ?? Date.now()))
  const seconds = Math.max(0, (end - attempt.startedAt.getTime()) / 1000)
  const xp = (XP.mock + Math.round(score.raw)) * await xpFactor(db, attempt.userId)

  return db.transaction(async (tx) => {
    const [row] = await tx.update(schema.attempts).set({ finishedAt: new Date(), correct, score, xp })
      .where(and(eq(schema.attempts.id, attempt.id), isNull(schema.attempts.finishedAt))).returning()
    if (!row) return attempt
    for (const a of answered) {
      const q = qById.get(a.questionId)
      if (!q) continue
      await updateMastery(tx, attempt.userId, q.topicId, a.share, q.difficulty)
      await noteMistake(tx, attempt.userId, q.id, a.correct)
    }
    await touchDay(tx, attempt.userId, { solved: answered.length, correct, seconds, xp })
    return row
  })
}

/** Finishes a mock whose time (and grace) has run out. */
export async function closeIfExpired(attempt: typeof schema.attempts.$inferSelect) {
  if (!attempt.finishedAt && attempt.mode === 'mock' && attempt.deadlineAt && attempt.deadlineAt.getTime() + GRACE_MS < Date.now()) {
    return finishAttempt(attempt)
  }
  return attempt
}
