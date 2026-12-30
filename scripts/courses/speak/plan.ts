/**
 * The outline of a spoken Russian course for people who speak Uzbek, written as plain lines, and the words it
 * teaches. build.ts makes lessons, tests and mock tests of it. An apostrophe after a vowel marks the stress
 * (приве'т): lectures show it as a capital letter, exercises do without it. A line starts with its mark:
 *
 *   == key | uz | ru | en            a unit, a week long, with the picture of one of its words
 *   can uz                           what the learner can say by the end of it
 *   w uz | ru | en                   a set of words: "k key=приве'т, …" takes words the dictionary has, and
 *   + part | en#key | ru | uz | sentence ru | uz     adds a new one
 *   p phrase | uz | en               a phrase to know by heart
 *   snd uz                           how it sounds
 *   d uz | ru                        a dialogue, then "A line | uz", "B line | uz", and about it
 *   q question | reply | wrong / wrong     a reply to choose
 *   v uz | reply | wrong / wrong           a situation, and what to say in it
 *   rule title                       a pattern, then "pic" (what it looks like in the mind), "st" (a step),
 *   ex sentence | uz                 "no wrong | right | why", "o sentence | uz" (words to put in order) and
 *   g sentence ____ | right | wrong / wrong | uz     a gap; "G" is kept for the tests
 *   story title                      then "s sentence | uz"; "t" and "f statement | n", "c question | right | wrong / wrong | n"
 *   mod sentence | uz                a sample of what to say on the speaking day
 *   ask question | uz | how to begin
 *   say uz                           something to do away from the screen
 */
import '../english/build'
import { DICTIONARY, VAGUE } from '../english/plan'
import { l, type L } from '../kit'
import type { KidsWord } from '../kids/words'

export type Line = [ru: string, uz: string]
export interface Pick { ask: string, right: string, wrong: string[] }
export interface Gap { text: string, right: string, wrong: string[], uz: string }
export interface Dialogue { title: L, lines: Line[], replies: Pick[], situations: Pick[] }
export interface Unit {
  title: L
  picture: string
  can: string
  words: { title: L, keys: string[] }[]
  /** How the words are said, by key. */
  stress: Record<string, string>
  phrases: { ru: string, uz: string, en: string }[]
  sound: string
  talks: Dialogue[]
  rule: { title: string, picture: string, steps: string[], examples: Line[], mistakes: { wrong: string, right: string, why: string }[], gaps: Gap[], kept: Gap[], order: Line[] }
  story: { title: string, sentences: Line[], facts: { text: string, true: boolean, at: number }[], asks: (Pick & { at: number })[] }
  model: Line[]
  speak: { ask: string, uz: string, start: string }[]
  tasks: string[]
}
export interface Course {
  file: string
  seed: number
  title: L
  description: L
  /** Units in a part of the course; a mock test follows each part. */
  perPart: number
  /** Whether words are also typed. */
  typing: boolean
  /** How long to speak on the speaking day of the first week and of the last. */
  seconds: [number, number]
  units: Unit[]
}

/** The stress as it is printed, a capital vowel (менЯ): the app's font sets an accent beside its letter, not over it. */
export const stressed = (s: string) => s.replace(/([аеиоуыэюя])'/gi, (_, v: string) => v.toUpperCase())
/** The text without the stress. */
export const plain = (s: string) => s.replace(/([аеиоуыэюя])'/gi, '$1')

const PARTS: Record<string, string> = { n: 'noun', v: 'verb', a: 'adjective', adv: 'adverb', ph: 'phrase', o: 'other' }
const split = (s: string, by: string) => s.split(by).map(x => x.trim())

export function units(text: string): Unit[] {
  const out: Unit[] = []
  for (const line of text.split('\n').map(s => s.trim()).filter(Boolean)) {
    const [, mark, rest] = line.match(/^(\S+)\s+(.*)$/) ?? []
    if (!mark || !rest) throw new Error(`An odd line: ${line}`)
    const f = split(rest, '|')
    const need = (n: number) => {
      if (f.length !== n || f.some(x => !x)) throw new Error(`${n} fields wanted: ${line}`)
    }
    if (mark === '==') {
      need(4)
      out.push({
        title: l(f[1]!, f[2]!, f[3]!), picture: f[0]!, can: '', words: [], stress: {}, phrases: [], sound: '', talks: [],
        rule: { title: '', picture: '', steps: [], examples: [], mistakes: [], gaps: [], kept: [], order: [] },
        story: { title: '', sentences: [], facts: [], asks: [] }, model: [], speak: [], tasks: []
      })
      continue
    }
    const u = out.at(-1)
    if (!u) throw new Error(`No unit yet: ${line}`)
    const { rule, story } = u
    const pick = (): Pick => ({ ask: f[0]!, right: f[1]!, wrong: split(f[2]!, '/') })
    const two = (): Line => {
      need(2)
      return [f[0]!, f[1]!]
    }
    switch (mark) {
      case 'can': u.can = rest
        break
      case 'w': need(3)
        u.words.push({ title: l(f[0]!, f[1]!, f[2]!), keys: [] })
        break
      case 'k':
        for (const [key, said] of split(rest, ',').map(x => split(x, '='))) {
          if (!DICTIONARY.has(key!) || !said) throw new Error(`No word ${key}: ${line}`)
          u.words.at(-1)!.keys.push(key!)
          u.stress[key!] = said
        }
        break
      case '+': {
        need(6)
        const [en, key] = split(f[1]!, '#')
        if (!key || DICTIONARY.has(key)) throw new Error(`${key} is in the dictionary already`)
        const part = PARTS[f[0]!]
        if (!part) throw new Error(`No part of speech ${f[0]}: ${line}`)
        const w = { key, category: 'other', part, emoji: '', image: null, forms: { en: en!, ru: plain(f[2]!), uz: f[3]! }, example: { ru: f[4]!, uz: f[5]! }, notes: {} }
        DICTIONARY.set(key, w as unknown as KidsWord)
        // Nothing is asked by a picture that is not there.
        VAGUE.add(key)
        u.words.at(-1)!.keys.push(key)
        u.stress[key] = f[2]!
        break
      }
      case 'p': need(3)
        u.phrases.push({ ru: f[0]!, uz: f[1]!, en: f[2]! })
        break
      case 'snd': u.sound = rest
        break
      case 'd': need(2)
        u.talks.push({ title: l(f[0]!, plain(f[1]!), plain(f[1]!)), lines: [], replies: [], situations: [] })
        break
      case 'A':
      case 'B': {
        const { lines } = u.talks.at(-1)!
        if ((lines.length % 2 ? 'B' : 'A') !== mark) throw new Error(`Not their turn: ${line}`)
        lines.push(two())
        break
      }
      case 'q':
      case 'v': need(3)
        u.talks.at(-1)![mark === 'q' ? 'replies' : 'situations'].push(pick())
        break
      case 'rule': rule.title = rest
        break
      case 'pic': rule.picture = rest
        break
      case 'st': rule.steps.push(rest)
        break
      case 'ex': rule.examples.push(two())
        break
      case 'no': need(3)
        rule.mistakes.push({ wrong: f[0]!, right: f[1]!, why: f[2]! })
        break
      case 'g':
      case 'G': need(4)
        rule[mark === 'g' ? 'gaps' : 'kept'].push({ text: f[0]!, right: f[1]!, wrong: split(f[2]!, '/'), uz: f[3]! })
        break
      case 'o': rule.order.push(two())
        break
      case 'story': story.title = rest
        break
      case 's': story.sentences.push(two())
        break
      case 't':
      case 'f': need(2)
        story.facts.push({ text: f[0]!, true: mark === 't', at: Number(f[1]) })
        break
      case 'c': need(4)
        story.asks.push({ ...pick(), at: Number(f[3]) })
        break
      case 'mod': u.model.push(two())
        break
      case 'ask': need(3)
        u.speak.push({ ask: f[0]!, uz: f[1]!, start: f[2]! })
        break
      case 'say': u.tasks.push(rest)
        break
      default: throw new Error(`No mark ${mark}: ${line}`)
    }
  }
  return out
}
