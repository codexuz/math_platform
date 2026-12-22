import { z } from 'zod'

const Body = z.object({
  place: TutorPlaceInput,
  text: z.string().max(TUTOR_TEXT_MAX).default(''),
  image: z.string().max(TUTOR_IMAGE_MAX).nullish(),
  lang: z.enum(['uz', 'ru', 'en']).default('uz')
})

const LOOK: Record<string, string> = { uz: 'Rasmga qarang.', ru: 'Посмотрите на фото.', en: 'Look at this photo.' }

/**
 * Sends the student's message to the tutor and streams the reply back as it is written, one JSON
 * object per line: {"t": "piece"} … then {"done": true, "id", "left"} (or {"error"} if the model
 * stops halfway). Problems before the first piece come back as ordinary HTTP errors.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readValid(event, Body)
  const { s, on } = await tutorOn()
  if (!on || await isChild(user.id)) throw createError({ statusCode: 403, statusMessage: 'ai_off' })
  const text = body.text.trim()
  const image = body.image || null
  if (!text && !image) throw createError({ statusCode: 400, statusMessage: 'empty' })
  if (image && !isTutorImage(image)) throw createError({ statusCode: 400, statusMessage: 'bad_image' })
  limit(`tutor:${user.id}`, 10, 60_000)
  const used = await aiUsedToday(user.id, 'tutor')
  if (used >= s.tutor.dailyLimit) throw createError({ statusCode: 429, statusMessage: 'daily_limit' })

  const thread = tutorThread(body.place)
  const ctx = await tutorContext(user.id, body.place, body.lang)
  const history = await tutorHistory(user.id, thread, TUTOR_HISTORY)
  const turns: ChatTurn[] = history.map(m => ({ role: m.role, text: m.image ? `[A photo was sent here.] ${m.content}` : m.content }))
  // A reminder rides on the latest turn, where models weigh rules the most.
  turns.push({ role: 'user', text: [text || LOOK[body.lang]!, ctx.reminder].filter(Boolean).join('\n\n'), images: [...ctx.images, ...(image ? [image] : [])] })

  const gen = aiChatStream({ feature: 'tutor', userId: user.id, system: tutorSystem(body.lang, ctx.context), turns, timeoutMs: 90_000 })
  // Wait for the first piece, so a provider error is still an HTTP error and nothing is kept.
  const first = await gen.next()
  await saveTutorMessage({ userId: user.id, thread, role: 'user', content: text, image: !!image })

  let reply = first.done ? '' : first.value
  let savedId: number | null = null
  let saved = false
  const keep = async () => {
    if (saved) return savedId
    saved = true
    if (reply.trim()) savedId = (await saveTutorMessage({ userId: user.id, thread, role: 'assistant', content: reply.trim() })).id
    return savedId
  }
  const enc = new TextEncoder()
  const line = (o: object) => enc.encode(`${JSON.stringify(o)}\n`)
  const left = Math.max(0, s.tutor.dailyLimit - used - 1)

  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      if (reply) c.enqueue(line({ t: reply }))
    },
    async pull(c) {
      try {
        const n = await gen.next()
        if (n.done) {
          c.enqueue(line({ done: true, id: await keep(), left }))
          c.close()
          return
        }
        reply += n.value
        c.enqueue(line({ t: n.value }))
      } catch (e) {
        await keep()
        c.enqueue(line({ error: (e as { statusMessage?: string }).statusMessage ?? 'stream_failed', left }))
        c.close()
      }
    },
    async cancel() {
      await gen.return(undefined)
      await keep()
    }
  })
  setResponseHeaders(event, { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no' })
  return sendStream(event, stream)
})
