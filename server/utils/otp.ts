/**
 * Phone + one-time code sign-in. The code is sent by the site's Telegram bot to the chat of whoever
 * shared that phone number with it (Telegram vouches for the number: it is the contact they sent).
 * A number the bot does not know yet gets a link to the bot instead: Start, share the contact, and
 * the bot answers with the code. Codes are 6 digits, kept hashed, live 5 minutes, allow 5 tries.
 * A number takes 20 wrong guesses a day over all its codes; sharing it with the bot again starts over.
 */
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { and, desc, eq, gt, isNull, lt, sql } from 'drizzle-orm'

export const CODE_TTL_MS = 5 * 60_000
export const CODE_TRIES = 5
/** Wrong guesses a number takes in a day, over all its codes: asking for new codes gives no endless new tries. */
export const WRONG_A_DAY = 20
const DAY_MS = 24 * 60 * 60_000

const pepper = () => process.env.NUXT_SESSION_PASSWORD || 'mathmee-otp'
export const hashCode = (phone: string, code: string) => createHmac('sha256', pepper()).update(`${phone}:${code}`).digest('hex')

/**
 * A fresh code for the number; earlier ones stop working, but their wrong guesses still count.
 * `byOwner`: the owner just shared the number with the bot, which nobody else can do, so the count
 * starts over and a stranger's guesses cannot keep them out.
 */
export async function issueCode(phone: string, byOwner = false) {
  const db = useDb()
  const c = schema.loginCodes
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const now = new Date()
  const unused = and(eq(c.phone, phone), isNull(c.usedAt))
  await db.transaction(async (tx) => {
    await tx.delete(c).where(byOwner ? unused : and(unused, lt(c.createdAt, new Date(now.getTime() - DAY_MS))))
    if (!byOwner) await tx.update(c).set({ expiresAt: now }).where(and(unused, gt(c.expiresAt, now)))
    await tx.insert(c).values({ phone, codeHash: hashCode(phone, code), expiresAt: new Date(now.getTime() + CODE_TTL_MS) })
  })
  return code
}

/** Whether the number may still be guessed at today. */
export async function mayGuess(phone: string) {
  const c = schema.loginCodes
  const [row] = await useDb().select({ n: sql<number>`coalesce(sum(${c.tries}), 0)::int` }).from(c)
    .where(and(eq(c.phone, phone), isNull(c.usedAt), gt(c.createdAt, new Date(Date.now() - DAY_MS))))
  return (row?.n ?? 0) < WRONG_A_DAY
}

/**
 * Whether the code is the number's live one. The guess takes its try before it is compared, in one
 * statement, so guesses sent at the same moment cannot share a try. A right one uses the code, once.
 */
export async function checkCode(phone: string, code: string) {
  const db = useDb()
  const c = schema.loginCodes
  const now = new Date()
  const latest = db.select({ id: c.id }).from(c).where(eq(c.phone, phone)).orderBy(desc(c.id)).limit(1)
  const others = sql`(select coalesce(sum(o.tries), 0) from ${c} o where o.phone = ${phone} and o.id <> ${c.id} and o.used_at is null and o.created_at > ${new Date(now.getTime() - DAY_MS).toISOString()}::timestamptz)`
  const [row] = await db.update(c).set({ tries: sql`${c.tries} + 1` })
    .where(and(eq(c.id, latest), isNull(c.usedAt), gt(c.expiresAt, now), lt(c.tries, CODE_TRIES), sql`${c.tries} + ${others} < ${WRONG_A_DAY}`))
    .returning({ id: c.id, codeHash: c.codeHash })
  if (!row) return false
  const a = Buffer.from(row.codeHash, 'hex')
  const b = Buffer.from(hashCode(phone, code), 'hex')
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false
  const used = await db.update(c).set({ usedAt: new Date() }).where(and(eq(c.id, row.id), isNull(c.usedAt))).returning({ id: c.id })
  return used.length === 1
}

/** "+998 90 123 45 67". */
export const prettyPhone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')

const TEXT = {
  uz: {
    code: (c: string, p: string) => `🔐 Bötaloğimga kirish kodi: <code>${c}</code>\n\n${p} raqami uchun. Kodni saytga kiriting, u 5 daqiqa amal qiladi.\nKodni hech kimga bermang.`,
    copy: '📋 Kodni nusxalash',
    ask: 'Bötaloğimga kirish uchun telefon raqamingizni yuboring 👇',
    button: '📱 Raqamni yuborish',
    notYours: 'Iltimos, pastdagi tugma bilan o\'z raqamingizni yuboring.',
    notUz: 'Hozircha faqat O\'zbekiston raqamlari (+998) bilan kirish mumkin.'
  },
  ru: {
    code: (c: string, p: string) => `🔐 Код для входа в Bötaloğim: <code>${c}</code>\n\nДля номера ${p}. Введите код на сайте, он действует 5 минут.\nНикому не сообщайте код.`,
    copy: '📋 Скопировать код',
    ask: 'Чтобы войти в Bötaloğim, отправьте свой номер телефона 👇',
    button: '📱 Отправить номер',
    notYours: 'Пожалуйста, отправьте свой номер кнопкой ниже.',
    notUz: 'Пока вход возможен только с номерами Узбекистана (+998).'
  },
  en: {
    code: (c: string, p: string) => `🔐 Your Bötaloğim sign-in code: <code>${c}</code>\n\nFor ${p}. Enter it on the site within 5 minutes.\nDo not share this code.`,
    copy: '📋 Copy the code',
    ask: 'To sign in to Bötaloğim, send your phone number 👇',
    button: '📱 Send my number',
    notYours: 'Please send your own number with the button below.',
    notUz: 'For now only Uzbek numbers (+998) can sign in.'
  }
}
export const botText = (lang?: string) => TEXT[lang === 'ru' || lang === 'en' ? lang : 'uz']

/** The bot's message with a code: a button copies it, and so does a tap on the code itself. */
export function codeMessage(lang: string | undefined, code: string, phone: string) {
  const text = botText(lang)
  return {
    text: text.code(code, prettyPhone(phone)),
    parse_mode: 'HTML',
    reply_markup: { inline_keyboard: [[{ text: text.copy, copy_text: { text: code } }]] }
  }
}

/**
 * Signs in to the account with this number — or to the number-less account of the Telegram user
 * who shared it — or makes one (named as in Telegram) that answers the onboarding questions next.
 * The Telegram account that shared the number is linked if it is free.
 */
export async function phoneSignIn(event: H3Event, phone: string, next: string) {
  const db = useDb()
  const [contact] = await db.select().from(schema.telegramContacts).where(eq(schema.telegramContacts.phone, phone))
  const tg = { id: contact?.telegramId ?? null, username: contact?.username ?? null }
  let [user] = await db.select().from(schema.users).where(eq(schema.users.phone, phone))
  if (user) {
    await ownsPhone(user.id)
    if (contact && !user.telegramId) {
      const [other] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.telegramId, contact.telegramId))
      if (!other) await db.update(schema.users).set({ telegramId: contact.telegramId, telegramUsername: contact.username }).where(eq(schema.users.id, user.id))
    }
  } else {
    const [byTg] = contact ? await db.select().from(schema.users).where(eq(schema.users.telegramId, contact.telegramId)) : []
    if (byTg && !byTg.phone) {
      // Joined through Telegram without a number: the bot just vouched this number is theirs.
      ;[user] = await db.update(schema.users).set({ phone, phoneVerified: true }).where(eq(schema.users.id, byTg.id)).returning()
    }
    user ??= await createStudent(event, { name: contact?.name ?? prettyPhone(phone), phone, telegramId: byTg ? null : tg.id, telegramUsername: byTg ? null : tg.username })
  }
  user = await promoteEnvAdmin(user!, tg)
  return { to: await signIn(event, user, next), user }
}
