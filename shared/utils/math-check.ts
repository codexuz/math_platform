/**
 * Checking a student's answer against the right one. The server is the judge; the same code runs in
 * the browser for instant feedback. Numbers accept the ways people in Uzbekistan write them (1,5 and
 * 1.5, 3/2, a mixed number 1 1/2, a unicode minus); expressions are equal when they agree at several
 * random points, so 2(x+1) and 2x+2 are both right.
 */
import { create, all, type MathNode } from 'mathjs'

const math = create(all!, { number: 'number' })
// Our own references first, then the expression language loses everything that could reach
// further than arithmetic (no imports, units, nested evaluation or symbolic tools from input).
const parse = math.parse.bind(math)
const blocked = () => { throw new Error('blocked') }
math.import({ import: blocked, createUnit: blocked, evaluate: blocked, parse: blocked, simplify: blocked, derivative: blocked, resolve: blocked, reviver: blocked }, { override: true })

export type AnswerKey
  = | { kind: 'choice', value: string }
    | { kind: 'choices', value: string[] }
    | { kind: 'number', value: string, tolerance?: number }
    | { kind: 'expression', value: string }
    | { kind: 'order', value: string[] }
    | { kind: 'text', value: string, alts?: string[], typos?: number, exact?: boolean }
    /** Written work: how long, and what a good answer has (for whoever marks it; never sent to learners). */
    | { kind: 'essay', min?: number, max?: number, rubric?: string }
    | { kind: 'parts', value: Record<string, AnswerKey> }

export type Given = string | string[] | Record<string, string | string[]>

/** The longest a formula may be. */
const MAX_LEN = 200
const FUNCTIONS = new Set(['sqrt', 'abs', 'sin', 'cos', 'tan', 'log', 'ln', 'exp', 'cbrt'])
const CONSTANTS = new Set(['pi', 'e'])

/** Typing habits and pasted symbols, turned into what the parser reads. */
export function normalizeMath(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/[−–—]/g, '-')
    .replace(/[×·⋅]/g, '*')
    .replace(/[÷:]/g, '/')
    .replace(/√\s*(\d+(?:[.,]\d+)?|[a-z])/gi, 'sqrt($1)')
    .replace(/√/g, 'sqrt')
    .replace(/π/g, 'pi')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\bln\(/g, 'log(')
    .replace(/\s+/g, ' ')
    .trim()
}

/** A number from what a student typed, or null. "x = 4" counts as 4. */
export function parseNumber(input: string): number | null {
  if (typeof input !== 'string' || input.length > MAX_LEN) return null
  let s = normalizeMath(input).replace(/^[a-z]\s*=\s*/i, '')
  if (!s) return null
  // A mixed number: 1 1/2, -2 3/4
  const mixed = s.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/)
  if (mixed) {
    const [, sign, whole, num, den] = mixed
    if (Number(den) === 0) return null
    const v = Number(whole) + Number(num) / Number(den)
    return sign ? -v : v
  }
  s = s.replace(/\s/g, '')
  if (/^-?\d+(\.\d+)?$/.test(s) || /^-?\.\d+$/.test(s)) return Number(s)
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/)
  if (frac) return Number(frac[2]) === 0 ? null : Number(frac[1]) / Number(frac[2])
  // Anything else that is a plain constant expression (sqrt(2), 2pi, 3^2) is evaluated safely.
  const tree = safeTree(s)
  if (!tree || symbolsOf(tree).length) return null
  const v = evalAt(tree, {})
  return v === null ? null : v
}

export function sameNumber(a: number, b: number, tolerance?: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false
  const tol = tolerance ?? 1e-9 * Math.max(1, Math.abs(b))
  return Math.abs(a - b) <= tol
}

/** The parse tree of an expression made only of numbers, letters, + - * / ^, brackets and known functions. */
function safeTree(input: string): MathNode | null {
  const s = normalizeMath(input)
  if (!s || s.length > MAX_LEN || !/^[0-9a-z+\-*/^().\s]+$/i.test(s)) return null
  let tree: MathNode
  try {
    tree = parse(s)
  } catch {
    return null
  }
  let ok = true
  tree.traverse((node: MathNode) => {
    const n = node as unknown as { name: string, fn?: { type: string, name: string } }
    switch (node.type) {
      case 'ConstantNode':
      case 'OperatorNode':
      case 'ParenthesisNode':
        break
      case 'SymbolNode':
        if (!(n.name.length === 1 || CONSTANTS.has(n.name) || FUNCTIONS.has(n.name))) ok = false
        break
      case 'FunctionNode':
        if (n.fn?.type !== 'SymbolNode' || !FUNCTIONS.has(n.fn.name)) ok = false
        break
      default:
        ok = false
    }
  })
  return ok ? tree : null
}

function symbolsOf(tree: MathNode): string[] {
  const names = new Set<string>()
  tree.traverse((node: MathNode, path: string, parent: MathNode | null) => {
    if (node.type !== 'SymbolNode') return
    const name = (node as unknown as { name: string }).name
    if (parent?.type === 'FunctionNode' && path === 'fn') return
    if (!CONSTANTS.has(name)) names.add(name)
  })
  return [...names].sort()
}

function evalAt(tree: MathNode, scope: Record<string, number>): number | null {
  try {
    const v = tree.compile().evaluate({ ...scope })
    return typeof v === 'number' && Number.isFinite(v) ? v : null
  } catch {
    return null
  }
}

/** Two expressions are the same when they agree wherever both are defined, at many random points. */
export function sameExpression(given: string, expected: string): boolean {
  const g = safeTree(given)
  const e = safeTree(expected)
  if (!g || !e) return false
  const vars = [...new Set([...symbolsOf(g), ...symbolsOf(e)])]
  // A letter the right answer does not use means a different expression (y+1 against x+1).
  const ev = new Set(symbolsOf(e))
  if (symbolsOf(g).some(v => !ev.has(v))) return false
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed / 2147483647) * 6 - 3
  }
  let agreed = 0
  for (let i = 0; i < 40 && agreed < 8; i++) {
    const scope = Object.fromEntries(vars.map(v => [v, Math.round(rand() * 1000) / 1000 + 0.137]))
    const a = evalAt(g, scope)
    const b = evalAt(e, scope)
    if (a === null && b === null) continue
    if (a === null || b === null) return false
    if (Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(b))) return false
    agreed++
  }
  return agreed >= 3
}

const norm = (s: unknown) => String(s ?? '').trim().toUpperCase()

/** How many letters must change to make one text the other (a letter too many, missing, wrong, or two swapped). */
export function editDistance(a: string, b: string): number {
  const x = [...a]
  const y = [...b]
  const d = Array.from({ length: x.length + 1 }, (_, i) => Array.from({ length: y.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)))
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (x[i - 1] === y[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1)
    }
  }
  return d[x.length]![y.length]!
}

/** Words and Roman numerals: case (unless `exact`), spaces, a last full stop and the apostrophes of Uzbek Latin do not matter; `typos` letters may be wrong. */
export function sameText(given: string, expected: string, o: { typos?: number, exact?: boolean } = {}): boolean {
  const clean = (v: string) => {
    const s = v.normalize('NFKC').replace(/[ʻʼ‘’`']/g, '\'').replace(/\s+/g, ' ').trim().replace(/(\p{L})[.!]$/u, '$1')
    return o.exact ? s : s.toLowerCase()
  }
  const [a, b] = [clean(given), clean(expected)]
  if (!a) return false
  // In a short word another letter is another word.
  const slips = Math.min(o.typos ?? 0, Math.floor([...b].length / 4))
  return a === b || (slips > 0 && Math.abs(a.length - b.length) <= slips && editDistance(a, b) <= slips)
}

/** Is the given answer right? Parts are marked one by one with markParts. */
export function checkAnswer(key: AnswerKey, given: Given | null | undefined): boolean {
  if (given === null || given === undefined) return false
  switch (key.kind) {
    case 'choice':
      return typeof given === 'string' && norm(given) === norm(key.value)
    case 'choices': {
      if (!Array.isArray(given)) return false
      const a = [...new Set(given.map(norm))].sort()
      const b = [...new Set(key.value.map(norm))].sort()
      return a.length === b.length && a.every((x, i) => x === b[i])
    }
    case 'order':
      return Array.isArray(given) && given.length === key.value.length && given.every((x, i) => norm(x) === norm(key.value[i]))
    case 'number': {
      if (typeof given !== 'string') return false
      const a = parseNumber(given)
      const b = parseNumber(key.value)
      return a !== null && b !== null && sameNumber(a, b, key.tolerance)
    }
    case 'expression':
      return typeof given === 'string' && sameExpression(given, key.value)
    case 'text':
      return typeof given === 'string' && [key.value, ...(key.alts ?? [])].some(v => sameText(given, v, key))
    case 'essay':
      return false
    case 'parts': {
      const marks = markParts(key, given)
      return Object.values(marks).every(Boolean)
    }
  }
}

/** Each part of a two-part (a)/(b) answer, marked on its own. */
export function markParts(key: AnswerKey, given: Given): Record<string, boolean> {
  if (key.kind !== 'parts') return {}
  const g = (given && typeof given === 'object' && !Array.isArray(given)) ? given : {}
  return Object.fromEntries(Object.entries(key.value).map(([part, k]) => [part, checkAnswer(k, (g as Record<string, string>)[part])]))
}
