import { z } from 'zod'

const Body = z.object({ pin: z.string().regex(/^\d{4}$/) })

/** Opens the parents' page with its PIN. */
export default defineEventHandler(async (event) => {
  const { id } = await requireAccount(event)
  const { pin } = await readValid(event, Body)
  if ((await parentGate(event, id)).pin) {
    const res = await checkPin(id, pin)
    if (res === 'wait') throw createError({ statusCode: 429, statusMessage: 'pin_wait' })
    if (res === 'wrong') throw createError({ statusCode: 403, statusMessage: 'pin_wrong' })
    await setParentOpen(event, true)
  }
  return { ok: true }
})
