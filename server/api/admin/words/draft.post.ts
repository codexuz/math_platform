import { z } from 'zod'

const Body = z.object({ lang: LangCode }).and(z.union([
  /** A teacher's list. */
  z.object({ rows: z.array(WordRowBody).min(1, 'There is no word in the list.').max(WORDS_AT_ONCE) }),
  /** New words on a topic or from a text, besides the ones that are there. */
  z.object({ about: z.string().trim().min(2).max(6000), count: z.number().int().min(1).max(30), have: z.array(z.string().max(40)).max(500).default([]) })
]))
const PER_CALL = 25

/**
 * Words to look through before they are added: a teacher's list with AI filling in what it leaves out,
 * or new ones AI writes on a topic. Nothing is kept. Without AI a list comes back as it is.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)
  const body = await readValid(event, Body)
  const { lang } = body
  const pool = await allWords()
  const ask = async (prompt: string, max: number) => toWords((await aiJson<{ words?: unknown }>({ feature: 'course', system: COURSE_SYSTEM, userId: user.id, timeoutMs: 180_000, prompt })).words, lang, max)

  if ('about' in body) {
    await providerConfig()
    const taken = pool.filter(w => body.have.includes(w.key))
    const words = await ask(newWordsPrompt({ lang, about: body.about, count: body.count, have: taken.map(w => w.forms[lang] ?? '').filter(Boolean) }), body.count)
    const drafts = draftWords(words, lang, pool).filter(d => !d.key || !body.have.includes(d.key))
    if (!drafts.length) throw createError({ statusCode: 502, statusMessage: 'The model sent no new word. Say more about the topic and try again.' })
    return { words: drafts, ai: true }
  }

  const { articles, reading } = languageOf(lang)
  const rows = body.rows.map(r => ({ row: r, plain: rowWord(r, lang) }))
  const known = rows.map(r => !!pool.length && !!wordInList(r.plain, lang, pool)?.forms[lang])
  const need = rows.flatMap((r, i) => (!known[i] && (!r.plain.emoji || !r.plain.forms.uz || !r.plain.forms.ru || !r.plain.forms.en || (reading && !r.plain.notes[lang]?.reading) || articles) ? [i] : []))
  const ai = !!(await aiSettings()).provider
  const filled = new Map<number, Word>()
  if (ai && need.length) {
    const calls: number[][] = []
    for (let i = 0; i < need.length; i += PER_CALL) calls.push(need.slice(i, i + PER_CALL))
    await Promise.all(calls.map(async (part) => {
      const asked = part.map(i => ({ ...rows[i]!.row, word: rows[i]!.plain.forms[lang]! }))
      const got = await ask(fillPrompt(asked, lang), part.length)
      const left = [...got]
      // By the word itself; a corrected spelling is found by its place when the counts agree.
      for (const [k, i] of part.entries()) {
        const at = left.findIndex(w => w.forms[lang]!.toLowerCase() === asked[k]!.word.toLowerCase())
        if (at >= 0) filled.set(i, left.splice(at, 1)[0]!)
      }
      if (got.length === part.length) for (const [k, i] of part.entries()) if (!filled.has(i) && left.includes(got[k]!)) filled.set(i, got[k]!)
    }))
  }
  return { words: draftWords(rows.map((r, i) => rowWord(r.row, lang, filled.get(i))), lang, pool), ai }
})
