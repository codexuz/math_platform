import { and, desc, eq, ilike, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({
  kind: z.enum(['image', 'audio', 'video', 'file']).optional(),
  q: z.string().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(6).max(96).default(24)
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const f = queryValid(event, Query)
  const where = and(f.kind ? eq(schema.media.kind, f.kind) : undefined, f.q ? ilike(schema.media.name, `%${f.q.replace(/[%_]/g, '\\$&')}%`) : undefined)
  const db = useDb()
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(schema.media).where(where)
  const rows = await db.select().from(schema.media).where(where).orderBy(desc(schema.media.createdAt), desc(schema.media.id)).limit(f.pageSize).offset((f.page - 1) * f.pageSize)
  return { total, page: f.page, pageSize: f.pageSize, items: rows.map(mediaView), storage: mediaStore().name }
})
