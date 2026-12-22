/** What the course builder's APIs share: a course's steps with what each holds, and their questions. */
import type { AiCourse } from '../jobs/course'
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm'

/** Every step of a course (or a unit) in path order, counted for the outline. */
export async function builderSteps(where: { courseId: number } | { unitId: number }) {
  const db = useDb()
  const count = (kinds: BlockKind[]) => sql<number>`(select count(*)::int from lesson_blocks b where b.lesson_id = lessons.id and b.kind in (${sql.join(kinds.map(k => sql`${k}`), sql`, `)}))`
  const rows = await db.select({
    id: schema.lessons.id, unitId: schema.lessons.unitId, kind: schema.lessons.kind, title: schema.lessons.title,
    status: schema.lessons.status, premium: schema.lessons.premium, minutes: schema.lessons.minutes, testMinutes: schema.lessons.testMinutes,
    opensAt: schema.lessons.opensAt, dueAt: schema.lessons.dueAt, videos: count(['video']), notes: count(NOTE_KINDS)
  }).from(schema.lessons).innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .where('unitId' in where ? eq(schema.lessons.unitId, where.unitId) : eq(schema.lessons.courseId, where.courseId)).orderBy(...pathOrder)
  const ids = rows.map(r => r.id)
  const all = await exercisesOf(ids, true)
  const tests = await testQuestions(rows.filter(r => r.kind === 'test').map(r => r.id))
  const [reported, waiting] = await Promise.all([
    openReports([...[...tests.values()].flat(), ...all.flatMap(x => x.questionIds)]),
    ids.length
      ? db.select({ id: schema.attempts.lessonId, n: sql<number>`count(*)::int` }).from(schema.attempts).where(and(inArray(schema.attempts.lessonId, ids), toMark())).groupBy(schema.attempts.lessonId)
      : []
  ])
  return rows.map(({ testMinutes, ...r }) => {
    const sheet = tests.get(r.id) ?? []
    const own = all.filter(x => x.lessonId === r.id)
    const ready = own.filter(x => !gapOf(x))
    const asked = [...sheet, ...own.flatMap(x => x.questionIds)]
    return {
      ...r, minutes: r.kind === 'test' ? testMinutes : r.minutes, opensAt: r.opensAt?.toISOString() ?? null, dueAt: r.dueAt?.toISOString() ?? null,
      exercises: ready.length, unfinished: own.length - ready.length, tests: sheet.length, icon: stepIcon(r.kind, ready[0]),
      /** Mistakes learners reported in its questions, and written work to check. */
      reports: asked.reduce((n, q) => n + (reported.get(q) ?? 0), 0), waiting: waiting.find(w => w.id === r.id)?.n ?? 0
    }
  })
}

/** How many open reports each of some questions has. */
export async function openReports(questionIds: number[]) {
  if (!questionIds.length) return new Map<number, number>()
  const rows = await useDb().select({ id: schema.questionReports.questionId, n: sql<number>`count(*)::int` }).from(schema.questionReports)
    .where(and(inArray(schema.questionReports.questionId, questionIds), eq(schema.questionReports.resolved, false))).groupBy(schema.questionReports.questionId)
  return new Map(rows.map(r => [r.id, r.n]))
}

/** Shows steps to learners. */
export async function publishSteps(ids: number[]) {
  if (ids.length) await useDb().update(schema.lessons).set({ status: 'published', updatedAt: new Date() }).where(inArray(schema.lessons.id, ids))
}

/**
 * After a step or an exercise in it changed: one that learners see must have something in it, else
 * it is hidden again. Says how the step stands now.
 */
export async function keepWhole(lessonId: number): Promise<{ status: 'draft' | 'published', gap: string | null }> {
  const db = useDb()
  const [row] = await db.select({ status: schema.lessons.status, unitId: schema.lessons.unitId }).from(schema.lessons).where(eq(schema.lessons.id, lessonId))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const unit = await builderSteps({ unitId: row.unitId })
  const gap = stepGap(unit.find(s => s.id === lessonId)!, unit)
  if (row.status === 'published' && gap) await db.update(schema.lessons).set({ status: 'draft' }).where(eq(schema.lessons.id, lessonId))
  return { status: gap ? 'draft' : row.status, gap }
}

type Tx = Pick<Db, 'select' | 'insert' | 'update'>
/** What a question belongs to: an exercise, or a test when it has none. */
export interface Owner { lessonId: number, exerciseId: number | null }
export const ownedBy = (o: Owner) => and(eq(schema.questions.lessonId, o.lessonId), o.exerciseId ? eq(schema.questions.exerciseId, o.exerciseId) : isNull(schema.questions.exerciseId))
type NewQuestion = Pick<typeof schema.questions.$inferInsert, 'type' | 'content' | 'answer' | 'difficulty' | 'points'>

/** Adds questions at the end of an exercise or a test; 400 when they are too many. */
export async function addQuestions(tx: Tx, owner: Owner, questions: NewQuestion[], createdBy: number | null) {
  if (!questions.length) return []
  const [{ n, next } = { n: 0, next: 0 }] = await tx.select({ n: sql<number>`count(*)::int`, next: sql<number>`coalesce(max(${schema.questions.position}) + 1, 0)::int` }).from(schema.questions).where(ownedBy(owner))
  if (n + questions.length > LESSON_PROBLEMS_MAX) throw createError({ statusCode: 400, statusMessage: `There is room for ${Math.max(0, LESSON_PROBLEMS_MAX - n)} more.` })
  const rows = await tx.insert(schema.questions).values(questions.map((q, i) => ({ type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty, points: q.points, ...owner, position: next + i, createdBy }))).returning({ id: schema.questions.id })
  return rows.map(r => r.id)
}

/** Copies the questions of one exercise or test into another, in the same order. Returns the copies by the id of what they copy. */
export async function copyQuestions(tx: Tx, from: Owner, to: Owner) {
  const copies = new Map<number, number>()
  for (const q of await tx.select().from(schema.questions).where(ownedBy(from)).orderBy(asc(schema.questions.position), asc(schema.questions.id))) {
    const { id, createdAt: _, updatedAt: __, ...own } = q
    copies.set(id, (await tx.insert(schema.questions).values({ ...own, ...to }).returning({ id: schema.questions.id }))[0]!.id)
  }
  return copies
}

/** Puts an exercise's or a test's questions in a new order; ones left out keep their place after them. */
export async function orderQuestions(tx: Tx, owner: Owner, ids: number[]) {
  const have = (await tx.select({ id: schema.questions.id }).from(schema.questions).where(ownedBy(owner)).orderBy(asc(schema.questions.position), asc(schema.questions.id))).map(q => q.id)
  const order = [...ids.filter(id => have.includes(id)), ...have.filter(id => !ids.includes(id))]
  for (const [position, id] of order.entries()) await tx.update(schema.questions).set({ position }).where(eq(schema.questions.id, id))
}

/** The place after the last block and exercise of a lesson, which share one order. */
export async function endOf(tx: Pick<Db, 'select'>, lessonId: number) {
  const [row] = await tx.select({ next: sql<number>`greatest((select max(position) from lesson_blocks where lesson_id = ${lessonId}), (select max(position) from exercises where lesson_id = ${lessonId}), -1)::int + 1` }).from(sql`(select 1) x`)
  return row?.next ?? 0
}

/** An exercise with the subject of its course, for the builder. */
export async function exerciseInCourse(id: number) {
  const [row] = await useDb().select({ exercise: schema.exercises, subject: schema.courses.subject, status: schema.lessons.status }).from(schema.exercises)
    .innerJoin(schema.courses, eq(schema.courses.id, schema.exercises.courseId)).innerJoin(schema.lessons, eq(schema.lessons.id, schema.exercises.lessonId)).where(eq(schema.exercises.id, id))
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { ...row, exercise: (await withQuestions([row.exercise]))[0]! }
}

const runningJob = async (type: string, courseId: number) => (await useDb().select({ id: schema.jobs.id, data: schema.jobs.data }).from(schema.jobs)
  .where(and(eq(schema.jobs.type, type), inArray(schema.jobs.status, ['queued', 'active']), sql`(${schema.jobs.data}->>'courseId')::int = ${courseId}`)).orderBy(desc(schema.jobs.id)).limit(1))[0]
/** The steps of a course the AI is writing right now (also after the page was closed and opened again). */
export async function writingJob(courseId: number) {
  const job = await runningJob('ai.course', courseId)
  return job ? { id: job.id, steps: (job.data as AiCourse).steps.map(s => s.id) } : null
}
export const translatingJob = async (courseId: number) => (await runningJob('ai.translate', courseId))?.id ?? null

/** What a course teaches; 404 when there is no such course. */
export async function subjectOf(courseId: number) {
  const [course] = await useDb().select({ subject: schema.courses.subject }).from(schema.courses).where(eq(schema.courses.id, courseId))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return course.subject
}

/** An address for a course that no other one has: "ingliz-tili", "ingliz-tili-2". */
export async function freeSlug(title: string, db: Pick<Db, 'select'> = useDb()) {
  const base = slugify(title) || 'kurs'
  const taken = new Set((await db.select({ slug: schema.courses.slug }).from(schema.courses)).map(c => c.slug))
  let slug = base
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`
  return slug
}

/** How many steps are in a unit or a level. */
export async function stepsIn(where: ReturnType<typeof sql>) {
  const [row] = await useDb().select({ n: sql<number>`count(*)::int` }).from(schema.lessons).innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId)).where(where)
  return row?.n ?? 0
}

/** The level a new course starts with: A1 for a language, a grade for maths and other school subjects. */
export function firstLevel(subject: CourseSubject): { title: Localized, grade: number | null } {
  if (isTaughtLang(subject)) return { title: { uz: 'A1 · Boshlang‘ich', ru: 'A1 · Начальный', en: 'A1 · Beginner' }, grade: null }
  return { title: { uz: '1-sinf', ru: '1 класс', en: 'Grade 1' }, grade: 1 }
}

const LANG_LEVELS: Localized[] = [
  { uz: 'A1 · Boshlang‘ich', ru: 'A1 · Начальный', en: 'A1 · Beginner' }, { uz: 'A2 · Asosiy', ru: 'A2 · Базовый', en: 'A2 · Elementary' },
  { uz: 'B1 · O‘rta', ru: 'B1 · Средний', en: 'B1 · Intermediate' }, { uz: 'B2 · Yuqori', ru: 'B2 · Выше среднего', en: 'B2 · Upper intermediate' }
]
/** The level that comes after the ones a course has: the next grade, the next of A1–B2, or a plain one to name. */
export function nextLevel(subject: CourseSubject, have: { title: Localized, grade: number | null }[]): { title: Localized, grade: number | null } {
  const grade = Math.max(0, ...have.map(l => l.grade ?? 0)) + 1
  // A school subject whose levels are not grades goes on without them.
  const graded = subject === 'maths' || (subject === 'general' && have.some(l => l.grade))
  if (graded && grade <= MAX_GRADE) return { title: { uz: `${grade}-sinf`, ru: `${grade} класс`, en: `Grade ${grade}` }, grade }
  const next = isTaughtLang(subject) ? LANG_LEVELS.find(l => !have.some(h => h.title.uz.startsWith(l.uz.slice(0, 2)))) : undefined
  return { title: next ?? { uz: 'Yangi daraja', ru: 'Новый уровень', en: 'New level' }, grade: null }
}
// Only in Uzbek: once renamed, no left-over translation says "New lesson" to Russian and English readers.
export const NEW_UNIT: Localized = { uz: 'Yangi bo‘lim' }
export const NEW_STEP: Record<StepKind, Localized> = { lesson: { uz: 'Yangi dars' }, review: REVIEW_TITLE, test: TEST_TITLE }
