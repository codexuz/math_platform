/** What the AI features ask the model. Kept together so the wording is easy to review. */

const LANG_NAMES: Record<string, string> = { uz: 'Uzbek (Latin script)', ru: 'Russian', en: 'English' }
export const langName = (l: string) => LANG_NAMES[l] ?? l

const KEEP = 'Keep every formula written as $…$ or $$…$$, every picture mark like ![…](/media/…), every blank like {{1}}, every number and every proper name exactly as they are.'

export const EDITOR_SYSTEM = `You help a teacher write entrance-exam questions for Uzbek specialised schools (Presidential schools, Al-Khwarizmi, Mirzo Ulugbek) taken by children aged 10–13. ${KEEP} Answer with JSON only.`

export function translatePrompt(text: Record<string, unknown>, targets: string[]) {
  return [
    `Translate this question from ${langName('uz')} into ${targets.map(langName).join(' and ')}.`,
    'Use natural school language a child understands. Keep the options in the same order and the same count; translate each list item by item.',
    `Reply as {${targets.map(t => `"${t}": {…the same keys…}`).join(', ')}}.`,
    '',
    JSON.stringify(text, null, 1)
  ].join('\n')
}

export function solutionPrompt(q: { type: string, text: Record<string, unknown>, answer: string }, lang: string) {
  return [
    `Write a short worked solution in ${langName(lang)} for this ${q.type.replace('_', '-')} question: the idea, then the steps, ending with the answer.`,
    'At most 6 short sentences. Write maths as $…$ (KaTeX). Do not repeat the question.',
    'Reply as {"solution": "…"}.',
    '',
    `Question: ${JSON.stringify(q.text)}`,
    `Correct answer: ${q.answer}`
  ].join('\n')
}

export function generatePrompt(o: { topic: string, subject: string, type: string, count: number, difficulty: number, lang: string, instructions?: string, avoid: string[] }) {
  const shape = o.type === 'number'
    ? '{"stem": "…", "answer": "12", "solution": "…", "difficulty": 1-5}'
    : o.type === 'multi'
      ? '{"stem": "…", "options": ["…", "…", "…", "…"], "answer": ["A", "C"], "solution": "…", "difficulty": 1-5}'
      : '{"stem": "…", "options": ["…", "…", "…", "…"], "answer": "B", "solution": "…", "difficulty": 1-5}'
  return [
    `Write ${o.count} new ${o.subject} questions in ${langName(o.lang)} on the topic "${o.topic}" for the entrance exams, about difficulty ${o.difficulty} on a 1–5 scale.`,
    o.type === 'number' ? 'Each answer is a single number.' : o.type === 'multi' ? 'Each has 4–5 options and one or more right ones.' : 'Each has 4 options and exactly one right one; wrong options should be the mistakes children really make.',
    'Every question must have one correct, checkable answer. Vary the situations and numbers. Write maths as $…$. No pictures.',
    o.instructions ? `The teacher adds: ${o.instructions}` : '',
    o.avoid.length ? `Do not repeat these existing questions:\n${o.avoid.map(a => `- ${a}`).join('\n')}` : '',
    `Reply as {"questions": [${shape}, …]}.`
  ].filter(Boolean).join('\n')
}

export function explainPrompt(q: { text: Record<string, unknown>, right: string, given: string }, lang: string) {
  return [
    `A student aged 10–13 answered this question wrong. In ${langName(lang)}, explain kindly why the right answer is right and where their answer went wrong.`,
    'At most 5 short sentences, simple words, maths as $…$. Speak to the student directly.',
    'Reply as {"explanation": "…"}.',
    '',
    `Question: ${JSON.stringify(q.text)}`,
    `Right answer: ${q.right}`,
    `Student's answer: ${q.given || '(no answer)'}`
  ].join('\n')
}

/** A second, independent pass: solve the questions without seeing the intended answers. */
export function verifyPrompt(items: { stem: string, options?: string[] }[], type: string) {
  const shape = type === 'number' ? '"12"' : type === 'multi' ? '["A", "C"]' : '"B"'
  return [
    'Solve each question carefully, step by step in your head, and give only the final answer.',
    type === 'number' ? 'Each answer is a number.' : type === 'multi' ? 'Give every right option letter.' : 'Give the letter of the one right option.',
    `Reply as {"answers": [${shape}, …]} in the same order.`,
    '',
    JSON.stringify(items.map((q, i) => ({ n: i + 1, question: q.stem, ...(q.options ? { options: Object.fromEntries(q.options.map((o, k) => ['ABCDEFGH'[k], o])) } : {}) })), null, 1)
  ].join('\n')
}
