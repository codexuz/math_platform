import assert from 'node:assert/strict'
import { test } from 'node:test'
import { keptProtected, mergeTranslation, parseModelJson, sameAnswer, toGenerated } from '../server/utils/ai-kit'
import { deviceOf, isVisitorId, newVisitorId, pagePath } from '../server/utils/track-kit'
import { adDomain, adsSettings, isAdUrl, pickWeighted } from '../shared/utils/ads'
import { isStoryLink, seenLast } from '../shared/utils/stories'
import { renderMathText } from '../shared/utils/math-text'
import { hasTextImage, textImage } from '../shared/utils/rich-text'

test('a model reply is read as JSON with or without fences and chatter', () => {
  assert.deepEqual(parseModelJson('{"a":1}'), { a: 1 })
  assert.deepEqual(parseModelJson('Here you go:\n```json\n{"a":[1,2]}\n```'), { a: [1, 2] })
  assert.deepEqual(parseModelJson('Sure! {"ok":true} Hope that helps.'), { ok: true })
  assert.throws(() => parseModelJson('no json here'))
})

test('a translation keeps the question shape and fills gaps from the original', () => {
  const src = { stem: 'Hisoblang: $2+3$', options: ['5', '6', '7'], solution: 'Javob 5' }
  const out = mergeTranslation(src, { stem: 'Вычислите: $2+3$', options: ['5', '6'] })
  assert.equal(out.stem, 'Вычислите: $2+3$')
  assert.deepEqual(out.options, ['5', '6', '7'])
  assert.equal(out.solution, 'Javob 5')
  assert.equal(mergeTranslation(src, null).stem, src.stem)
})

test('formulas, pictures and blanks must survive a translation', () => {
  const src = 'Find $x^2$ in ![fig](/media/img/2026/12/abc) and fill {{1}}'
  assert.ok(keptProtected(src, 'Найдите $x^2$ на ![рис](/media/img/2026/12/abc) и {{1}}') === false) // alt text changed
  assert.ok(keptProtected(src, 'Найдите $x^2$ ![fig](/media/img/2026/12/abc) {{1}}'))
  assert.ok(!keptProtected(src, 'Найдите x в {{1}}'))
})

test('generated questions are checked before they reach the bank', () => {
  const single = toGenerated({ stem: 'What is 2+2?', options: ['3', '4', '5'], answer: 'b' }, 'single', 2)
  assert.deepEqual(typeof single === 'object' && single.answer, { kind: 'choice', value: 'B' })
  assert.equal(toGenerated({ stem: 'What is 2+2?', options: ['3', '4', '4'], answer: 'B' }, 'single', 2), 'options repeat')
  assert.equal(toGenerated({ stem: 'What is 2+2?', options: ['3', '4', '5'], answer: 'E' }, 'single', 2), 'answer is not one of the options')
  const multi = toGenerated({ stem: 'Pick the even ones', options: ['1', '2', '3', '4'], answer: 'D, B' }, 'multi', 3)
  assert.deepEqual(typeof multi === 'object' && multi.answer, { kind: 'choices', value: ['B', 'D'] })
  const num = toGenerated({ stem: 'Half of three?', answer: '1,5', difficulty: 9 }, 'number', 2)
  assert.deepEqual(typeof num === 'object' && [num.answer, num.difficulty], [{ kind: 'number', value: '1.5' }, 2])
  assert.equal(toGenerated({ stem: 'x?', answer: '1' }, 'number', 2), 'no question text')
})

test('the checking pass must agree with the key', () => {
  assert.ok(sameAnswer({ kind: 'choice', value: 'B' }, ' b) '))
  assert.ok(!sameAnswer({ kind: 'choice', value: 'B' }, 'C'))
  assert.ok(sameAnswer({ kind: 'choices', value: ['A', 'C'] }, ['C', 'A']))
  assert.ok(!sameAnswer({ kind: 'choices', value: ['A', 'C'] }, 'A'))
  assert.ok(sameAnswer({ kind: 'number', value: '1/2' }, '0.5'))
  assert.ok(!sameAnswer({ kind: 'number', value: '3/8' }, '1/2'))
})

test('devices and page addresses are grouped for the statistics', () => {
  assert.equal(deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148'), 'phone')
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 14; SM-S918B) Mobile Safari'), 'phone')
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 13; SM-X700) Safari'), 'tablet')
  assert.equal(deviceOf('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)'), 'tablet')
  assert.equal(deviceOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120'), 'desktop')
  assert.equal(deviceOf('Googlebot/2.1'), 'bot')
  assert.equal(deviceOf('Mozilla/5.0 HeadlessChrome/120'), 'bot')
  assert.equal(deviceOf(undefined), 'bot')
  assert.equal(pagePath('/app/test/12?x=1#top'), '/app/test/:id')
  assert.equal(pagePath('/app/topics/'), '/app/topics')
  assert.equal(pagePath('/'), '/')
  assert.equal(pagePath('/admin/stats'), null)
  assert.equal(pagePath('/api/track'), null)
  assert.equal(pagePath('/img/hero.webp'), null)
  assert.equal(pagePath('https://evil.example/'), null)
  assert.equal(pagePath(42), null)
  const id = newVisitorId()
  assert.ok(isVisitorId(id))
  assert.ok(!isVisitorId('not-an-id'))
})

test('ad settings are completed with defaults and cleaned', () => {
  const s = adsSettings({ enabled: true, adsenseClient: 'pub-1', placements: { results: { provider: 'adsense', slot: '123' }, practice_end: { provider: 'nonsense' } } })
  assert.equal(s.enabled, true)
  assert.equal(s.adsenseClient, '')
  assert.deepEqual(s.placements.results, { provider: 'adsense', slot: '123' })
  assert.equal(s.placements.practice_end.provider, 'house')
  assert.equal(s.placements.interstitial.provider, 'house')
  assert.equal(adsSettings({ adsenseClient: 'ca-pub-1234567890123456' }).adsenseClient, 'ca-pub-1234567890123456')
  assert.equal(adsSettings(null).enabled, false)
})

test('ads are picked by weight and only lead to web pages', () => {
  const ads = [{ id: 1, weight: 1 }, { id: 2, weight: 3 }, { id: 3, weight: 0 }]
  assert.equal(pickWeighted(ads, 0)?.id, 1)
  assert.equal(pickWeighted(ads, 0.24)?.id, 1)
  assert.equal(pickWeighted(ads, 0.26)?.id, 2)
  assert.equal(pickWeighted(ads, 0.999)?.id, 2)
  assert.equal(pickWeighted([{ id: 1, weight: 0 }]), null)
  assert.ok(isAdUrl('https://example.com/a?b=1'))
  assert.ok(!isAdUrl('javascript:alert(1)'))
  assert.ok(!isAdUrl('/app'))
  assert.equal(adDomain('https://www.kitob.uz/x'), 'kitob.uz')
})

test('story links and the order of watched stories', () => {
  assert.ok(isStoryLink('/app/test'))
  assert.ok(isStoryLink('https://t.me/channel'))
  assert.ok(!isStoryLink('//evil.example'))
  assert.ok(!isStoryLink('javascript:alert(1)'))
  const stories = [{ id: 1, slides: [{ id: 1 }, { id: 2 }] }, { id: 2, slides: [{ id: 3 }] }, { id: 3, slides: [{ id: 4 }] }]
  assert.deepEqual(seenLast(stories, new Set([1, 2, 4])).map(s => s.id), [2, 1, 3])
  assert.deepEqual(seenLast(stories, new Set([1])).map(s => s.id), [1, 2, 3])
})

test('pictures in question text render as images, only from this site', () => {
  const md = textImage('fig]1', '/media/img/2026/12/abc')
  assert.equal(md, '![fig1](/media/img/2026/12/abc)')
  assert.ok(hasTextImage(`See ${md}`))
  const html = renderMathText(`Look: ${md} and $x^2$`)
  assert.match(html, /<img src="\/media\/img\/2026\/12\/abc"[^>]+class="mt-img"/)
  assert.match(html, /katex/)
  assert.doesNotMatch(renderMathText('![x](https://evil.example/a.png)'), /<img/)
  assert.doesNotMatch(renderMathText('![x](/media/a.png" onerror="alert(1))'), /<img/)
})
