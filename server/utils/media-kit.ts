/**
 * Pure helpers for uploads, kept free of Nuxt so tests can import them: what a file really is (by its
 * first bytes, never by its name or the browser's word), where it is stored, and HTTP byte ranges.
 */

export type MediaKind = 'image' | 'audio' | 'video' | 'file'

export interface Sniffed { kind: MediaKind, mime: string, ext: string }

/** Largest upload per kind, in bytes. */
export const MEDIA_LIMITS: Record<MediaKind, number> = { image: 10 * 1024 * 1024, audio: 40 * 1024 * 1024, video: 4 * 1024 ** 3, file: 100 * 1024 ** 2 }

const ascii = (b: Uint8Array, from: number, len: number) => String.fromCharCode(...b.subarray(from, from + len))

/** The file's type from its signature, or null when it is not a picture or sound we accept. */
export function sniffMedia(b: Uint8Array): Sniffed | null {
  if (b.length < 12) return null
  if (b[0] === 0x89 && ascii(b, 1, 3) === 'PNG') return { kind: 'image', mime: 'image/png', ext: 'png' }
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return { kind: 'image', mime: 'image/jpeg', ext: 'jpg' }
  if (ascii(b, 0, 4) === 'GIF8') return { kind: 'image', mime: 'image/gif', ext: 'gif' }
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return { kind: 'image', mime: 'image/webp', ext: 'webp' }
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WAVE') return { kind: 'audio', mime: 'audio/wav', ext: 'wav' }
  if (ascii(b, 0, 4) === 'OggS') return { kind: 'audio', mime: 'audio/ogg', ext: 'ogg' }
  if (ascii(b, 0, 4) === 'fLaC') return { kind: 'audio', mime: 'audio/flac', ext: 'flac' }
  if (ascii(b, 0, 3) === 'ID3' || (b[0] === 0xFF && (b[1]! & 0xE0) === 0xE0)) return { kind: 'audio', mime: 'audio/mpeg', ext: 'mp3' }
  if (ascii(b, 4, 4) === 'ftyp') {
    const brand = ascii(b, 8, 4)
    if (/^(M4A |M4B |mp42|isom|dash)/.test(brand)) return { kind: 'audio', mime: 'audio/mp4', ext: 'm4a' }
    return null
  }
  if (b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3) return { kind: 'audio', mime: 'audio/webm', ext: 'webm' }
  // SVG is text: look for the root element near the start (after an XML prolog or comments).
  const head = new TextDecoder().decode(b.subarray(0, 1024)).replace(/^\uFEFF/, '').trimStart()
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return { kind: 'image', mime: 'image/svg+xml', ext: 'svg' }
  return null
}

/**
 * A lesson video from its first bytes: MP4 or MOV (an ISO media file that is not an M4A/M4B sound)
 * or WebM. Played in the browser, so only these.
 */
export function sniffVideo(b: Uint8Array): Sniffed | null {
  if (b.length < 12) return null
  if (ascii(b, 4, 4) === 'ftyp') {
    const brand = ascii(b, 8, 4)
    if (/^(M4A |M4B |M4P )/.test(brand)) return null
    if (brand === 'qt  ') return { kind: 'video', mime: 'video/quicktime', ext: 'mov' }
    return { kind: 'video', mime: 'video/mp4', ext: 'mp4' }
  }
  if (b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3) return { kind: 'video', mime: 'video/webm', ext: 'webm' }
  return null
}

const OFFICE: Record<string, string> = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
}

/**
 * A lesson file from its first bytes and its name: PDF by its signature; Word, Excel and PowerPoint
 * are ZIP files, told apart by the name's extension.
 */
export function sniffDocument(b: Uint8Array, name: string): Sniffed | null {
  if (b.length < 8) return null
  if (ascii(b, 0, 5) === '%PDF-') return { kind: 'file', mime: 'application/pdf', ext: 'pdf' }
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? ''
  if (b[0] === 0x50 && b[1] === 0x4B && b[2] === 0x03 && b[3] === 0x04 && OFFICE[ext]) return { kind: 'file', mime: OFFICE[ext]!, ext }
  return null
}

const DIRS: Record<MediaKind, string> = { image: 'img', audio: 'audio', video: 'video', file: 'file' }

/** A stored file's base key: img/2026/12/<id> (or audio/, video/, file/). The files live under it. */
export function mediaKey(kind: MediaKind, id: string, now = new Date()) {
  const y = now.getUTCFullYear()
  const m = String(now.getUTCMonth() + 1).padStart(2, '0')
  return `${DIRS[kind]}/${y}/${m}/${id}`
}

/** A /media/… address split into the stored key and the copy asked for; null when it is not ours. */
export function parseMediaPath(path: string): { key: string, variant: 'main' | 'thumb' } | null {
  const m = /^(img|audio|video|file)\/(\d{4})\/(\d{2})\/([a-z0-9]{8,40})(?:\/(thumb))?$/.exec(path)
  if (!m) return null
  return { key: `${m[1]}/${m[2]}/${m[3]}/${m[4]}`, variant: m[5] ? 'thumb' : 'main' }
}

/** A single `bytes=` range against a file of `size` bytes: inclusive start and end, or null if unusable. */
export function parseRange(header: string | undefined | null, size: number): { start: number, end: number } | null {
  if (!header || size <= 0) return null
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!m || (!m[1] && !m[2])) return null
  let start: number, end: number
  if (!m[1]) {
    // The last N bytes.
    start = Math.max(0, size - Number(m[2]))
    end = size - 1
  } else {
    start = Number(m[1])
    end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
  }
  if (start > end || start >= size) return null
  return { start, end }
}

/** A tidy display name: no folders, no control characters, at most 120 characters. */
export function cleanName(name: string | undefined) {
  const base = (name ?? '').split(/[\\/]/).pop() ?? ''
  // eslint-disable-next-line no-control-regex
  return base.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 120) || 'file'
}

/**
 * Lesson videos and files come in parts of this size, each its own request. Reverse proxies end long
 * requests (Traefik after 60 seconds) and S3 takes no part under 5 MB but the last.
 */
export const PART_BYTES = 5 * 1024 * 1024
export const partCount = (size: number) => Math.ceil(size / PART_BYTES)
/** Where part `n` (from 1) begins and how long it is; null when the file has no such part. */
export function partAt(size: number, n: number): { at: number, length: number } | null {
  if (!Number.isInteger(n) || n < 1 || n > partCount(size)) return null
  const at = (n - 1) * PART_BYTES
  return { at, length: Math.min(PART_BYTES, size - at) }
}
