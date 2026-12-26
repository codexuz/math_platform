/**
 * Draws the pictures of the numbers and the colours, where the count and the shade have to be exact:
 *   npx tsx scripts/courses/kids/pictures.ts
 * The other pictures of public/img/words were generated with kie.ai and are kept as they are.
 */
import sharp from 'sharp'

const OUT = 'public/img/words'
const INK = '#3b2a5c'
const page = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><rect width="320" height="320" fill="#fff"/>${inner}</svg>`

const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const BALLS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6']
/** The numeral, and as many balls under it, five to a row. */
function numberPicture(n: number) {
  const rows = n > 5 ? [5, n - 5] : [n]
  const balls = rows.flatMap((count, r) => Array.from({ length: count }, (_, i) => {
    const x = 160 + (i - (count - 1) / 2) * 54
    const y = (rows.length > 1 ? 222 : 246) + r * 54
    return `<circle cx="${x}" cy="${y}" r="21" fill="${BALLS[i]}" stroke="${INK}" stroke-width="3"/><circle cx="${x - 7}" cy="${y - 7}" r="5" fill="#fff" opacity=".7"/>`
  })).join('')
  return page(`<text x="160" y="${rows.length > 1 ? 172 : 184}" text-anchor="middle" font-family="Nunito, DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="190" fill="#6d28d9">${n}</text>${balls}`)
}

const COLOURS: Record<string, string> = { 'red': '#e5262b', 'blue': '#2463eb', 'green': '#2ea84a', 'yellow': '#ffd21f', 'colour-orange': '#ff8a1f', 'purple': '#8b3fd9', 'black': '#1b1b20', 'white': '#ffffff', 'brown': '#8a5230', 'pink': '#ff8fbf' }
/** A splash of paint. White shows by its outline. */
const colourPicture = (fill: string) => page(`<g fill="${fill}" stroke="${INK}" stroke-width="6" stroke-linejoin="round">
<path d="M160 44c26-14 44 20 66 24s52-10 58 16-24 38-26 60 34 38 24 64-46 8-64 24-8 52-36 54-28-36-52-42-52 26-72 6 10-44 2-66-40-28-34-54 42-12 60-28 28-46 74-58z"/>
<circle cx="52" cy="66" r="15"/><circle cx="276" cy="262" r="17"/><circle cx="44" cy="272" r="11"/></g>
<path d="M112 116c10-14 26-22 44-24" fill="none" stroke="${fill === '#ffffff' ? '#d8d3e6' : '#fff'}" stroke-width="10" stroke-linecap="round" opacity=".75"/>`)

const save = (key: string, svg: string) => sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(`${OUT}/${key}.webp`)
await Promise.all([
  ...NUMBERS.map((key, i) => save(key, numberPicture(i + 1))),
  ...Object.entries(COLOURS).map(([key, fill]) => save(key, colourPicture(fill)))
])
