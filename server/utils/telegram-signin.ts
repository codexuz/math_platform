/**
 * What happens once Telegram has vouched for an account, the same for the login widget and the
 * redirect flow: link it to the signed-in account, or sign in to the account that has it, or
 * (when the user shared it) to the one with the same phone number, or make a new student account
 * from the onboarding answers. An account named in ADMIN_TELEGRAM becomes an admin.
 */
import type { H3Event } from 'h3'
import { z } from 'zod'
import { and, eq, isNull } from 'drizzle-orm'

/** Onboarding answers the browser kept for a new account (all optional). */
export const OnbAnswers = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  grade: z.number().int().min(1).max(12).nullable().optional(),
  exam: z.enum(['pm', 'ax', 'mu']).optional(),
  examDate: z.iso.date().nullable().optional(),
  target: z.number().min(0).max(100).nullable().optional(),
  region: z.string().max(4).nullable().optional(),
  district: z.string().max(80).nullable().optional(),
  school: z.string().trim().max(120).nullable().optional()
})
export type OnbAnswers = z.infer<typeof OnbAnswers>

/** Region and district only when they belong together; the school as typed. */
export function placeOf(a: { region?: string | null, district?: string | null, school?: string | null }) {
  const region = regionByCode(a.region) ? a.region! : null
  return {
    region,
    district: region && isDistrictOf(region, a.district) ? a.district! : null,
    school: a.school?.trim() ? a.school.trim().slice(0, 120) : null
  }
}

export type TelegramSignIn = { ok: true, to: string } | { ok: false, code: 'expired' | 'taken' }

export async function telegramSignIn(event: H3Event, tg: TelegramProfile, o: { mode: 'login' | 'link', next: string, onb?: OnbAnswers }): Promise<TelegramSignIn> {
  const db = useDb()
  const tgSet = { telegramSub: tg.sub, telegramId: tg.id, telegramUsername: tg.username }
  const envAdmin = envAdminMatch(process.env.ADMIN_TELEGRAM, tg)
  async function promote<U extends { id: number, role: string }>(u: U): Promise<U> {
    if (!envAdmin || u.role === 'admin') return u
    await db.update(schema.users).set({ role: 'admin' }).where(eq(schema.users.id, u.id))
    console.info(`[telegram] ADMIN_TELEGRAM: account ${u.id} is now an admin`)
    return { ...u, role: 'admin' } as U
  }
  // The same Telegram account by its sub, else by its numeric id.
  let [owner] = await db.select().from(schema.users).where(eq(schema.users.telegramSub, tg.sub))
  if (!owner && tg.id !== null) [owner] = await db.select().from(schema.users).where(eq(schema.users.telegramId, tg.id))

  if (o.mode === 'link') {
    const session = await getUserSession(event)
    if (!session.user) return { ok: false, code: 'expired' }
    if (owner && owner.id !== session.user.id) return { ok: false, code: 'taken' }
    await db.update(schema.users).set(tgSet).where(eq(schema.users.id, session.user.id))
    const me = await promote(session.user)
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
    const onb = o.onb ?? {}
    const lang = getCookie(event, 'lang')
    const locale = lang === 'ru' || lang === 'en' ? lang : 'uz'
    const [phoneTaken] = tg.phone ? await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, tg.phone)) : []
    const exam = onb.exam ?? 'pm'
    user = await db.transaction(async (tx) => {
      const [u] = await tx.insert(schema.users).values({
        name: onb.name ?? tg.name,
        phone: phoneTaken ? null : tg.phone,
        passwordHash: null,
        grade: onb.grade ?? null,
        ...placeOf(onb),
        exam,
        locale,
        ...tgSet
      }).returning()
      await tx.insert(schema.goals).values({ userId: u!.id, exam, examDate: onb.examDate ?? null, target: onb.target ?? null })
      return u!
    })
  }
  user = await promote(user)
  await setUserSession(event, { user: { id: user.id, name: user.name, role: user.role }, loggedInAt: Date.now() })
  // An admin who signed in from the login page lands on the admin panel.
  return { ok: true, to: user.role === 'admin' && o.next === '/app' ? '/admin' : o.next }
}
