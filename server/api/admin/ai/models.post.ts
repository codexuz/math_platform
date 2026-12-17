import { z } from 'zod'

const Body = z.object({ provider: z.enum(['openai', 'gemini']), apiKey: z.string().trim().max(500).optional(), baseUrl: z.string().trim().max(300).optional() })

/** The models a provider offers, with the key just typed or the saved one. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readValid(event, Body)
  const s = await aiSettings()
  const apiKey = body.apiKey || unseal(s[body.provider].apiKey)
  if (!apiKey) throw createError({ statusCode: 400, statusMessage: 'Enter the API key first.' })
  const baseUrl = body.provider === 'openai' ? (body.baseUrl || s.openai.baseUrl) : undefined
  if (baseUrl && !/^https:\/\//.test(baseUrl)) throw createError({ statusCode: 400, statusMessage: 'The base URL must start with https://' })
  try {
    return { models: await listModels({ provider: body.provider, apiKey, baseUrl }) }
  } catch (e) {
    throw createError({ statusCode: 502, statusMessage: e instanceof Error ? e.message.slice(0, 300) : 'The provider did not answer.' })
  }
})
