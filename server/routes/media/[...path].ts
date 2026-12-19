/**
 * Uploaded files, from the private bucket (or the local folder): the stored (compressed) file, or
 * /thumb for a picture's small copy. Byte ranges work, so long recordings and lesson videos can be
 * skipped through. Lesson videos and files are for signed-in users only; `?download` saves a file.
 */
export default defineEventHandler(async (event) => {
  assertMethod(event, ['GET', 'HEAD'])
  const parsed = parseMediaPath(getRouterParam(event, 'path') ?? '')
  if (!parsed) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const m = await mediaByKey(parsed.key)
  if (!m) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const lesson = m.kind === 'video' || m.kind === 'file'
  if (lesson && !(await getUserSession(event)).user) throw createError({ statusCode: 401, statusMessage: 'Sign in to watch' })
  const file = parsed.variant === 'thumb' && m.variants.thumb ? 'thumb' : 'main'
  const mime = file === 'main' ? m.mime : m.variants[file]!
  const obj = await mediaStore().get(`${m.key}/${file}`, getRequestHeader(event, 'range'))
  if (!obj) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  setResponseHeaders(event, {
    'Content-Type': mime,
    'Content-Length': String(obj.length),
    'Accept-Ranges': 'bytes',
    // Stored files never change; lesson media stays out of shared caches.
    'Cache-Control': lesson ? 'private, max-age=31536000, immutable' : 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff'
  })
  // An uploaded SVG opened on its own must not run scripts on this site. (A sandbox would stop the
  // browser's PDF viewer, so lesson files go without it: they are never HTML or SVG.)
  if (!lesson) setResponseHeader(event, 'Content-Security-Policy', 'default-src \'none\'; style-src \'unsafe-inline\'; sandbox')
  if (m.kind === 'file') {
    const download = getQuery(event).download !== undefined
    setResponseHeader(event, 'Content-Disposition', `${download ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(m.name)}`)
  }
  if (obj.status === 206 && obj.range) {
    setResponseStatus(event, 206)
    setResponseHeader(event, 'Content-Range', `bytes ${obj.range.start}-${obj.range.end}/${obj.size}`)
  }
  if (event.method === 'HEAD') {
    await obj.body.cancel()
    event.node.res.end()
    return
  }
  return sendStream(event, obj.body)
})
