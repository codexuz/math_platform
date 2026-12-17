/**
 * Uploaded files, from the private bucket (or the local folder): the stored (compressed) file, or
 * /thumb for a picture's small copy. Byte ranges work, so long recordings can be skipped through.
 */
export default defineEventHandler(async (event) => {
  assertMethod(event, ['GET', 'HEAD'])
  const parsed = parseMediaPath(getRouterParam(event, 'path') ?? '')
  if (!parsed) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const m = await mediaByKey(parsed.key)
  if (!m) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const file = parsed.variant === 'thumb' && m.variants.thumb ? 'thumb' : 'main'
  const mime = file === 'main' ? m.mime : m.variants[file]!
  const obj = await mediaStore().get(`${m.key}/${file}`, getRequestHeader(event, 'range'))
  if (!obj) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  setResponseHeaders(event, {
    'Content-Type': mime,
    'Content-Length': String(obj.length),
    'Accept-Ranges': 'bytes',
    // Stored files never change.
    'Cache-Control': 'public, max-age=31536000, immutable',
    // An uploaded SVG opened on its own must not run scripts on this site.
    'Content-Security-Policy': 'default-src \'none\'; style-src \'unsafe-inline\'; sandbox',
    'X-Content-Type-Options': 'nosniff'
  })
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
