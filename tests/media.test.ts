import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanName, mediaKey, parseMediaPath, parseRange, sniffMedia } from '../server/utils/media-kit'
import { sectionSubject, toPublic } from '../shared/utils/bank'
import { spread } from '../server/utils/papers'

const bytes = (...parts: (string | number[])[]) => {
  const out: number[] = []
  for (const p of parts) out.push(...(typeof p === 'string' ? [...p].map(c => c.charCodeAt(0)) : p))
  while (out.length < 16) out.push(0)
  return new Uint8Array(out)
}

test('uploads are recognised by their first bytes, not their names', () => {
  assert.equal(sniffMedia(bytes([0x89], 'PNG\r\n'))?.mime, 'image/png')
  assert.equal(sniffMedia(bytes([0xFF, 0xD8, 0xFF, 0xE0]))?.mime, 'image/jpeg')
  assert.equal(sniffMedia(bytes('GIF89a'))?.mime, 'image/gif')
  assert.equal(sniffMedia(bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8 '))?.mime, 'image/webp')
  assert.equal(sniffMedia(bytes('RIFF', [0, 0, 0, 0], 'WAVEfmt '))?.kind, 'audio')
  assert.equal(sniffMedia(bytes('ID3', [4, 0]))?.mime, 'audio/mpeg')
  assert.equal(sniffMedia(bytes([0xFF, 0xFB, 0x90, 0x64]))?.mime, 'audio/mpeg')
  assert.equal(sniffMedia(bytes('OggS'))?.mime, 'audio/ogg')
  assert.equal(sniffMedia(bytes([0, 0, 0, 0x20], 'ftypM4A '))?.mime, 'audio/mp4')
  assert.equal(sniffMedia(bytes([0, 0, 0, 0x20], 'ftypqt  ')), null, 'a QuickTime video is not a sound')
  assert.equal(sniffMedia(new TextEncoder().encode('<?xml version="1.0"?>\n<!-- x -->\n<svg xmlns="http://www.w3.org/2000/svg"></svg>'))?.mime, 'image/svg+xml')
  assert.equal(sniffMedia(new TextEncoder().encode('<html><script>alert(1)</script></html>')), null)
  assert.equal(sniffMedia(new TextEncoder().encode('%PDF-1.7 hello world')), null)
  assert.equal(sniffMedia(new Uint8Array(4)), null)
})

test('stored keys and /media paths', () => {
  const key = mediaKey('image', 'abc123def456', new Date(Date.UTC(2026, 11, 17)))
  assert.equal(key, 'img/2026/12/abc123def456')
  assert.deepEqual(parseMediaPath(key), { key, variant: 'main' })
  assert.deepEqual(parseMediaPath(`${key}/thumb`), { key, variant: 'thumb' })
  assert.deepEqual(parseMediaPath('audio/2026/01/0123456789abcdef'), { key: 'audio/2026/01/0123456789abcdef', variant: 'main' })
  for (const bad of ['img/../../etc/passwd', 'img/2026/12/x', 'img/2026/12/abc123def456/other', 'img/2026/12/abc123def456/main', 'files/2026/12/abc123def456', `${key}/`]) {
    assert.equal(parseMediaPath(bad), null, bad)
  }
})

test('byte ranges for seeking through recordings', () => {
  assert.deepEqual(parseRange('bytes=0-99', 1000), { start: 0, end: 99 })
  assert.deepEqual(parseRange('bytes=900-', 1000), { start: 900, end: 999 })
  assert.deepEqual(parseRange('bytes=-100', 1000), { start: 900, end: 999 })
  assert.deepEqual(parseRange('bytes=500-5000', 1000), { start: 500, end: 999 })
  assert.equal(parseRange('bytes=1000-', 1000), null)
  assert.equal(parseRange('bytes=5-2', 1000), null)
  assert.equal(parseRange('bytes=0-1,5-9', 1000), null)
  assert.equal(parseRange('items=0-1', 1000), null)
  assert.equal(parseRange(undefined, 1000), null)
})

test('file names are tidied for display', () => {
  assert.equal(cleanName('C:\\Users\\x\\listening 1.mp3'), 'listening 1.mp3')
  assert.equal(cleanName('../../a\u0000b.png'), 'ab.png')
  assert.equal(cleanName(''), 'file')
  assert.equal(cleanName('a'.repeat(300)).length, 120)
})

test('a recording is shared by every language, like a picture', () => {
  const q = { id: 1, type: 'single' as const, topicId: 1, content: { uz: { stem: 'Tinglang', options: ['a', 'b'], audio: '/media/audio/2026/12/abcdef0123' }, en: { stem: 'Listen', options: ['a', 'b'] } } }
  assert.equal(toPublic(q, 'en').audio, '/media/audio/2026/12/abcdef0123')
  assert.equal(toPublic({ ...q, content: { uz: { stem: 'x', options: ['a'] } } }, 'uz').audio, undefined)
})

test('a section knows which subject its questions come from', () => {
  const L = (en: string, uz = en) => ({ uz, en })
  assert.equal(sectionSubject({ label: L('Mathematics', 'Matematika') }), 'maths')
  assert.equal(sectionSubject({ label: L('Problem solving') }), 'maths')
  assert.equal(sectionSubject({ label: L('Critical thinking') }), 'thinking')
  assert.equal(sectionSubject({ label: { uz: 'Ingliz tili' } }), 'english')
  assert.equal(sectionSubject({ label: L('English'), subject: 'maths' }), 'maths', 'an explicit subject wins')
  assert.equal(sectionSubject({ label: L('Part A') }), null)
})

test('suggested papers spread questions across topics, easier first', () => {
  const pool = [
    { id: 1, topicId: 1, difficulty: 3 }, { id: 2, topicId: 1, difficulty: 1 }, { id: 3, topicId: 1, difficulty: 2 },
    { id: 4, topicId: 2, difficulty: 4 }, { id: 5, topicId: 3, difficulty: 2 }
  ]
  const picked = spread(pool, 4)
  assert.equal(picked.length, 4)
  assert.deepEqual(new Set(picked.map(p => p.topicId)), new Set([1, 2, 3]))
  assert.deepEqual(picked.map(p => p.difficulty), [...picked.map(p => p.difficulty)].sort((a, b) => a - b))
  assert.equal(spread(pool, 10).length, 5)
})
