import { desc, eq } from 'drizzle-orm'

export interface AiGenerate extends Record<string, unknown> {
  topicId: number
  type: 'single' | 'multi' | 'number'
  count: number
  difficulty: number
  exams: string[]
  lang: 'uz' | 'ru' | 'en'
  instructions?: string
}

const BATCH = 10

/**
 * Writes new questions for a topic with the active AI model, ten at a time. Each batch is solved a
 * second time without its answers; questions where both passes agree and that pass the bank's checks
 * are saved as drafts for a teacher to review. The others are listed with the reason.
 */
export const aiGenerate = defineJob<AiGenerate>('ai.generate', async ({ data, progress }) => {
  const db = useDb()
  const [topic] = await db.select().from(schema.topics).where(eq(schema.topics.id, data.topicId))
  if (!topic) throw new Error(`No topic #${data.topicId}`)
  const { model } = await providerConfig()
  const existing = await db.select({ content: schema.questions.content }).from(schema.questions)
    .where(eq(schema.questions.topicId, topic.id)).orderBy(desc(schema.questions.id)).limit(30)
  const avoid = existing.map(q => q.content.uz.stem.replace(/\s+/g, ' ').slice(0, 120))
  const subject = { maths: 'maths', thinking: 'critical-thinking', english: 'English' }[topic.subject]
  const created: number[] = []
  const rejected: { stem: string, reason: string }[] = []
  let asked = 0
  while (created.length < data.count && asked < data.count * 2) {
    const n = Math.min(BATCH, data.count - created.length)
    asked += n
    const out = await aiJson<{ questions?: unknown[] }>({
      feature: 'generate', system: EDITOR_SYSTEM, timeoutMs: 180_000,
      prompt: generatePrompt({ topic: topic.name[data.lang] ?? topic.name.uz, subject, type: data.type, count: n, difficulty: data.difficulty, lang: data.lang, instructions: data.instructions, avoid })
    })
    const batch: GeneratedQuestion[] = []
    for (const raw of (out.questions ?? []).slice(0, n)) {
      const g = toGenerated(raw, data.type, data.difficulty)
      if (typeof g === 'string') rejected.push({ stem: String((raw as { stem?: unknown })?.stem ?? '').slice(0, 120), reason: g })
      else batch.push(g)
    }
    // Models get answer keys wrong now and then: a second pass solves the questions blind, and only
    // the ones where both agree are kept.
    const check = batch.length
      ? await aiJson<{ answers?: unknown[] }>({ feature: 'generate', system: EDITOR_SYSTEM, timeoutMs: 180_000, prompt: verifyPrompt(batch, data.type) })
      : { answers: [] }
    for (const [i, g] of batch.entries()) {
      if (!sameAnswer(g.answer, check.answers?.[i])) {
        rejected.push({ stem: g.stem.slice(0, 120), reason: `a second check got ${JSON.stringify(check.answers?.[i] ?? '?')}, the key says ${JSON.stringify('value' in g.answer ? g.answer.value : '')}` })
        continue
      }
      const text: QuestionText = { stem: g.stem, ...(g.options ? { options: g.options } : {}), ...(g.solution ? { solution: g.solution } : {}) }
      const content = { [data.lang]: text, ...(data.lang === 'uz' ? {} : { uz: text }) } as QuestionContent
      const problem = questionProblem(g.type, content, g.answer)
      if (problem) {
        rejected.push({ stem: g.stem.slice(0, 120), reason: problem })
        continue
      }
      const [row] = await db.insert(schema.questions).values({
        topicId: topic.id, type: g.type, content, answer: g.answer, difficulty: g.difficulty,
        exams: data.exams, source: `AI · ${model}`, status: 'draft'
      }).returning({ id: schema.questions.id })
      created.push(row!.id)
      avoid.push(g.stem.slice(0, 120))
    }
    await progress((created.length / data.count) * 100)
  }
  return { created: created.length, questionIds: created, rejected: rejected.slice(0, 50), topic: topic.name.uz, model }
})
