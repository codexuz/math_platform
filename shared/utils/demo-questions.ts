/**
 * Sample questions for the landing page's "try it" card. Text is per language; answers stay on the server (see server/api/demo).
 */
import type { AnswerKey } from './math-check'

type L = { uz: string, ru: string, en: string }
export interface DemoQuestion {
  id: string
  topic: L
  type: 'single' | 'number' | 'expression'
  stem: L
  options?: string[]
  answer: AnswerKey
  shown: string
  solution: L
}

export const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 'kids-1',
    topic: { uz: 'Qo‘shish', ru: 'Сложение', en: 'Addition' },
    type: 'number',
    stem: { uz: 'Savatda $7$ ta olma bor edi. Oyim yana $5$ ta olma qo‘ydi. Endi nechta olma bor?', ru: 'В корзине было $7$ яблок. Мама положила ещё $5$. Сколько теперь яблок?', en: 'There were $7$ apples in the basket. Mum put in $5$ more. How many apples are there now?' },
    answer: { kind: 'number', value: '12' },
    shown: '$12$',
    solution: { uz: '$7 + 5 = 12$ ta olma.', ru: '$7 + 5 = 12$ яблок.', en: '$7 + 5 = 12$ apples.' }
  },
  {
    id: 'kids-2',
    topic: { uz: 'Ko‘paytirish', ru: 'Умножение', en: 'Multiplication' },
    type: 'single',
    stem: { uz: 'Bitta qutida $6$ ta qalam bor. $4$ ta qutida nechta qalam bor?', ru: 'В одной коробке $6$ карандашей. Сколько карандашей в $4$ коробках?', en: 'There are $6$ pencils in a box. How many pencils are in $4$ boxes?' },
    options: ['$10$', '$18$', '$24$', '$28$'],
    answer: { kind: 'choice', value: 'C' },
    shown: '$24$',
    solution: { uz: 'Har qutida $6$ tadan: $6 \\cdot 4 = 24$ ta qalam.', ru: 'По $6$ в каждой коробке: $6 \\cdot 4 = 24$ карандаша.', en: '$6$ in every box: $6 \\cdot 4 = 24$ pencils.' }
  },
  {
    id: 'kids-3',
    topic: { uz: 'Kasrlar', ru: 'Дроби', en: 'Fractions' },
    type: 'number',
    stem: { uz: 'Pitsa teng $4$ bo‘lakka kesildi. Anvar $1$ bo‘lak, Laylo $2$ bo‘lak yedi. Pitsaning qancha qismi yeyildi? Javobni kasr bilan yozing.', ru: 'Пиццу разрезали на $4$ равных куска. Анвар съел $1$ кусок, Лайло $2$ куска. Какую часть пиццы съели? Запишите ответ дробью.', en: 'A pizza was cut into $4$ equal slices. Anvar ate $1$ slice and Laylo ate $2$. What part of the pizza was eaten? Write a fraction.' },
    answer: { kind: 'number', value: '3/4' },
    shown: '$\\frac{3}{4}$',
    solution: { uz: '$\\frac{1}{4} + \\frac{2}{4} = \\frac{3}{4}$.', ru: '$\\frac{1}{4} + \\frac{2}{4} = \\frac{3}{4}$.', en: '$\\frac{1}{4} + \\frac{2}{4} = \\frac{3}{4}$.' }
  }
]

export type Locale = keyof L
export const pick = (l: L, locale: string) => l[(locale in l ? locale : 'uz') as Locale]

/** A question as the browser sees it before answering: no answer, no solution. */
export function publicQuestion(q: DemoQuestion, locale: string) {
  return { id: q.id, type: q.type, topic: pick(q.topic, locale), stem: pick(q.stem, locale), options: q.options ?? null }
}
