/**
 * The website's session lives sealed in its cookie, so deleting the cookie on sign-out does nothing to
 * a copy of it. Signing out notes the session's id; a cookie with that id no longer signs anyone in.
 */
import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'

const cookieName = () => useRuntimeConfig().session?.name || 'nuxt-session'

/** Notes that the request's session is over, before its cookie goes. */
export async function endSession(event: H3Event) {
  const session = await getUserSession(event)
  if (session.user && session.id) await useDb().insert(schema.endedSessions).values({ id: session.id }).onConflictDoNothing()
}

/**
 * Takes a signed-out session off the request, so everything after this sees a visitor, and signing in
 * again starts a new session with an id of its own.
 */
export async function refuseEndedSession(event: H3Event) {
  const name = cookieName()
  const header = `x-${name}-session`
  const { headers } = event.node.req
  const cookies = headers.cookie?.split(/;\s*/) ?? []
  // A visitor's request must not start a session just by being looked at.
  if (!headers[header] && !cookies.some(c => c.startsWith(`${name}=`))) return
  const session = await getUserSession(event)
  if (!session.user) return
  const [ended] = await useDb().select({ id: schema.endedSessions.id }).from(schema.endedSessions).where(eq(schema.endedSessions.id, session.id))
  if (!ended) return
  headers.cookie = cookies.filter(c => !c.startsWith(`${name}=`)).join('; ')
  Reflect.deleteProperty(headers, header)
  delete event.context.sessions
}
