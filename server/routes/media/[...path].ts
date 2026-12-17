/**
 * Uploaded files, from the private bucket (or the local folder). Pictures are served as the WebP
 * copy once the media job has made it (the original until then); /thumb gives the small copy and
 * /original the file as uploaded. Byte ranges work, so long recordings can be skipped through.
 */
export default defineEventHandler(async (event) => {
  assertMethod(event, ['GET', 'HEAD'])
  const parsed = parseMediaPath(getRouterParam(event, 'path') ?? '')
  if (!parsed) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const m = await mediaByKey(parsed.key)
  if (!m) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  const file = parsed.variant !== 'original' && m.variants[parsed.variant] ? parsed.variant : 'original'
  const mime = file === 'original' ? m.mime : m.variants[file]!
  const obj = await mediaStore().get(`${m.key}/${file}`, getRequestHeader(event, 'range'))
  if (!obj) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  setResponseHeaders(event, {
    'Content-Type': mime,
    'Content-Length': String(obj.length),
    'Accept-Ranges': 'bytes',
    // Ready files never change; ones still being processed get their WebP copy soon.
    'Cache-Control': m.status === 'ready' ? 'public, max-age=31536000, immutable' : 'public, max-age=30',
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
