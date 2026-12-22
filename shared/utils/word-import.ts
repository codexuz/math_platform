/**
 * Reading a teacher's word list: pasted from a sheet or a chat, or taken from a CSV or Excel file.
 * Pure, so tests can run it. Columns are known by their headings, else by what stands in them.
 */
import { languageOf, type TaughtLang } from './languages'
import { WORD_GROUPS } from './rounds'

/** The most words added in one go. */
export const WORDS_AT_ONCE = 100

export type WordColumn = 'lesson' | 'word' | 'article' | 'reading' | 'uz' | 'ru' | 'en' | 'emoji' | 'group' | 'example' | 'related' | 'part'
/** What a list says about a word; the rest is filled in later. */
export type WordRow = { word: string } & Partial<Record<Exclude<WordColumn, 'word' | 'lesson'>, string>>

/** The cells of a text: tabs, semicolons or commas between them, with "quotes" around ones that hold those. */
export function toCells(text: string): string[][] {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n').filter(l => l.trim())
  if (!lines.length) return []
  const mark = ['\t', ';', ','].find(m => lines.filter(l => l.includes(m)).length >= Math.max(1, lines.length * 0.6))
  // "apple - olma": a list as people type it.
  if (!mark) return lines.map(l => l.split(/\s+[-–—=:]\s+|\s*=\s*|:\s+/).map(c => c.trim()))
  return lines.map((line) => {
    const cells: string[] = []
    let cell = ''
    let quoted = false
    for (let i = 0; i < line.length; i++) {
      const c = line[i]!
      if (quoted) {
        if (c !== '"') cell += c
        else if (line[i + 1] === '"') cell += line[++i]!
        else quoted = false
      } else if (c === '"' && !cell.trim()) {
        quoted = true
        cell = ''
      } else if (c === mark) {
        cells.push(cell.trim())
        cell = ''
      } else {
        cell += c
      }
    }
    return [...cells, cell.trim()]
  })
}

const HEADS: [WordColumn, RegExp][] = [
  ['lesson', /^(lesson|dars|mavzu|урок|тема)$/i],
  ['uz', /^(uz|uzb|uzbek|o[‘’'`ʻ]?zbek(cha)?|узбекский|tarjima|translation|meaning|ma[‘’'`ʻ]?no)$/i],
  ['ru', /^(ru|rus|russian|ruscha|русский|перевод)$/i],
  ['en', /^(en|eng|english|inglizcha|английский)$/i],
  ['emoji', /^(emoji|picture|image|rasm|картинка)$/i],
  ['article', /^(article|artikel|artikl|артикль)$/i],
  ['reading', /^(reading|pinyin|kana|romaji|romanisation|romanization|transcription|transkripsiya|o[‘’'`ʻ]?qilishi|пиньинь|транскрипция|чтение)$/i],
  ['group', /^(group|category|guruh|группа|категория)$/i],
  ['example', /^(example|examples|sentence|misol|gap|пример|предложение)$/i],
  ['related', /^(related|see also|bog[‘’'`ʻ]?liq|связанные|похожие)$/i],
  ['part', /^(part|part of speech|pos|so[‘’'`ʻ]?z turkumi|turkum|часть речи)$/i],
  ['word', /^(word|words|so[‘’'`ʻ]?z|slovo|слово|wort|term)$/i]
]
const isEmoji = (s: string) => /^(\p{Extended_Pictographic}|\p{Regional_Indicator})/u.test(s) && !/[\p{L}\d]/u.test(s)
const CYRILLIC = new Set(['ru', 'tg', 'kk', 'ky', 'uk', 'be', 'bg', 'sr', 'mn'])

/** What a column of a language is headed with: its name in English, Uzbek, Russian and itself ("German", "Nemischa", "Немецкий", "Deutsch"). */
function ownNames(lang: TaughtLang) {
  const names = new Set([lang, languageOf(lang).name.toLowerCase()])
  for (const l of ['uz', 'ru', lang]) {
    try {
      const name = new Intl.DisplayNames([l], { type: 'language' }).of(lang)?.toLowerCase().replace(/[‘’'`ʻ]/g, '‘')
      if (name) for (const n of [name, ...(l === 'uz' ? [`${name}cha`, `${name} tili`] : [])]) names.add(n)
    } catch { /* a language this system has no names in */ }
  }
  return names
}

/** The columns of a list, one for each cell of a row; null for one that says nothing we keep. */
export function guessColumns(cells: string[][], lang: TaughtLang): { columns: (WordColumn | null)[], header: boolean } {
  const width = Math.max(0, ...cells.map(r => r.length))
  const own = ownNames(lang)
  const count = /^\d+[.)]?$/
  const named = Array.from({ length: width }, (_, i): WordColumn | null => {
    const h = (cells[0]?.[i] ?? '').trim()
    return own.has(h.toLowerCase()) ? 'word' : HEADS.find(([, test]) => test.test(h))?.[0] ?? null
  })
  // One heading could be a word of the list ("word" itself): two, or one beside a "№", are headings.
  const numbered = /^(№|#|n|no|t\/?r)\.?$/i.test((cells[0]?.[0] ?? '').trim())
  if (named.filter(Boolean).length >= (numbered ? 1 : 2) || (width === 1 && named[0] === 'word' && cells.length > 1)) {
    const columns = named.map((c, i) => (c && named.indexOf(c) === i ? c : null))
    if (!columns.includes('word')) {
      // The taught language is one of the three the children read: its column is the word.
      const at = columns.indexOf(lang as WordColumn)
      const free = at >= 0 ? at : columns.findIndex((c, i) => !c && cells.slice(1).some(r => r[i] && !count.test(r[i])))
      if (free >= 0) columns[free] = 'word'
    }
    if (columns.includes('word')) return { columns, header: true }
  }
  const columns: (WordColumn | null)[] = Array.from({ length: width }, () => null)
  const has = (c: WordColumn) => columns.includes(c)
  const texts = (i: number) => cells.map(r => r[i] ?? '').filter(Boolean)
  const most = (i: number, test: (s: string) => boolean) => texts(i).length > 0 && texts(i).filter(test).length >= texts(i).length * 0.7
  const articles = languageOf(lang).articles ?? []
  for (let i = 0; i < width; i++) {
    if (most(i, isEmoji)) columns[i] = has('emoji') ? null : 'emoji'
    else if (articles.length && most(i, s => articles.includes(s.toLowerCase().replace(/['`]/g, '’')))) columns[i] = 'article'
    else if (texts(i).length > 1 && most(i, s => (WORD_GROUPS as readonly string[]).includes(s.toLowerCase()))) columns[i] = 'group'
    else if (!texts(i).length || most(i, s => count.test(s))) columns[i] = null
    else if (!has('word')) columns[i] = 'word'
    else if (!has('ru') && lang !== 'ru' && !(CYRILLIC.has(lang) && i === 0) && most(i, s => /[а-яё]/i.test(s))) columns[i] = 'ru'
    else if (languageOf(lang).reading && !has('reading') && !has('uz') && width - i > 1 && most(i, s => !/[а-яё]/i.test(s)) && columns[i - 1] === 'word') columns[i] = 'reading'
    else if (!has('uz') && lang !== 'uz') columns[i] = 'uz'
    else if (!has('en') && lang !== 'en') columns[i] = 'en'
    else columns[i] = null
  }
  return { columns, header: false }
}

const LIMITS: Partial<Record<WordColumn, number>> = { lesson: 200, emoji: 16, article: 10, group: 30, reading: 80, part: 30, example: 200, related: 200 }
/** A cell without needless spaces, no longer than its column may be. */
export const tidyCell = (column: WordColumn, text: unknown) => (typeof text === 'string' || typeof text === 'number' ? String(text) : '').replace(/\s+/g, ' ').trim().slice(0, LIMITS[column] ?? 60).trim()
/** A word without the numbering, bullet or English article a list puts before it. */
export const bareWord = (word: string, lang: TaughtLang) => word.replace(/^(?:\d+[.)]|[-•*–])\s*/, '').replace(lang === 'en' ? /^(the|an?)\s+(?=\S+$)/i : /^$/, '').trim()

/** The words of a list, each once, without numbering and bullets. */
export function toRows(cells: string[][], lang: TaughtLang): WordRow[] {
  const { columns, header } = guessColumns(cells, lang)
  const seen = new Set<string>()
  return cells.slice(header ? 1 : 0).flatMap((r) => {
    const row: Partial<Record<Exclude<WordColumn, 'lesson'>, string>> = {}
    columns.forEach((c, i) => {
      const text = c && c !== 'lesson' ? tidyCell(c, r[i]) : ''
      if (text) row[c as 'word'] = text
    })
    const word = bareWord(row.word ?? '', lang)
    const id = `${row.article ?? ''} ${word}`.trim().toLowerCase()
    if (!word || seen.has(id)) return []
    seen.add(id)
    return [{ ...row, word }]
  })
}
