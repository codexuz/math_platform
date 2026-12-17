/**
 * Checks every question in the bank: four different options, matching answers that differ,
 * and answer keys the checker can read (each key must accept its own value).
 *   npm run bank:check
 */
import 'dotenv/config'
import postgres from 'postgres'
import { checkAnswer, parseNumber, type AnswerKey } from '../shared/utils/math-check'
import type { QuestionContent } from '../shared/utils/bank'

const sql = postgres(process.env.DATABASE_URL!, { max: 1 })
const rows = await sql<{ id: number, type: string, content: QuestionContent, answer: AnswerKey }[]>`select id, type, content, answer from questions`
const problems: string[] = []
for (const q of rows) {
  for (const lang of ['uz', 'ru', 'en'] as const) {
    const c = q.content[lang]
    if (!c) continue
    if (!c.stem?.trim()) problems.push(`#${q.id} ${lang}: empty question`)
    if (q.type === 'single' && new Set(c.options).size !== (c.options?.length ?? 0)) problems.push(`#${q.id} ${lang}: repeated option`)
    if (q.type === 'matching' && new Set(c.right).size !== (c.right?.length ?? 0)) problems.push(`#${q.id} ${lang}: repeated answer`)
  }
  const walk = (k: AnswerKey) => {
    if (k.kind === 'parts') return Object.values(k.value).forEach(walk)
    if (k.kind === 'number' && parseNumber(k.value) === null) problems.push(`#${q.id}: unreadable number ${k.value}`)
    if (k.kind !== 'choice' && k.kind !== 'choices' && !checkAnswer(k, k.value)) problems.push(`#${q.id}: key rejects its own value`)
  }
  walk(q.answer)
}
console.log(`${rows.length} questions checked, ${problems.length} problems.`)
problems.forEach(p => console.log(' ', p))
await sql.end()
process.exit(problems.length ? 1 : 0)
