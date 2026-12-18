import { z } from 'zod'
import { eq } from 'drizzle-orm'

const Body = z.object({
  name: z.string().trim().min(2).max(60),
  phone: z.string().max(30),
  password: z.string().min(6).max(100),
  grade: z.number().int().min(1).max(12).nullable().optional(),
  exam: z.enum(['pm', 'ax', 'mu']).default('pm'),
  examDate: z.iso.date().nullable().optional(),
  target: z.number().min(0).max(100).nullable().optional(),
  locale: z.enum(['uz', 'ru', 'en']).default('uz'),
  region: z.string().max(4).nullable().optional(),
  district: z.string().max(80).nullable().optional(),
  school: z.string().trim().max(120).nullable().optional()
})

export default defineEventHandler(async (event) => {
  limit(`register:${clientIp(event)}`, 10, 60 * 60_000)
  const body = await readValid(event, Body)
  const phone = normalizePhone(body.phone)
  if (!phone) throw createError({ statusCode: 400, statusMessage: 'phone' })
  const db = useDb()
  const [taken] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.phone, phone))
  if (taken) throw createError({ statusCode: 409, statusMessage: 'phone_taken' })

  const passwordHash = await hashPassword(body.password)
  const user = await db.transaction(async (tx) => {
    const [u] = await tx.insert(schema.users).values({ name: body.name, phone, passwordHash, grade: body.grade ?? null, ...placeOf(body), exam: body.exam, locale: body.locale }).returning()
    await tx.insert(schema.goals).values({ userId: u!.id, exam: body.exam, examDate: body.examDate ?? null, target: body.target ?? null })
    return u!
  })
  await setUserSession(event, { user: { id: user.id, name: user.name, role: user.role }, loggedInAt: Date.now() })
  return { ok: true, role: user.role }
})
