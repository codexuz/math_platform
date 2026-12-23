/**
 * Object storage for uploads. With S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY and S3_SECRET_KEY set
 * (MinIO in the Docker stack, or any S3-compatible service) files go to that bucket, which stays
 * private: the app serves them from /media/…. Without them, files go to a folder on disk
 * (MEDIA_DIR, default .data/media), which is enough for development.
 */
import { createReadStream } from 'node:fs'
import { mkdir, open, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { Readable } from 'node:stream'
import { AwsClient } from 'aws4fetch'

export interface StoredObject {
  /** 200, or 206 for a byte range. */
  status: 200 | 206
  body: ReadableStream<Uint8Array>
  size: number
  /** Content-Length of this response (the range's length for 206). */
  length: number
  range?: { start: number, end: number }
}

export interface Storage {
  name: 's3' | 'local'
  put(key: string, body: Uint8Array, mime: string): Promise<void>
  /** Starts a file that arrives in parts (lesson videos run to gigabytes); the id goes with every part. */
  startParts(key: string, mime: string): Promise<string>
  /** Stores part `n` (from 1), which begins at byte `at`; answers with its tag, needed to finish. */
  putPart(key: string, id: string, n: number, at: number, body: Uint8Array): Promise<string>
  /** Puts the parts together, in order. */
  finishParts(key: string, id: string, tags: string[]): Promise<void>
  /** Throws away an unfinished file. */
  cancelParts(key: string, id: string): Promise<void>
  /** The stored file's size, or null when there is none. */
  size(key: string): Promise<number | null>
  /** The object, or null when it does not exist; `range` is a raw Range header. */
  get(key: string, range?: string | null): Promise<StoredObject | null>
  remove(key: string): Promise<void>
}

function s3Storage(): Storage {
  const endpoint = process.env.S3_ENDPOINT!.replace(/\/$/, '')
  const bucket = process.env.S3_BUCKET!
  const pathStyle = process.env.S3_FORCE_PATH_STYLE !== 'false'
  const aws = new AwsClient({
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
    region: process.env.S3_REGION || 'us-east-1',
    service: 's3'
  })
  const base = pathStyle ? `${endpoint}/${bucket}` : endpoint.replace('://', `://${bucket}.`)
  const url = (key: string) => `${base}/${key.split('/').map(encodeURIComponent).join('/')}`
  let bucketChecked = false

  async function ensureBucket() {
    if (bucketChecked) return
    const head = await aws.fetch(base, { method: 'HEAD' })
    if (head.status === 404) {
      const made = await aws.fetch(base, { method: 'PUT' })
      if (!made.ok && made.status !== 409) throw new Error(`S3: cannot create bucket ${bucket} (${made.status})`)
    }
    bucketChecked = true
  }

  return {
    name: 's3',
    async put(key, body, mime) {
      await ensureBucket()
      const res = await aws.fetch(url(key), { method: 'PUT', body: body as Uint8Array<ArrayBuffer>, headers: { 'content-type': mime, 'content-length': String(body.byteLength) } })
      if (!res.ok) throw new Error(`S3 upload failed (${res.status}): ${(await res.text()).slice(0, 200)}`)
    },
    async startParts(key, mime) {
      await ensureBucket()
      const res = await aws.fetch(`${url(key)}?uploads`, { method: 'POST', headers: { 'content-type': mime } })
      const id = /<UploadId>([^<]+)<\/UploadId>/.exec(await res.text())?.[1]
      if (!res.ok || !id) throw new Error(`S3 upload did not start (${res.status})`)
      return id
    },
    async putPart(key, id, n, _at, body) {
      const res = await aws.fetch(`${url(key)}?partNumber=${n}&uploadId=${encodeURIComponent(id)}`, { method: 'PUT', body: body as Uint8Array<ArrayBuffer> })
      const tag = res.headers.get('etag')
      if (!res.ok || !tag) throw new Error(`S3 part ${n} failed (${res.status}): ${(await res.text()).slice(0, 200)}`)
      return tag.replace(/"/g, '')
    },
    async finishParts(key, id, tags) {
      const body = `<CompleteMultipartUpload>${tags.map((t, i) => `<Part><PartNumber>${i + 1}</PartNumber><ETag>"${t}"</ETag></Part>`).join('')}</CompleteMultipartUpload>`
      const res = await aws.fetch(`${url(key)}?uploadId=${encodeURIComponent(id)}`, { method: 'POST', headers: { 'content-type': 'application/xml' }, body })
      const text = await res.text()
      // S3 can answer 200 and still report a failure in the body.
      if (!res.ok || text.includes('<Error>')) throw new Error(`S3 upload did not finish (${res.status}): ${text.slice(0, 200)}`)
    },
    async cancelParts(key, id) {
      const res = await aws.fetch(`${url(key)}?uploadId=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (!res.ok && res.status !== 404) throw new Error(`S3 cancel failed (${res.status})`)
    },
    async size(key) {
      const res = await aws.fetch(url(key), { method: 'HEAD' })
      if (res.status === 404) return null
      if (!res.ok) throw new Error(`S3 look-up failed (${res.status})`)
      return Number(res.headers.get('content-length'))
    },
    async get(key, range) {
      const res = await aws.fetch(url(key), { headers: range ? { range } : {} })
      if (res.status === 404 || res.status === 403) return null
      if (res.status === 416) return null
      if (!res.ok || !res.body) throw new Error(`S3 download failed (${res.status})`)
      const length = Number(res.headers.get('content-length') ?? 0)
      const cr = /bytes (\d+)-(\d+)\/(\d+)/.exec(res.headers.get('content-range') ?? '')
      if (res.status === 206 && cr) {
        return { status: 206, body: res.body, length, size: Number(cr[3]), range: { start: Number(cr[1]), end: Number(cr[2]) } }
      }
      return { status: 200, body: res.body, length, size: length }
    },
    async remove(key) {
      const res = await aws.fetch(url(key), { method: 'DELETE' })
      if (!res.ok && res.status !== 404) throw new Error(`S3 delete failed (${res.status})`)
    }
  }
}

function localStorage(): Storage {
  const root = resolve(process.env.MEDIA_DIR || '.data/media')
  const path = (key: string) => {
    const p = resolve(join(root, key))
    if (!p.startsWith(root + '/')) throw new Error('Bad key')
    return p
  }
  return {
    name: 'local',
    async put(key, body) {
      const p = path(key)
      await mkdir(dirname(p), { recursive: true })
      await writeFile(p, body)
    },
    // On disk the parts are written straight to their place in the file.
    async startParts(key) {
      const p = path(key)
      await mkdir(dirname(p), { recursive: true })
      await writeFile(p, '')
      return 'local'
    },
    async putPart(key, _id, n, at, body) {
      const f = await open(path(key), 'r+')
      try {
        for (let done = 0; done < body.length;) done += (await f.write(body, done, body.length - done, at + done)).bytesWritten
      } finally {
        await f.close()
      }
      return String(n)
    },
    async finishParts() {},
    async cancelParts(key) {
      await rm(path(key), { force: true })
    },
    async size(key) {
      return (await stat(path(key)).catch(() => null))?.size ?? null
    },
    async get(key, rangeHeader) {
      const p = path(key)
      const s = await stat(p).catch(() => null)
      if (!s?.isFile()) return null
      const range = parseRange(rangeHeader, s.size)
      const stream = (r?: { start: number, end: number }) => Readable.toWeb(createReadStream(p, r)) as ReadableStream<Uint8Array>
      if (range) return { status: 206, body: stream(range), size: s.size, length: range.end - range.start + 1, range }
      return { status: 200, body: stream(), size: s.size, length: s.size }
    },
    async remove(key) {
      await rm(path(key), { force: true })
    }
  }
}

let storage: Storage | null = null

export function mediaStore() {
  if (!storage) {
    const s3 = ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY', 'S3_SECRET_KEY'].every(k => process.env[k])
    storage = s3 ? s3Storage() : localStorage()
  }
  return storage
}
