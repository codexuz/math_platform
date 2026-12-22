import { asc, eq, or } from 'drizzle-orm'

/** The account and its children, as profiles to play with. */
export default defineEventHandler(async (event): Promise<{ account: { phone: string | null, telegram: string | null }, profiles: Profile[] }> => {
  const { id } = await requireAccount(event)
  const today = tashkentDay()
  const rows = await useDb().select().from(schema.users).where(or(eq(schema.users.id, id), eq(schema.users.parentId, id))).orderBy(asc(schema.users.id))
  const own = rows.find(u => u.id === id)
  return {
    account: { phone: own?.phone ?? null, telegram: own?.telegramSub ? own.telegramUsername ?? '' : null },
    profiles: rows.map(u => ({ id: u.id, name: u.name, avatar: u.avatar, grade: u.grade, xp: u.xp, streak: visibleStreak(u.lastActiveDay, today, u.streak, u.freezes), owner: u.id === id }))
  }
})
