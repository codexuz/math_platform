/**
 * Mock tests on the server: timed tests that belong to a level of a course, with questions, tries
 * and answers in tables of their own. They are marked and scored by the rules of the tests on the
 * path (attempts.ts, shared/utils/bank.ts).
 */
import { and, asc, desc, eq, inArray, isNotNull, isNull, lt, sql } from 'drizzle-orm'

const M = schema.mockTests
const Q = schema.mockQuestions
const A = schema.mockAttempts
export type MockRow = typeof M.$inferSelect
export type MockTry = typeof A.$inferSelect
const say = (l: Localized, lang: Lang) => pickLang(l, lang) || l.uz
const mockOrder = [asc(M.position), asc(M.id)]
const notFound = () => createError({ statusCode: 404, statusMessage: 'Not found' })

/** The questions of some mock tests, in order. */
export async function mockQuestionIds(mockIds: number[], db: Pick<Db, 'select'> = useDb()) {
  const all = mockIds.length ? await db.select({ id: Q.id, mockId: Q.mockId }).from(Q).where(inArray(Q.mockId, mockIds)).orderBy(asc(Q.position), asc(Q.id)) : []
  return new Map([...Map.groupBy(all, q => q.mockId)].map(([id, own]) => [id, own.map(q => q.id)]))
}

// ---------- Learners ----------

/** How a learner stands with some mock tests: their best percent and the try still open. */
async function mockStandings(userId: number, mockIds: number[]) {
  const rows = mockIds.length
    ? await useDb().select({
        mockId: A.mockId,
        best: sql<number | null>`max((${A.score}->>'scaled')::float) filter (where ${A.finishedAt} is not null)`,
        open: sql<number | null>`max(${A.id}) filter (where ${A.finishedAt} is null and ${A.deadlineAt} > now())`
      }).from(A).where(and(eq(A.userId, userId), inArray(A.mockId, mockIds))).groupBy(A.mockId)
    : []
  return new Map(rows.map(r => [r.mockId, r]))
}
/** Tries whose time ran out while the learner was away are handed in as they are. */
async function closeOverdue(userId: number) {
  const late = await useDb().select().from(A).where(and(eq(A.userId, userId), isNull(A.finishedAt), lt(A.deadlineAt, new Date(Date.now() - GRACE_MS))))
  for (const a of late) await finishMock(a)
}
type Stand = { best: number | null, open: number | null }
function mockCard(m: MockRow, at: Stand | undefined, o: { questions: number, units: [number, number] | undefined, locked: boolean, lang: Lang }): MockCard {
  const best = at?.best ?? null
  return { id: m.id, title: say(m.title, o.lang), state: mockState(!!at?.open, best), questions: o.questions, units: o.units ?? null, minutes: m.minutes, best, locked: o.locked }
}

/** The units each level of a course covers, as the path numbers them; nothing to say when there is one level, as every test is then of the whole course. */
async function unitSpans(courseId: number) {
  const rows = await useDb().selectDistinct({ id: schema.units.id }).from(schema.units)
    .innerJoin(schema.lessons, and(eq(schema.lessons.unitId, schema.units.id), eq(schema.lessons.status, 'published')))
    .where(and(eq(schema.units.courseId, courseId), eq(schema.units.hidden, false)))
  const filled = new Set(rows.map(r => r.id))
  const sections = await courseSections(courseId, id => filled.has(id))
  let n = 0
  return new Map(sections.length < 2 ? [] : sections.map(l => [l.id, [n + 1, n += l.units.length] as [number, number]]))
}

/** The mock tests of the learner's course, in the order of its path. */
export async function mocksView(userId: number, lang: Lang): Promise<MocksView | null> {
  const db = useDb()
  const u = await learner(userId)
  await closeOverdue(userId)
  const courses = await openCourses()
  const course = courses.find(c => c.id === u.courseId) ?? courses[0]
  if (!course) return null
  const [tests, spans] = await Promise.all([
    db.select({ mock: M }).from(M).innerJoin(schema.courseLevels, eq(schema.courseLevels.id, M.levelId))
      .where(and(eq(M.courseId, course.id), eq(M.status, 'published'))).orderBy(asc(schema.courseLevels.position), asc(schema.courseLevels.id), ...mockOrder),
    unitSpans(course.id)
  ])
  const ids = tests.map(r => r.mock.id)
  const [sheets, at] = await Promise.all([mockQuestionIds(ids), mockStandings(userId, ids)])
  return {
    course: { id: course.id, title: say(course.title, lang) },
    tests: tests.filter(r => sheets.has(r.mock.id)).map(({ mock: m }) => mockCard(m, at.get(m.id), { questions: sheets.get(m.id)!.length, units: spans.get(m.levelId), locked: u.role !== 'admin' && (m.premium || course.premium), lang }))
  }
}

/** A mock test the learner may see; admins see hidden ones too. */
async function openMock(userId: number, id: number) {
  const [row] = await useDb().select({ mock: M, course: schema.courses }).from(M)
    .innerJoin(schema.courses, eq(schema.courses.id, M.courseId)).where(eq(M.id, id))
  const admin = await isAdmin(userId)
  if (!row || (!admin && (row.mock.status !== 'published' || row.course.status !== 'published'))) throw notFound()
  return { ...row, locked: !admin && (row.mock.premium || row.course.premium) }
}

export async function mockView(userId: number, id: number, lang: Lang): Promise<MockView> {
  const { mock, course, locked } = await openMock(userId, id)
  await closeOverdue(userId)
  const [sheets, at, spans, tries] = await Promise.all([
    mockQuestionIds([id]), mockStandings(userId, [id]), unitSpans(course.id),
    useDb().select().from(A).where(and(eq(A.userId, userId), eq(A.mockId, id), isNotNull(A.finishedAt))).orderBy(desc(A.finishedAt)).limit(20)
  ])
  return {
    ...mockCard(mock, at.get(id), { questions: sheets.get(id)?.length ?? 0, units: spans.get(mock.levelId), locked, lang }),
    course: say(course.title, lang), summary: mock.summary?.uz ? say(mock.summary, lang) : null,
    openTry: at.get(id)?.open ?? null, history: tries.map(a => ({ id: a.id, at: a.finishedAt!.toISOString(), percent: a.score?.scaled ?? 0 }))
  }
}

/** Starts a try, or goes on with the one that still has time. */
export async function startMock(userId: number, id: number) {
  const { mock, locked } = await openMock(userId, id)
  if (locked) throw createError({ statusCode: 403, statusMessage: 'premium' })
  const db = useDb()
  const open = async () => (await db.select().from(A).where(and(eq(A.userId, userId), eq(A.mockId, id), isNull(A.finishedAt))))[0]
  const before = await open()
  if (before && !(await closeMockIfExpired(before)).finishedAt) return before.id
  const ids = (await mockQuestionIds([id])).get(id) ?? []
  if (!ids.length) throw createError({ statusCode: 409, statusMessage: 'no_questions' })
  // Pressed twice, or on two devices at once: the first one counts.
  const [made] = await db.insert(A).values({ userId, mockId: id, questionIds: ids, deadlineAt: new Date(Date.now() + mock.minutes * 60_000) }).onConflictDoNothing().returning({ id: A.id })
  return made?.id ?? (await open())!.id
}

export async function ownMockTry(userId: number, id: number) {
  const [a] = await useDb().select().from(A).where(and(eq(A.id, id), eq(A.userId, userId)))
  if (!a) throw notFound()
  return a
}
/** The questions of a try as it asks them; things to put in order are mixed the same way each time. */
export async function mockTryQuestions(a: Pick<MockTry, 'id' | 'questionIds'>, only?: number) {
  const ids = only ? [only] : a.questionIds
  const rows = ids.length ? await useDb().select().from(Q).where(inArray(Q.id, ids)) : []
  const byId = new Map(rows.map(q => [q.id, q]))
  return ids.flatMap(id => byId.get(id) ?? []).map(q => arrange(q, a.id * 7919 + q.id, false))
}
export const mockTryAnswers = (attemptId: number) => useDb().select().from(schema.mockAnswers).where(eq(schema.mockAnswers.attemptId, attemptId))
/** The name of the mock test a try is at. */
export async function mockTryTitle(a: Pick<MockTry, 'mockId'>, lang: Lang) {
  const [m] = await useDb().select({ title: M.title, minutes: M.minutes }).from(M).where(eq(M.id, a.mockId))
  return { title: m ? say(m.title, lang) : '', minutes: m?.minutes ?? null }
}

/** Closes a try and scores it. The bonus for a finished test is paid the first time only; right answers always pay. */
export async function finishMock(a: MockTry): Promise<MockTry> {
  if (a.finishedAt) return a
  const db = useDb()
  const [answers, questions, [earlier]] = await Promise.all([
    mockTryAnswers(a.id), mockTryQuestions(a),
    db.select({ id: A.id }).from(A).where(and(eq(A.userId, a.userId), eq(A.mockId, a.mockId), isNotNull(A.finishedAt))).limit(1)
  ])
  const byQ = new Map(answers.map(x => [x.questionId, x]))
  const score = scoreTest(questions.map(q => ({ share: byQ.get(q.id)?.share ?? 0, points: q.points })))
  const correct = answers.filter(x => x.correct).length
  const answered = answers.filter(x => !isBlank(x.given)).length
  const now = new Date()
  const seconds = Math.max(0, (Math.min(now.getTime(), a.deadlineAt.getTime()) - a.startedAt.getTime()) / 1000)
  const xp = Math.round((answered && !earlier ? XP.test : 0) + answers.reduce((n, x) => n + x.share, 0)) * await xpFactor(db, a.userId)
  return db.transaction(async (tx) => {
    const [row] = await tx.update(A).set({ finishedAt: now, questionIds: questions.map(q => q.id), correct, score, xp }).where(and(eq(A.id, a.id), isNull(A.finishedAt))).returning()
    if (!row) return (await tx.select().from(A).where(eq(A.id, a.id)))[0]!
    await touchDay(tx, a.userId, { solved: answered, correct, seconds: Math.min(seconds, 4 * 3600), xp })
    return row
  })
}
/** Finishes a try whose time (and grace) has run out. */
export const closeMockIfExpired = async (a: MockTry) => (!a.finishedAt && a.deadlineAt.getTime() + GRACE_MS < Date.now() ? finishMock(a) : a)

// ---------- The builder ----------

/** A course's mock tests for the builder, counted; or one of them. (In a query of one table Drizzle writes its columns without the table's name, so the counts name it themselves.) */
export async function builderMocks(where: { courseId: number } | { id: number }) {
  const rows = await useDb().select({
    id: M.id, levelId: M.levelId, title: M.title, status: M.status, premium: M.premium, minutes: M.minutes,
    questions: sql<number>`(select count(*)::int from mock_questions q where q.mock_id = mock_tests.id)`,
    learners: sql<number>`(select count(distinct a.user_id)::int from mock_attempts a where a.mock_id = mock_tests.id and a.finished_at is not null)`,
    /** The mean of each learner's best. */
    percent: sql<number | null>`(select round(avg(b.best))::int from (select max((a.score->>'scaled')::float) as best from mock_attempts a where a.mock_id = mock_tests.id and a.finished_at is not null group by a.user_id) b)`
  }).from(M).where('id' in where ? eq(M.id, where.id) : eq(M.courseId, where.courseId)).orderBy(...mockOrder)
  return rows
}

/** The mock test with its course and level, for the builder. */
export async function mockInCourse(id: number) {
  const [row] = await useDb().select({ mock: M, course: schema.courses, level: schema.courseLevels }).from(M)
    .innerJoin(schema.courses, eq(schema.courses.id, M.courseId)).innerJoin(schema.courseLevels, eq(schema.courseLevels.id, M.levelId)).where(eq(M.id, id))
  if (!row) throw notFound()
  return row
}

/** One that learners see must have a question, else it is hidden again. Says how it stands now. */
export async function keepMockWhole(id: number): Promise<{ status: 'draft' | 'published', gap: string | null }> {
  const [row] = await builderMocks({ id })
  if (!row) throw notFound()
  const gap = mockGap(row.questions)
  if (row.status === 'published' && gap) await useDb().update(M).set({ status: 'draft' }).where(eq(M.id, id))
  return { status: gap ? 'draft' : row.status, gap }
}

type Tx = Pick<Db, 'select' | 'insert' | 'update'>
type NewQuestion = Pick<typeof Q.$inferInsert, 'type' | 'content' | 'answer' | 'difficulty' | 'points'>
/** The place after the last mock test of a level. */
export async function nextMockPosition(levelId: number, db: Pick<Db, 'select'> = useDb()) {
  const [row] = await db.select({ next: sql<number>`coalesce(max(${M.position}) + 1, 0)::int` }).from(M).where(eq(M.levelId, levelId))
  return row?.next ?? 0
}
/** Adds questions at the end; 400 when they are too many. */
export async function addMockQuestions(tx: Tx, mockId: number, questions: NewQuestion[], createdBy: number | null) {
  if (!questions.length) return []
  const [{ n, next } = { n: 0, next: 0 }] = await tx.select({ n: sql<number>`count(*)::int`, next: sql<number>`coalesce(max(${Q.position}) + 1, 0)::int` }).from(Q).where(eq(Q.mockId, mockId))
  if (n + questions.length > MOCK_QUESTIONS_MAX) throw createError({ statusCode: 400, statusMessage: `There is room for ${Math.max(0, MOCK_QUESTIONS_MAX - n)} more.` })
  const rows = await tx.insert(Q).values(questions.map((q, i) => ({ type: q.type, content: q.content, answer: q.answer, difficulty: q.difficulty, points: q.points, mockId, position: next + i, createdBy }))).returning({ id: Q.id })
  return rows.map(r => r.id)
}
/** Puts the questions in a new order; ones left out keep their place after them. */
export async function orderMockQuestions(tx: Tx, mockId: number, ids: number[]) {
  const have = (await mockQuestionIds([mockId], tx)).get(mockId) ?? []
  const order = [...ids.filter(id => have.includes(id)), ...have.filter(id => !ids.includes(id))]
  for (const [position, id] of order.entries()) await tx.update(Q).set({ position }).where(eq(Q.id, id))
}

/** The request for questions of a mock test: about the whole level, and none it already has. */
export async function mockRequest({ mock, course, level }: Awaited<ReturnType<typeof mockInCourse>>, count: number, about: string) {
  const db = useDb()
  const [lessons, have] = await Promise.all([
    db.select({ title: schema.lessons.title }).from(schema.lessons).innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
      .where(and(eq(schema.units.levelId, level.id), eq(schema.lessons.kind, 'lesson'))).orderBy(...pathOrder).limit(80),
    db.select({ content: Q.content }).from(Q).where(eq(Q.mockId, mock.id)).orderBy(asc(Q.position), asc(Q.id))
  ])
  const name = (l: Localized | null) => l?.en || l?.uz || ''
  return stepPrompt({
    subject: course.subject, course: name(course.title), level: name(level.title), unit: name(level.title), title: name(mock.title), summary: name(mock.summary),
    unitLessons: lessons.map(l => name(l.title)), lecture: false, exercises: false, questions: count,
    instructions: ['this is a mock test of the whole level: spread the questions over all it covers, as a final test would', about ? `write the questions from this text or topic:\n${about}` : ''].filter(Boolean).join('\n'),
    avoid: have.map(q => q.content.uz.stem.replace(/\s+/g, ' ').slice(0, 120))
  })
}
