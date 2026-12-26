import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import sharp from 'sharp'

const DIR = 'mobile/store'
const text = (lang: string, name: string) => readFileSync(`${DIR}/android/${lang}/${name}.txt`, 'utf8').trim()
const config = JSON.parse(readFileSync('mobile/store.config.json', 'utf8')) as { apple: { info: Record<string, { title: string, subtitle: string, description: string, keywords: string[], promoText: string, screenshots: Record<string, string[]> }> } }

for (const lang of ['uz', 'ru', 'en']) test(`Google Play, ${lang}: texts and pictures fit`, async () => {
  assert.ok(text(lang, 'title').length <= 30)
  assert.ok(text(lang, 'short-description').length <= 80)
  assert.ok(text(lang, 'full-description').length <= 4000)
  const banner = await sharp(`${DIR}/android/${lang}/feature-graphic.png`).metadata()
  assert.deepEqual([banner.width, banner.height, banner.hasAlpha], [1024, 500, false])
  const shots = readdirSync(`${DIR}/android/${lang}`).filter(f => f.endsWith('.jpg'))
  assert.ok(shots.length >= 4)
  assert.ok(shots.length <= 8)
  for (const f of shots) {
    const m = await sharp(`${DIR}/android/${lang}/${f}`).metadata()
    assert.deepEqual([m.width, m.height], [1080, 1920])
  }
})

for (const [lang, info] of Object.entries(config.apple.info)) test(`App Store, ${lang}: texts and pictures fit`, async () => {
  assert.ok(info.title.length <= 30)
  assert.ok(info.subtitle.length <= 30)
  assert.ok(info.promoText.length <= 170)
  assert.ok(info.description.length <= 4000)
  // Apple counts bytes: a Russian letter is two.
  assert.ok(Buffer.byteLength(info.keywords.join(',')) <= 100)
  assert.ok(info.keywords.every(k => k.length > 2))
  const shots = info.screenshots.APP_IPHONE_67!
  assert.ok(shots.length <= 10)
  for (const f of shots) {
    const m = await sharp(`mobile/${f}`).metadata()
    assert.deepEqual([m.width, m.height, m.hasAlpha], [1320, 2868, false])
  }
})

test('the icons are the sizes the stores take', async () => {
  const [play, apple] = await Promise.all([sharp(`${DIR}/android/icon-512.png`).metadata(), sharp('mobile/assets/images/icon.png').metadata()])
  assert.deepEqual([play.width, play.height, play.hasAlpha], [512, 512, true])
  assert.deepEqual([apple.width, apple.height, apple.hasAlpha], [1024, 1024, false])
})

test('packages with permissions the app does not use stay out of the builds, and are not imported', () => {
  // expo-camera has microphone code: Apple turns down a build that has it and no microphone text.
  const out = (JSON.parse(readFileSync('mobile/package.json', 'utf8')) as { expo: { autolinking: { exclude: string[] } } }).expo.autolinking.exclude
  assert.ok(out.includes('expo-camera'))
  const files = readdirSync('mobile/src', { recursive: true, encoding: 'utf8' }).filter(f => /\.tsx?$/.test(f))
  for (const f of files) {
    const code = readFileSync(`mobile/src/${f}`, 'utf8')
    for (const p of out) assert.ok(!code.includes(`'${p}`), `${f} uses ${p}: take it out of expo.autolinking.exclude in mobile/package.json`)
  }
})
