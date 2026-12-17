import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'

const Body = z.object({ pin: z.string().regex(/^\d{6}$/) })

/** Joins a room by its PIN while it is still open. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  limit(`join:${id}`, 30, 10 * 60_000)
  const { pin } = await readValid(event, Body)
  const room = await roomByPin(pin)
  if (!room) throw createError({ statusCode: 404, statusMessage: 'no_room' })
  const [{ n } = { n: 0 }] = await useDb().select({ n: sql<number>`count(*)::int` }).from(schema.plays).where(eq(schema.plays.roomId, room.id))
  if (n >= ROOM_MAX_PLAYERS) throw createError({ statusCode: 409, statusMessage: 'room_full' })
  await joinRoom(id, room)
  return { id: room.id }
})
