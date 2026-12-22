/** A language course's lessons with the words each teaches, for taking its vocabulary out as a file and bringing it back. */
import { asc, eq } from 'drizzle-orm'

export async function courseWords(courseId: number) {
  const db = useDb()
  const [course] = await db.select().from(schema.courses).where(eq(schema.courses.id, courseId))
  if (!course) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const lang = course.subject
  if (!isTaughtLang(lang)) throw createError({ statusCode: 400, statusMessage: 'Only language courses have words.' })
  const steps = await db.select({ id: schema.lessons.id, kind: schema.lessons.kind, unitId: schema.lessons.unitId, title: schema.lessons.title }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId)).where(eq(schema.lessons.courseId, courseId)).orderBy(...pathOrder)
  const [blocks, exercises, pool] = await Promise.all([
    db.select({ id: schema.lessonBlocks.id, lessonId: schema.lessonBlocks.lessonId, data: schema.lessonBlocks.data }).from(schema.lessonBlocks)
      .innerJoin(schema.lessons, eq(schema.lessons.id, schema.lessonBlocks.lessonId)).where(eq(schema.lessons.courseId, courseId)).orderBy(asc(schema.lessonBlocks.position), asc(schema.lessonBlocks.id)),
    exercisesOf(steps.map(s => s.id), true),
    allWords()
  ])
  const units = [...new Set(steps.map(s => s.unitId))]
  const lessons = units.flatMap((unitId, u) => steps.filter(s => s.unitId === unitId && s.kind === 'lesson').map((s, i) => ({
    id: s.id, unit: u + 1, lesson: i + 1, titles: [...new Set([s.title.uz, s.title.ru, s.title.en])].filter(t => !!t) as string[],
    keys: wordKeys(blocks.filter(b => b.lessonId === s.id), exercises.filter(x => x.lessonId === s.id).map(x => x.game))
  })))
  return { course, lang, lessons, blocks, pool }
}

/** A word of the shared list as a file has it. */
export function wordRow(w: Word, lang: TaughtLang): WordRow {
  const note = w.notes[lang]
  const row = { article: note?.article, reading: note?.reading, uz: w.forms.uz, ru: w.forms.ru, en: w.forms.en, part: w.part, example: w.example?.[lang], related: note?.related, group: w.category, emoji: w.emoji }
  return { word: w.forms[lang] ?? '', ...Object.fromEntries(Object.entries(row).filter(([k, v]) => v && k !== lang)) }
}
