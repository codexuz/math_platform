/**
 * The visual text editor (`AdminTextField`) and the stored text speak different languages. The
 * text is what `renderMathText` shows: lines, **bold**, $inline$ and $$display$$ formulas, and
 * ![](/media/…) pictures. The editor holds a document of paragraphs (one per line) whose inline
 * content is text (bold or not), `math` nodes and `image` nodes. These two functions turn one into
 * the other without changing anything the student sees, so text written by hand and text written
 * in the editor stay interchangeable. Pure, covered by tests/rich-text.test.ts.
 */
/** A picture inside the text: ![description](/media/…). Only pictures on this site are shown. */
export const TEXT_IMAGE_RE = /!\[([^\]\n]{0,200})\]\((\/(?:media|img)\/[\w./-]{1,200})\)/g
export const hasTextImage = (s: string | null | undefined) => new RegExp(TEXT_IMAGE_RE.source).test(s ?? '')
export const textImage = (alt: string, url: string) => `![${alt.replace(/[\]\n]/g, '')}](${url})`

export interface RichMark { type: 'bold' }
export type RichInline
  = | { type: 'text', text: string, marks?: RichMark[] }
    | { type: 'math', attrs: { latex: string, display: boolean }, marks?: RichMark[] }
    | { type: 'image', attrs: { src: string, alt: string }, marks?: RichMark[] }
    | { type: 'hardBreak', marks?: RichMark[] }
export interface RichParagraph { type: 'paragraph', content?: RichInline[] }
export interface RichDoc { type: 'doc', content: RichParagraph[] }

/** Formulas and pictures wait in the text as one private-use character each. */
const SLOT = '\uE000'

type Atom = Extract<RichInline, { type: 'math' } | { type: 'image' }>

export function mathTextToDoc(input: string | null | undefined): RichDoc {
  const src = String(input ?? '').replace(/\uE000/g, '')
  const atoms: Atom[] = []
  let flat = ''
  // The same scan as renderMathText: $$…$$ and $…$, an unclosed $ stays text.
  let i = 0
  const prose = (s: string) => {
    let last = 0
    for (const m of s.matchAll(TEXT_IMAGE_RE)) {
      flat += s.slice(last, m.index)
      atoms.push({ type: 'image', attrs: { src: m[2]!, alt: m[1]! } })
      flat += SLOT
      last = m.index! + m[0].length
    }
    flat += s.slice(last)
  }
  while (i < src.length) {
    const start = src.indexOf('$', i)
    if (start === -1) {
      prose(src.slice(i))
      break
    }
    if (start > i) prose(src.slice(i, start))
    const display = src.startsWith('$$', start)
    const open = display ? 2 : 1
    const end = src.indexOf(display ? '$$' : '$', start + open)
    if (end === -1) {
      prose(src.slice(start))
      break
    }
    atoms.push({ type: 'math', attrs: { latex: src.slice(start + open, end), display } })
    flat += SLOT
    i = end + open
  }

  // **bold** as renderMathText applies it: after the formulas are set aside, so it may wrap one.
  const bold = new Array<boolean>(flat.length).fill(false)
  const hidden = new Array<boolean>(flat.length).fill(false)
  for (const m of flat.matchAll(/\*\*([^*]+)\*\*/g)) {
    const s = m.index!
    hidden[s] = hidden[s + 1] = true
    hidden[s + m[0].length - 1] = hidden[s + m[0].length - 2] = true
    for (let k = s + 2; k < s + m[0].length - 2; k++) bold[k] = true
  }

  const doc: RichDoc = { type: 'doc', content: [] }
  let para: RichInline[] = []
  let run = ''
  let runBold = false
  let next = 0
  const flush = () => {
    if (run) para.push(runBold ? { type: 'text', text: run, marks: [{ type: 'bold' }] } : { type: 'text', text: run })
    run = ''
  }
  const close = () => {
    flush()
    doc.content.push(para.length ? { type: 'paragraph', content: para } : { type: 'paragraph' })
    para = []
  }
  for (let k = 0; k < flat.length; k++) {
    if (hidden[k]) continue
    const ch = flat[k]!
    if (ch === '\n') {
      close()
      continue
    }
    if (ch === SLOT) {
      flush()
      const atom = atoms[next++]!
      para.push(bold[k] ? { ...atom, marks: [{ type: 'bold' }] } : atom)
      continue
    }
    if (bold[k] !== runBold) flush()
    runBold = bold[k]!
    run += ch
  }
  close()
  return doc
}

const isBold = (n: RichInline) => !!n.marks?.some(m => m.type === 'bold')

export function docToMathText(doc: RichDoc | null | undefined): string {
  const lines = (doc?.content ?? []).map((p) => {
    let out = ''
    let on = false
    for (const n of p.content ?? []) {
      // A line break inside a paragraph (Shift+Enter) is a new line too; bold cannot span it.
      if (n.type === 'hardBreak') {
        if (on) out += '**'
        on = false
        out += '\n'
        continue
      }
      const b = isBold(n)
      if (b !== on) {
        out += '**'
        on = b
      }
      if (n.type === 'text') out += n.text
      else if (n.type === 'math') out += n.attrs.display ? `$$${n.attrs.latex}$$` : `$${n.attrs.latex}$`
      else out += textImage(n.attrs.alt ?? '', n.attrs.src)
    }
    return on ? `${out}**` : out
  })
  return lines.join('\n')
}

/** A question in one line of plain words, for a list: "…" stands for a formula, a picture or a blank. */
export function gist(input: string | null | undefined): string {
  const words = mathTextToDoc(input).content.map(p => (p.content ?? []).map(n => (n.type === 'text' ? n.text : ' … ')).join('')).join(' ')
  return words.replace(/\{\{\d+\}\}/g, ' … ').replace(/\s+/g, ' ').replace(/ ([.,!?;:])/g, '$1').replace(/…[ …]*…/g, '…').replace(/…\./g, '…').trim()
}
