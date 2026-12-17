import { and, eq, notInArray, sql } from 'drizzle-orm'

/**
 * Suggests a full paper for an exam's template: published questions of the right type in each
 * section, spread across topics, easier first. Positions already chosen (keep[i] > 0) stay. Questions
 * in `avoid` (say, ones earlier variants used) are taken only when nothing else is left. `only`
 * limits the filling to some sections (their `from` positions).
 */
export async function suggestPaper(exam: string, keep: number[] = [], opts: { avoid?: Set<number>, only?: number[] } = {}) {
  const tpl = await getTemplate(exam)
  // Questions are tagged with the school (pm), templates are its rounds (pm-screen, pm-main).
  const bank = examOfTemplate(exam) ?? exam
  const db = useDb()
  const used = new Set(keep.filter(Boolean))
  const avoid = opts.avoid ?? new Set<number>()
  const out: number[] = []
  for (const s of tpl.sections) {
    const count = s.to - s.from + 1
    const fill = !opts.only || opts.only.includes(s.from)
    const need = fill ? Array.from({ length: count }, (_, i) => keep[s.from - 1 + i]).filter(v => !v).length : 0
    let picked: { id: number, topicId: number, difficulty: number }[] = []
    if (need) {
      // Sections of one type can still differ in subject (maths, then English): match both.
      const subject = sectionSubject(s)
      const query = (exclude: Set<number>) => db.select({ id: schema.questions.id, topicId: schema.questions.topicId, difficulty: schema.questions.difficulty })
        .from(schema.questions)
        .innerJoin(schema.topics, eq(schema.topics.id, schema.questions.topicId))
        .where(and(
          eq(schema.questions.status, 'published'), eq(schema.questions.type, s.type), sql`${bank} = any(${schema.questions.exams})`,
          subject ? eq(schema.topics.subject, subject) : undefined,
          exclude.size ? notInArray(schema.questions.id, [...exclude]) : undefined
        ))
        .orderBy(sql`random()`).limit(need * 8)
      let pool = await query(new Set([...used, ...avoid]))
      if (pool.length < need && avoid.size) pool = [...pool, ...(await query(new Set([...used, ...pool.map(p => p.id)])))]
      picked = spread(pool, need)
    }
    for (let i = 0; i < count; i++) {
      const pos = s.from - 1 + i
      const kept = keep[pos]
      if (kept || !fill) out[pos] = kept ?? 0
      else {
        const q = picked.shift()
        out[pos] = q?.id ?? 0
        if (q) used.add(q.id)
      }
    }
  }
  return out
}

/** `count` items from the pool with as few per topic as possible, easier first. */
export function spread<T extends { topicId: number, difficulty: number }>(pool: T[], count: number): T[] {
  const picked: T[] = []
  const perTopic = new Map<number, number>()
  for (const cap of [1, 2, 99]) {
    for (const q of pool) {
      if (picked.length >= count) break
      if (picked.includes(q) || (perTopic.get(q.topicId) ?? 0) >= cap) continue
      picked.push(q)
      perTopic.set(q.topicId, (perTopic.get(q.topicId) ?? 0) + 1)
    }
  }
  return picked.sort((a, b) => a.difficulty - b.difficulty)
}
