/**
 * The pictures for Google Play and the App Store, from plain screens of the app.
 *
 *   npx tsx scripts/dev/store-pictures.ts
 *
 * Reads mobile/store/screens/<ios|android>/<uz|ru|en>/<name>.webp (or .png, .jpg: a screenshot from a phone
 * works too, for an iPhone with its own status bar name it <name>.phone.png) and writes mobile/store/ios,
 * mobile/store/android and the icons. Needs Playwright with Chromium.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import sharp from 'sharp'

const STORE = 'mobile/store'
const ART = 'mobile/assets/img'
const LANGS = ['uz', 'ru', 'en'] as const
type Lang = typeof LANGS[number]

/** In the order they are shown. `on` stands on the phone: a pose of Böta, or a block of the path with its sign. */
const SHOTS: { name: string, paint: [string, string], on: string, title: Record<Lang, string> }[] = [
  { name: 'path', paint: ['#7c3aed', '#5b21b6'], on: 'mascot-wave', title: { uz: 'Har kuni\nbir qadam', ru: 'Каждый день\nшаг вперёд', en: 'One step\nevery day' } },
  { name: 'question', paint: ['#0b8a55', '#06663e'], on: 'done/check', title: { uz: 'Javob to‘g‘rimi?\nDarrov bilasiz', ru: 'Верно или нет?\nВидно сразу', en: 'Right or not?\nSee at once' } },
  { name: 'mock', paint: ['#2563eb', '#1e40af'], on: 'check/clipboard-check', title: { uz: 'Vaqtli\nsinov testlari', ru: 'Пробные тесты\nна время', en: 'Timed\npractice tests' } },
  { name: 'words', paint: ['#be185d', '#9d174d'], on: 'mascot-read', title: { uz: 'So‘zlar rasm\nva tarjima bilan', ru: 'Слова\nс картинками', en: 'Words with\npictures' } },
  { name: 'game', paint: ['#c2410c', '#9a3412'], on: 'mascot-cheer', title: { uz: 'Tez hisob\no‘yini', ru: 'Игра на\nбыстрый счёт', en: 'A quick\nmaths game' } },
  { name: 'ranking', paint: ['#5b21b6', '#3b1180'], on: 'mascot-trophy', title: { uz: 'Haftalik\nreyting', ru: 'Рейтинг\nнедели', en: 'Weekly\nleaderboard' } },
  { name: 'missions', paint: ['#0f766e', '#115e59'], on: 'mascot-fire', title: { uz: 'Vazifalar va\nkunlik seriya', ru: 'Задания и\nсерия дней', en: 'Daily tasks\nand streaks' } }
]

const TAGLINE: Record<Lang, [string, string]> = {
  uz: ['Matematika va tillar', 'Darslar, mashqlar va testlar'],
  ru: ['Математика и языки', 'Уроки, упражнения и тесты'],
  en: ['Maths and languages', 'Lessons, practice and tests']
}

const data = (file: string, type: string) => `data:${type};base64,${readFileSync(file).toString('base64')}`
const art = (name: string) => data(join(ART, `${name}.webp`), 'image/webp')
const FONT = 'mobile/node_modules/@expo-google-fonts/onest'
const face = (weight: number, name: string) => `@font-face{font-family:Onest;font-weight:${weight};src:url(${data(`${FONT}/${name}/Onest_${name}.ttf`, 'font/ttf')})}`
const BASE = `${face(800, '800ExtraBold')}${face(600, '600SemiBold')}*{box-sizing:border-box;margin:0}body{font-family:Onest;-webkit-font-smoothing:antialiased}`

/** A block of the path with a sign on its top. */
const block = (kind: string, sign: string | null, size: number, style: string, mark = '') =>
  `<div style="position:absolute;width:${size}px;height:${size}px;${style}"${mark}><img src="${art(`path/${kind}`)}" style="width:100%">${sign ? `<img src="${art(`path/icon-${sign}-open`)}" style="position:absolute;left:30%;top:12%;width:40%">` : ''}</div>`

function screen(device: string, lang: Lang, name: string) {
  for (const [ext, type] of [['phone.png', 'image/png'], ['webp', 'image/webp'], ['png', 'image/png'], ['jpg', 'image/jpeg']] as const) {
    const file = join(STORE, 'screens', device, lang, `${name}.${ext}`)
    if (existsSync(file)) return { src: data(file, type), bar: ext !== 'phone.png' }
  }
  throw new Error(`No screen ${device}/${lang}/${name}`)
}

/** An iPhone's status bar, in points. */
const STATUS = `<svg viewBox="0 0 440 62" style="position:absolute;inset:0 0 auto;width:100%">
<text x="70" y="40" text-anchor="middle" font-family="Onest" font-weight="600" font-size="17" fill="#16112b">9:41</text>
<g fill="#16112b"><rect x="334" y="33" width="3.2" height="5" rx="1"/><rect x="339" y="30.5" width="3.2" height="7.5" rx="1"/><rect x="344" y="28" width="3.2" height="10" rx="1"/><rect x="349" y="25.5" width="3.2" height="12.5" rx="1"/>
<path d="M366.500 28.200c2.600 0 5 1 6.800 2.700l1.400-1.500a11.900 11.900 0 0 0-16.400 0l1.400 1.500a9.900 9.900 0 0 1 6.800-2.700zm0 3.800c1.600 0 3 .6 4.100 1.600l1.400-1.500a7.900 7.900 0 0 0-11 0l1.400 1.500c1.100-1 2.500-1.600 4.100-1.600zm0 3.600c-.8 0-1.500.3-2 .8l2 2.100 2-2.100c-.5-.5-1.200-.8-2-.8z"/>
<rect x="381" y="26" width="24" height="12" rx="3.800" fill="none" stroke="#16112b" stroke-opacity=".4"/><rect x="383" y="28" width="20" height="8" rx="2.200"/><path d="M406.500 30v4c.9-.3 1.500-1.100 1.500-2s-.6-1.700-1.500-2z" opacity=".5"/></g>
<rect x="157" y="11" width="126" height="37" rx="18.500" fill="#000"/></svg>
<div style="position:absolute;bottom:.85%;left:33%;width:34%;height:.52%;border-radius:99px;background:#16112b"></div>`

/** One picture. Blocks sit on the seams, so that the path goes on from each picture to the next. */
function picture(device: 'ios' | 'android', lang: Lang, i: number) {
  const s = SHOTS[i]!
  const ios = device === 'ios'
  const [w, h] = ios ? [1320, 2868] : [1080, 1920]
  const u = w / 1320
  const shot = screen(device, lang, s.name)
  const box = ios ? { w: 990, top: 604, ratio: 956 / 440 } : { w: 706, top: 316, ratio: 2400 / 1080 }
  const left = (w - box.w) / 2
  const seam = (n: number) => (ios ? [1180, 2030, 1420, 2250, 1000, 1880][n]! : [820, 1390, 900, 1500, 760, 1330][n]!)
  const size = ios ? 330 : 330
  const kinds = ['done', 'check', 'done', 'check', 'done', 'check']
  const signs = ['plus', 'x', 'book-open', 'divide', 'headphones', 'trophy']
  const at = (n: number, x: number) => block(kinds[n]!, signs[n]!, size, `left:${x - size / 2}px;top:${seam(n)}px`)
  const [kind, sign] = s.on.split('/')
  const stand = ios ? 350 : 214
  const on = sign
    ? block(kind!, sign, stand * 0.92, `right:${left + 40 * u}px;top:${box.top - stand * 0.72}px`, ' id="on"')
    : `<img id="on" src="${art(s.on)}" style="position:absolute;right:${left + 24 * u}px;top:${box.top - stand + 14 * u}px;height:${stand}px">`
  const phone = ios
    ? `<div style="position:absolute;left:${left - 26}px;top:${box.top}px;width:${box.w + 52}px;padding:26px;border-radius:176px;background:#0c0a14;box-shadow:0 0 0 5px #8f8a9c,0 0 0 9px #3a3547,0 50px 90px -20px rgba(10,4,30,.5)"><div style="position:relative;border-radius:150px;overflow:hidden;height:${box.w * box.ratio}px;background:#fff"><img src="${shot.src}" style="width:100%;display:block">${shot.bar ? STATUS : ''}</div></div>`
    : `<div style="position:absolute;left:${left}px;top:${box.top}px;width:${box.w}px;height:${box.w * box.ratio}px;border-radius:44px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -16px rgba(10,4,30,.5)"><img src="${shot.src}" style="width:100%;display:block"></div>`
  return { w, h, html: `<style>${BASE}</style><div style="position:relative;width:${w}px;height:${h}px;overflow:hidden;background:linear-gradient(${s.paint[0]},${s.paint[1]})">
${i > 0 ? at(i - 1, 0) : ''}${i < SHOTS.length - 1 ? at(i, w) : ''}
<h1 style="position:absolute;left:${ios ? 100 : 76}px;bottom:${h - box.top + (ios ? 70 : 44)}px;font-weight:800;font-size:${ios ? 150 : 100}px;line-height:1.1;letter-spacing:-.02em;color:#fff;white-space:pre">${s.title[lang]}</h1>
${phone}${on}</div>` }
}

/** Google Play's banner. Its edges can be cut and a play button can cover the middle, so the words keep away from both. */
const feature = (lang: Lang) => `<style>${BASE}</style><div style="position:relative;width:1024px;height:500px;overflow:hidden;background:linear-gradient(120deg,#8b3dff,#5b21b6)">
${block('done', 'plus', 190, 'left:560px;top:330px')}${block('done', 'x', 190, 'left:668px;top:262px')}${block('done', 'book-open', 190, 'left:776px;top:194px')}${block('check', 'trophy', 190, 'left:884px;top:126px')}
<img src="${art('mascot-flag')}" style="position:absolute;left:640px;top:20px;height:292px">
<div style="position:absolute;left:64px;top:0;height:100%;display:flex;flex-direction:column;justify-content:center;color:#fff"><div style="font-weight:800;font-size:92px;letter-spacing:-.03em;line-height:1.05">Bötaloğim</div><div style="font-weight:800;font-size:38px;margin-top:20px;letter-spacing:-.01em">${TAGLINE[lang][0]}</div><div style="font-weight:600;font-size:27px;margin-top:8px;color:#e9dcff">${TAGLINE[lang][1]}</div></div></div>`

const only = process.argv.slice(2)
// Not a dependency of the site.
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch()
try {
  const jobs: { file: string, w: number, h: number, html: string }[] = []
  for (const lang of LANGS) {
    for (const device of ['ios', 'android'] as const) SHOTS.forEach((s, i) => jobs.push({ file: `${device}/${lang}/${i + 1}-${s.name}.jpg`, ...picture(device, lang, i) }))
    jobs.push({ file: `android/${lang}/feature-graphic.png`, w: 1024, h: 500, html: feature(lang) })
  }
  const list = jobs.filter(j => !only.length || only.some(o => j.file.includes(o)))
  await Promise.all([0, 1, 2].map(async (k) => {
    const page = await browser.newPage()
    for (const job of list.filter((_, n) => n % 3 === k)) {
      await page.setViewportSize({ width: job.w, height: job.h })
      await page.setContent(job.html)
      await page.evaluate('document.fonts.ready')
      // The headline is as large as fits beside whoever stands on the phone.
      await page.evaluate(`(() => { const h = document.querySelector('h1'), on = document.querySelector('#on'); if (!h) return; let n = parseFloat(h.style.fontSize); while (n > 40 && h.getBoundingClientRect().right > on.getBoundingClientRect().left - ${job.w * 0.012}) h.style.fontSize = --n + 'px' })()`)
      const out = join(STORE, job.file)
      mkdirSync(join(out, '..'), { recursive: true })
      const picture = sharp(await page.screenshot()).flatten({ background: '#ffffff' })
      await (out.endsWith('.png') ? picture.png({ compressionLevel: 9 }) : picture.jpeg({ quality: 88, chromaSubsampling: '4:4:4' })).toFile(out)
    }
  }))
} finally {
  await browser.close()
}
// The App Store takes its icon from the build; Google Play wants one of its own: 512 px, with an alpha channel.
await sharp('mobile/assets/images/icon.png').resize(512, 512).ensureAlpha().png().toFile(`${STORE}/android/icon-512.png`)
await sharp('mobile/assets/images/icon.png').removeAlpha().png().toFile(`${STORE}/ios/icon-1024.png`)
