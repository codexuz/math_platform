import { randomUUID } from 'node:crypto'
import type { Server } from 'node:http'
import { Readable } from 'node:stream'
import { z } from 'zod'

const Query = z.object({
  kind: z.enum(['video', 'file']),
  name: z.string().max(300).default('file'),
  /** A video's length, read by the admin's browser before uploading. */
  duration: z.coerce.number().min(0).max(24 * 3600).optional()
})

const UPLOAD_TIMEOUT_MS = 6 * 3600_000

/**
 * Uploads a lesson video (MP4, MOV or WebM, up to 4 GB) or file (PDF, Word, Excel, PowerPoint, up to
 * 100 MB) as the raw request body. It streams straight into storage, so a long recording never sits
 * in memory; the type is read from the first bytes, and Content-Length must be sent.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const q = queryValid(event, Query)
  const length = Number(getRequestHeader(event, 'content-length'))
  if (!Number.isFinite(length) || length <= 0) throw createError({ statusCode: 411, statusMessage: 'Send the file with its length.' })
  if (length > MEDIA_LIMITS[q.kind]) throw createError({ statusCode: 413, statusMessage: q.kind === 'video' ? 'Videos can be 4 GB at most.' : 'Files can be 100 MB at most.' })

  // Node ends any request whose body takes longer than requestTimeout (5 minutes by default), and a
  // 2 GB recording on a school's connection can take an hour. Allow up to 6 hours.
  const server = (event.node.req.socket as { server?: Server }).server
  if (server && server.requestTimeout && server.requestTimeout < UPLOAD_TIMEOUT_MS) server.requestTimeout = UPLOAD_TIMEOUT_MS

  const reader = (Readable.toWeb(event.node.req) as ReadableStream<Uint8Array>).getReader()
  // Read enough of the start to tell what the file is.
  const parts: Uint8Array[] = []
  let have = 0
  while (have < 64) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    have += value.length
  }
  const head = new Uint8Array(have)
  parts.reduce((at, p) => (head.set(p, at), at + p.length), 0)
  const name = cleanName(q.name)
  const sniffed = q.kind === 'video' ? sniffVideo(head) : sniffDocument(head, name)
  if (!sniffed) {
    await reader.cancel().catch(() => {})
    throw createError({ statusCode: 415, statusMessage: q.kind === 'video' ? 'Only MP4, MOV and WebM videos can be uploaded.' : 'Only PDF, Word (.docx), Excel (.xlsx) and PowerPoint (.pptx) files can be uploaded.' })
  }

  let sent = head.length
  const body = new ReadableStream<Uint8Array>({
    start(c) { c.enqueue(head) },
    async pull(c) {
      const { done, value } = await reader.read()
      if (done) return c.close()
      sent += value.length
      if (sent > length) return c.error(new Error('More bytes than Content-Length'))
      c.enqueue(value)
    },
    cancel(reason) { return reader.cancel(reason) }
  })
  const key = mediaKey(q.kind, randomUUID().replace(/-/g, ''))
  const store = mediaStore()
  try {
    await store.putStream(`${key}/main`, body, sniffed.mime, length)
  } catch (e) {
    await store.remove(`${key}/main`).catch(() => {})
    console.error('[media] streamed upload failed:', e instanceof Error ? e.message : e)
    throw createError({ statusCode: 502, statusMessage: 'The upload did not finish. Try again.' })
  }
  const [row] = await useDb().insert(schema.media).values({
    kind: q.kind, key, mime: sniffed.mime, size: length, originalSize: length, name,
    durationSec: q.kind === 'video' && q.duration ? Math.round(q.duration * 10) / 10 : null,
    status: 'ready', createdBy: user.id
  }).returning()
  return mediaView(row!)
})
