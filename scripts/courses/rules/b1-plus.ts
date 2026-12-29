/** English B1+: storytelling, regrets, the far future, linking ideas, emphasis. */
import { l } from '../kit'
import { B1_PLUS_1 } from './b1-plus-1'
import { B1_PLUS_2 } from './b1-plus-2'
import type { Course } from './plan'

export const B1_PLUS: Course = {
  file: 'english-b1-plus',
  seed: 2403,
  perPart: 5,
  title: l('Ingliz tili B1+: oson qoidalar', 'Английский B1+: простые правила', 'English B1+: easy rules'),
  description: l(
    'B1 kursining davomi: hikoya zamonlari, uzoq kelajak, afsus va orzular, murakkab passiv, iboralar, fikrlarni bog‘lash. Har bir qoida esda qoladigan tasavvur, qisqa qadamlar, misollar va ko‘p uchraydigan xatolar bilan beriladi. 10 ta bo‘lim, 20 ta qoida, 100 ta so‘z.',
    'Продолжение курса B1: времена рассказа, далёкое будущее, сожаления и мечты, сложный пассив, фразовые глаголы, связь мыслей. К каждому правилу — образ, который легко запомнить, короткие шаги, примеры и частые ошибки. 10 разделов, 20 правил, 100 слов.',
    'Follows English B1: storytelling tenses, the far future, regrets and wishes, more of the passive, phrasal verbs, linking ideas. Every rule has a picture that is easy to remember, short steps, examples and common mistakes. 10 units, 20 rules, 100 words.'
  ),
  units: [...B1_PLUS_1, ...B1_PLUS_2]
}
