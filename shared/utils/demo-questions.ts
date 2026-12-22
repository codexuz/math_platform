/**
 * Sample questions for the landing page's "try it" card and the practice demo, until the question
 * bank exists. Text is per language; answers stay on the server (see server/api/demo).
 */
import type { AnswerKey } from './math-check'

type L = { uz: string, ru: string, en: string }
export interface DemoQuestion {
  id: string
  topic: L
  exam: string
  type: 'single' | 'number' | 'expression'
  stem: L
  options?: string[]
  answer: AnswerKey
  shown: string
  solution: L
}

export const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 'lin-1',
    exam: 'ms',
    topic: { uz: 'Chiziqli tenglamalar', ru: 'Линейные уравнения', en: 'Linear equations' },
    type: 'single',
    stem: { uz: 'Agar $2x + 3 = 11$ bo‘lsa, $x$ ni toping.', ru: 'Найдите $x$, если $2x + 3 = 11$.', en: 'If $2x + 3 = 11$, find $x$.' },
    options: ['$3$', '$4$', '$5$', '$7$'],
    answer: { kind: 'choice', value: 'B' },
    shown: '$4$',
    solution: {
      uz: 'Ikkala tomondan $3$ ni ayiramiz: $2x = 8$. Ikkiga bo‘lamiz: $x = 4$.',
      ru: 'Вычтем $3$ из обеих частей: $2x = 8$. Разделим на два: $x = 4$.',
      en: 'Subtract $3$ from both sides: $2x = 8$. Divide by two: $x = 4$.'
    }
  },
  {
    id: 'frac-1',
    exam: 'ms',
    topic: { uz: 'Kasrlar', ru: 'Дроби', en: 'Fractions' },
    type: 'number',
    stem: { uz: 'Hisoblang: $$\\frac{3}{4} + \\frac{1}{8}$$ Javobni kasr yoki o‘nli son ko‘rinishida yozing.', ru: 'Вычислите: $$\\frac{3}{4} + \\frac{1}{8}$$ Ответ запишите дробью или десятичной дробью.', en: 'Work out: $$\\frac{3}{4} + \\frac{1}{8}$$ Write the answer as a fraction or a decimal.' },
    answer: { kind: 'number', value: '7/8' },
    shown: '$\\frac{7}{8} = 0{,}875$',
    solution: {
      uz: 'Umumiy maxraj $8$: $\\frac{6}{8} + \\frac{1}{8} = \\frac{7}{8}$.',
      ru: 'Общий знаменатель $8$: $\\frac{6}{8} + \\frac{1}{8} = \\frac{7}{8}$.',
      en: 'The common denominator is $8$: $\\frac{6}{8} + \\frac{1}{8} = \\frac{7}{8}$.'
    }
  },
  {
    id: 'alg-1',
    exam: 'sat',
    topic: { uz: 'Ifodalarni soddalashtirish', ru: 'Упрощение выражений', en: 'Simplifying expressions' },
    type: 'expression',
    stem: { uz: 'Soddalashtiring: $(x+3)^2 - x^2$', ru: 'Упростите: $(x+3)^2 - x^2$', en: 'Simplify: $(x+3)^2 - x^2$' },
    answer: { kind: 'expression', value: '6x+9' },
    shown: '$6x + 9$',
    solution: {
      uz: '$(x+3)^2 = x^2 + 6x + 9$, shuning uchun $x^2$ qisqaradi va $6x + 9$ qoladi.',
      ru: '$(x+3)^2 = x^2 + 6x + 9$, поэтому $x^2$ сокращается и остаётся $6x + 9$.',
      en: '$(x+3)^2 = x^2 + 6x + 9$, so $x^2$ cancels and $6x + 9$ is left.'
    }
  },
  {
    id: 'geo-1',
    exam: 'pm',
    topic: { uz: 'Pifagor teoremasi', ru: 'Теорема Пифагора', en: 'Pythagoras’ theorem' },
    type: 'number',
    stem: { uz: 'To‘g‘ri burchakli uchburchakning katetlari $6$ va $8$ ga teng. Gipotenuzani toping.', ru: 'Катеты прямоугольного треугольника равны $6$ и $8$. Найдите гипотенузу.', en: 'The legs of a right triangle are $6$ and $8$. Find the hypotenuse.' },
    answer: { kind: 'number', value: '10' },
    shown: '$10$',
    solution: {
      uz: '$c = \\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$.',
      ru: '$c = \\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$.',
      en: '$c = \\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$.'
    }
  },
  {
    id: 'kids-1',
    exam: 'kids',
    topic: { uz: 'Qo‘shish', ru: 'Сложение', en: 'Addition' },
    type: 'number',
    stem: { uz: 'Savatda $7$ ta olma bor edi. Oyim yana $5$ ta olma qo‘ydi. Endi nechta olma bor?', ru: 'В корзине было $7$ яблок. Мама положила ещё $5$. Сколько теперь яблок?', en: 'There were $7$ apples in the basket. Mum put in $5$ more. How many apples are there now?' },
    answer: { kind: 'number', value: '12' },
    shown: '$12$',
    solution: { uz: '$7 + 5 = 12$ ta olma.', ru: '$7 + 5 = 12$ яблок.', en: '$7 + 5 = 12$ apples.' }
  },
  {
    id: 'kids-2',
    exam: 'kids',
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
    exam: 'kids',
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
  return { id: q.id, exam: q.exam, type: q.type, topic: pick(q.topic, locale), stem: pick(q.stem, locale), options: q.options ?? null }
}
