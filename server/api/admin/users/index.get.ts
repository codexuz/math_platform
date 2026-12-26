import { and, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'

const Query = z.object({
  q: z.string().max(60).optional(),
  role: z.enum(['student', 'teacher', 'admin']).optional(),
  page: z.coerce.number().int().min(1).default(1)
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const f = queryValid(event, Query)
  const db = useDb()
  const where = []
  if (f.role) where.push(eq(schema.users.role, f.role))
  if (f.q) {
    const like = `%${f.q.replace(/[%_]/g, '\\$&')}%`
    where.push(or(ilike(schema.users.name, like), ilike(schema.users.phone, `%${f.q.replace(/\D/g, '') || '~'}%`), ilike(schema.users.telegramUsername, like.replace(/^%@/, '%')), ilike(schema.users.googleEmail, like)))
  }
  const w = where.length ? and(...where) : undefined
  const [{ total } = { total: 0 }] = await db.select({ total: sql<number>`count(*)::int` }).from(schema.users).where(w)
  const rows = await db.select({
    id: schema.users.id, name: schema.users.name, phone: schema.users.phone, telegram: schema.users.telegramUsername, hasTelegram: sql<boolean>`users.telegram_sub is not null`, google: schema.users.googleEmail, hasGoogle: sql<boolean>`users.google_sub is not null`, hasApple: sql<boolean>`users.apple_sub is not null`, role: schema.users.role, grade: schema.users.grade,
    xp: schema.users.xp, streak: schema.users.streak, lastActiveDay: schema.users.lastActiveDay, createdAt: schema.users.createdAt,
    tests: sql<number>`((select count(*) from attempts a where a.user_id = users.id and a.mode = 'test' and a.finished_at is not null) + (select count(*) from mock_attempts m where m.user_id = users.id and m.finished_at is not null))::int`,
    best: sql<number | null>`greatest((select max((a.score->>'scaled')::numeric) from attempts a where a.user_id = users.id and a.score is not null), (select max((m.score->>'scaled')::numeric) from mock_attempts m where m.user_id = users.id))`
  }).from(schema.users).where(w).orderBy(desc(schema.users.createdAt)).limit(20).offset((f.page - 1) * 20)
  return { total, page: f.page, pageSize: 20, items: rows.map(r => ({ ...r, best: r.best === null ? null : Number(r.best), createdAt: r.createdAt.toISOString() })) }
})
