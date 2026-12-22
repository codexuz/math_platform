/** Every text of a course that can be translated, part by part: the course with its levels and units, then each lesson. */
import { eq, inArray } from 'drizzle-orm'

type Row = Pick<Db, 'select' | 'update'>
/** The rows of one lesson, or of the course itself (null). */
async function rowsOf(db: Row, courseId: number, lessonId: number | null) {
  if (lessonId === null) {
    const [courses, levels, units] = await Promise.all([
      db.select({ id: schema.courses.id, title: schema.courses.title, description: schema.courses.description }).from(schema.courses).where(eq(schema.courses.id, courseId)),
      db.select({ id: schema.courseLevels.id, title: schema.courseLevels.title }).from(schema.courseLevels).where(eq(schema.courseLevels.courseId, courseId)),
      db.select({ id: schema.units.id, title: schema.units.title }).from(schema.units).where(eq(schema.units.courseId, courseId))
    ])
    return { courses, levels, units, lessons: [], blocks: [], exercises: [], questions: [] }
  }
  const [lessons, blocks, exercises, questions] = await Promise.all([
    db.select({ id: schema.lessons.id, title: schema.lessons.title, summary: schema.lessons.summary }).from(schema.lessons).where(eq(schema.lessons.id, lessonId)),
    db.select({ id: schema.lessonBlocks.id, data: schema.lessonBlocks.data }).from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, lessonId)),
    db.select({ id: schema.exercises.id, title: schema.exercises.title, instructions: schema.exercises.instructions, game: schema.exercises.game, material: schema.exercises.material }).from(schema.exercises).where(eq(schema.exercises.lessonId, lessonId)),
    db.select({ id: schema.questions.id, type: schema.questions.type, content: schema.questions.content, answer: schema.questions.answer }).from(schema.questions).where(eq(schema.questions.lessonId, lessonId))
  ])
  return { courses: [], levels: [], units: [], lessons, blocks, exercises, questions }
}

/** The languages a course can be put into: not the one it teaches, or its answers would be given away. */
export const intoFor = (subject: CourseSubject) => INTO.filter(l => l !== subject)

/** The Uzbek texts of a part that lack a language. */
export async function missingTexts(courseId: number, lessonId: number | null, subject: CourseSubject, into: Into) {
  const { questions, ...rest } = await rowsOf(useDb(), courseId, lessonId)
  return [...gaps(rest, into), ...questions.filter(q => canTranslate(q.type, q.answer, isTaughtLang(subject))).flatMap(q => gaps(q.content, into))]
}

/** Puts translations into a part as it is now: someone may have worked on it while the model was writing. Says how many rows changed. */
export async function putTexts(courseId: number, lessonId: number | null, subject: CourseSubject, into: Into, said: Said) {
  return useDb().transaction(async (tx) => {
    const now = await rowsOf(tx, courseId, lessonId)
    let n = 0
    for (const r of now.courses) {
      const next = fillGaps(r, into, said)
      if (next !== r && ++n) await tx.update(schema.courses).set({ title: next.title, description: next.description }).where(eq(schema.courses.id, r.id))
    }
    for (const r of now.levels) {
      const next = fillGaps(r, into, said)
      if (next !== r && ++n) await tx.update(schema.courseLevels).set({ title: next.title }).where(eq(schema.courseLevels.id, r.id))
    }
    for (const r of now.units) {
      const next = fillGaps(r, into, said)
      if (next !== r && ++n) await tx.update(schema.units).set({ title: next.title }).where(eq(schema.units.id, r.id))
    }
    for (const r of now.lessons) {
      const next = fillGaps(r, into, said)
      if (next !== r && ++n) await tx.update(schema.lessons).set({ title: next.title, summary: next.summary }).where(eq(schema.lessons.id, r.id))
    }
    for (const r of now.blocks) {
      const next = fillGaps(r, into, said)
      if (next !== r && ++n) await tx.update(schema.lessonBlocks).set({ data: next.data }).where(eq(schema.lessonBlocks.id, r.id))
    }
    for (const r of now.exercises) {
      const next = fillGaps(r, into, said)
      if (next !== r && ++n) await tx.update(schema.exercises).set({ title: next.title, instructions: next.instructions, game: next.game, material: next.material }).where(eq(schema.exercises.id, r.id))
    }
    for (const r of now.questions) {
      if (!canTranslate(r.type, r.answer, isTaughtLang(subject))) continue
      const content = fillQuestion(r, into, said)
      if (content !== r.content && ++n) await tx.update(schema.questions).set({ content }).where(eq(schema.questions.id, r.id))
    }
    return n
  })
}

/** How much of a course is in each language it can be put into. */
export async function translationState(courseId: number, subject: CourseSubject) {
  const db = useDb()
  const top = await rowsOf(db, courseId, null)
  const lessons = await db.select({ id: schema.lessons.id, title: schema.lessons.title, summary: schema.lessons.summary }).from(schema.lessons).where(eq(schema.lessons.courseId, courseId))
  const ids = lessons.map(l => l.id)
  const [blocks, exercises, questions] = ids.length
    ? await Promise.all([
        db.select({ data: schema.lessonBlocks.data }).from(schema.lessonBlocks).where(inArray(schema.lessonBlocks.lessonId, ids)),
        db.select({ title: schema.exercises.title, instructions: schema.exercises.instructions, game: schema.exercises.game, material: schema.exercises.material }).from(schema.exercises).where(inArray(schema.exercises.lessonId, ids)),
        db.select({ type: schema.questions.type, content: schema.questions.content, answer: schema.questions.answer }).from(schema.questions).where(inArray(schema.questions.lessonId, ids))
      ])
    : [[], [], []]
  const can = questions.filter(q => canTranslate(q.type, q.answer, isTaughtLang(subject))).map(q => q.content)
  const all = [top, lessons, blocks, exercises, can]
  // Every text counts as missing in a language nobody writes in.
  const total = gaps(all, 'total' as Into).length
  return {
    total, byHand: questions.length - can.length,
    into: intoFor(subject).map(lang => ({ lang, missing: gaps(all, lang).length }))
  }
}
