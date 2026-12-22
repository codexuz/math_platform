/** What the course builder's APIs share: a course's steps with what each holds, and the bank topic its questions go to. */
import type { AiCourse } from '../jobs/course'
import { and, desc, eq, inArray, sql } from 'drizzle-orm'

/** Every step of a course in path order, counted for the outline. */
export async function builderSteps(where: { courseId: number } | { unitId: number }) {
  const count = (kinds: BlockKind[]) => sql<number>`(select count(*)::int from lesson_blocks b where b.lesson_id = lessons.id and b.kind in (${sql.join(kinds.map(k => sql`${k}`), sql`, `)}))`
  const rows = await useDb().select({
    id: schema.lessons.id, unitId: schema.lessons.unitId, kind: schema.lessons.kind, game: schema.lessons.game, title: schema.lessons.title,
    status: schema.lessons.status, premium: schema.lessons.premium, minutes: schema.lessons.testMinutes,
    videos: count(['video']), notes: count(NOTE_KINDS),
    problems: sql<number>`cardinality(${schema.lessons.questionIds})`, tests: sql<number>`cardinality(${schema.lessons.testQuestionIds})`
  }).from(schema.lessons).innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .where('unitId' in where ? eq(schema.lessons.unitId, where.unitId) : eq(schema.lessons.courseId, where.courseId)).orderBy(...pathOrder)
  return rows.map(({ game, ...r }) => ({ ...r, activities: activitiesOf(game).length, icon: stepIcon(r.kind, game) }))
}

/** Publishes steps together with the draft questions they use, so nothing in them is missing for learners. */
export async function publishSteps(ids: number[]) {
  if (!ids.length) return
  await useDb().transaction(async (tx) => {
    const rows = await tx.update(schema.lessons).set({ status: 'published', updatedAt: new Date() }).where(inArray(schema.lessons.id, ids))
      .returning({ a: schema.lessons.questionIds, b: schema.lessons.testQuestionIds })
    const questions = [...new Set(rows.flatMap(r => [...r.a, ...r.b]))]
    if (questions.length) await tx.update(schema.questions).set({ status: 'published' }).where(inArray(schema.questions.id, questions))
  })
}

/**
 * The bank topic for questions written in the course builder: one per course, made when first
 * needed. It has no exams, so topic practice and the daily mix never show it to students.
 */
export async function courseTopic(courseId: number, db: Pick<Db, 'select' | 'insert'> = useDb()) {
  const slug = `course-${courseId}`
  const find = async () => (await db.select({ id: schema.topics.id }).from(schema.topics).where(eq(schema.topics.slug, slug)))[0]?.id
  const found = await find()
  if (found) return found
  const [course] = await db.select({ title: schema.courses.title, subject: schema.courses.subject }).from(schema.courses).where(eq(schema.courses.id, courseId))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  await db.insert(schema.topics).values({ slug, name: course.title, exams: [], position: 1000, subject: isTaughtLang(course.subject) ? 'english' : 'maths' }).onConflictDoNothing()
  return (await find())!
}

/** The steps of a course the AI is writing right now (also after the page was closed and opened again). */
export async function writingJob(courseId: number) {
  const [job] = await useDb().select({ id: schema.jobs.id, data: schema.jobs.data }).from(schema.jobs)
    .where(and(eq(schema.jobs.type, 'ai.course'), inArray(schema.jobs.status, ['queued', 'active']), sql`(${schema.jobs.data}->>'courseId')::int = ${courseId}`)).orderBy(desc(schema.jobs.id)).limit(1)
  return job ? { id: job.id, steps: (job.data as AiCourse).steps.map(s => s.id) } : null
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
  if (subject !== 'exam') return { title: { uz: '1-sinf', ru: '1 класс', en: 'Grade 1' }, grade: 1 }
  return { title: { uz: 'Asosiy', ru: 'Основной', en: 'Main' }, grade: null }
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

/** A title as a part of an address: "Ingliz tili (A1)" → "ingliz-tili-a1". */
export const slugify = (s: string) => s.toLowerCase().replace(/[‘’'`ʻ]/g, '').normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50)
