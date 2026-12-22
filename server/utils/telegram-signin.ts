/**
 * What happens once Telegram's login (OpenID Connect: the widget or the redirect flow) has vouched
 * for an account: link it to the signed-in account, or sign in to the account that has it, or (when
 * the user shared it) to the one with the same phone number, or make a new student account, which
 * answers the onboarding questions next. An account named in ADMIN_TELEGRAM becomes an admin.
 */
import type { H3Event } from 'h3'
import { and, eq, isNull } from 'drizzle-orm'

export type TelegramSignIn = { ok: true, to: string } | { ok: false, code: 'expired' | 'taken' }

export async function telegramSignIn(event: H3Event, tg: TelegramProfile, o: { mode: 'login' | 'link', next: string }): Promise<TelegramSignIn> {
  const db = useDb()
  const tgSet = { telegramSub: tg.sub, telegramId: tg.id, telegramUsername: tg.username }
  // The same Telegram account by its sub, else by its numeric id.
  let [owner] = await db.select().from(schema.users).where(eq(schema.users.telegramSub, tg.sub))
  if (!owner && tg.id !== null) [owner] = await db.select().from(schema.users).where(eq(schema.users.telegramId, tg.id))

  if (o.mode === 'link') {
    const session = await getUserSession(event)
    // A child's own session (the app's web view) has no account to link.
    if (!session.user || await isChild(session.user.id)) return { ok: false, code: 'expired' }
    if (owner && owner.id !== session.user.id) return { ok: false, code: 'taken' }
    await db.update(schema.users).set(tgSet).where(eq(schema.users.id, session.user.id))
    const me = await promoteEnvAdmin(session.user, tg)
    if (me.role !== session.user.role) await setUserSession(event, { user: { ...session.user, role: me.role } })
    return { ok: true, to: o.next }
  }

  let user = owner
  if (user) {
    await db.update(schema.users).set(tgSet).where(eq(schema.users.id, user.id))
  } else if (tg.phone) {
    // Telegram has checked this number: it opens the account registered with it, once.
    const [byPhone] = await db.select().from(schema.users).where(and(eq(schema.users.phone, tg.phone), isNull(schema.users.telegramSub)))
    if (byPhone) {
      await db.update(schema.users).set(tgSet).where(eq(schema.users.id, byPhone.id))
      user = byPhone
    }
  }
  if (!user) {
    const [phoneTaken] = tg.phone ? await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, tg.phone)) : []
    user = await createStudent(event, { name: tg.name, phone: phoneTaken ? null : tg.phone, ...tgSet })
  }
  user = await promoteEnvAdmin(user, tg)
  return { ok: true, to: await signIn(event, user, o.next) }
}
