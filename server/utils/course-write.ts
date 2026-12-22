/** What the course generator and the lesson page share: asking for a step's content, keeping only checked questions, and storing words. */
import { and, asc, eq, inArray } from 'drizzle-orm'

const say = (t: Localized | null) => t?.en || t?.uz || ''

/** A step with its unit, level and course, or null when it is gone. */
export async function stepPlaceInCourse(stepId: number) {
  const [row] = await useDb().select({ step: schema.lessons, unit: schema.units.title, level: schema.courseLevels.title, course: schema.courses.title, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId)).innerJoin(schema.courseLevels, eq(schema.courseLevels.id, schema.units.levelId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, stepId))
  return row ?? null
}
type Place = NonNullable<Awaited<ReturnType<typeof stepPlaceInCourse>>>

/** The request for a step's content, with its place in the course and the questions it already has. */
export async function stepRequest({ step, unit, level, course, subject }: Place, ask: { lecture: boolean, exercises: boolean, questions: number, instructions: string }) {
  const db = useDb()
  const mates = await db.select({ title: schema.lessons.title, summary: schema.lessons.summary }).from(schema.lessons)
    .where(and(eq(schema.lessons.unitId, step.unitId), eq(schema.lessons.kind, 'lesson'))).orderBy(asc(schema.lessons.position), asc(schema.lessons.id))
  const own = step.kind === 'test' ? step.testQuestionIds : step.questionIds
  const have = own.length ? await db.select({ content: schema.questions.content }).from(schema.questions).where(inArray(schema.questions.id, own)) : []
  return stepPrompt({
    subject, course: say(course), level: say(level), unit: say(unit), title: say(step.title), summary: say(step.summary),
    unitLessons: mates.map(m => [say(m.title), say(m.summary)].filter(Boolean).join(' (') + (m.summary ? ')' : '')),
    instructions: ask.instructions, lecture: ask.lecture && step.kind === 'lesson', exercises: ask.exercises && step.kind === 'lesson', questions: ask.questions,
    avoid: have.map(q => q.content.uz.stem.replace(/\s+/g, ' ').slice(0, 120))
  })
}

/** The questions of a reply that a second pass, which does not see the key, answers the same way. */
export async function checkedQuestions(raw: unknown, count: number, userId?: number): Promise<DraftQuestion[]> {
  const drafts = (Array.isArray(raw) ? raw : []).slice(0, count).map(toQuestion).filter((q): q is DraftQuestion => typeof q !== 'string').map(q => shuffled(q, Math.random))
  const good: DraftQuestion[] = []
  await Promise.all((['single', 'number'] as const).map(async (type) => {
    const batch = drafts.filter(q => q.type === type)
    if (!batch.length) return
    const check = await aiJson<{ answers?: unknown[] }>({ feature: 'course', system: EDITOR_SYSTEM, userId, timeoutMs: 180_000, prompt: verifyPrompt(batch, type) })
    good.push(...batch.filter((q, i) => sameAnswer(q.answer, check.answers?.[i])))
  }))
  return good.sort((a, b) => drafts.indexOf(a) - drafts.indexOf(b))
}

/** Adds the new words to the shared list and fills forms that were missing; what is there stays. Returns their keys. */
export async function keepWords(words: Word[], lang: TaughtLang) {
  if (!words.length) return []
  const db = useDb()
  await db.insert(schema.words).values(words).onConflictDoNothing()
  const rows = await db.select().from(schema.words).where(inArray(schema.words.key, words.map(w => w.key)))
  for (const row of rows) {
    const w = words.find(x => x.key === row.key)!
    if (!row.forms[lang]) await db.update(schema.words).set({ forms: { ...row.forms, [lang]: w.forms[lang] }, ...(lang === 'de' ? { article: w.article } : lang === 'zh' ? { pinyin: w.pinyin } : {}) }).where(eq(schema.words.id, row.id))
  }
  return words.map(w => w.key)
}
