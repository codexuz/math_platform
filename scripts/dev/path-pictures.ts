/**
 * Draws the path's blocks, icons and stars as pictures for the phone app: a phone shows a picture far more
 * cheaply than a drawing, and a long path has hundreds. Writes mobile/assets/img/path and
 * mobile/src/components/map/pictures.ts; run it again after changing a colour in shared/look.ts:
 *
 *   npx tsx scripts/dev/path-pictures.ts
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { PAINT, PAINT_DARK, type Paint } from '../../shared/look'

const DIR = 'mobile/assets/img/path'
const lucide = JSON.parse(await readFile('node_modules/@iconify-json/lucide/icons.json', 'utf8')) as { icons: Record<string, { body: string }>, aliases: Record<string, { parent: string }> }
await rm(DIR, { recursive: true, force: true })
await mkdir(DIR, { recursive: true })

/** Three times the size on screen, for the sharpest phones. */
async function draw(name: string, w: number, h: number, box: string, body: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 3}" height="${h * 3}" viewBox="${box}" stroke-linejoin="round" preserveAspectRatio="none">${body}</svg>`
  await sharp(Buffer.from(svg)).webp({ quality: 92, alphaQuality: 100 }).toFile(`${DIR}/${name}.webp`)
  return `require('../../../assets/img/path/${name}.webp')`
}

// ---------- Blocks: standing, and pressed ----------
const block = (c: Paint, shade: number, sink: number) => `<defs><linearGradient id="g"><stop offset="0.46" stop-color="${c.left}"/><stop offset="0.54" stop-color="${c.right}"/></linearGradient></defs>
<path d="M52 44L95 69L52 94L9 69z" fill="#16112b" stroke="#16112b" stroke-width="12" opacity="${shade}"/>
<path d="M11 36L52 60L93 36V62L52 86L11 62z" fill="url(#g)" stroke="url(#g)" stroke-width="14"/>
<g transform="translate(0 ${sink})"><path d="M52 12L93 36L52 60L11 36z" fill="${c.top}" stroke="${c.top}" stroke-width="14"/><path d="M52 15L87 36L52 57L17 36z" fill="${c.shine}" stroke="${c.shine}" stroke-width="8"/></g>`
const blocks = (paints: Record<string, Paint>, shade: number, end: string) => Promise.all(Object.entries(paints).map(async ([tone, c]) =>
  `  ${tone}: { up: ${await draw(`${tone}${end}`, 104, 104, '0 0 104 104', block(c, shade, 0))}, down: ${await draw(`${tone}-down${end}`, 104, 104, '0 0 104 104', block(c, shade, 7))} },`))

// ---------- Icons, in each colour they are used in, lying on the block ----------
function icon(name: string, color: string, file: string, w: number, h: number, line: string) {
  const { body } = (lucide.icons[name] ?? lucide.icons[lucide.aliases[name]!.parent])!
  return draw(file, w, h, '0 0 24 24', body.replaceAll('stroke-width="2"', `stroke-width="${line}"`).replaceAll('currentColor', color))
}
const ICONS = ['hash', 'plus', 'minus', 'x', 'divide', 'chart-pie', 'arrow-left-right', 'table-2', 'trophy', 'languages', 'message-circle', 'book-open', 'clipboard-check', 'pencil-line', 'headphones', 'lock', 'check']
const icons = await Promise.all(ICONS.map(async (name) => {
  const on = async (key: string, color: string) => `${key}: ${await icon(name, color, `icon-${name}-${key}`, 36, 29, '2.8')}`
  // On grey stands only the lock; a closed review or test keeps its own icon.
  const rest = name === 'lock'
    ? [await on('locked', PAINT.locked.icon), await on('lockedDark', PAINT_DARK.locked!.icon)]
    : name === 'check' ? [] : [await on('checkLocked', PAINT.checkLocked.icon), await on('checkLockedDark', PAINT_DARK.checkLocked!.icon)]
  return `  '${name}': { ${[await on('open', PAINT.play.icon), ...rest].join(', ')} },`
}))
const marks = await Promise.all([['locked', 'lock', '#6b6880'], ['premium', 'crown', '#6b6880'], ['continue', 'play', '#7c3aed'], ['start', 'play', '#7c3aed']].map(async ([says, name, color]) =>
  `  ${says}: ${await icon(name!, color!, `mark-${name}`, 11, 11, '2')},`))

// ---------- A step's stars ----------
const star = (x: number, fill: string, edge: string) => `<path transform="translate(${x} 0)" d="M12 1.8l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.4l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z" fill="${fill}" stroke="${edge}" stroke-width="1.2"/>`
const stars = (empty: string, end: string) => Promise.all([0, 1, 2, 3].map(n => draw(`stars-${n}${end}`, 54, 18, '0 0 72 24', [0, 1, 2].map(i => i < n ? star(i * 24, '#f5b400', '#c98a00') : star(i * 24, empty, empty)).join(''))))

await writeFile('mobile/src/components/map/pictures.ts', `/** Made by scripts/dev/path-pictures.ts; do not edit by hand. */
export const BLOCKS = {
${(await blocks(PAINT, 0.07, '')).join('\n')}
} as const
export const BLOCKS_DARK = {
${(await blocks({ ...PAINT, ...PAINT_DARK }, 0.35, '-dark')).join('\n')}
} as const
export const ICONS = {
${icons.join('\n')}
} as const
export type IconName = keyof typeof ICONS
/** Before what a step says under its name. */
export const MARKS = {
${marks.join('\n')}
} as const
/** By how many are earned. */
export const STARS = [${(await stars('#dcd8e8', '')).join(', ')}] as const
export const STARS_DARK = [${(await stars('#443e5c', '-dark')).join(', ')}] as const
`)
