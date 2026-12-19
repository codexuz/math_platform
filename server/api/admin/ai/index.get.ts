import { desc, gte, sql } from 'drizzle-orm'

/** AI settings (keys shown only as …abcd) and the last 30 days of use. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const s = await aiSettings()
  const key = (k?: Sealed) => ({ hasKey: !!k?.data, hint: k?.hint ?? null, readable: k?.data ? unseal(k) !== null : null })
  const since = new Date(Date.now() - 30 * 86400_000)
  const db = useDb()
  const byFeature = await db.select({
    feature: schema.aiUsage.feature, provider: schema.aiUsage.provider,
    calls: sql<number>`count(*)::int`, failed: sql<number>`count(*) filter (where not ${schema.aiUsage.ok})::int`,
    input: sql<number>`coalesce(sum(${schema.aiUsage.inputTokens}), 0)::int`, output: sql<number>`coalesce(sum(${schema.aiUsage.outputTokens}), 0)::int`,
    avgMs: sql<number>`coalesce(avg(${schema.aiUsage.ms}), 0)::int`
  }).from(schema.aiUsage).where(gte(schema.aiUsage.createdAt, since)).groupBy(schema.aiUsage.feature, schema.aiUsage.provider)
  const recent = await db.select().from(schema.aiUsage).orderBy(desc(schema.aiUsage.id)).limit(15)
  return {
    provider: s.provider,
    openai: { ...key(s.openai.apiKey), baseUrl: s.openai.baseUrl ?? '', model: s.openai.model ?? '' },
    gemini: { ...key(s.gemini.apiKey), model: s.gemini.model ?? '' },
    explain: s.explain,
    tutor: s.tutor,
    usage: byFeature,
    recent: recent.map(r => ({ ...r, createdAt: r.createdAt.toISOString() }))
  }
})
