/**
 * Checks the built files the way a careful reader would:
 *   npx tsx scripts/courses/check.ts
 * The import rules, one right and distinct options, formulas that draw, sums in the solutions that are true.
 */
import { readFileSync } from 'node:fs'
import katex from 'katex'
import { questionProblem } from '../../shared/utils/bank'
import { mockQuestionProblem } from '../../shared/utils/mocks'
import { PLANS, type build } from './build'

const LANGS = ['uz', 'ru', 'en'] as const
let problems = 0
let sums = 0
/** Solutions that do not name the answer in the same words: to be read by eye. */
const missing: string[] = []
const bad = (where: string, what: string) => {
  if (++problems <= 60) console.log(`${where}: ${what}`)
}

/** The value of a plain formula; undefined when it holds a letter or something that is not arithmetic. */
function value(tex: string): number | undefined {
  let s = tex.replace(/\\[,;! ]/g, '').replace(/\{,\}/g, '.').replace(/\\left|\\right/g, '').replace(/\\cdot|\\times/g, '*').replace(/:/g, '/').replace(/\\%/g, '').trim()
  for (let i = 0; i < 6; i++) {
    s = s.replace(/(\d)\s*\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1+($2)/($3))').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/(\d)\s*\\sqrt\{([^{}]*)\}/g, '$1*Math.sqrt($2)').replace(/\\sqrt\{([^{}]*)\}/g, 'Math.sqrt($1)').replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/\^(\d)/g, '**$1')
  }
  s = s.replace(/(\d)\s*\(/g, '$1*(').replace(/\)\s*\(/g, ')*(').replace(/(^|[(*/+-])\s*-\s*(\d+(?:\.\d+)?)\*\*/g, '$1-1*$2**')
  if (!s || !/^[\d\s.+\-*/()]*$/.test(s.replace(/Math\.sqrt/g, ''))) return undefined
  try {
    const v = new Function(`return (${s})`)() as unknown
    return typeof v === 'number' ? v : undefined
  } catch { return undefined }
}
function checkText(where: string, text: string) {
  if (/undefined|NaN|\[object|Infinity|null/.test(text)) bad(where, `a hole in the text: ${text.slice(0, 120)}`)
  if ((text.split('$').length - 1) % 2) bad(where, `an odd number of $: ${text.slice(0, 120)}`)
  text.split('$').forEach((part, i) => {
    if (i % 2 === 0) return
    try {
      katex.renderToString(part, { throwOnError: true, strict: (code: string) => (code === 'unicodeTextInMathMode' ? 'error' : 'ignore') })
    } catch (e) { bad(where, `KaTeX: ${(e as Error).message.slice(0, 140)}`) }
    for (const piece of part.split(/,\\?\s|;|\\qquad|\\quad|\\Rightarrow/)) {
      if (/\\ldots|…|\\approx|\\pm|\\ast|\\to|\?/.test(piece)) continue
      const values = piece.split('=').map(value)
      for (let k = 1; k < values.length; k++) {
        const [a, b] = [values[k - 1], values[k]]
        if (a === undefined || b === undefined) continue
        sums++
        if (Math.abs(a - b) > 1e-6) bad(where, `not equal: ${piece}`)
      }
    }
  })
}

for (const plan of PLANS) {
  const file = JSON.parse(readFileSync(`courses/${plan.file}.json`, 'utf8')) as ReturnType<typeof build>
  if (file.levels.length !== 1) bad(plan.file, 'more than one level')
  const kinds = new Map<string, number>()
  const places = new Map<string, number>()
  const question = (q: unknown, where: string, mock: boolean) => {
    const x = q as { type: string, answer: { kind: string, value: unknown }, content: Record<string, { stem: string, options?: string[], solution: string, figure?: string, items?: string[], left?: string[], right?: string[] }> }
    kinds.set(x.type, (kinds.get(x.type) ?? 0) + 1)
    const problem = questionProblem(x.type as never, x.content as never, x.answer as never) ?? (mock ? mockQuestionProblem(x.type) : null)
    if (problem) bad(where, `the import refuses it: ${JSON.stringify(problem)}`)
    if (x.type === 'single') places.set(String(x.answer.value), (places.get(String(x.answer.value)) ?? 0) + 1)
    for (const lang of LANGS) {
      const c = x.content[lang]!
      const at = `${where} ${lang}`
      for (const t of [c.stem, c.solution, ...(c.options ?? []), ...(c.items ?? []), ...(c.left ?? []), ...(c.right ?? [])]) checkText(at, t)
      // The solution must end up at the answer that counts as right.
      const flat = (t: string) => t.replace(/[$\s]|\\,/g, '').replace(/\{,\}/g, '.')
      const wanted = x.type === 'number' ? [String(x.answer.value)] : x.type === 'single' && c.options ? [c.options['ABCDEF'.indexOf(String(x.answer.value))]!] : x.type === 'blanks' ? Object.values(x.answer.value as Record<string, { value: string }>).map(v => v.value) : []
      for (const w of wanted) if (!flat(c.solution).toLowerCase().includes(flat(w).replace(/^(-?[\d.]+(\\pi)?).*$/s, '$1').toLowerCase())) missing.push(`${at}: ${w} | ${c.stem.slice(0, 90)} | ${c.solution.slice(0, 140)}`)
      if (!c.stem.trim() || !c.solution?.trim()) bad(at, 'no text')
      if (c.options && new Set(c.options).size !== c.options.length) bad(at, `two options are the same: ${c.options.join(' | ')}`)
      if (c.figure && /undefined|NaN|<image|href=/.test(c.figure)) bad(at, 'a broken drawing')
      if (lang !== 'ru' && /[а-яё]/i.test([c.stem, c.solution, ...(c.options ?? [])].join(' '))) bad(at, `Cyrillic letters: ${c.stem.slice(0, 80)}`)
      if (lang === 'ru' && /[a-z]{4,}/i.test([c.stem, c.solution].join(' ').replace(/\$[^$]*\$|\*\*[^*]*\*\*|\{\{\d\}\}|[A-Z]+/g, ''))) bad(at, `Latin words: ${c.stem.slice(0, 80)}`)
    }
  }
  for (const level of file.levels) {
    for (const unit of level.units) {
      for (const step of unit.steps) {
        const where = `${plan.file} / ${level.title.en} / ${unit.title.en} / ${step.title.en}`
        for (const b of step.blocks) for (const lang of LANGS) checkText(`${where} text ${lang}`, (b.body as Record<string, string>)[lang]!)
        for (const e of step.exercises) e.questions.forEach((q, i) => question(q, `${where} #${i + 1}`, false))
        const test: unknown[] = 'testQuestions' in step ? step.testQuestions as unknown[] : []
        test.forEach((q, i) => question(q, `${where} #${i + 1}`, false))
      }
    }
    for (const m of level.mocks) m.questions.forEach((q, i) => question(q, `${plan.file} / ${level.title.en} / ${m.title.en} #${i + 1}`, true))
  }
  console.log(plan.file, Object.fromEntries(kinds), 'right answers at', Object.fromEntries([...places].sort()))
}
if (process.argv.includes('--missing')) console.log(missing.join('\n'))
console.log(`${missing.length} solutions name the answer in other words (--missing lists them)`)
console.log(`${sums} sums checked, ${problems} problems`)
if (problems) process.exit(1)
