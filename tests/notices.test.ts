import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AD_PLACEMENTS, adText, dueAgain, isPopup, mayRun } from '../shared/utils/ads'
import { APP_PAGES, appScreen, courseLink } from '../shared/utils/links'
import { isStoryLink } from '../shared/utils/stories'
import { eye, faceOf } from '../mobile/src/lib/cube'

test('a sheet or a full page comes as often as it says, by Tashkent days', () => {
  const now = new Date('2026-12-26T10:00:00Z')
  const morning = new Date('2026-12-26T03:00:00Z')
  const lateYesterday = new Date('2026-12-25T18:30:00Z') // 23:30 in Tashkent
  const pastMidnight = new Date('2026-12-25T19:30:00Z') // 00:30 on the 26th in Tashkent
  assert.ok(dueAgain('once', null, now))
  assert.ok(!dueAgain('once', lateYesterday, now))
  assert.ok(!dueAgain('daily', morning, now))
  assert.ok(!dueAgain('daily', pastMidnight, now))
  assert.ok(dueAgain('daily', lateYesterday, now))
  assert.ok(dueAgain('always', morning, now))
})

test('news runs with ads off, ads do not', () => {
  assert.ok(mayRun('news', 'house', false))
  assert.ok(mayRun('news', 'adsense', false))
  assert.ok(!mayRun('news', 'off', true))
  assert.ok(!mayRun('ad', 'house', false))
  assert.ok(mayRun('ad', 'house', true))
  assert.ok(!mayRun('ad', 'adsense', true))
})

test('texts fall back to Uzbek word by word', () => {
  const ad = { title: 'Yangi kurs', body: 'Matn', cta: null, texts: { ru: { title: 'Новый курс', body: '' } } }
  assert.deepEqual(adText(ad, 'ru'), { title: 'Новый курс', body: 'Matn', cta: null })
  assert.deepEqual(adText(ad, 'en'), { title: 'Yangi kurs', body: 'Matn', cta: null })
})

test('the home screen takes sheets and full pages only', () => {
  assert.ok(AD_PLACEMENTS.find(p => p.key === 'home')!.formats.every(isPopup))
  assert.ok(AD_PLACEMENTS.every(p => p.formats.every(isPopup) || !p.formats.some(isPopup)))
})

test('links of the site open the app’s own screens', () => {
  assert.equal(appScreen('/app'), '/')
  assert.equal(appScreen('/app/'), '/')
  assert.equal(appScreen(courseLink(12)), '/?course=12')
  assert.equal(appScreen('/app/quests'), '/missions')
  assert.equal(appScreen('/app/lesson/7'), '/lesson/7')
  assert.equal(appScreen('/app/games/sprint?x=1'), '/games/sprint')
  assert.equal(appScreen('/app/shop'), null)
  assert.equal(appScreen('/apple'), null)
  assert.equal(appScreen('/privacy'), null)
  assert.equal(appScreen('https://t.me/kanal'), null)
  for (const p of APP_PAGES) {
    assert.ok(appScreen(p.url), p.url)
    assert.ok(isStoryLink(p.url), p.url)
  }
})

test('the faces of the story cube stay joined while it turns', () => {
  const w = 390
  const d = eye(w)
  /** Where a point at `x` on a face lands on the screen, and how tall the face is there. */
  const see = (turn: number, x: number, android: boolean) => {
    const f = faceOf(turn, w, android)
    const deep = 1 + f.scale * x * Math.sin(f.angle) / d
    const flat = f.scale * x * Math.cos(f.angle)
    return { x: android ? f.x + flat / deep : (f.x + flat) / deep, tall: f.scale / deep }
  }
  for (const android of [false, true]) {
    for (let s = 0.02; s < 1; s += 0.02) {
      const front = see(-s, w / 2, android)
      const next = see(1 - s, -w / 2, android)
      assert.ok(Math.abs(front.x - next.x) < 0.01, `edge at ${s}: ${front.x} and ${next.x}`)
      assert.ok(Math.abs(front.tall - next.tall) < 0.0001, `height at ${s}: ${front.tall} and ${next.tall}`)
    }
    const flat = faceOf(0, w, android)
    assert.equal(flat.scale, 1)
    assert.equal(Math.abs(flat.x), 0)
  }
})
