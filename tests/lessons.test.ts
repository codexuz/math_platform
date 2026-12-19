import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock, embedUrl, keepTogether, lessonSeconds, parseClock, parseVideoUrl, tidyMarkers } from '../shared/utils/lessons'
import { mediaKey, parseMediaPath, sniffDocument, sniffVideo } from '../server/utils/media-kit'

test('video links: YouTube and Vimeo in their usual shapes, nothing else', () => {
  const yt = { source: 'youtube', videoId: 'dQw4w9WgXcQ' }
  assert.deepEqual(parseVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s'), yt)
  assert.deepEqual(parseVideoUrl('youtu.be/dQw4w9WgXcQ?si=abc'), yt)
  assert.deepEqual(parseVideoUrl('https://youtube.com/shorts/dQw4w9WgXcQ'), yt)
  assert.deepEqual(parseVideoUrl('https://m.youtube.com/embed/dQw4w9WgXcQ'), yt)
  assert.deepEqual(parseVideoUrl('dQw4w9WgXcQ'), yt)
  assert.deepEqual(parseVideoUrl('https://vimeo.com/123456789'), { source: 'vimeo', videoId: '123456789' })
  assert.deepEqual(parseVideoUrl('https://player.vimeo.com/video/123456789?h=x'), { source: 'vimeo', videoId: '123456789' })
  assert.equal(parseVideoUrl('https://example.com/watch?v=dQw4w9WgXcQ'), null)
  assert.equal(parseVideoUrl('not a link'), null)
  assert.match(embedUrl('youtube', 'dQw4w9WgXcQ', 75.6, true), /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?.*start=75.*autoplay=1/)
  assert.match(embedUrl('vimeo', '123456789', 30), /player\.vimeo\.com\/video\/123456789\?dnt=1#t=30s$/)
})

test('times: clock and back, markers sorted, lesson length', () => {
  assert.equal(clock(5), '0:05')
  assert.equal(clock(245), '4:05')
  assert.equal(clock(3723), '1:02:03')
  assert.equal(parseClock('4:05'), 245)
  assert.equal(parseClock('1:02:03'), 3723)
  assert.equal(parseClock('90'), 90)
  assert.equal(parseClock('4:75'), null)
  assert.equal(parseClock('abc'), null)
  assert.deepEqual(tidyMarkers([{ at: 90.7, label: ' 2-masala ' }, { at: 10, label: '1-masala', questionId: 5 }, { at: 90, label: 'dup' }, { at: 120, label: '  ' }]),
    [{ at: 10, label: '1-masala', questionId: 5 }, { at: 90, label: '2-masala' }])
  assert.equal(lessonSeconds([
    { data: { kind: 'video', source: 'youtube', videoId: 'x', durationSec: 600.4, markers: [] } },
    { data: { kind: 'text', body: { uz: 'a' } } },
    { data: { kind: 'video', source: 'upload', mediaId: 1, durationSec: 59.8, markers: [] } }
  ]), 660)
})

test('lesson uploads: videos and documents told by their bytes', () => {
  const ftyp = (brand: string) => new Uint8Array([0, 0, 0, 0x20, ...Buffer.from('ftyp' + brand), 0, 0, 0, 0])
  assert.equal(sniffVideo(ftyp('isom'))?.mime, 'video/mp4')
  assert.equal(sniffVideo(ftyp('mp42'))?.mime, 'video/mp4')
  assert.equal(sniffVideo(ftyp('qt  '))?.mime, 'video/quicktime')
  assert.equal(sniffVideo(ftyp('M4A ')), null, 'an M4A sound is not a video')
  assert.equal(sniffVideo(new Uint8Array([0x1A, 0x45, 0xDF, 0xA3, 0, 0, 0, 0, 0, 0, 0, 0]))?.mime, 'video/webm')
  assert.equal(sniffVideo(Buffer.from('%PDF-1.7 hello world')), null)
  assert.equal(sniffDocument(Buffer.from('%PDF-1.7 hello'), 'kitob.pdf')?.mime, 'application/pdf')
  const zip = new Uint8Array([0x50, 0x4B, 0x03, 0x04, 0, 0, 0, 0, 0, 0])
  assert.equal(sniffDocument(zip, 'Mashq.DOCX')?.ext, 'docx')
  assert.equal(sniffDocument(zip, 'jadval.xlsx')?.ext, 'xlsx')
  assert.equal(sniffDocument(zip, 'archive.zip'), null, 'a plain zip is refused')
  assert.equal(sniffDocument(Buffer.from('<html><body>'), 'page.pdf'), null, 'the name alone does not make a PDF')
  const key = mediaKey('video', 'abcdef0123456789', new Date('2026-12-19'))
  assert.equal(key, 'video/2026/12/abcdef0123456789')
  assert.deepEqual(parseMediaPath(key), { key, variant: 'main' })
  assert.deepEqual(parseMediaPath('file/2026/12/abcdef0123456789'), { key: 'file/2026/12/abcdef0123456789', variant: 'main' })
})

test('titles keep "3-qism" on one line', () => {
  assert.equal(keepTogether('Yosh iqtidor · 3-qism'), 'Yosh iqtidor · 3\u2011qism')
  assert.equal(keepTogether('1-dars'), '1\u2011dars')
  assert.equal(keepTogether('5-10 masalalar'), '5-10 masalalar', 'a range of numbers is left alone')
  assert.equal(keepTogether('al-Xorazmiy'), 'al-Xorazmiy')
})
