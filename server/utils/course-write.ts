/** What the course generator and the lesson page share: asking for a step's content, keeping only checked questions, and storing words. */
import { and, asc, eq, inArray, sql } from 'drizzle-orm'

const say = (t: Localized | null) => t?.en || t?.uz || ''

/** A step with its unit, level and course, or null when it is gone. */
export async function stepPlaceInCourse(stepId: number) {
  const [row] = await useDb().select({ step: schema.lessons, unit: schema.units.title, level: schema.courseLevels.title, course: schema.courses.title, subject: schema.courses.subject }).from(schema.lessons)
    .innerJoin(schema.units, eq(schema.units.id, schema.lessons.unitId)).innerJoin(schema.courseLevels, eq(schema.courseLevels.id, schema.units.levelId))
    .innerJoin(schema.courses, eq(schema.courses.id, schema.lessons.courseId)).where(eq(schema.lessons.id, stepId))
  return row ?? null
}
export type Place = NonNullable<Awaited<ReturnType<typeof stepPlaceInCourse>>>

/** The unit's lessons, as the model reads them. */
async function unitLessons(unitId: number) {
  const mates = await useDb().select({ title: schema.lessons.title, summary: schema.lessons.summary }).from(schema.lessons)
    .where(and(eq(schema.lessons.unitId, unitId), eq(schema.lessons.kind, 'lesson'))).orderBy(asc(schema.lessons.position), asc(schema.lessons.id))
  return mates.map(m => [say(m.title), say(m.summary)].filter(Boolean).join(' (') + (m.summary ? ')' : ''))
}
/** The request for a lesson's exercises alone. */
export async function exercisesRequest({ step, unit, level, course, subject }: Place, kinds: ExerciseKind[], about: string) {
  return exercisesPrompt({ subject, course: say(course), level: say(level), unit: say(unit), title: say(step.title), summary: say(step.summary), unitLessons: await unitLessons(step.unitId), kinds, about })
}
/** The exercises of a reply, besides its words. */
export const replyActivities = (out: Record<string, unknown>): Activity[] => [toSentences(out.sentences), ...toGames(out.games), toMatch(out.match), toGroups(out.groups)].filter((a): a is Activity => !!a && ActivityBody.safeParse(a).success)

/** The request for a step's content, with its place in the course and the questions it already has. */
export async function stepRequest({ step, unit, level, course, subject }: Place, ask: { lecture: boolean, exercises: boolean, questions: number, instructions: string }) {
  const db = useDb()
  const own = step.kind === 'test' ? step.testQuestionIds : (await exercisesOf([step.id], true)).flatMap(x => x.questionIds)
  const have = own.length ? await db.select({ content: schema.questions.content }).from(schema.questions).where(inArray(schema.questions.id, own)) : []
  return stepPrompt({
    subject, course: say(course), level: say(level), unit: say(unit), title: say(step.title), summary: say(step.summary),
    unitLessons: await unitLessons(step.unitId),
    instructions: ask.instructions, lecture: ask.lecture && step.kind === 'lesson', exercises: ask.exercises && step.kind === 'lesson', questions: ask.questions,
    avoid: have.map(q => q.content.uz.stem.replace(/\s+/g, ' ').slice(0, 120))
  })
}

/** The questions of a reply that a second pass, which does not see the key, answers the same way. */
export async function checkedQuestions(raw: unknown, count: number, userId?: number): Promise<DraftQuestion[]> {
  const drafts = (Array.isArray(raw) ? raw : []).slice(0, count).map(toQuestion).filter((q): q is DraftQuestion => typeof q !== 'string').map(q => shuffled(q, Math.random))
  const good: DraftQuestion[] = []
  await Promise.all((['single', 'number'] as const).map(async (type) => {
    const batch = drafts.filter(q => q.type === type)
    if (!batch.length) return
    const check = await aiJson<{ answers?: unknown[] }>({ feature: 'course', system: EDITOR_SYSTEM, userId, timeoutMs: 180_000, prompt: verifyPrompt(batch, type) })
    good.push(...batch.filter((q, i) => sameAnswer(q.answer, check.answers?.[i])))
  }))
  return good.sort((a, b) => drafts.indexOf(a) - drafts.indexOf(b))
}

/** A word on its way into the shared list: `key` names the one it already is there. */
export interface WordDraft { key: string | null, word: Omit<Word, 'key'> }
const same = (a = '', b = '') => a.trim().toLowerCase() === b.trim().toLowerCase()

/** The word of the list that a new one is: the same in the taught language, or the same thing not yet written in it. */
export function wordInList<T extends Word>(w: Pick<Word, 'forms'>, lang: TaughtLang, pool: T[]) {
  const twins = pool.filter(p => same(p.forms[lang], w.forms[lang]))
  // "bank" has two meanings: another one in Uzbek is another word.
  return twins.find(p => !w.forms.uz || same(p.forms.uz, w.forms.uz)) ?? pool.find(p => !p.forms[lang] && same(p.forms.en, w.forms.en))
}

/** Puts words into the shared list; one that is there already is only filled with the taught form it lacked. Returns their keys. */
export async function saveWords(drafts: WordDraft[], lang: TaughtLang) {
  return useDb().transaction(async (tx) => {
    // One at a time: two lists saved together must not take the same key.
    await tx.execute(sql`select pg_advisory_xact_lock(7101)`)
    const pool = await tx.select().from(schema.words)
    const keys: string[] = []
    for (const { key, word } of drafts) {
      const row = pool.find(p => p.key === key) ?? wordInList(word, lang, pool)
      if (row) {
        if (!row.forms[lang] && word.forms[lang]) {
          const set = { forms: { ...row.forms, [lang]: word.forms[lang] }, notes: { ...row.notes, ...(word.notes[lang] ? { [lang]: word.notes[lang] } : {}) }, part: row.part ?? word.part ?? null, example: { ...word.example, ...row.example } }
          await tx.update(schema.words).set(set).where(eq(schema.words.id, row.id))
          Object.assign(row, set)
        }
        keys.push(row.key)
        continue
      }
      const base = wordKey(word.forms.en) || slugify(word.forms.uz).slice(0, 40) || 'word'
      let free = base
      for (let n = 2; pool.some(p => p.key === free); n++) free = `${base.slice(0, 36)}-${n}`
      const [added] = await tx.insert(schema.words).values({ ...word, key: free }).returning()
      pool.push(added!)
      keys.push(free)
    }
    return [...new Set(keys)]
  })
}

/** Words as drafts to look through, each tied to the one of the list it already is. */
export function draftWords(words: Omit<Word, 'key'>[], lang: TaughtLang, pool: Word[]) {
  return words.map(({ category, emoji, forms, notes, part, example }) => {
    const row = wordInList({ forms }, lang, pool)
    if (!row) return { key: null, known: false, word: { category, emoji, forms, notes, part, example } }
    const known = !!row.forms[lang]
    return { key: row.key, known, word: { category: row.category, emoji: row.emoji, image: row.image, part: row.part ?? part, example: row.example?.[lang] ? row.example : { ...row.example, ...example }, forms: known ? row.forms : { ...row.forms, [lang]: forms[lang] }, notes: known ? row.notes : { ...row.notes, [lang]: notes[lang] ?? {} } } }
  })
}
