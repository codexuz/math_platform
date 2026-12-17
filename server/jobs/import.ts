import { inArray } from 'drizzle-orm'

export interface ImportQuestions extends Record<string, unknown> {
  /** Questions as the admin API takes them; `topic` (a slug) may stand in for topicId. */
  items: unknown[]
  status?: 'draft' | 'published'
}

/** Checks and saves a batch of questions, 50 at a time; bad ones are listed, not fatal. */
export const questionsImport = defineJob<ImportQuestions>('questions.import', async ({ data, progress }) => {
  const db = useDb()
  const slugs = [...new Set(data.items.map(i => (i && typeof i === 'object' && 'topic' in i ? String((i as { topic: unknown }).topic) : '')).filter(Boolean))]
  const topics = slugs.length ? await db.select({ id: schema.topics.id, slug: schema.topics.slug }).from(schema.topics).where(inArray(schema.topics.slug, slugs)) : []
  const bySlug = new Map(topics.map(t => [t.slug, t.id]))
  const errors: { index: number, error: string }[] = []
  let created = 0
  const ready: (typeof schema.questions.$inferInsert)[] = []
  const flush = async () => {
    if (!ready.length) return
    await db.insert(schema.questions).values(ready)
    created += ready.length
    ready.length = 0
  }
  for (const [index, raw] of data.items.entries()) {
    const item = { ...(raw as Record<string, unknown>) }
    if (typeof item.topic === 'string') {
      item.topicId = bySlug.get(item.topic)
      delete item.topic
    }
    if (data.status && !item.status) item.status = data.status
    const parsed = QuestionBody.safeParse(item)
    if (!parsed.success) {
      const i = parsed.error.issues[0]!
      errors.push({ index, error: `${i.path.join('.') || 'item'}: ${i.message}` })
      continue
    }
    const problem = questionProblem(parsed.data.type, parsed.data.content, parsed.data.answer)
    if (problem) {
      errors.push({ index, error: problem })
      continue
    }
    ready.push(parsed.data)
    if (ready.length >= 50) {
      await flush()
      await progress((index / data.items.length) * 100)
    }
  }
  await flush()
  return { created, failed: errors.length, errors: errors.slice(0, 100) }
})
