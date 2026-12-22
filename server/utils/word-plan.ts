/**
 * A course's words from a file, laid against the course: which lesson gets which word, which words
 * of the shared list change, which are new, and what in the file cannot be taken. Pure, so tests can
 * run it; saved by api/admin/courses/[id]/words.post.ts.
 */
import { languageOf, type TaughtLang } from '../../shared/utils/languages'
import { WORD_GROUPS, WORD_PARTS, type Word } from '../../shared/utils/rounds'
import { lessonLabel, matchLesson, type FileRow, type WordPlan } from '../../shared/utils/word-file'
import type { WordRow } from '../../shared/utils/word-import'
import { emojiOf, slugify, splitArticle, uzMarks, wordKey } from './course-ai'

/** A teacher's row as a word: what the teacher wrote, then what AI adds (`w`). */
export function rowWord(row: WordRow, lang: TaughtLang, w?: Word): Omit<Word, 'key'> {
  const { articles, reading } = languageOf(lang)
  const cut = splitArticle(row.word, lang)
  const typed = splitArticle(w?.forms[lang] ?? '', lang)
  const article = articles?.find(a => a === row.article?.toLowerCase()) ?? cut.article ?? w?.notes[lang]?.article ?? typed.article
  const read = (reading && row.reading) || w?.notes[lang]?.reading
  const own = { uz: row.uz && uzMarks(row.uz), ru: row.ru, en: row.en }
  return {
    emoji: emojiOf(row.emoji, w?.emoji ?? ''),
    category: WORD_GROUPS.find(g => g === row.group?.toLowerCase()) ?? w?.category ?? 'other',
    forms: { uz: own.uz || w?.forms.uz || '', ru: own.ru || w?.forms.ru || '', en: own.en || w?.forms.en || '', [lang]: w && w.forms[lang] && w.forms[lang]!.toLowerCase() !== cut.form.toLowerCase() ? w.forms[lang] : cut.form },
    part: WORD_PARTS.find(p => p === row.part?.toLowerCase()) ?? w?.part ?? null,
    example: row.example ? { ...(row.example === w?.example?.[lang] ? w!.example : {}), [lang]: row.example } : w?.example ?? null,
    notes: article || read || row.related ? { [lang]: { ...(article ? { article } : {}), ...(read ? { reading: read } : {}), ...(row.related ? { related: row.related } : {}) } } : {}
  }
}

/** A lesson of the course as a file may name it, with the words it teaches now. */
export interface PlanLesson { id: number, unit: number, lesson: number, titles: string[], keys: string[] }
/** What to write: new words, changed ones, and the keys each lesson gets. */
export interface WordWrites { fresh: Word[], changed: Word[], into: Map<number, string[]> }

const low = (s = '') => s.trim().toLowerCase().replace(/\s+/g, ' ')
/** The word with what the file says; what the file leaves empty stays. */
function brought(w: Word, row: WordRow, lang: TaughtLang): Word {
  const r = rowWord(row, lang)
  const note = { ...w.notes[lang], ...r.notes[lang] }
  return {
    ...w,
    category: row.group && r.category !== 'other' ? r.category : w.category,
    emoji: r.emoji || w.emoji,
    part: r.part ?? w.part ?? null,
    forms: { ...w.forms, ...Object.fromEntries(Object.entries(r.forms).filter(([, v]) => v)) },
    example: r.example ? { ...(r.example[lang] === w.example?.[lang] ? w.example : {}), ...r.example } : w.example ?? null,
    notes: Object.keys(note).length ? { ...w.notes, [lang]: note } : w.notes
  }
}
const alike = (a: Word, b: Word) => {
  const plain = (w: Word) => JSON.stringify([w.category, w.emoji, w.part ?? null, Object.entries(w.forms).sort(), Object.entries(w.example ?? {}).sort(), Object.entries(w.notes).sort().map(([l, n]) => [l, Object.entries(n ?? {}).sort()])])
  return plain(a) === plain(b)
}

export function planWords(rows: FileRow[], o: { lang: TaughtLang, lessons: PlanLesson[], pool: Word[], fallback: number | null }): { plan: WordPlan, writes: WordWrites } {
  const { lang, lessons } = o
  const name = languageOf(lang).name
  const plan: WordPlan = { add: 0, update: 0, same: 0, lessons: [], unmatched: [], problems: [], lacking: [] }
  const writes: WordWrites = { fresh: [], changed: [], into: new Map() }
  const byKey = new Map(o.pool.map(w => [w.key, w]))
  const byForm = Map.groupBy(o.pool.filter(w => w.forms[lang]), w => low(w.forms[lang]))
  const untaught = Map.groupBy(o.pool.filter(w => !w.forms[lang] && w.forms.en), w => low(w.forms.en))
  const [fresh, changed] = [new Set<string>(), new Set<string>()]
  const keep = (w: Word) => {
    const old = byKey.get(w.key)
    byKey.set(w.key, w)
    for (const list of [byForm.get(low(old?.forms[lang])), untaught.get(low(old?.forms.en))]) if (list?.some(x => x.key === w.key)) list.splice(list.findIndex(x => x.key === w.key), 1)
    byForm.set(low(w.forms[lang]), [...byForm.get(low(w.forms[lang])) ?? [], w])
    if (!fresh.has(w.key)) changed.add(w.key)
  }

  // What the file says about a word in one lesson holds for the same word in another.
  const meant = (r: FileRow) => `${low(splitArticle(r.word, lang).form)}\n${low(uzMarks(r.uz ?? ''))}`
  const said = new Map<string, Partial<WordRow>>()
  for (const { at: _, lesson: __, ...r } of rows) if (r.word) said.set(meant({ ...r, at: '', lesson: '' }), { ...r, ...said.get(meant({ ...r, at: '', lesson: '' })) })

  // The same word twice for a lesson: the later one counts.
  const wanted = new Map<number, Map<string, { row: FileRow, i: number }>>()
  const unmatched = new Set<string>()
  const known = new Map<string, number | null>()
  for (const [i, row] of rows.entries()) {
    const problem = (text: string) => plan.problems.push({ at: row.at, word: row.word || row.uz || '', text })
    if (!row.word) {
      problem(`No ${name} word.`)
      continue
    }
    if (row.lesson && !known.has(row.lesson)) known.set(row.lesson, matchLesson(row.lesson, lessons))
    const named = row.lesson ? known.get(row.lesson)! : null
    if (row.lesson && !named) unmatched.add(row.lesson)
    const id = named ?? o.fallback
    if (!id) {
      problem(row.lesson ? `The course has no lesson “${row.lesson}”.` : 'It names no lesson.')
      continue
    }
    const list = wanted.get(id) ?? new Map<string, { row: FileRow, i: number }>()
    list.set(low(splitArticle(row.word, lang).form), { row, i })
    wanted.set(id, list)
  }
  plan.unmatched = [...unmatched]

  for (const lesson of lessons) {
    const list = wanted.get(lesson.id)
    if (!list) continue
    const line = { id: lesson.id, label: lessonLabel(lesson.unit, lesson.lesson, lesson.titles[0] ?? ''), add: 0, update: 0, same: 0 }
    for (const [form, { row, i }] of list) {
      const uz = row.uz && low(uzMarks(row.uz))
      const pick = (twins: Word[]) => twins.find(w => !uz || low(w.forms.uz) === uz)
      const own = (byForm.get(form) ?? []).filter(w => lesson.keys.includes(w.key))
      const here = pick(own) ?? own[0]
      if (here) {
        const next = brought(here, row, lang)
        if (alike(here, next)) line.same++
        else {
          keep(next)
          line.update++
        }
        continue
      }
      // Another meaning in Uzbek is another word ("bank"); one not written in this language yet gets its form.
      let word = pick(byForm.get(form) ?? [])
      if (!word) {
        const other = lang === 'en' ? undefined : untaught.get(low(row.en))?.[0]
        if (other) keep(word = brought(other, row, lang))
      }
      if (!word) {
        const made = rowWord({ ...said.get(meant(row)), ...row }, lang)
        const lacks = (['uz', 'ru', 'en'] as const).filter(l => !made.forms[l]).map(l => languageOf(l).name)
        if (lacks.length) {
          plan.lacking.push(i)
          plan.problems.push({ at: row.at, word: row.word, text: `No ${lacks.join(' or ')} translation.` })
          continue
        }
        const base = wordKey(made.forms.en) || slugify(made.forms.uz).slice(0, 40) || 'word'
        let key = base
        for (let n = 2; byKey.has(key); n++) key = `${base.slice(0, 36)}-${n}`
        word = { ...made, key }
        fresh.add(key)
        keep(word)
      }
      writes.into.set(lesson.id, [...writes.into.get(lesson.id) ?? [], word.key])
      line.add++
    }
    if (line.add + line.update + line.same) plan.lessons.push(line)
    plan.add += line.add
    plan.update += line.update
    plan.same += line.same
  }
  writes.fresh = [...fresh].map(k => byKey.get(k)!)
  writes.changed = [...changed].map(k => byKey.get(k)!)
  return { plan, writes }
}
