/**
 * AI providers the admin sets up in the app (admin → AI): OpenAI (or any service with the same chat
 * API, through its base URL) and Google Gemini. Each has an API key, stored encrypted, and a model
 * the admin picks from the provider's own list. Every call is written to `ai_usage`.
 */
import { and, eq, gte, sql } from 'drizzle-orm'

export type AiProvider = 'openai' | 'gemini'
export const AI_PROVIDERS: AiProvider[] = ['openai', 'gemini']

export interface AiSettings {
  /** The provider used for every feature; null switches AI off. */
  provider: AiProvider | null
  openai: { apiKey?: Sealed, baseUrl?: string, model?: string }
  gemini: { apiKey?: Sealed, model?: string }
  /** "Explain with AI" for students on their results, at most `dailyLimit` times a day each. */
  explain: { enabled: boolean, dailyLimit: number }
}
export const AI_DEFAULTS: AiSettings = { provider: null, openai: {}, gemini: {}, explain: { enabled: false, dailyLimit: 5 } }
export const aiSettings = () => getSetting<AiSettings>('ai', AI_DEFAULTS)

const OPENAI_URL = 'https://api.openai.com/v1'
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta'

export interface ProviderConfig { provider: AiProvider, apiKey: string, model: string, baseUrl?: string }

/** The active (or named) provider with its key and model, or a 400 saying what is missing. */
export async function providerConfig(which?: AiProvider): Promise<ProviderConfig> {
  const s = await aiSettings()
  const provider = which ?? s.provider
  if (!provider) throw createError({ statusCode: 400, statusMessage: 'AI is off. Choose a provider in admin → AI.' })
  const conf = s[provider]
  const apiKey = unseal(conf.apiKey)
  if (!apiKey) throw createError({ statusCode: 400, statusMessage: `No ${provider === 'openai' ? 'OpenAI' : 'Gemini'} API key is saved (or it can no longer be read). Enter it in admin → AI.` })
  if (!conf.model) throw createError({ statusCode: 400, statusMessage: `Choose a ${provider === 'openai' ? 'OpenAI' : 'Gemini'} model in admin → AI.` })
  return { provider, apiKey, model: conf.model, baseUrl: provider === 'openai' ? (s.openai.baseUrl || undefined) : undefined }
}

async function providerError(res: Response, provider: AiProvider) {
  const body = await res.text().catch(() => '')
  let msg = body.slice(0, 300)
  try {
    const j = JSON.parse(body)
    msg = j.error?.message ?? j.error?.status ?? msg
  } catch {}
  const who = provider === 'openai' ? 'OpenAI' : 'Gemini'
  return new Error(res.status === 401 || res.status === 403 ? `${who} refused the API key (${res.status}): ${msg}` : `${who} error ${res.status}: ${msg}`)
}

/** The provider's models that can chat, sorted; for the admin's model picker. */
export async function listModels(c: { provider: AiProvider, apiKey: string, baseUrl?: string }): Promise<string[]> {
  const signal = AbortSignal.timeout(20_000)
  if (c.provider === 'openai') {
    const res = await fetch(`${(c.baseUrl || OPENAI_URL).replace(/\/$/, '')}/models`, { headers: { authorization: `Bearer ${c.apiKey}` }, signal })
    if (!res.ok) throw await providerError(res, 'openai')
    const j = await res.json() as { data?: { id: string }[] }
    const skip = /embed|tts|whisper|dall-e|moderation|image|audio|realtime|transcribe|search|computer-use|davinci|babbage|sora/i
    return (j.data ?? []).map(m => m.id).filter(id => !skip.test(id)).sort()
  }
  const res = await fetch(`${GEMINI_URL}/models?pageSize=200`, { headers: { 'x-goog-api-key': c.apiKey }, signal })
  if (!res.ok) throw await providerError(res, 'gemini')
  const j = await res.json() as { models?: { name: string, supportedGenerationMethods?: string[] }[] }
  return (j.models ?? []).filter(m => m.supportedGenerationMethods?.includes('generateContent') && !/embedding|aqa|imagen|tts|image/i.test(m.name))
    .map(m => m.name.replace(/^models\//, '')).sort()
}

interface Reply { text: string, inputTokens: number, outputTokens: number }

async function callModel(c: ProviderConfig, system: string, prompt: string, json: boolean, timeoutMs: number): Promise<Reply> {
  const signal = AbortSignal.timeout(timeoutMs)
  if (c.provider === 'openai') {
    const res = await fetch(`${(c.baseUrl || OPENAI_URL).replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'authorization': `Bearer ${c.apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: c.model,
        messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
        ...(json ? { response_format: { type: 'json_object' } } : {})
      }),
      signal
    })
    if (!res.ok) throw await providerError(res, 'openai')
    const j = await res.json() as { choices?: { message?: { content?: string } }[], usage?: { prompt_tokens?: number, completion_tokens?: number } }
    return { text: j.choices?.[0]?.message?.content ?? '', inputTokens: j.usage?.prompt_tokens ?? 0, outputTokens: j.usage?.completion_tokens ?? 0 }
  }
  const res = await fetch(`${GEMINI_URL}/models/${encodeURIComponent(c.model)}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': c.apiKey, 'content-type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      ...(json ? { generationConfig: { responseMimeType: 'application/json' } } : {})
    }),
    signal
  })
  if (!res.ok) throw await providerError(res, 'gemini')
  const j = await res.json() as { candidates?: { content?: { parts?: { text?: string }[] }, finishReason?: string }[], usageMetadata?: { promptTokenCount?: number, candidatesTokenCount?: number }, promptFeedback?: { blockReason?: string } }
  if (j.promptFeedback?.blockReason) throw new Error(`Gemini blocked the request: ${j.promptFeedback.blockReason}`)
  const text = (j.candidates?.[0]?.content?.parts ?? []).map(p => p.text ?? '').join('')
  return { text, inputTokens: j.usageMetadata?.promptTokenCount ?? 0, outputTokens: j.usageMetadata?.candidatesTokenCount ?? 0 }
}

export interface AiCall {
  feature: 'translate' | 'solution' | 'generate' | 'explain' | 'test'
  system: string
  prompt: string
  userId?: number | null
  provider?: AiProvider
  timeoutMs?: number
}

/** Asks the model and logs the call; the reply as text. */
export async function aiText(call: AiCall, json = false): Promise<string> {
  const c = await providerConfig(call.provider)
  const started = Date.now()
  let reply: Reply | null = null
  let error: string | null = null
  try {
    reply = await callModel(c, call.system, call.prompt, json, call.timeoutMs ?? 90_000)
    if (!reply.text.trim()) throw new Error('The model sent an empty answer.')
    return reply.text
  } catch (e) {
    error = e instanceof Error ? (e.name === 'TimeoutError' ? 'The AI provider took too long to answer.' : e.message) : String(e)
    throw createError({ statusCode: 502, statusMessage: error.slice(0, 300) })
  } finally {
    await useDb().insert(schema.aiUsage).values({
      provider: c.provider, model: c.model, feature: call.feature, userId: call.userId ?? null,
      inputTokens: reply?.inputTokens ?? 0, outputTokens: reply?.outputTokens ?? 0, ms: Date.now() - started, ok: !error, error: error?.slice(0, 500)
    }).catch(() => {})
  }
}

/** Asks for JSON and parses it (also when the model wraps it in a ``` block). */
export async function aiJson<T>(call: AiCall): Promise<T> {
  const text = await aiText(call, true)
  return parseModelJson<T>(text)
}

/** How many times a user used a feature since midnight (server time). */
export async function aiUsedToday(userId: number, feature: AiCall['feature']) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const [r] = await useDb().select({ n: sql<number>`count(*)::int` }).from(schema.aiUsage)
    .where(and(eq(schema.aiUsage.userId, userId), eq(schema.aiUsage.feature, feature), gte(schema.aiUsage.createdAt, start)))
  return r?.n ?? 0
}
