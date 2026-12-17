import { z } from 'zod'
import { and, eq, gte, lt, sql } from 'drizzle-orm'

const Body = z.object({ item: z.enum(['freeze', 'boost']) })

/** Spends coins: a streak freeze (up to two kept) or 15 minutes of double XP. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  const { item } = await readValid(event, Body)
  const db = useDb()
  const cost = SHOP[item].cost
  const set = item === 'freeze'
    ? { freezes: sql`${schema.users.freezes} + 1`, coins: sql`${schema.users.coins} - ${cost}` }
    : { boostUntil: sql`greatest(coalesce(${schema.users.boostUntil}, now()), now()) + make_interval(mins => ${SHOP.boost.minutes})`, coins: sql`${schema.users.coins} - ${cost}` }
  const where = and(
    eq(schema.users.id, id),
    gte(schema.users.coins, cost),
    item === 'freeze' ? lt(schema.users.freezes, SHOP.freeze.max) : undefined
  )
  const [row] = await db.update(schema.users).set(set).where(where).returning({ coins: schema.users.coins, freezes: schema.users.freezes, boostUntil: schema.users.boostUntil })
  if (!row) {
    const [u] = await db.select({ coins: schema.users.coins }).from(schema.users).where(eq(schema.users.id, id))
    throw createError({ statusCode: 409, statusMessage: (u?.coins ?? 0) < cost ? 'no_coins' : 'max_freezes' })
  }
  return row
})
