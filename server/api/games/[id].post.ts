import { z } from 'zod'

const Body = z.object({
  /** The move for each question that came up, in order. */
  moves: z.array(z.union([z.number().int(), z.string().max(20), z.array(z.number().int().min(0).max(20)).max(20)]).nullable()).max(100),
  /** Seconds left when everything was put in order. */
  left: z.number().min(0).max(120).default(0)
})

/** Finishes a round: its score, the learner's best, XP and the streak. */
export default defineEventHandler(async (event): Promise<ArcadeResult> => {
  const { id } = await requireUser(event)
  const { moves, left } = await readValid(event, Body)
  return finishArcade(id, idParam(getRouterParam(event, 'id')), moves, left)
})
