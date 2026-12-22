/**
 * Phone + one-time code sign-in. The code is sent by the site's Telegram bot to the chat of whoever
 * shared that phone number with it (Telegram vouches for the number: it is the contact they sent).
 * A number the bot does not know yet gets a link to the bot instead: Start, share the contact, and
 * the bot answers with the code. Codes are 6 digits, kept hashed, live 5 minutes, allow 5 tries.
 */
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { and, desc, eq, gt, isNull } from 'drizzle-orm'

export const CODE_TTL_MS = 5 * 60_000
export const CODE_TRIES = 5

const pepper = () => process.env.NUXT_SESSION_PASSWORD || 'mathmee-otp'
export const hashCode = (phone: string, code: string) => createHmac('sha256', pepper()).update(`${phone}:${code}`).digest('hex')

/** A fresh code for the number; earlier unused ones stop working. */
export async function issueCode(phone: string) {
  const db = useDb()
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  await db.delete(schema.loginCodes).where(and(eq(schema.loginCodes.phone, phone), isNull(schema.loginCodes.usedAt)))
  await db.insert(schema.loginCodes).values({ phone, codeHash: hashCode(phone, code), expiresAt: new Date(Date.now() + CODE_TTL_MS) })
  return code
}

/** Whether the code is the number's live one; each wrong guess uses up a try, a right one uses the code. */
export async function checkCode(phone: string, code: string) {
  const db = useDb()
  const [row] = await db.select().from(schema.loginCodes)
    .where(and(eq(schema.loginCodes.phone, phone), isNull(schema.loginCodes.usedAt), gt(schema.loginCodes.expiresAt, new Date())))
    .orderBy(desc(schema.loginCodes.id)).limit(1)
  if (!row || row.tries >= CODE_TRIES) return false
  const a = Buffer.from(row.codeHash, 'hex')
  const b = Buffer.from(hashCode(phone, code), 'hex')
  const ok = a.length === b.length && timingSafeEqual(a, b)
  await db.update(schema.loginCodes).set(ok ? { usedAt: new Date() } : { tries: row.tries + 1 }).where(eq(schema.loginCodes.id, row.id))
  return ok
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
    if (contact && !user.telegramId) {
      const [other] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.telegramId, contact.telegramId))
      if (!other) await db.update(schema.users).set({ telegramId: contact.telegramId, telegramUsername: contact.username }).where(eq(schema.users.id, user.id))
    }
  } else {
    const [byTg] = contact ? await db.select().from(schema.users).where(eq(schema.users.telegramId, contact.telegramId)) : []
    if (byTg && !byTg.phone) {
      // Joined through Telegram without a number: the bot just vouched this number is theirs.
      ;[user] = await db.update(schema.users).set({ phone }).where(eq(schema.users.id, byTg.id)).returning()
    }
    user ??= await createStudent(event, { name: contact?.name ?? prettyPhone(phone), phone, telegramId: byTg ? null : tg.id, telegramUsername: byTg ? null : tg.username })
  }
  user = await promoteEnvAdmin(user!, tg)
  return { to: await signIn(event, user, next), user }
}
