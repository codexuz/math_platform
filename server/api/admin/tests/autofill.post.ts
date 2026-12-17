import { z } from 'zod'
import { and, eq, notInArray, sql } from 'drizzle-orm'

const Body = z.object({ exam: z.string().max(10).default('ms'), keep: z.array(z.number().int().positive()).max(200).default([]) })

/**
 * Suggests a full paper for the template: published questions of the right type in each section,
 * spread across topics, easier first; positions already chosen (keep[i] > 0) stay as they are.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { exam, keep } = await readValid(event, Body)
  const tpl = await getTemplate(exam)
  const db = useDb()
  const used = new Set(keep.filter(Boolean))
  const out: number[] = []
  for (const s of tpl.sections) {
    const count = s.to - s.from + 1
    const pool = await db.select({ id: schema.questions.id, topicId: schema.questions.topicId, difficulty: schema.questions.difficulty })
      .from(schema.questions)
      .where(and(eq(schema.questions.status, 'published'), eq(schema.questions.type, s.type), sql`${exam} = any(${schema.questions.exams})`, used.size ? notInArray(schema.questions.id, [...used]) : undefined))
      .orderBy(sql`random()`).limit(count * 8)
    const picked: typeof pool = []
    const perTopic = new Map<number, number>()
    for (const cap of [1, 2, 99]) {
      for (const q of pool) {
        if (picked.length >= count) break
        if (picked.includes(q) || (perTopic.get(q.topicId) ?? 0) >= cap) continue
        picked.push(q)
        perTopic.set(q.topicId, (perTopic.get(q.topicId) ?? 0) + 1)
      }
    }
    picked.sort((a, b) => a.difficulty - b.difficulty)
    for (let i = 0; i < count; i++) {
      const pos = s.from - 1 + i
      const kept = keep[pos]
      if (kept) out[pos] = kept
      else {
        const q = picked.shift()
        out[pos] = q?.id ?? 0
        if (q) used.add(q.id)
      }
    }
  }
  const ids = out.filter(Boolean)
  return { questionIds: out, questions: await questionSummaries(ids) }
})
