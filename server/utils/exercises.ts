/**
 * Exercises on the server: a learner's standing with each, starting and scoring a try, marking
 * written answers, and what finishing one does to its lesson. The rules live in shared/utils/exercises.ts.
 */
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm'

/** An exercise with the ids of its questions, in the teacher's order. */
export type ExerciseRow = typeof schema.exercises.$inferSelect & { questionIds: number[] }
type AttemptRow = typeof schema.attempts.$inferSelect

const NAMES: Record<string, Localized> = {
  quiz: { uz: 'Savollar', ru: 'Вопросы', en: 'Questions' },
  reading: { uz: 'O‘qib tushunish', ru: 'Чтение', en: 'Reading' },
  listening: { uz: 'Eshitib tushunish', ru: 'Аудирование', en: 'Listening' },
  words: { uz: 'So‘zlar mashqi', ru: 'Упражнение на слова', en: 'Word practice' },
  sentences: { uz: 'Gap tuzish', ru: 'Составь предложения', en: 'Build sentences' },
  maths: { uz: 'Hisoblash mashqi', ru: 'Упражнение на счёт', en: 'Number practice' },
  match: { uz: 'Juftini top', ru: 'Найди пару', en: 'Match the pairs' },
  groups: { uz: 'Guruhlarga ajrat', ru: 'Разложи по группам', en: 'Sort into groups' }
}
/** An exercise's name: the teacher's, else the usual one of its kind. */
export function exerciseName(x: Pick<ExerciseRow, 'title' | 'form' | 'game'>, lang: string) {
  const l = x.title?.uz ? x.title : NAMES[x.form === 'game' ? x.game?.type ?? 'maths' : x.form]!
  return pickLang(l, lang) || l.uz
}

/** What an exercise lacks before learners see it, or null. */
export const gapOf = (x: Pick<ExerciseRow, 'form' | 'game' | 'material' | 'questionIds'>) => exerciseGap({ form: x.form, game: x.game, material: x.material, questions: x.questionIds.length })

/** Puts each exercise's questions with it. */
export async function withQuestions<T extends { id: number }>(rows: T[], db: Pick<Db, 'select'> = useDb()): Promise<(T & { questionIds: number[], quickIds: number[] })[]> {
  const q = schema.questions
  const all = rows.length ? await db.select({ id: q.id, exerciseId: q.exerciseId, type: q.type }).from(q).where(inArray(q.exerciseId, rows.map(r => r.id))).orderBy(asc(q.position), asc(q.id)) : []
  const by = Map.groupBy(all, x => x.exerciseId)
  return rows.map(r => ({ ...r, questionIds: (by.get(r.id) ?? []).map(x => x.id), quickIds: (by.get(r.id) ?? []).filter(x => x.type !== 'essay').map(x => x.id) }))
}
/** The questions of some tests, in order. */
export async function testQuestions(lessonIds: number[], db: Pick<Db, 'select'> = useDb()) {
  const q = schema.questions
  const all = lessonIds.length ? await db.select({ id: q.id, lessonId: q.lessonId }).from(q).where(and(inArray(q.lessonId, lessonIds), isNull(q.exerciseId))).orderBy(asc(q.position), asc(q.id)) : []
  return new Map([...Map.groupBy(all, x => x.lessonId)].map(([id, own]) => [id, own.map(x => x.id)]))
}

/** The exercises of some lessons, in order. Ones the teacher has not finished are left out, unless `all`. */
export async function exercisesOf(lessonIds: number[], all = false) {
  if (!lessonIds.length) return []
  const rows = await withQuestions(await useDb().select().from(schema.exercises).where(inArray(schema.exercises.lessonId, lessonIds)).orderBy(asc(schema.exercises.lessonId), asc(schema.exercises.position), asc(schema.exercises.id)))
  return all ? rows : rows.filter(x => !gapOf(x))
}

export interface Standing { best: number | null, used: number, open: number | null, waiting: boolean, passed: boolean }
/** Where a learner stands with each of some exercises. */
export async function standings(userId: number, rows: Pick<ExerciseRow, 'id' | 'form'>[]): Promise<Map<number, Standing>> {
  const ids = rows.map(r => r.id)
  if (!ids.length) return new Map()
  const db = useDb()
  const [results, tries] = await Promise.all([
    db.select().from(schema.exerciseResults).where(and(eq(schema.exerciseResults.userId, userId), inArray(schema.exerciseResults.exerciseId, ids))),
    db.select({
      id: schema.attempts.exerciseId, n: sql<number>`count(*)::int`, waiting: sql<boolean>`bool_or(${schema.attempts.waiting})`,
      open: sql<number | null>`max(${schema.attempts.id}) filter (where ${schema.attempts.finishedAt} is null and (${schema.attempts.deadlineAt} is null or ${schema.attempts.deadlineAt} > now()))`
    }).from(schema.attempts).where(and(eq(schema.attempts.userId, userId), inArray(schema.attempts.exerciseId, ids))).groupBy(schema.attempts.exerciseId)
  ])
  const best = new Map(results.map(r => [r.exerciseId, r]))
  const used = new Map(tries.map(t => [t.id!, t]))
  return new Map(rows.map(({ id, form }) => {
    const r = best.get(id)
    const t = used.get(id)
    return [id, { best: r?.percent ?? null, used: form === 'game' ? r?.tries ?? 0 : Math.max(t?.n ?? 0, r?.tries ?? 0), open: t?.open ?? null, waiting: !!t?.waiting, passed: !!r?.passedAt }]
  }))
}

/** How many questions one try asks. */
export const asked = (x: Pick<ExerciseRow, 'questionIds' | 'settings'>) => Math.min(x.questionIds.length, x.settings.pick ?? Infinity)

export function exerciseCard(x: ExerciseRow, s: Standing | undefined, lang: string): ExerciseCard {
  const at = s ?? { best: null, used: 0, open: null, waiting: false, passed: false }
  return {
    id: x.id, form: x.form, title: exerciseName(x, lang),
    state: exerciseState({ settings: x.settings, used: at.used, open: at.open !== null, waiting: at.waiting, passed: at.passed }),
    questions: x.form === 'game' ? 0 : asked(x), minutes: x.settings.minutes, best: at.best, stars: at.best === null || !at.passed ? 0 : starsOf(at.best),
    pass: x.settings.pass, used: at.used, tries: x.settings.tries
  }
}

/** What an exercise's questions are about, in the learner's language. The text of a recording comes only with the answers. */
export function materialView(x: Pick<ExerciseRow, 'form' | 'material'>, lang: string, answers: boolean) {
  const m = x.material
  if (!m || x.form === 'quiz' || x.form === 'game') return null
  const say = (l: Localized | null | undefined) => (l?.uz ? pickLang(l, lang) || l.uz : null)
  return {
    title: say(m.title), passage: x.form === 'reading' ? say(m.passage) : null, audio: x.form === 'listening' ? m.audio ?? null : null,
    plays: m.plays ?? 0, transcript: x.form === 'listening' && answers && m.showTranscript !== false ? m.transcript ?? null : null
  }
}

/** An exercise the learner may work on now: of a lesson they have reached (admins may try any). */
export async function openExercise(userId: number, id: number) {
  const [x] = await withQuestions(await useDb().select().from(schema.exercises).where(eq(schema.exercises.id, id)))
  if (!x) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { exercise: x, ...await reachLesson(userId, x.lessonId) }
}

/** Starts a try at an exercise's questions, or goes on with the one left open. */
export async function startExercise(userId: number, id: number) {
  const db = useDb()
  const { exercise: x } = await openExercise(userId, id)
  if (x.form === 'game') throw createError({ statusCode: 400, statusMessage: 'game' })
  const own = and(eq(schema.attempts.userId, userId), eq(schema.attempts.exerciseId, id))
  const [open] = await db.select().from(schema.attempts).where(and(own, isNull(schema.attempts.finishedAt))).orderBy(desc(schema.attempts.startedAt)).limit(1)
  if (open) {
    if (!(await closeIfExpired(open)).finishedAt) return open.id
  }
  const [{ n } = { n: 0 }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.attempts).where(own)
  if (!mayStart(x.settings, n) && !(await isAdmin(userId))) throw createError({ statusCode: 409, statusMessage: 'no_tries' })
  const ids = pickQuestions(x.questionIds, x.settings)
  if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
  const [a] = await db.insert(schema.attempts).values({
    userId, lessonId: x.lessonId, exerciseId: id, questionIds: ids, mixed: x.settings.shuffleOptions,
    // Marked question by question, or handed in as a whole.
    mode: x.settings.answers === 'each' ? 'lesson' : 'test',
    deadlineAt: x.settings.minutes ? new Date(Date.now() + x.settings.minutes * 60_000) : null
  }).returning({ id: schema.attempts.id })
  return a!.id
}

/** The exercise a try belongs to, with when its lesson is due. */
export async function exerciseOf(attempt: Pick<AttemptRow, 'exerciseId'>) {
  if (!attempt.exerciseId) return null
  const [row] = await useDb().select({ x: schema.exercises, dueAt: schema.lessons.dueAt }).from(schema.exercises)
    .innerJoin(schema.lessons, eq(schema.lessons.id, schema.exercises.lessonId)).where(eq(schema.exercises.id, attempt.exerciseId))
  if (!row) return null
  const [x] = await withQuestions([row.x])
  return { ...x!, dueAt: row.dueAt }
}

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
/** Keeps the best percent at an exercise and when it was first passed. `again`: the same try is scored anew, not another one. */
export async function noteResult(tx: Tx, userId: number, x: Pick<ExerciseRow, 'id' | 'settings'>, percent: number, final = true, again = false) {
  const passedAt = final && passes(percent, x.settings) ? new Date() : null
  const r = schema.exerciseResults
  await tx.insert(r).values({ userId, exerciseId: x.id, percent, passedAt })
    .onConflictDoUpdate({
      target: [r.userId, r.exerciseId],
      set: { percent: sql`greatest(${r.percent}, ${percent})`, tries: again ? sql`${r.tries}` : sql`${r.tries} + 1`, passedAt: sql`coalesce(${r.passedAt}, ${passedAt?.toISOString() ?? null}::timestamptz)`, updatedAt: new Date() }
    })
}

/** Tries a teacher can still mark. When a question or a whole course is deleted, its answers go too and nobody waits. */
export const toMark = () => and(eq(schema.attempts.waiting, true), sql`exists (select 1 from ${schema.answers} w where w.attempt_id = ${schema.attempts.id} and not w.marked)`)

/**
 * Marks written answers of a finished try. Once all are marked its score is final: the result is
 * kept, and the lesson may be finished by it.
 */
export async function markWritten(attemptId: number, marks: { questionId: number, share: number, feedback: string | null }[], feedback?: string | null) {
  const db = useDb()
  const [attempt] = await db.select().from(schema.attempts).where(eq(schema.attempts.id, attemptId))
  if (!attempt?.finishedAt || !attempt.lessonId) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const x = await exerciseOf(attempt)
  const waiting = await db.transaction(async (tx) => {
    for (const m of marks) {
      const share = Math.max(0, Math.min(1, m.share))
      await tx.update(schema.answers).set({ share, correct: share >= 0.999, marked: true, feedback: m.feedback, suggestion: null })
        .where(and(eq(schema.answers.attemptId, attemptId), eq(schema.answers.questionId, m.questionId)))
    }
    const answers = await tx.select().from(schema.answers).where(eq(schema.answers.attemptId, attemptId))
    const waiting = answers.some(a => !a.marked)
    const score = scoreTest((await questionsByIds(attempt.questionIds)).map(q => ({ share: answers.find(a => a.questionId === q.id)?.share ?? 0, points: q.points })))
    await tx.update(schema.attempts).set({ score, correct: answers.filter(a => a.correct).length, waiting, ...(feedback === undefined ? {} : { feedback }) }).where(eq(schema.attempts.id, attemptId))
    if (x) await noteResult(tx, attempt.userId, x, score.scaled, !waiting, true)
    return waiting
  })
  if (!waiting) await settleLesson(attempt.userId, attempt.lessonId)
  return { waiting }
}

/**
 * Pays for what a learner has just finished: a lesson's coins once, more for three stars, and the
 * course's own coins when every step of it is done. A finished lesson stays finished.
 */
export async function settleLesson(userId: number, lessonId: number): Promise<Settled> {
  const none: Settled = { lesson: false, course: false, coins: 0, chest: false }
  const db = useDb()
  const [row] = await db.select({ course: schema.courses, unitId: schema.lessons.unitId, kind: schema.lessons.kind }).from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, lessonId))
  if (!row) return none
  const steps = await stepsOf(userId, [row.course.id])
  const own = steps.find(s => s.step.id === lessonId)
  if (!own || own.stars === null) return none
  let coins = 0
  const pay = async (key: string, n: number) => {
    const first = await claimOnce(userId, key, n)
    if (first) coins += n
    return first
  }
  let lesson = false
  if (row.kind === 'lesson') {
    const now = new Date()
    await db.insert(schema.lessonProgress).values({ userId, lessonId, doneAt: now })
      .onConflictDoUpdate({ target: [schema.lessonProgress.userId, schema.lessonProgress.lessonId], set: { doneAt: sql`coalesce(${schema.lessonProgress.doneAt}, ${now.toISOString()}::timestamptz)` } })
    lesson = await pay(`lesson:${lessonId}`, row.course.lessonCoins)
    if (own.stars === 3 && own.parts.exercises) await pay(`stars:${lessonId}`, STAR_COINS)
  }
  const course = steps.every(s => s.stars !== null) && await pay(`course:${row.course.id}`, row.course.completionCoins)
  const chest = steps.filter(s => s.step.unitId === row.unitId).every(s => s.stars !== null)
    && !(await db.select({ key: schema.claims.key }).from(schema.claims).where(and(eq(schema.claims.userId, userId), eq(schema.claims.key, `chest:${row.unitId}`)))).length
  return { lesson, course, coins, chest }
}
