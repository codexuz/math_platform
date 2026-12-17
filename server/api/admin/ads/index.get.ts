import { desc } from 'drizzle-orm'

/** Every house ad with its counters, and the ads settings. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const rows = await useDb().select().from(schema.ads).orderBy(desc(schema.ads.status), desc(schema.ads.updatedAt))
  return { items: rows, settings: await getAdsSettings() }
})
