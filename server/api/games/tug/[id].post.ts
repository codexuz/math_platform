import { z } from 'zod'

const Body = z.discriminatedUnion('do', [
  z.object({ do: z.literal('sync'), answers: z.array(z.number().int().min(-1).max(3)).max(100).default([]), known: z.boolean().default(false) }),
  z.object({ do: z.literal('bot') }),
  z.object({ do: z.literal('leave') }),
  z.object({ do: z.literal('rematch') })
])

/** A player's turn in a match, about once a second: what they answered or pressed, for the match as it is now. */
export default defineEventHandler(async (event): Promise<TugView> => {
  const { id } = await requireUser(event)
  return tugTurn(id, idParam(getRouterParam(event, 'id')), await readValid(event, Body))
})
