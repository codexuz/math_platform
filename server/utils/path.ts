/**
 * The learning path on the server: a level of a course with what the learner may open, making and
 * checking a lesson's rounds, and the spaced reviews. The rules live in shared/utils/path.ts and rounds.ts.
 */
import { and, asc, eq, inArray, isNotNull, isNull, lte, ne, or, sql } from 'drizzle-orm'

type Lang = 'uz' | 'ru' | 'en'
const say = (l: Localized, lang: Lang) => pickLang(l, lang) || l.uz

export async function learner(userId: number) {
  const [u] = await useDb().select().from(schema.users).where(eq(schema.users.id, userId))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  return u
}
type Learner = Awaited<ReturnType<typeof learner>>

/** A level the learner may see: any without a grade, and those up to the top grade. */
const forLearners = or(isNull(schema.courseLevels.grade), lte(schema.courseLevels.grade, MAX_GRADE))

/** Published courses the learner sees: exam courses for their school (while they are offered), every other for all. */
export async function openCourses(u: Learner) {
  return useDb().select().from(schema.courses).where(and(
    eq(schema.courses.status, 'published'),
    EXAM_PREP ? sql`(${schema.courses.subject} <> 'exam' or ${prepExam(u.exam)} = any(${schema.courses.exams}))` : ne(schema.courses.subject, 'exam'),
    sql`exists (select 1 from lessons l join units on units.id = l.unit_id join course_levels on course_levels.id = units.level_id
      where l.course_id = ${schema.courses.id} and l.status = 'published' and (course_levels.grade is null or course_levels.grade <= ${MAX_GRADE}))`
  )).orderBy(asc(schema.courses.position), asc(schema.courses.id))
}

/** Published steps of some courses in path order, with what each holds and the learner's stars (null when not done). */
async function stepsOf(userId: number, courseIds: number[]) {
  if (!courseIds.length) return []
  const db = useDb()
  const rows = await db.select({ step: schema.lessons, levelId: schema.units.levelId, stars: schema.levelResults.stars }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .innerJoin(schema.courseLevels, and(eq(schema.courseLevels.id, schema.units.levelId), forLearners))
    .leftJoin(schema.levelResults, and(eq(schema.levelResults.lessonId, schema.lessons.id), eq(schema.levelResults.userId, userId)))
    .where(and(inArray(schema.lessons.courseId, courseIds), eq(schema.lessons.status, 'published')))
    .orderBy(...pathOrder)
  const ids = rows.map(r => r.step.id)
  const count = (kinds: BlockKind[]) => sql<number>`count(*) filter (where ${inArray(schema.lessonBlocks.kind, kinds)})::int`
  const [tries, solved, tests, blocks, watched] = await Promise.all([
    lessonTries(userId, ids),
    lessonsSolved(userId, ids),
    lessonTries(userId, rows.filter(r => r.step.kind === 'test').map(r => r.step.id), 'test'),
    ids.length
      ? db.select({ id: schema.lessonBlocks.lessonId, videos: count(['video']), notes: count(NOTE_KINDS) }).from(schema.lessonBlocks).where(inArray(schema.lessonBlocks.lessonId, ids)).groupBy(schema.lessonBlocks.lessonId)
      : [],
    ids.length
      ? db.select({ id: schema.lessonProgress.lessonId }).from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), inArray(schema.lessonProgress.lessonId, ids), isNotNull(schema.lessonProgress.completedAt)))
      : []
  ])
  const lecture = new Map(blocks.map(b => [b.id, b]))
  const read = new Set(watched.map(w => w.id))
  return rows.map(({ step, levelId, stars }) => {
    const last = tries.get(step.id)
    const sheet = tests.get(step.id)
    // A review repeats its unit's lessons: their games when there are any, else their problems.
    const unit = step.kind === 'review' ? rows.filter(r => r.step.unitId === step.unitId && r.step.kind === 'lesson').map(r => r.step) : []
    const games = step.kind === 'lesson' ? !!step.game : unit.some(l => l.game)
    const problems = step.kind === 'lesson' ? step.questionIds.length : step.kind === 'review' && !games ? Math.min(PRACTICE_SIZE, new Set(unit.flatMap(l => l.questionIds)).size) : 0
    const marks: (number | null)[] = []
    if (step.kind === 'test') marks.push(sheet?.finished ? starsFor(sheet.correct, sheet.total) : null)
    if (games) marks.push(stars)
    // The stars of problems come from the latest finished try.
    if (problems) marks.push(solved.has(step.id) ? (last?.finished ? starsFor(last.correct, last.total) : 1) : null)
    // A lesson with only a lecture is done once the learner has gone through it.
    if (!marks.length) marks.push(read.has(step.id) ? 3 : null)
    const done = marks.every(m => m !== null)
    const parts: StepParts = {
      videos: lecture.get(step.id)?.videos ?? 0,
      notes: lecture.get(step.id)?.notes ?? 0,
      games,
      problems,
      test: step.kind === 'test' ? { questions: step.testQuestionIds.length, minutes: step.testMinutes } : null,
      openTry: !!last && !last.finished
    }
    return { step, levelId, parts, stars: done ? Math.min(...marks.map(m => m!)) : null }
  })
}

/**
 * The learner's path: a level of a course with its units and what is open in it. `want` asks for a
 * course by its slug and a level by its id; left out, it is the one they had open.
 */
export async function pathView(userId: number, want: { course?: string, level?: number }, lang: Lang): Promise<PathView | null> {
  const db = useDb()
  const u = await learner(userId)
  const courses = await openCourses(u)
  const course = courses.find(c => c.slug === want.course) ?? courses.find(c => c.id === u.courseId) ?? courses[0]
  if (!course) return null
  const all = await stepsOf(userId, courses.map(c => c.id))
  const [levelRows, unitRows] = await Promise.all([
    db.select().from(schema.courseLevels).where(eq(schema.courseLevels.courseId, course.id)).orderBy(asc(schema.courseLevels.position), asc(schema.courseLevels.id)),
    db.select().from(schema.units).where(eq(schema.units.courseId, course.id)).orderBy(asc(schema.units.position), asc(schema.units.id))
  ])
  const levels = levelRows.map((l): PathLevel => {
    const own = all.filter(r => r.levelId === l.id)
    return { id: l.id, title: say(l.title, lang), grade: l.grade, lessons: own.length, done: own.filter(r => r.stars !== null).length }
  }).filter(l => l.lessons)
  const level = currentLevel(levels, want.level ?? u.levelId, u.grade)
  if (!level) return null
  const shown = unitRows.filter(x => x.levelId === level.id).map(unit => ({ unit, steps: all.filter(r => r.step.unitId === unit.id) })).filter(x => x.steps.length)
  const states = stepStates(shown.map(x => x.steps.map(r => ({ done: r.stars !== null }))), course.subject === 'exam')

  const chestKeys = shown.map(x => `chest:${x.unit.id}`)
  const taken = new Set(chestKeys.length
    ? (await db.select({ key: schema.claims.key }).from(schema.claims).where(and(eq(schema.claims.userId, userId), inArray(schema.claims.key, chestKeys)))).map(r => r.key)
    : [])
  const brief = (c: typeof course): PathCourse => {
    const own = all.filter(r => r.step.courseId === c.id)
    return { id: c.id, slug: c.slug, subject: c.subject, emoji: courseEmoji(c), title: say(c.title, lang), lessons: own.length, done: own.filter(r => r.stars !== null).length }
  }
  return {
    course: brief(course),
    courses: courses.map(brief),
    levels,
    level: level.id,
    units: shown.map((x, i) => ({
      id: x.unit.id,
      title: say(x.unit.title, lang),
      emoji: x.unit.emoji,
      lessons: x.steps.map((r, k) => ({
        id: r.step.id,
        title: say(r.step.title, lang),
        kind: r.step.kind,
        icon: stepIcon(r.step.kind, r.step.game),
        state: states[i]![k]!,
        stars: r.stars ?? 0,
        premium: r.step.premium || course.premium,
        parts: r.parts
      })),
      chest: taken.has(`chest:${x.unit.id}`) ? 'taken' : states[i]!.every(s => s === 'done') ? 'ready' : 'locked'
    })),
    due: await dueCount(userId, course.id)
  }
}

/** The unit a step sits in, as the learner's path shows it; null when it is not on their path. */
export async function stepPlace(userId: number, lessonId: number, lang: Lang = 'uz') {
  const [row] = await useDb().select({ course: schema.courses.slug, level: schema.units.levelId }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, lessonId))
  const unit = row && (await pathView(userId, row, lang))?.units.find(u => u.lessons.some(l => l.id === lessonId))
  const step = unit?.lessons.find(l => l.id === lessonId)
  return unit && step ? { unit, step } : null
}

/** Whether the learner has reached a step (admins may open any). */
export async function stepOpen(userId: number, lessonId: number) {
  if (await isAdmin(userId)) return true
  const place = await stepPlace(userId, lessonId)
  return !!place && place.step.state !== 'locked'
}

// ---------- Playing ----------

export const allWords = () => useDb().select().from(schema.words).orderBy(asc(schema.words.id))

/** The languages a course's rounds need, with every word when it teaches a language. */
export async function wordContext(subject: CourseSubject, own: Lang): Promise<WordContext> {
  return isTaughtLang(subject) ? { lang: subject, own, pool: await allWords() } : { lang: '', own, pool: [] }
}

/** The lessons of a unit that have games, for its review. */
export async function unitGames(unitId: number, publishedOnly = true): Promise<LevelSource[]> {
  const rows = await useDb().select({ id: schema.lessons.id, spec: schema.lessons.game }).from(schema.lessons)
    .where(and(eq(schema.lessons.unitId, unitId), eq(schema.lessons.kind, 'lesson'), publishedOnly ? eq(schema.lessons.status, 'published') : undefined))
    .orderBy(asc(schema.lessons.position))
  return rows.flatMap(r => (r.spec ? [{ id: r.id, spec: r.spec }] : []))
}

/** The problems of a unit's lessons, for its review. */
export async function unitProblems(unitId: number) {
  const rows = await useDb().select({ ids: schema.lessons.questionIds }).from(schema.lessons)
    .where(and(eq(schema.lessons.unitId, unitId), eq(schema.lessons.kind, 'lesson'), eq(schema.lessons.status, 'published')))
  return [...new Set(rows.flatMap(r => r.ids))]
}

const dueWhere = (userId: number, courseId: number) => and(eq(schema.reviews.userId, userId), eq(schema.reviews.courseId, courseId), lte(schema.reviews.dueOn, tashkentDay()))
export async function dueCount(userId: number, courseId: number) {
  const [r] = await useDb().select({ n: sql<number>`count(*)::int` }).from(schema.reviews).where(dueWhere(userId, courseId))
  return r?.n ?? 0
}

/** Rounds for what is due: the words together, and a round of each other level. */
export async function reviewRounds(userId: number, courseId: number, count: number, ctx: WordContext, rand = Math.random): Promise<Round[]> {
  const db = useDb()
  const due = await db.select({ item: schema.reviews.item }).from(schema.reviews).where(dueWhere(userId, courseId)).orderBy(asc(schema.reviews.dueOn), asc(schema.reviews.box)).limit(count * 4)
  const keys = due.filter(d => d.item.startsWith('w:')).map(d => d.item.slice(2))
  const ids = due.filter(d => d.item.startsWith('l:')).map(d => Number(d.item.slice(2)))
  const levels = ids.length
    ? await db.select({ id: schema.lessons.id, spec: schema.lessons.game }).from(schema.lessons).where(and(inArray(schema.lessons.id, ids), eq(schema.lessons.status, 'published')))
    : []
  const rounds = levels.flatMap(l => (l.spec ? makeRounds({ id: l.id, spec: l.spec }, 1, rand, ctx) : []))
  if (keys.length && ctx.lang) {
    const n = Math.max(1, Math.min(keys.length, count - rounds.length))
    rounds.push(...makeRounds({ id: 0, spec: { type: 'words', words: shuffle(keys, rand), games: ['pairs', 'catch', 'build'] } }, n, rand, ctx))
  }
  return shuffle(rounds, rand).slice(0, count)
}

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
/** Moves each practised item to its next day; an item missed once in the play counts as missed. */
export async function noteReviews(tx: Tx, userId: number, courseId: number, results: { item: string, right: boolean }[]) {
  const items = new Map<string, boolean>()
  for (const r of results) items.set(r.item, (items.get(r.item) ?? true) && r.right)
  if (!items.size) return
  const today = tashkentDay()
  const have = new Map((await tx.select().from(schema.reviews).where(and(eq(schema.reviews.userId, userId), eq(schema.reviews.courseId, courseId), inArray(schema.reviews.item, [...items.keys()])))).map(r => [r.item, r]))
  for (const [item, right] of items) {
    const old = have.get(item)
    // Practising early does not push the next review further away.
    if (old && right && old.dueOn > today) continue
    const { box, days } = nextBox(old?.box ?? null, right)
    const set = { box, dueOn: addDays(today, days), updatedAt: new Date() }
    await tx.insert(schema.reviews).values({ userId, courseId, item, ...set })
      .onConflictDoUpdate({ target: [schema.reviews.userId, schema.reviews.courseId, schema.reviews.item], set })
  }
}

/** Forgets plays that were started and left, once they are a day old. */
export async function dropOldPlays(userId: number) {
  await useDb().delete(schema.levelPlays).where(and(eq(schema.levelPlays.userId, userId), isNull(schema.levelPlays.finishedAt), lte(schema.levelPlays.startedAt, new Date(Date.now() - 24 * 3600_000))))
}

/** Refuses exercises a course cannot have: words outside a language course, words that do not exist, or number games in one. */
export async function assertGame(spec: GameSpec, subject: CourseSubject): Promise<void> {
  if (spec.type === 'mix' || spec.type === 'match' || spec.type === 'groups') return
  if (spec.type === 'set') {
    for (const item of spec.items) await assertGame(item, subject)
    return
  }
  const bad = (statusMessage: string) => createError({ statusCode: 400, statusMessage })
  if (spec.type === 'maths') {
    if (isTaughtLang(subject)) throw bad('Number games do not fit a language course.')
    return
  }
  if (!isTaughtLang(subject)) throw bad('Words and sentences need a language course.')
  if (spec.type === 'words') {
    const have = new Map((await allWords()).map(w => [w.key, w]))
    const missing = spec.words.find(k => !have.get(k)?.forms[subject])
    if (missing) throw bad(`“${missing}” has no word in this language.`)
    if (spec.sortBy === 'article' && !languageOf(subject).articles) throw bad(`${languageOf(subject).name} words are not sorted by article.`)
  }
}
