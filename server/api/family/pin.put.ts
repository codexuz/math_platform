import { z } from 'zod'

const Body = z.object({ pin: z.string().regex(/^\d{4}$/) })

/** Puts a PIN on the parents' page, or changes it. */
export default defineEventHandler(async (event) => {
  const { id } = await requireParent(event)
  const { pin } = await readValid(event, Body)
  await setPin(id, pin)
  // Whoever set it goes on without typing it again.
  await setParentOpen(event, true)
  return { ok: true }
})
