import { z } from 'zod'

const Field = z.object({ lang: LangCode, text: z.string().trim().min(1).max(200) })
const MAX = 5 * 1024 * 1024

/** A teacher's own recording of a word or sentence (multipart: file, lang, text). */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > MAX + 4096) throw createError({ statusCode: 413, statusMessage: 'A recording of a word can be 5 MB at most.' })
  const parts = await readMultipartFormData(event) ?? []
  const field = (name: string) => parts.find(p => p.name === name && p.filename === undefined)?.data.toString('utf8')
  const parsed = Field.safeParse({ lang: field('lang'), text: field('text') })
  const file = parts.find(p => p.name === 'file' && p.filename !== undefined)
  if (!parsed.success || !file?.data.length) throw createError({ statusCode: 400, statusMessage: 'Choose a recording to upload.' })
  const kind = sniffMedia(file.data)
  if (kind?.kind !== 'audio') throw createError({ statusCode: 400, statusMessage: 'That is not a sound file. MP3, M4A, WAV and OGG work.' })
  const { lang, text } = parsed.data
  return { url: await keepSpeech(lang, text, file.data, kind, 'upload') }
})
