/**
 * The learning path on the server: the map with what the learner may open, making and checking a
 * level's rounds, and the spaced reviews. The rules live in shared/utils/path.ts and rounds.ts.
 */
import { and, asc, eq, inArray, isNull, lte, sql } from 'drizzle-orm'

type Lang = 'uz' | 'ru' | 'en'
const say = (l: Localized, lang: Lang) => pickLang(l, lang) || l.uz

export async function learner(userId: number) {
  const [u] = await useDb().select().from(schema.users).where(eq(schema.users.id, userId))
  if (!u) throw createError({ statusCode: 401, statusMessage: 'Signed out' })
  return u
}
type Learner = Awaited<ReturnType<typeof learner>>

/** Published courses the learner sees: maths and languages for all, exam courses for their school. */
export async function openCourses(u: Learner) {
  return useDb().select().from(schema.courses).where(and(
    eq(schema.courses.status, 'published'),
    sql`(${schema.courses.subject} <> 'exam' or ${prepExam(u.exam)} = any(${schema.courses.exams}))`,
    sql`exists (select 1 from lessons l where l.course_id = ${schema.courses.id} and l.status = 'published')`
  )).orderBy(asc(schema.courses.position), asc(schema.courses.id))
}

/** Published levels of some courses in path order, with the learner's stars (null when not done). */
async function levelsOf(userId: number, courseIds: number[]) {
  if (!courseIds.length) return []
  const db = useDb()
  const rows = await db.select({ level: schema.lessons, stars: schema.levelResults.stars }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId))
    .leftJoin(schema.levelResults, and(eq(schema.levelResults.lessonId, schema.lessons.id), eq(schema.levelResults.userId, userId)))
    .where(and(inArray(schema.lessons.courseId, courseIds), eq(schema.lessons.status, 'published')))
    .orderBy(...pathOrder)
  // A teacher's topic is done once its exercises were finished; its stars come from the latest try.
  const topics = rows.filter(r => r.level.kind === 'topic').map(r => r.level.id)
  const [tries, solved] = await Promise.all([lessonTries(userId, topics), lessonsSolved(userId, topics)])
  return rows.map(({ level, stars }) => {
    const last = tries.get(level.id)
    const topicStars = solved.has(level.id) ? (last?.finished ? starsFor(last.correct, last.total) : 1) : null
    return { level, stars: level.kind === 'game' ? stars : topicStars, openTry: !!last && !last.finished }
  })
}

export async function pathView(userId: number, slug: string | undefined, lang: Lang): Promise<PathView | null> {
  const db = useDb()
  const u = await learner(userId)
  const courses = await openCourses(u)
  const course = courses.find(c => c.slug === slug) ?? courses.find(c => c.id === u.courseId) ?? courses[0]
  if (!course) return null
  const all = await levelsOf(userId, courses.map(c => c.id))
  const rows = all.filter(r => r.level.courseId === course.id)
  const units = await db.select().from(schema.units).where(eq(schema.units.courseId, course.id)).orderBy(asc(schema.units.position), asc(schema.units.id))
  const shown = units.map(unit => ({ unit, levels: rows.filter(r => r.level.unitId === unit.id) })).filter(x => x.levels.length)
  const states = levelStates(shown.map(x => ({ grade: x.unit.grade, levels: x.levels.map(r => ({ done: r.stars !== null })) })), u.grade, course.subject === 'exam')

  const chestKeys = shown.map(x => `chest:${x.unit.id}`)
  const taken = new Set(chestKeys.length
    ? (await db.select({ key: schema.claims.key }).from(schema.claims).where(and(eq(schema.claims.userId, userId), inArray(schema.claims.key, chestKeys)))).map(r => r.key)
    : [])
  const topicIds = rows.filter(r => r.level.kind === 'topic').map(r => r.level.id)
  const videos = new Map(topicIds.length
    ? (await db.select({ id: schema.lessonBlocks.lessonId, n: sql<number>`count(*)::int` }).from(schema.lessonBlocks)
        .where(and(inArray(schema.lessonBlocks.lessonId, topicIds), eq(schema.lessonBlocks.kind, 'video'))).groupBy(schema.lessonBlocks.lessonId)).map(r => [r.id, r.n])
    : [])
  const brief = (c: typeof course): PathCourse => {
    const own = all.filter(r => r.level.courseId === c.id)
    return { id: c.id, slug: c.slug, subject: c.subject, title: say(c.title, lang), levels: own.length, done: own.filter(r => r.stars !== null).length }
  }
  return {
    course: brief(course),
    courses: courses.map(brief),
    units: shown.map((x, i) => ({
      id: x.unit.id,
      title: say(x.unit.title, lang),
      emoji: x.unit.emoji,
      grade: x.unit.grade,
      levels: x.levels.map((r, k) => ({
        id: r.level.id,
        title: say(r.level.title, lang),
        kind: r.level.kind,
        icon: levelIcon(r.level.kind, r.level.game),
        state: states[i]![k]!,
        stars: r.stars ?? 0,
        premium: r.level.premium || course.premium,
        topic: r.level.kind === 'topic'
          ? { problems: r.level.questionIds.length, videos: videos.get(r.level.id) ?? 0, testQuestions: r.level.testQuestionIds.length, testMinutes: r.level.testMinutes, openTry: r.openTry }
          : null
      })),
      chest: taken.has(`chest:${x.unit.id}`) ? 'taken' : states[i]!.every(s => s === 'done') ? 'ready' : 'locked'
    })),
    due: await dueCount(userId, course.id)
  }
}

// ---------- Playing ----------

export const allWords = () => useDb().select().from(schema.words).orderBy(asc(schema.words.id))

/** The words and languages a course's rounds need; null for maths. */
export async function wordContext(subject: CourseSubject, own: Lang): Promise<WordContext | null> {
  return isTaughtLang(subject) ? { lang: subject, own, pool: await allWords() } : null
}

/** The other game levels of a unit, for its checkpoint. */
export async function unitLevels(unitId: number, publishedOnly = true): Promise<LevelSource[]> {
  const rows = await useDb().select({ id: schema.lessons.id, spec: schema.lessons.game }).from(schema.lessons)
    .where(and(eq(schema.lessons.unitId, unitId), eq(schema.lessons.kind, 'game'), publishedOnly ? eq(schema.lessons.status, 'published') : undefined))
    .orderBy(asc(schema.lessons.position))
  return rows.flatMap(r => (r.spec ? [{ id: r.id, spec: r.spec }] : []))
}

const dueWhere = (userId: number, courseId: number) => and(eq(schema.reviews.userId, userId), eq(schema.reviews.courseId, courseId), lte(schema.reviews.dueOn, tashkentDay()))
export async function dueCount(userId: number, courseId: number) {
  const [r] = await useDb().select({ n: sql<number>`count(*)::int` }).from(schema.reviews).where(dueWhere(userId, courseId))
  return r?.n ?? 0
}

/** Rounds for what is due: the words together, and a round of each maths or sentence level. */
export async function reviewRounds(userId: number, courseId: number, count: number, ctx: WordContext | null, rand = Math.random): Promise<Round[]> {
  const db = useDb()
  const due = await db.select({ item: schema.reviews.item }).from(schema.reviews).where(dueWhere(userId, courseId)).orderBy(asc(schema.reviews.dueOn), asc(schema.reviews.box)).limit(count * 4)
  const keys = due.filter(d => d.item.startsWith('w:')).map(d => d.item.slice(2))
  const ids = due.filter(d => d.item.startsWith('l:')).map(d => Number(d.item.slice(2)))
  const levels = ids.length
    ? await db.select({ id: schema.lessons.id, spec: schema.lessons.game }).from(schema.lessons).where(and(inArray(schema.lessons.id, ids), eq(schema.lessons.status, 'published')))
    : []
  const rounds = levels.flatMap(l => (l.spec ? makeRounds({ id: l.id, spec: l.spec }, 1, rand, ctx) : []))
  if (keys.length && ctx) {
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

/** Refuses a level its course cannot play: words in a maths course, or words that do not exist. */
export async function assertGame(spec: GameSpec, subject: CourseSubject) {
  if (spec.type === 'mix') return
  const bad = (statusMessage: string) => createError({ statusCode: 400, statusMessage })
  if (spec.type === 'maths') {
    if (isTaughtLang(subject)) throw bad('A language course needs words or sentences.')
    return
  }
  if (!isTaughtLang(subject)) throw bad('Words and sentences need a language course.')
  if (spec.type === 'words') {
    const have = new Map((await allWords()).map(w => [w.key, w]))
    const missing = spec.words.find(k => !have.get(k)?.forms[subject])
    if (missing) throw bad(`“${missing}” has no word in this language.`)
    if (spec.sortBy === 'article' && subject !== 'de') throw bad('Only German sorts by article.')
  }
}
