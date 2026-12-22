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
  /** The AI tutor in lessons, practice and the AI ustoz page: at most `dailyLimit` messages a day each. */
  tutor: { enabled: boolean, dailyLimit: number }
}
export const AI_DEFAULTS: AiSettings = { provider: null, openai: {}, gemini: {}, explain: { enabled: false, dailyLimit: 5 }, tutor: { enabled: false, dailyLimit: 30 } }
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
  feature: 'translate' | 'solution' | 'generate' | 'course' | 'explain' | 'tutor' | 'test' | 'mark'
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

/** One turn of a chat. `images` are data: URLs (JPEG, PNG or WebP) sent with that turn. */
export interface ChatTurn { role: 'user' | 'assistant', text: string, images?: string[] }
export interface AiChatCall { feature: AiCall['feature'], system: string, turns: ChatTurn[], userId?: number | null, timeoutMs?: number }

/** The `data:` lines of a server-sent event stream. */
async function* sseData(res: Response): AsyncGenerator<string> {
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
  let buf = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buf += value
    let nl = buf.indexOf('\n')
    while (nl >= 0) {
      const line = buf.slice(0, nl).replace(/\r$/, '')
      buf = buf.slice(nl + 1)
      if (line.startsWith('data:')) yield line.slice(5).trim()
      nl = buf.indexOf('\n')
    }
  }
  if (buf.startsWith('data:')) yield buf.slice(5).trim()
}

const splitDataUrl = (url: string) => {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(url)
  return m ? { mime: m[1]!, data: m[2]! } : null
}

/**
 * Asks the model for a chat reply and yields it piece by piece as it is written, then logs the call
 * (tokens, time, errors) like `aiText`. A provider error before the first piece is thrown as a 502.
 */
export async function* aiChatStream(call: AiChatCall): AsyncGenerator<string> {
  const c = await providerConfig()
  const started = Date.now()
  const usage = { input: 0, output: 0 }
  let error: string | null = null
  let wrote = false
  try {
    const signal = AbortSignal.timeout(call.timeoutMs ?? 120_000)
    if (c.provider === 'openai') {
      const messages = [
        { role: 'system', content: call.system },
        ...call.turns.map(t => (t.images?.length && t.role === 'user'
          ? { role: 'user', content: [{ type: 'text', text: t.text || ' ' }, ...t.images.map(url => ({ type: 'image_url', image_url: { url } }))] }
          : { role: t.role, content: t.text }))
      ]
      const res = await fetch(`${(c.baseUrl || OPENAI_URL).replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: { 'authorization': `Bearer ${c.apiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model: c.model, messages, stream: true, stream_options: { include_usage: true } }),
        signal
      })
      if (!res.ok || !res.body) throw await providerError(res, 'openai')
      for await (const data of sseData(res)) {
        if (data === '[DONE]') break
        const j = JSON.parse(data) as { choices?: { delta?: { content?: string } }[], usage?: { prompt_tokens?: number, completion_tokens?: number } }
        if (j.usage) {
          usage.input = j.usage.prompt_tokens ?? 0
          usage.output = j.usage.completion_tokens ?? 0
        }
        const piece = j.choices?.[0]?.delta?.content
        if (piece) {
          wrote = true
          yield piece
        }
      }
    } else {
      const contents = call.turns.map((t) => {
        const imgs = t.role === 'user' ? (t.images ?? []).map(splitDataUrl).filter(i => !!i) : []
        return { role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.text || ' ' }, ...imgs.map(img => ({ inlineData: { mimeType: img.mime, data: img.data } }))] }
      })
      const res = await fetch(`${GEMINI_URL}/models/${encodeURIComponent(c.model)}:streamGenerateContent?alt=sse`, {
        method: 'POST',
        headers: { 'x-goog-api-key': c.apiKey, 'content-type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: call.system }] }, contents }),
        signal
      })
      if (!res.ok || !res.body) throw await providerError(res, 'gemini')
      for await (const data of sseData(res)) {
        const j = JSON.parse(data) as { candidates?: { content?: { parts?: { text?: string }[] } }[], usageMetadata?: { promptTokenCount?: number, candidatesTokenCount?: number }, promptFeedback?: { blockReason?: string } }
        if (j.promptFeedback?.blockReason) throw new Error(`Gemini blocked the request: ${j.promptFeedback.blockReason}`)
        if (j.usageMetadata) {
          usage.input = j.usageMetadata.promptTokenCount ?? usage.input
          usage.output = j.usageMetadata.candidatesTokenCount ?? usage.output
        }
        const piece = (j.candidates?.[0]?.content?.parts ?? []).map(p => p.text ?? '').join('')
        if (piece) {
          wrote = true
          yield piece
        }
      }
    }
    if (!wrote) throw new Error('The model sent an empty answer.')
  } catch (e) {
    error = e instanceof Error ? (e.name === 'TimeoutError' ? 'The AI provider took too long to answer.' : e.message) : String(e)
    throw createError({ statusCode: 502, statusMessage: error.slice(0, 300) })
  } finally {
    await useDb().insert(schema.aiUsage).values({
      provider: c.provider, model: c.model, feature: call.feature, userId: call.userId ?? null,
      inputTokens: usage.input, outputTokens: usage.output, ms: Date.now() - started, ok: !error, error: error?.slice(0, 500)
    }).catch(() => {})
  }
}
