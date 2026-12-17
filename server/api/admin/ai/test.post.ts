import { z } from 'zod'

const Body = z.object({ provider: z.enum(['openai', 'gemini']) })

/** A tiny call with the saved key and model, to check they work. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const { provider } = await readValid(event, Body)
  const started = Date.now()
  const reply = await aiJson<{ answer?: unknown }>({
    feature: 'test', provider, userId: user.id, timeoutMs: 30_000,
    system: 'Answer with JSON only.',
    prompt: 'What is 7 × 8? Reply as {"answer": <number>}.'
  })
  return { ok: Number(reply.answer) === 56, reply, ms: Date.now() - started }
})
