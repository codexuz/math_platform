import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'

const Row = WordRowBody.extend({ at: z.string().max(60), lesson: z.string().max(200), /** Without one, the row is a mistake to be shown. */ word: z.string().trim().max(60) })
const Body = z.object({
  rows: z.array(Row).min(1, 'There is no word in the file.').max(COURSE_WORDS_MAX, `At most ${COURSE_WORDS_MAX} words at once.`),
  /** Where words go that name no lesson of the course. */
  lessonId: z.number().int().positive().nullable().default(null),
  /** Without it nothing is saved: it says what would change. */
  apply: z.boolean().default(false)
})
/** Words a block holds, as admin-schemas.ts has it. */
const IN_BLOCK = 60

/**
 * A whole course's vocabulary from a file: each word goes to its lesson; one that is there already
 * is brought up to date in the shared list. First looked through, then saved.
 */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = idParam(getRouterParam(event, 'id'))
  const { rows, lessonId, apply } = await readValid(event, Body)
  const db = useDb()
  const read = async () => {
    const { lang, lessons, blocks, pool } = await courseWords(id)
    if (lessonId && !lessons.some(l => l.id === lessonId)) throw createError({ statusCode: 400, statusMessage: 'That lesson is not in this course.' })
    return { blocks, ...planWords(rows, { lang, lessons, pool, fallback: lessonId }) }
  }
  const { plan, writes, blocks } = await read()
  const out = { ...plan, problems: plan.problems.slice(0, 200), problemCount: plan.problems.length, ai: !!(await aiSettings()).provider }
  if (!apply) return out

  await db.transaction(async (tx) => {
    // The same lock as saveWords: two lists saved together must not take the same key.
    await tx.execute(sql`select pg_advisory_xact_lock(7101)`)
    for (let i = 0; i < writes.fresh.length; i += 500) await tx.insert(schema.words).values(writes.fresh.slice(i, i + 500))
    for (const { key, category, emoji, part, forms, notes, example } of writes.changed) await tx.update(schema.words).set({ category, emoji, part, forms, notes, example }).where(eq(schema.words.key, key))
    for (const [lesson, keys] of writes.into) {
      const left = [...new Set(keys)]
      for (const b of blocks) {
        if (b.lessonId !== lesson || b.data.kind !== 'words' || !left.length) continue
        const more = left.splice(0, Math.max(0, IN_BLOCK - b.data.words.length))
        if (more.length) await tx.update(schema.lessonBlocks).set({ data: { ...b.data, words: [...b.data.words, ...more] } }).where(eq(schema.lessonBlocks.id, b.id))
      }
      let position = await endOf(tx, lesson)
      while (left.length) await tx.insert(schema.lessonBlocks).values({ lessonId: lesson, kind: 'words', data: { kind: 'words', words: left.splice(0, IN_BLOCK) }, position: position++ })
      await tx.update(schema.lessons).set({ updatedAt: new Date() }).where(eq(schema.lessons.id, lesson))
    }
  }).catch((e: unknown) => {
    // Someone added the same word while this list was being saved.
    if ((e as { cause?: { code?: string } }).cause?.code === '23505' || (e as { code?: string }).code === '23505') throw createError({ statusCode: 409, statusMessage: 'The word list has just changed. Try again.' })
    throw e
  })
  await queueSpeech()
  return out
})
