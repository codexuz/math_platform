/**
 * The learning path on the server: a level of a course with what the learner may open, making and
 * checking a lesson's rounds, and the spaced reviews. The rules live in shared/utils/path.ts and rounds.ts.
 */
import { and, asc, eq, inArray, isNull, lte, ne, or, sql } from 'drizzle-orm'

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

/**
 * Published steps of some courses in path order (without hidden units), with what each holds, how
 * much of it is done and the learner's stars (null when not done).
 */
export async function stepsOf(userId: number, courseIds: number[]) {
  if (!courseIds.length) return []
  const db = useDb()
  const rows = await db.select({ step: schema.lessons, levelId: schema.units.levelId, stars: schema.levelResults.stars }).from(schema.lessons)
    .innerJoin(schema.units, and(eq(schema.units.id, schema.lessons.unitId), eq(schema.units.hidden, false)))
    .innerJoin(schema.courseLevels, and(eq(schema.courseLevels.id, schema.units.levelId), forLearners))
    .leftJoin(schema.levelResults, and(eq(schema.levelResults.lessonId, schema.lessons.id), eq(schema.levelResults.userId, userId)))
    .where(and(inArray(schema.lessons.courseId, courseIds), eq(schema.lessons.status, 'published')))
    .orderBy(...pathOrder)
  const idsOf = (kind: StepKind) => rows.filter(r => r.step.kind === kind).map(r => r.step.id)
  const [lessons, reviews] = [idsOf('lesson'), idsOf('review')]
  const count = (kinds: BlockKind[]) => sql<number>`count(*) filter (where ${inArray(schema.lessonBlocks.kind, kinds)})::int`
  const exercises = await exercisesOf(lessons)
  const [tries, solved, tests, at, blocks, places] = await Promise.all([
    lessonTries(userId, reviews),
    lessonsSolved(userId, reviews),
    lessonTries(userId, idsOf('test'), 'test'),
    standings(userId, exercises),
    lessons.length
      ? db.select({ id: schema.lessonBlocks.lessonId, videos: count(['video']), notes: count(LECTURE_KINDS), words: count(['words']) }).from(schema.lessonBlocks).where(inArray(schema.lessonBlocks.lessonId, lessons)).groupBy(schema.lessonBlocks.lessonId)
      : [],
    lessons.length
      ? db.select().from(schema.lessonProgress).where(and(eq(schema.lessonProgress.userId, userId), inArray(schema.lessonProgress.lessonId, lessons)))
      : []
  ])
  const lecture = new Map(blocks.map(b => [b.id, b]))
  const place = new Map(places.map(p => [p.lessonId, p]))
  const byLesson = Map.groupBy(exercises, e => e.lessonId)
  return rows.map(({ step, levelId, stars }) => {
    const parts: StepParts = { videos: 0, notes: 0, words: 0, exercises: 0, passed: 0, games: false, problems: 0, test: null, openTry: false }
    const out = (stars: number | null, percent = stars === null ? 0 : 100, first?: ExerciseRow) => ({ step, levelId, parts, stars, percent, icon: stepIcon(step.kind, first) })
    if (step.kind === 'test') {
      const sheet = tests.get(step.id)
      parts.test = { questions: step.testQuestionIds.length, minutes: step.testMinutes }
      parts.openTry = !!sheet && !sheet.finished
      return out(sheet?.finished ? starsFor(sheet.correct, sheet.total) : null)
    }
    if (step.kind === 'review') {
      // It repeats its unit's lessons: their games when there are any, else their problems.
      const unit = rows.filter(r => r.step.unitId === step.unitId && r.step.kind === 'lesson').flatMap(r => byLesson.get(r.step.id) ?? [])
      const last = tries.get(step.id)
      parts.games = unit.some(e => e.form === 'game')
      if (parts.games) return out(stars)
      parts.problems = Math.min(PRACTICE_SIZE, new Set(unit.flatMap(e => (e.form === 'quiz' ? e.questionIds : []))).size)
      parts.openTry = !!last && !last.finished
      return out(solved.has(step.id) ? (last?.finished ? starsFor(last.correct, last.total) : 1) : null)
    }
    const own = byLesson.get(step.id) ?? []
    const here = lecture.get(step.id)
    const p = place.get(step.id)
    const passed = own.filter(e => at.get(e.id)?.passed)
    const theory = !!(here?.videos || here?.notes)
    Object.assign(parts, {
      videos: here?.videos ?? 0, notes: here?.notes ?? 0, words: here?.words || own.some(e => e.game?.type === 'words') ? 1 : 0,
      exercises: own.length, passed: passed.length, openTry: own.some(e => at.get(e.id)?.open)
    })
    // Finished once every exercise is passed; a lesson without any, once the learner has gone through it.
    const read = (!theory || !!p?.completedAt) && (!here?.words || !!p?.wordsAt)
    const done = !!p?.doneAt || (own.length ? passed.length === own.length : read && (theory || !!here?.words))
    const marks = [...(theory ? [!!p?.completedAt] : []), ...(parts.words ? [!!p?.wordsAt] : []), ...own.map(e => !!at.get(e.id)?.passed)]
    const best = passed.map(e => starsOf(at.get(e.id)!.best ?? 0))
    return out(done ? (own.length ? Math.min(...(best.length ? best : [1])) : 3) : null, done ? 100 : Math.round((marks.filter(Boolean).length / Math.max(1, marks.length)) * 100), own[0])
  })
}
export type StepRow = Awaited<ReturnType<typeof stepsOf>>[number]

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
  const states = stepStates(shown.map(x => x.steps.map(r => ({ done: r.stars !== null }))), !course.sequential)

  const chestKeys = shown.map(x => `chest:${x.unit.id}`)
  const taken = new Set(chestKeys.length
    ? (await db.select({ key: schema.claims.key }).from(schema.claims).where(and(eq(schema.claims.userId, userId), inArray(schema.claims.key, chestKeys)))).map(r => r.key)
    : [])
  const brief = (c: typeof course): PathCourse => {
    const own = all.filter(r => r.step.courseId === c.id)
    return { id: c.id, slug: c.slug, subject: c.subject, emoji: courseEmoji(c), title: say(c.title, lang), description: c.description ? say(c.description, lang) : null, lessons: own.length, done: own.filter(r => r.stars !== null).length, premium: c.premium }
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
      lessons: x.steps.map((r, k) => {
        const closed = r.stars === null && !!r.step.opensAt && r.step.opensAt.getTime() > Date.now()
        const state = closed ? 'locked' as const : states[i]![k]!
        return {
          id: r.step.id,
          title: say(r.step.title, lang),
          kind: r.step.kind,
          icon: r.icon,
          state,
          why: state !== 'locked' ? null : closed ? 'date' as const : 'previous' as const,
          opensAt: closed ? r.step.opensAt!.toISOString() : null,
          dueAt: r.step.dueAt?.toISOString() ?? null,
          minutes: r.step.minutes,
          stars: r.stars ?? 0,
          percent: r.percent,
          premium: r.step.premium || course.premium,
          parts: r.parts
        }
      }),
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
  const units = (row && (await pathView(userId, row, lang))?.units) ?? []
  const steps = units.flatMap(unit => unit.lessons.map(step => ({ unit, step })))
  const at = steps.findIndex(s => s.step.id === lessonId)
  if (at < 0) return null
  const after = steps[at + 1]?.step
  return { ...steps[at]!, number: steps.slice(0, at + 1).filter(s => s.step.kind === 'lesson').length, next: after && after.state !== 'locked' && !after.premium ? { id: after.id, title: after.title, kind: after.kind } : null }
}

/** A step the learner has reached, with its lesson and course; 403 with the reason when it is still closed (admins may open any, drafts too). */
export async function reachLesson(userId: number, lessonId: number, lang: Lang = 'uz') {
  const row = await openLesson(userId, lessonId)
  const place = await stepPlace(userId, lessonId, lang)
  if (!row.admin) {
    if (row.locked) throw createError({ statusCode: 403, statusMessage: 'premium' })
    if (!place) throw createError({ statusCode: 404, statusMessage: 'Not found' })
    if (place.step.state === 'locked') throw createError({ statusCode: 403, statusMessage: 'locked' })
  }
  return { ...row, place }
}

// ---------- Playing ----------

export const allWords = () => useDb().select().from(schema.words).orderBy(asc(schema.words.id))

/** The languages a course's rounds need, with every word when it teaches a language. */
export async function wordContext(subject: CourseSubject, own: Lang): Promise<WordContext> {
  return isTaughtLang(subject) ? { lang: subject, own, pool: await allWords() } : { lang: '', own, pool: [] }
}

/** The games of a unit's lessons, for its review. */
export async function unitGames(unitId: number, publishedOnly = true): Promise<LevelSource[]> {
  const rows = await unitExercises(unitId, publishedOnly)
  return rows.flatMap(r => (r.game ? [{ id: r.lessonId, spec: r.game }] : []))
}

/** The problems of a unit's lessons, for its review. */
export async function unitProblems(unitId: number) {
  return [...new Set((await unitExercises(unitId, true)).flatMap(r => (r.form === 'quiz' ? r.questionIds : [])))]
}

async function unitExercises(unitId: number, publishedOnly: boolean) {
  return useDb().select({ lessonId: schema.exercises.lessonId, form: schema.exercises.form, game: schema.exercises.game, questionIds: schema.exercises.questionIds }).from(schema.exercises)
    .innerJoin(schema.lessons, eq(schema.lessons.id, schema.exercises.lessonId))
    .where(and(eq(schema.lessons.unitId, unitId), eq(schema.lessons.kind, 'lesson'), publishedOnly ? eq(schema.lessons.status, 'published') : undefined))
    .orderBy(asc(schema.lessons.position), asc(schema.exercises.position))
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
    ? await db.select({ id: schema.lessons.id }).from(schema.lessons).where(and(inArray(schema.lessons.id, ids), eq(schema.lessons.status, 'published')))
    : []
  const games = Map.groupBy(await exercisesOf(levels.map(l => l.id)), e => e.lessonId)
  const rounds = levels.flatMap((l) => {
    const spec = specOf((games.get(l.id) ?? []).flatMap(e => (e.game ? [e.game] : [])))
    return spec ? makeRounds({ id: l.id, spec }, 1, rand, ctx) : []
  })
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
