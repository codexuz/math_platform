import { sql } from 'drizzle-orm'

export interface GenerateTests extends Record<string, unknown> {
  exam: string
  count: number
  title: string
  kind: 'mock' | 'predicted'
  publish: boolean
}

/**
 * Makes `count` new test variants for an exam from the bank, each as different from the others as
 * the bank allows. Complete variants are published when asked; the rest stay drafts.
 */
export const testsGenerate = defineJob<GenerateTests>('tests.generate', async ({ data, progress }) => {
  const db = useDb()
  const tpl = await getTemplate(data.exam)
  const len = templateLength(tpl.sections)
  const [{ pos } = { pos: 0 }] = await db.select({ pos: sql<number>`coalesce(max(${schema.tests.position}), 0)::int` }).from(schema.tests)
  const avoid = new Set<number>()
  const made: { id: number, title: string, filled: number, status: string }[] = []
  for (let i = 0; i < data.count; i++) {
    const ids = await suggestPaper(data.exam, Array(len).fill(0), { avoid })
    for (const id of ids) if (id) avoid.add(id)
    const filled = ids.filter(Boolean).length
    const status = data.publish && filled === len ? 'published' : 'draft'
    const title = data.count > 1 ? `${data.title} ${i + 1}` : data.title
    const [row] = await db.insert(schema.tests).values({ exam: data.exam, title, kind: data.kind, questionIds: ids, status, position: pos + i + 1 }).returning({ id: schema.tests.id })
    made.push({ id: row!.id, title, filled, status })
    await progress(((i + 1) / data.count) * 100)
  }
  return { tests: made, length: len, distinctQuestions: avoid.size }
})
