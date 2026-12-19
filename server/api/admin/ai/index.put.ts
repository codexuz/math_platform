import { z } from 'zod'

const Provider = z.object({
  /** A new key; left out or empty keeps the saved one. */
  apiKey: z.string().trim().max(500).optional(),
  clearKey: z.boolean().optional(),
  model: z.string().trim().max(120).optional(),
  baseUrl: z.string().trim().max(300).refine(v => !v || /^https:\/\/[^\s/]+(\/[^\s]*)?$/.test(v), 'The base URL must start with https://').optional()
})
const Body = z.object({
  provider: z.enum(['openai', 'gemini']).nullable(),
  openai: Provider,
  gemini: Provider.omit({ baseUrl: true }),
  explain: z.object({ enabled: z.boolean(), dailyLimit: z.number().int().min(1).max(100) }),
  tutor: z.object({ enabled: z.boolean(), dailyLimit: z.number().int().min(1).max(500) }).optional()
})

/** Saves the AI settings. API keys are encrypted before they are stored. */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const old = await aiSettings()
  const keyOf = (p: { apiKey?: string, clearKey?: boolean }, prev?: Sealed) => (p.clearKey ? undefined : p.apiKey ? seal(p.apiKey) : prev)
  const next: AiSettings = {
    provider: body.provider,
    openai: { apiKey: keyOf(body.openai, old.openai.apiKey), model: body.openai.model || undefined, baseUrl: body.openai.baseUrl || undefined },
    gemini: { apiKey: keyOf(body.gemini, old.gemini.apiKey), model: body.gemini.model || undefined },
    explain: body.explain,
    tutor: body.tutor ?? old.tutor
  }
  if (next.provider && (!next[next.provider].apiKey || !next[next.provider].model)) {
    throw createError({ statusCode: 400, statusMessage: `Save an API key and choose a model for ${next.provider === 'openai' ? 'OpenAI' : 'Gemini'} before switching it on.` })
  }
  await setSetting('ai', next, user.id)
  return { ok: true }
})
