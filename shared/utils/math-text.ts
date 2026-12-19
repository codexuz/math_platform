/**
 * Question text, options and solutions are written as text with formulas: $…$ inline and $$…$$ on
 * their own line. This turns them into safe HTML with KaTeX; everything outside the formulas is
 * escaped, so authors cannot inject markup.
 */
import katex from 'katex'

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]!))

function tex(src: string, display: boolean): string {
  try {
    return katex.renderToString(display ? src : `\\displaystyle ${src}`, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false, output: 'html' })
  } catch {
    return `<code>${escapeHtml(src)}</code>`
  }
}

/** A picture inside the text: ![description](/media/…). Only pictures on this site are shown. */
export const TEXT_IMAGE_RE = /!\[([^\]\n]{0,200})\]\((\/(?:media|img)\/[\w./-]{1,200})\)/g
export const hasTextImage = (s: string | null | undefined) => new RegExp(TEXT_IMAGE_RE.source).test(s ?? '')
export const textImage = (alt: string, url: string) => `![${alt.replace(/[\]\n]/g, '')}](${url})`

/** **bold**, line breaks and pictures are the only text formatting. */
function prose(s: string): string {
  let out = ''
  let last = 0
  for (const m of s.matchAll(TEXT_IMAGE_RE)) {
    out += words(s.slice(last, m.index))
    out += `<img src="${escapeHtml(m[2]!)}" alt="${escapeHtml(m[1]!)}" class="mt-img" loading="lazy" decoding="async">`
    last = m.index! + m[0].length
  }
  return out + words(s.slice(last))
}
const words = (s: string) => escapeHtml(s).replace(/\n/g, '<br>')
/** Formulas wait as \uE000n\uE000 (a private-use character) while **bold** is applied, so bold may wrap a formula. */
const SLOT = /\uE000(\d+)\uE000/g

export function renderMathText(input: string | null | undefined): string {
  const src = String(input ?? '').replace(/\uE000/g, '')
  const formulas: string[] = []
  let out = ''
  let i = 0
  while (i < src.length) {
    const display = src.startsWith('$$', i)
    const start = src.indexOf(display ? '$$' : '$', i)
    if (start === -1) {
      out += prose(src.slice(i))
      break
    }
    if (start > i) {
      out += prose(src.slice(i, start))
      i = start
      continue
    }
    const isDisplay = src.startsWith('$$', start)
    const open = isDisplay ? 2 : 1
    const end = src.indexOf(isDisplay ? '$$' : '$', start + open)
    if (end === -1) {
      out += prose(src.slice(start))
      break
    }
    out += `\uE000${formulas.push(tex(src.slice(start + open, end), isDisplay)) - 1}\uE000`
    i = end + open
  }
  return out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(SLOT, (_, k: string) => formulas[Number(k)] ?? '')
}
