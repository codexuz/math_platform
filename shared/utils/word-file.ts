/**
 * A course's vocabulary as a file and back: Excel, CSV, plain text or JSON, each word with the lesson
 * it belongs to, so that a whole course's words can be taken out, edited and brought in again.
 * A lesson is named "2.3 At the market" (unit, lesson, title), or by its title or its number alone.
 *
 * Plain text, a word on each line:    # 1.2 Food
 *                                     bread - non | Bread is on the table.
 * Pure, so tests can run it; read in the browser, saved by the server (server/utils/word-plan.ts).
 */
import { languageOf, type TaughtLang } from './languages'
import { bareWord, guessColumns, tidyCell, toCells, type WordColumn, type WordRow } from './word-import'

export const WORD_FILES = ['xlsx', 'csv', 'txt', 'json'] as const
export type WordFile = typeof WORD_FILES[number]
/** The most words read from one file. */
export const COURSE_WORDS_MAX = 5000

/** A word of a file: where it stood, and the lesson the file names ('' when it names none). */
export interface FileRow extends WordRow { at: string, lesson: string }
/** A lesson with its words, as the file has them. */
export interface WordLesson { id: number, label: string, words: WordRow[] }

/** What a file would change in the course, and what of it cannot be taken. */
export interface WordPlan {
  add: number
  update: number
  same: number
  lessons: { id: number, label: string, add: number, update: number, same: number }[]
  /** Lessons the file names that the course does not have. */
  unmatched: string[]
  problems: { at: string, word: string, text: string }[]
  /** New words that lack a translation, by their place in the file: AI can fill them in. */
  lacking: number[]
}

const FIELDS = ['word', 'article', 'reading', 'uz', 'ru', 'en', 'part', 'example', 'related', 'group', 'emoji'] as const satisfies readonly WordColumn[]

export const lessonLabel = (unit: number, lesson: number, title: string) => `${unit}.${lesson} ${title}`.trim()
const fold = (s: string) => s.toLowerCase().replace(/[‘’ʼʻ`'"]/g, '').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim()

/** Which lesson a name in a file means: by its number, else by a title only one lesson has; null when none, or when it is not clear which. */
export function matchLesson(name: string, lessons: { id: number, unit: number, lesson: number, titles: string[] }[]): number | null {
  const wanted = fold(name)
  if (!wanted) return null
  const [, unit, lesson, title] = /^(\d+)\.(\d+)(?:\s+(.*))?$/.exec(wanted) ?? []
  const byTitle = (t: string) => lessons.filter(l => l.titles.some(x => fold(x) === t))
  if (unit) {
    // The title counts for more than the number: lessons are moved, and their numbers with them.
    const same = title ? byTitle(title) : []
    const numbered = lessons.find(l => l.unit === Number(unit) && l.lesson === Number(lesson))
    if (same.length === 1) return same[0]!.id
    if (numbered && (!title || same.includes(numbered) || !same.length)) return numbered.id
  }
  const found = byTitle(wanted)
  return found.length === 1 ? found[0]!.id : null
}

function row(at: string, lesson: unknown, values: Partial<Record<string, unknown>>, lang: TaughtLang): FileRow | null {
  const cells = Object.fromEntries(FIELDS.map(c => [c, tidyCell(c, Array.isArray(values[c]) ? values[c].join(', ') : values[c])]).filter(([, v]) => v)) as Partial<WordRow>
  const word = bareWord(cells.word ?? '', lang)
  return word || cells.uz ? { ...cells, word, at, lesson: tidyCell('lesson', lesson) } : null
}

/** The words of a table. */
export function rowsOfCells(cells: string[][], lang: TaughtLang): FileRow[] {
  const { columns, header } = guessColumns(cells, lang)
  return cells.slice(header ? 1 : 0).flatMap((r, i) => {
    const values = Object.fromEntries(columns.flatMap((c, k) => (c ? [[c, r[k]]] : [])))
    return row(`Row ${i + (header ? 2 : 1)}`, values.lesson, values, lang) ?? []
  })
}

/** Plain text: "# lesson" lines, then a word on each line, its meaning after a dash and an example after "|". */
export function rowsOfText(text: string, lang: TaughtLang): FileRow[] {
  let lesson = ''
  return text.replace(/^\uFEFF/, '').split(/\r?\n/).flatMap((raw, i) => {
    const line = raw.trim()
    if (!line) return []
    if (line.startsWith('#')) {
      lesson = line.replace(/^#+\s*/, '')
      return []
    }
    const [main, example] = line.split(/\s*\|\s*/)
    const [word, ...meaning] = main!.split(/\s+[-–—]\s+|\s*=\s*|\t+|\s*:\s+/)
    return row(`Line ${i + 1}`, lesson, { word, [lang === 'uz' ? 'ru' : 'uz']: meaning.join(', '), example }, lang) ?? []
  })
}

/** JSON as it is saved here ({ lessons: [{ lesson, words }] }), or a plain list of words. Throws when it is not JSON. */
export function rowsOfJson(text: string, lang: TaughtLang): FileRow[] {
  const data = JSON.parse(text.replace(/^\uFEFF/, '')) as { lessons?: unknown, words?: unknown } | unknown[]
  const list = (v: unknown) => (Array.isArray(v) ? v : []).map(x => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>)
  if (!Array.isArray(data) && Array.isArray(data?.lessons)) return list(data.lessons).flatMap((l, i) => list(l.words).flatMap((w, k) => row(`Lesson ${i + 1}, word ${k + 1}`, w.lesson ?? l.lesson, w, lang) ?? []))
  return list(Array.isArray(data) ? data : data?.words).flatMap((w, k) => row(`Word ${k + 1}`, w.lesson, w, lang) ?? [])
}

/** The words of a file that is text, known by its name, else by what it looks like. */
export function rowsOfFile(name: string, text: string, lang: TaughtLang): FileRow[] {
  if (/\.json$/i.test(name) || /^\uFEFF?\s*[[{]/.test(text)) return rowsOfJson(text, lang)
  return /\.(csv|tsv)$/i.test(name) ? rowsOfCells(toCells(text), lang) : rowsOfText(text, lang)
}

// ---------- Out ----------

/** The table of a course's words, with only the columns some word uses. */
export function wordTable(lessons: WordLesson[], lang: TaughtLang): string[][] {
  const { name, reading } = languageOf(lang)
  const heads: Record<typeof FIELDS[number], string> = { word: name, article: 'Article', reading: reading ? 'Reading' : 'Pronunciation', uz: 'Uzbek', ru: 'Russian', en: 'English', part: 'Part of speech', example: 'Example', related: 'Related', group: 'Group', emoji: 'Emoji' }
  const used = FIELDS.filter(c => c === 'word' || (c !== lang && lessons.some(l => l.words.some(w => w[c]))))
  return [['Lesson', ...used.map(c => heads[c])], ...lessons.flatMap(l => l.words.map(w => [l.label, ...used.map(c => w[c] ?? '')]))]
}

/** With a byte order mark, so that Excel reads the letters right, and no cell it would take for a formula. */
export const wordCsv = (table: string[][]) => `\uFEFF${table.map(r => r.map(c => `"${c.replace(/"/g, '""').replace(/^([=+@-])/, '\'$1')}"`).join(',')).join('\r\n')}\r\n`
export const wordLines = (lessons: WordLesson[], lang: TaughtLang) => lessons.filter(l => l.words.length).map(l => [`# ${l.label}`, ...l.words.map(w => `${[w.article, w.word].filter(Boolean).join(' ')} - ${(lang === 'uz' ? w.ru : w.uz) ?? ''}${w.example ? ` | ${w.example}` : ''}`)].join('\n')).join('\n\n') + '\n'
export const wordJson = (title: string, lessons: WordLesson[]) => `${JSON.stringify({ course: title, lessons: lessons.filter(l => l.words.length).map(l => ({ lesson: l.label, words: l.words })) }, null, 2)}\n`

const SAMPLE: { title: string, words: [string, string, string, string][] }[] = [
  { title: 'Food', words: [['bread', 'non', 'хлеб', '🍞'], ['milk', 'sut', 'молоко', '🥛']] },
  { title: 'Animals', words: [['cat', 'mushuk', 'кошка', '🐱']] }
]
/** A few words under two lessons, to fill in: ones of the taught language when there are any. */
export const wordSample = (known: WordRow[]): WordLesson[] => SAMPLE.map((l, i) => ({ id: i, label: lessonLabel(1, i + 1, l.title), words: known.length > 2 ? (i ? known.slice(2, 3) : known.slice(0, 2)) : l.words.map(([word, uz, ru, emoji]) => ({ word, uz, ru, en: word, emoji })) }))
