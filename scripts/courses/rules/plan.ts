/**
 * The outline of a grammar-first English course (A2 to B1+), written as plain lines, and the words it teaches.
 * A unit has two rules, two short word lessons and a text that uses them. A line starts with its mark:
 *
 *   == key | uz | ru | en            a unit, with a picture the word dictionary already has
 *   w uz | ru | en                   a word lesson; its words follow
 *   + part | en | ru | uz | sentence en | ru | uz | hint uz | hint ru
 *                                    a word without a picture, and what helps to remember it ("en#key" gives another key)
 *   rule title                       a rule; its lines follow
 *   pic uz | ru | en                 the picture in the mind that the rule hangs on
 *   uz / ru / en …                   a step of the rule, a line each
 *   ex sentence | uz | ru            an example
 *   no wrong | right | uz | ru | en  a mistake people often make, and why
 *   group uz ; ru ; en : a, b, c     things to sort (one name when it is the same everywhere)
 *   g sentence ____ | right | wrong / wrong | uz | ru         a gap; "G" is kept for the tests
 *   o sentence | uz | ru             a sentence to put together
 *   story, s, br, t, f, c            as in ../english/plan.ts
 *   x key/key                        words with nearly the same meaning, never offered against each other
 */
import type { Line, Gap, Unit as Told } from '../english/plan'
import { DICTIONARY, slug, VAGUE } from '../english/plan'
import type { KidsWord } from '../kids/words'
import { l, same, type L } from '../kit'

export interface Rule {
  title: string
  picture: L
  steps: L[]
  examples: Line[]
  mistakes: { wrong: string, right: string, why: L }[]
  groups: { name: L, items: string[] }[]
  gaps: Gap[]
  kept: Gap[]
  order: Line[]
}
export interface Unit {
  title: L
  /** The word whose picture stands by the unit's name. */
  picture: string
  words: { title: L, keys: string[] }[]
  rules: Rule[]
  story: Told['story']
  clashes: [string, string][]
}
export interface Course {
  file: string
  seed: number
  title: L
  description: L
  /** Units in a part of the course; a mock test follows each part. */
  perPart: number
  units: Unit[]
}
/** A word of these courses: no picture, and a hint in Uzbek and Russian. */
export type RuleWord = Omit<KidsWord, 'image' | 'notes'> & { image: string | null, notes: { en?: { hint: { uz: string, ru: string } } } }

const PARTS: Record<string, string> = { n: 'noun', v: 'verb', a: 'adjective', adv: 'adverb', ph: 'phrase', o: 'other' }
const split = (s: string, by: string) => s.split(by).map(x => x.trim())

export function units(text: string): Unit[] {
  const out: Unit[] = []
  let steps: { uz: string[], ru: string[], en: string[] } = { uz: [], ru: [], en: [] }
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
      out.push({ title: l(f[1]!, f[2]!, f[3]!), picture: f[0]!, words: [], rules: [], clashes: [], story: { title: '', sentences: [], breaks: [], facts: [], asks: [] } })
      continue
    }
    const u = out.at(-1)
    if (!u) throw new Error(`No unit yet: ${line}`)
    const { story } = u
    if (mark === 'rule') {
      steps = { uz: [], ru: [], en: [] }
      u.rules.push({ title: rest, picture: l('', '', ''), steps: [], examples: [], mistakes: [], groups: [], gaps: [], kept: [], order: [] })
      continue
    }
    const rule = u.rules.at(-1)
    const ofRule = () => {
      if (!rule) throw new Error(`No rule yet: ${line}`)
      return rule
    }
    switch (mark) {
      case 'w': need(3)
        u.words.push({ title: l(f[0]!, f[1]!, f[2]!), keys: [] })
        break
      case '+': {
        need(9)
        const [form, own] = split(f[1]!, '#')
        const key = own ?? slug(form!)
        if (DICTIONARY.has(key)) throw new Error(`${key} is in the dictionary already`)
        const part = PARTS[f[0]!]
        if (!part) throw new Error(`No part of speech ${f[0]}: ${line}`)
        const w: RuleWord = { key, category: 'other', part, emoji: '', image: null, forms: { en: form!, ru: f[2]!, uz: f[3]! }, example: { en: f[4]!, ru: f[5]!, uz: f[6]! }, notes: { en: { hint: { uz: f[7]!, ru: f[8]! } } } }
        DICTIONARY.set(key, w as unknown as KidsWord)
        // Nothing is asked by a picture that is not there.
        VAGUE.add(key)
        u.words.at(-1)!.keys.push(key)
        break
      }
      case 'pic': need(3)
        ofRule().picture = l(f[0]!, f[1]!, f[2]!)
        break
      case 'uz':
      case 'ru':
      case 'en':
        steps[mark].push(rest)
        ofRule().steps = steps.uz.map((s, i) => l(s, steps.ru[i] ?? '', steps.en[i] ?? ''))
        break
      case 'ex': need(3)
        ofRule().examples.push([f[0]!, f[1]!, f[2]!])
        break
      case 'no': need(5)
        ofRule().mistakes.push({ wrong: f[0]!, right: f[1]!, why: l(f[2]!, f[3]!, f[4]!) })
        break
      case 'group': {
        const i = rest.lastIndexOf(':')
        const names = split(rest.slice(0, i), ';')
        ofRule().groups.push({ name: names.length === 3 ? l(names[0]!, names[1]!, names[2]!) : same(names[0]!), items: split(rest.slice(i + 1), ',') })
        break
      }
      case 'g':
      case 'G': need(5)
        ofRule()[mark === 'g' ? 'gaps' : 'kept'].push({ text: f[0]!, right: f[1]!, wrong: split(f[2]!, '/'), uz: f[3]!, ru: f[4]! })
        break
      case 'o': need(3)
        ofRule().order.push([f[0]!, f[1]!, f[2]!])
        break
      case 'story': story.title = rest
        break
      case 's': story.sentences.push(rest)
        break
      case 'br': story.breaks.push(story.sentences.length)
        break
      case 't':
      case 'f': need(2)
        story.facts.push({ text: f[0]!, true: mark === 't', at: Number(f[1]) })
        break
      case 'c': need(4)
        story.asks.push({ text: f[0]!, right: f[1]!, wrong: split(f[2]!, '/'), at: Number(f[3]) })
        break
      case 'x':
        u.clashes.push(...rest.split(' ').map(p => p.split('/') as [string, string]))
        break
      default: throw new Error(`No mark ${mark}: ${line}`)
    }
  }
  return out
}
