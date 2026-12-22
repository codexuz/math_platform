const MIMES: Record<string, string> = { wav: 'audio/wav', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', webm: 'audio/webm', flac: 'audio/flac' }

/** The recording of a word or sentence. A new one gets a new name, so this one never changes. */
export default defineEventHandler(async (event) => {
  const file = getRouterParam(event, 'file') ?? ''
  const ext = /^[a-f0-9]{24}\.(wav|mp3|m4a|ogg|webm|flac)$/.exec(file)?.[1]
  const obj = ext ? await speechFile(file, getRequestHeader(event, 'range')) : null
  if (!ext || !obj) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  setResponseHeaders(event, { 'Content-Type': MIMES[ext]!, 'Content-Length': String(obj.length), 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
  if (obj.status === 206 && obj.range) {
    setResponseStatus(event, 206)
    setResponseHeader(event, 'Content-Range', `bytes ${obj.range.start}-${obj.range.end}/${obj.size}`)
  }
  return sendStream(event, obj.body)
})
