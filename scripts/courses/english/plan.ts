/**
 * The outline of an English course, written as plain lines, and the words it teaches. build.ts makes lessons,
 * tests and mock tests of it. A line starts with its mark:
 *
 *   == key | uz | ru | en            a unit, with the picture of one of its words
 *   w uz | ru | en : key key         a word lesson, with words the dictionary already has
 *   + group | part | en | ru | uz | sentence en | ru | uz     a new word ("en#key" gives it another key)
 *   - …                              a new word whose picture helps to remember it, but is not enough to ask about
 *   grammar title                    then "uz …", "ru …", "en …": the rule, a line each
 *   group uz ; ru ; en : a, b, c     things to sort (one name when it is the same everywhere)
 *   g sentence ____ | right | wrong / wrong | uz | ru         a gap; "G" is kept for the tests
 *   o sentence | uz | ru             a sentence to put together
 *   talk title                       then "p text | uz | ru" and "q question | answer"
 *   story title                      then "s sentence"; "br" starts a new paragraph
 *   t statement | n                  true, as sentence n of the story says; "f" is false
 *   c question | right | wrong / wrong | n
 *   x key/key                        pictures that also show the other word
 */
import { l, same, type L } from '../kit'
import { WORDS, type KidsWord } from '../kids/words'

export type Line = [text: string, uz: string, ru: string]
export interface Gap { text: string, right: string, wrong: string[], uz: string, ru: string }
export interface Unit {
  title: L
  /** The word whose picture stands by the unit's name. */
  picture: string
  words: { title: L, keys: string[] }[]
  grammar: { title: string, rule: L, groups: { name: L, items: string[] }[], gaps: Gap[], kept: Gap[], order: Line[] }
  talk: { title: string, phrases: Line[], qa: [ask: string, reply: string][] }
  story: { title: string, sentences: string[], breaks: number[], facts: { text: string, true: boolean, at: number }[], asks: { text: string, right: string, wrong: string[], at: number }[] }
  clashes: [string, string][]
}
export interface Course {
  file: string
  seed: number
  title: L
  description: L
  /** Units in a part of the course; a mock test follows each part. */
  perPart: number
  /** The games of the words in each part: typing comes when the learner is ready for it. */
  games: string[][]
  units: Unit[]
}

/** Every word of the kids' dictionary and of the courses here. */
export const DICTIONARY = new Map<string, KidsWord>(WORDS)
export const word = (key: string): KidsWord => {
  const w = DICTIONARY.get(key)
  if (!w) throw new Error(`No word ${key}`)
  return w
}
/** Words whose picture could show many things: a day, a feeling of time. No question is asked by the picture alone. */
export const VAGUE = new Set<string>()
const PARTS: Record<string, string> = { n: 'noun', v: 'verb', a: 'adjective', adv: 'adverb', num: 'number', ph: 'phrase', o: 'other' }
export const slug = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const split = (s: string, by: string) => s.split(by).map(x => x.trim())
export function units(text: string): Unit[] {
  const out: Unit[] = []
  let rule: { uz: string[], ru: string[], en: string[] } = { uz: [], ru: [], en: [] }
  for (const raw of text.trim().split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const at = line.indexOf(' ')
    const mark = at < 0 ? line : line.slice(0, at)
    const rest = at < 0 ? '' : line.slice(at + 1).trim()
    const f = split(rest, '|')
    const need = (n: number) => {
      if (f.length !== n || f.some(x => !x)) throw new Error(`${n} fields wanted: ${line}`)
    }
    if (mark === '==') {
      need(4)
      rule = { uz: [], ru: [], en: [] }
      out.push({
        title: l(f[1]!, f[2]!, f[3]!), picture: f[0]!, words: [], clashes: [],
        grammar: { title: '', rule: l('', '', ''), groups: [], gaps: [], kept: [], order: [] }, talk: { title: '', phrases: [], qa: [] }, story: { title: '', sentences: [], breaks: [], facts: [], asks: [] }
      })
      continue
    }
    const u = out.at(-1)
    if (!u) throw new Error(`No unit yet: ${line}`)
    switch (mark) {
      case 'w': {
        const [names, keys = ''] = split(rest, ':')
        const [uz, ru, en, ...more] = split(names!, '|')
        if (!en || more.length) throw new Error(`A lesson needs three names: ${line}`)
        u.words.push({ title: l(uz!, ru!, en), keys: keys.split(' ').filter(Boolean) })
        break
      }
      case '+':
      case '-': {
        need(8)
        const [form, own] = split(f[2]!, '#')
        const key = own ?? slug(form!)
        if (DICTIONARY.has(key)) throw new Error(`${key} is in the dictionary already`)
        const part = PARTS[f[1]!]
        if (!part) throw new Error(`No part of speech ${f[1]}: ${line}`)
        DICTIONARY.set(key, { key, category: f[0]!, part, emoji: '', image: `/img/words/${key}.webp`, forms: { en: form!, ru: f[3]!, uz: f[4]! }, example: { en: f[5]!, ru: f[6]!, uz: f[7]! }, notes: {} })
        if (mark === '-') VAGUE.add(key)
        u.words.at(-1)!.keys.push(key)
        break
      }
      case 'grammar': u.grammar.title = rest
        break
      case 'uz':
      case 'ru':
      case 'en':
        rule[mark].push(rest)
        u.grammar.rule = l(rule.uz.join('\n'), rule.ru.join('\n'), rule.en.join('\n'))
        break
      case 'group': {
        const i = rest.lastIndexOf(':')
        const names = split(rest.slice(0, i), ';')
        u.grammar.groups.push({ name: names.length === 3 ? l(names[0]!, names[1]!, names[2]!) : same(names[0]!), items: split(rest.slice(i + 1), ',') })
        break
      }
      case 'g':
      case 'G':
        need(5)
        u.grammar[mark === 'g' ? 'gaps' : 'kept'].push({ text: f[0]!, right: f[1]!, wrong: split(f[2]!, '/'), uz: f[3]!, ru: f[4]! })
        break
      case 'o': need(3)
        u.grammar.order.push([f[0]!, f[1]!, f[2]!])
        break
      case 'talk': u.talk.title = rest
        break
      case 'p': need(3)
        u.talk.phrases.push([f[0]!, f[1]!, f[2]!])
        break
      case 'q': need(2)
        u.talk.qa.push([f[0]!, f[1]!])
        break
      case 'story': u.story.title = rest
        break
      case 's': u.story.sentences.push(rest)
        break
      case 'br': u.story.breaks.push(u.story.sentences.length)
        break
      case 't':
      case 'f': need(2)
        u.story.facts.push({ text: f[0]!, true: mark === 't', at: Number(f[1]) })
        break
      case 'c': need(4)
        u.story.asks.push({ text: f[0]!, right: f[1]!, wrong: split(f[2]!, '/'), at: Number(f[3]) })
        break
      case 'x':
        u.clashes.push(...rest.split(' ').map(p => p.split('/') as [string, string]))
        break
      default: throw new Error(`No mark ${mark}: ${line}`)
    }
  }
  return out
}
