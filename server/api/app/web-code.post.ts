import { eq } from 'drizzle-orm'

/** A one-time code for opening a page of the site, signed in, inside the app's web view. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  // Older builds only. A cookie session outlives a revoked app sign-in, so an unproven number gets none.
  const [u] = await useDb().select({ phone: schema.users.phone, proven: schema.users.phoneVerified }).from(schema.users).where(eq(schema.users.id, user.id))
  if (!u || (u.phone && !u.proven)) throw createError({ statusCode: 403, statusMessage: 'unproven' })
  limit(`app-web:${user.id}`, 60, 15 * 60_000)
  return { code: await createHandoff(user.id, 'web') }
})
