import { z } from 'zod'
import { and, eq, isNull } from 'drizzle-orm'

/** Onboarding answers the browser saved before going to Telegram (all optional). */
const Onb = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  grade: z.number().int().min(1).max(12).nullable().optional(),
  exam: z.enum(['pm', 'ax', 'mu']).optional(),
  examDate: z.iso.date().nullable().optional(),
  target: z.number().min(0).max(100).nullable().optional()
})

/**
 * Telegram sends the browser back here with a code. The code is exchanged for an ID token (with
 * the client secret and the PKCE verifier), the token is checked against Telegram's keys, and the
 * Telegram account is matched to ours: by its Telegram id, else (when the user shared it) by phone
 * number, else a new student account is made. An account named in ADMIN_TELEGRAM becomes an admin.
 */
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const flow = readFlow(getCookie(event, TG_FLOW_COOKIE))
  deleteCookie(event, TG_FLOW_COOKIE, { path: '/api/auth/telegram' })
  const fail = (code: string) => sendRedirect(event, `${flow?.mode === 'link' ? '/app/settings' : '/login'}?tg=${code}`)

  if (q.error) return fail('cancelled')
  if (!flow || typeof q.state !== 'string' || q.state !== flow.state || typeof q.code !== 'string' || !q.code) return fail('expired')
  limit(`tg-callback:${clientIp(event)}`, 30, 15 * 60_000)
  const client = await telegramClient()
  if (!client) return fail('off')

  const ep = telegramEndpointsFor()
  let claims: Record<string, unknown>
  try {
    const res = await fetch(ep.token, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${client.clientId}:${client.clientSecret}`).toString('base64')}`,
        'Accept': 'application/json'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: q.code,
        redirect_uri: telegramRedirectUri(event),
        client_id: client.clientId,
        code_verifier: flow.verifier
      }),
      signal: AbortSignal.timeout(15_000)
    })
    const body = await res.json().catch(() => ({})) as { id_token?: string, error?: string, error_description?: string }
    if (!res.ok || !body.id_token) {
      console.warn('[telegram] token exchange failed', res.status, body.error, body.error_description)
      return fail('failed')
    }
    claims = await verifyTelegramIdToken(body.id_token, { clientId: client.clientId, keys: telegramKeys(ep.jwks), nonce: flow.nonce })
  } catch (e) {
    console.warn('[telegram] sign-in failed:', (e as Error).message)
    return fail('failed')
  }
  const tg = telegramProfile(claims)
  const db = useDb()
  const tgSet = { telegramSub: tg.sub, telegramId: tg.id, telegramUsername: tg.username }
  const envAdmin = envAdminMatch(process.env.ADMIN_TELEGRAM, tg)
  async function promote<U extends { id: number, role: string }>(u: U): Promise<U> {
    if (!envAdmin || u.role === 'admin') return u
    await db.update(schema.users).set({ role: 'admin' }).where(eq(schema.users.id, u.id))
    console.info(`[telegram] ADMIN_TELEGRAM: account ${u.id} is now an admin`)
    return { ...u, role: 'admin' } as U
  }
  const [owner] = await db.select().from(schema.users).where(eq(schema.users.telegramSub, tg.sub))

  // Linking Telegram to the account that is signed in now.
  if (flow.mode === 'link') {
    const session = await getUserSession(event)
    if (!session.user) return fail('expired')
    if (owner && owner.id !== session.user.id) return fail('taken')
    await db.update(schema.users).set(tgSet).where(eq(schema.users.id, session.user.id))
    const me = await promote(session.user)
    if (me.role !== session.user.role) await setUserSession(event, { user: { ...session.user, role: me.role } })
    return sendRedirect(event, flow.next)
  }

  let user = owner
  if (user) {
    await db.update(schema.users).set({ telegramId: tg.id, telegramUsername: tg.username }).where(eq(schema.users.id, user.id))
  } else if (tg.phone) {
    // Telegram has checked this number: it opens the account registered with it, once.
    const [byPhone] = await db.select().from(schema.users).where(and(eq(schema.users.phone, tg.phone), isNull(schema.users.telegramSub)))
    if (byPhone) {
      await db.update(schema.users).set(tgSet).where(eq(schema.users.id, byPhone.id))
      user = byPhone
    }
  }
  if (!user) {
    let onb: z.infer<typeof Onb> = {}
    try {
      onb = Onb.parse(JSON.parse(getCookie(event, ONB_COOKIE) || '{}'))
    } catch { /* no or broken onboarding answers: defaults */ }
    deleteCookie(event, ONB_COOKIE, { path: '/' })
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
  return sendRedirect(event, user.role === 'admin' && flow.next === '/app' ? '/admin' : flow.next)
})
