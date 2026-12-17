import { z } from 'zod'

const Body = z.object({
  topicId: z.number().int().positive().nullable().default(null),
  size: z.number().int().refine(n => ROOM_SIZES.some(s => s === n)),
  seconds: z.number().int().refine(n => ROOM_SECONDS.some(s => s === n))
})

/** Opens a PIN-code room; the host plays too. */
export default defineEventHandler(async (event) => {
  const { id } = await requireUser(event)
  limit(`room:${id}`, 20, 60 * 60_000)
  const body = await readValid(event, Body)
  const room = await createRoom(id, body)
  return { id: room.id, pin: room.pin }
})
