import { eq } from 'drizzle-orm'

export interface AiTranslate extends Record<string, unknown> { courseId: number }
const AT_ONCE = 3

/**
 * Puts a whole course into the languages it lacks, lesson by lesson: titles, lectures, exercises,
 * questions and mock tests. Only what is empty is filled, and each lesson is saved as soon as it is done, so a job
 * that was cut off goes on where it stopped.
 */
export const aiTranslate = defineJob<AiTranslate>('ai.translate', async ({ data: { courseId }, progress }) => {
  const db = useDb()
  const { model } = await providerConfig()
  const [course] = await db.select({ subject: schema.courses.subject }).from(schema.courses).where(eq(schema.courses.id, courseId))
  if (!course) throw new Error('The course was deleted.')
  const { subject } = course
  const system = courseTranslator(isTaughtLang(subject) ? langFull(subject) : null)
  const lessons = await db.select({ id: schema.lessons.id }).from(schema.lessons).where(eq(schema.lessons.courseId, courseId)).orderBy(schema.lessons.id)
  const mocks = await db.select({ id: schema.mockTests.id }).from(schema.mockTests).where(eq(schema.mockTests.courseId, courseId)).orderBy(schema.mockTests.id)
  const all: CoursePart[] = [null, ...lessons.map(l => ({ lesson: l.id })), ...mocks.map(m => ({ mock: m.id }))]
  const parts = intoFor(subject).flatMap(into => all.map(part => ({ into, part })))
  let [translated, finished, inRow] = [0, 0, 0]
  const failed: string[] = []

  async function translate({ into, part }: typeof parts[number]) {
    const texts = await missingTexts(courseId, part, subject, into)
    if (!texts.length) return
    const said: Said = new Map()
    for (const portion of portions(toAsk(texts))) {
      try {
        for (const [from, to] of readTranslations(portion, await aiJson({ feature: 'translate', system, prompt: coursePrompt(portion, into), timeoutMs: 180_000 }))) said.set(from, to)
        inRow = 0
      } catch (e) {
        failed.push(((e as { statusMessage?: string }).statusMessage || (e instanceof Error ? e.message : String(e))).slice(0, 300))
        // A provider that refuses everything is not asked for the whole course in vain.
        if (++inRow >= AT_ONCE) break
      }
    }
    await putTexts(courseId, part, subject, into, said)
    translated += said.size
  }
  const left = [...parts]
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let part = left.shift(); part && inRow < AT_ONCE; part = left.shift()) {
      await translate(part)
      await progress((++finished / parts.length) * 99)
    }
  }))
  if (!translated && failed.length) throw new Error(failed[0])
  return { translated, failed: failed.slice(0, 5), model }
})
