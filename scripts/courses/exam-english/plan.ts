/**
 * Reads the outline of the exam course. One line is one thing; what stands first says what it is:
 *   r id | uz | ru | en        a rule, shown in the solution of every question that names it
 *   == picture | uz | ru | en  a unit          # uz | ru | en   a lesson          test   its unit test
 *   mock minutes | uz | ru | en
 *   uz / ru / en …             a line of the lecture
 *   G name: a, b, c            a group of the sorting game
 *   ? sentence with ____ | right | wrong / wrong | rule
 *   % right sentence | wrong / wrong | rule
 *   @ what is said or described | right | wrong / wrong | rule
 *   ~ a sentence to put in order | uz | ru
 *   n notice || question | right | wrong / wrong | "words of the notice" rule
 *   text title, p paragraph    a text, with (1), (2) … for gaps; then about it:
 *   g right | wrong / wrong | rule                     the next gap
 *   q question | right | wrong / … | "words" rule      t statement | T or F | "words" rule
 *   names A / B / C, m question | name | "words" rule  who says it
 */
import type { L } from '../kit'
import G1 from './grammar-1'
import G2 from './grammar-2'
import MOCKS from './mocks'
import READING from './reading'

export interface Text { title: string, passage: string, names: string[] }
export interface Item { kind: '?' | '%' | '@' | '~' | 'n' | 'g' | 'q' | 't' | 'm', ask: string, right: string, wrong: string[], quote: string, rule: string, meaning?: L, text?: Text, /** Which gap of its text. */ gap?: number }
export interface Lesson { title: L, lecture: L, groups: { name: string, items: string[] }[], items: Item[] }
export interface Unit { title: L, picture: string, lessons: Lesson[], test: Item[] }
export interface Mock { title: L, minutes: number, items: Item[] }

export const RULES = new Map<string, L>()
export const units: Unit[] = []
export const mocks: Mock[] = []

const cells = (s: string) => s.split('|').map(x => x.trim())
const three = ([uz, ru, en]: string[], line: string): L => {
  if (!uz || !ru || !en) throw new Error(`Three languages are needed: ${line}`)
  return { uz, ru, en }
}

function read(source: string) {
  let lesson: Lesson | undefined
  let items: Item[] = []
  let text: Text | undefined
  let gap = 0
  for (const line of source.split('\n')) {
    const at = line.indexOf(' ')
    const kind = at < 0 ? line : line.slice(0, at)
    const rest = at < 0 ? '' : line.slice(at + 1).trim()
    const c = cells(rest)
    const last = /^(?:"(.+)")?\s*([\w-]+)?$/.exec(c.at(-1) ?? '')
    const add = (item: Partial<Item> & { ask: string, right: string }) => {
      if (!last?.[2] || !RULES.has(last[2])) throw new Error(`No such rule: ${line}`)
      items.push({ kind: kind as Item['kind'], wrong: [], quote: last[1] ?? '', rule: last[2], ...item })
    }
    const others = (s?: string) => (s ?? '').split(' / ').map(x => x.trim())
    if (!line.trim()) continue
    else if (kind === 'r') RULES.set(c[0]!, three(c.slice(1), line))
    else if (kind === '==') units.push({ picture: c[0]!, title: three(c.slice(1), line), lessons: [], test: [] })
    else if (kind === '#') {
      lesson = { title: three(c, line), lecture: { uz: '', ru: '', en: '' }, groups: [], items: [] }
      units.at(-1)!.lessons.push(lesson)
      items = lesson.items
      text = undefined
    } else if (kind === 'test') {
      items = units.at(-1)!.test
      text = undefined
    } else if (kind === 'mock') {
      mocks.push({ minutes: Number(c[0]), title: three(c.slice(1), line), items: items = [] })
      text = undefined
    } else if (kind === 'uz' || kind === 'ru' || kind === 'en') lesson!.lecture[kind] += `${lesson!.lecture[kind] ? '\n\n' : ''}${rest}`
    else if (kind === 'G') {
      const cut = rest.lastIndexOf(': ')
      lesson!.groups.push({ name: rest.slice(0, cut), items: rest.slice(cut + 2).split(', ') })
    } else if (kind === '~') items.push({ kind, ask: '', right: c[0]!, wrong: [], quote: '', rule: '', meaning: { uz: c[1]!, ru: c[2]!, en: c[1]! } })
    else if (kind === 'text') {
      text = { title: rest, passage: '', names: [] }
      gap = 0
    } else if (kind === 'p') text!.passage += `${text!.passage ? '\n\n' : ''}${rest}`
    else if (kind === 'names') text!.names = others(rest)
    else if (kind === '?' || kind === '@') add({ ask: c[0]!, right: c[1]!, wrong: others(c[2]) })
    else if (kind === '%') add({ ask: '', right: c[0]!, wrong: others(c[1]) })
    else if (kind === 'n') {
      const [notice, q] = rest.split('||')
      const d = cells(q!)
      add({ ask: d[0]!, right: d[1]!, wrong: others(d[2]), text: { title: '', passage: notice!.trim(), names: [] } })
    } else if (kind === 'g') add({ ask: '', right: c[0]!, wrong: others(c[1]), text, gap: ++gap })
    else if (kind === 'q') add({ ask: c[0]!, right: c[1]!, wrong: others(c[2]), text })
    else if (kind === 't') add({ ask: c[0]!, right: c[1]!, text })
    else if (kind === 'm') add({ ask: c[0]!, right: c[1]!, wrong: text!.names.filter(x => x !== c[1]), text })
    // Anything else goes on with the paragraph above, on a line of its own.
    else if (text && !text.names.length) text.passage += `\n${line}`
    else throw new Error(`What is this? ${line}`)
  }
}
for (const source of [G1, G2, READING, MOCKS]) read(source)
