/** English B1: linking past and present, conditions, the passive, reported speech. */
import { l } from '../kit'
import { B1_1 } from './b1-1'
import { B1_2 } from './b1-2'
import type { Course } from './plan'

export const B1: Course = {
  file: 'english-b1',
  seed: 2302,
  perPart: 5,
  title: l('Ingliz tili B1: oson qoidalar', 'Английский B1: простые правила', 'English B1: easy rules'),
  description: l(
    'A2 kursining davomi: Present Perfect, shart gaplar, passiv, birovning gapini yetkazish, muloyim savollar. Har bir qoida esda qoladigan tasavvur, qisqa qadamlar, misollar va ko‘p uchraydigan xatolar bilan beriladi. 10 ta bo‘lim, 20 ta qoida, 100 ta so‘z.',
    'Продолжение курса A2: Present Perfect, условные предложения, пассив, косвенная речь, вежливые вопросы. К каждому правилу — образ, который легко запомнить, короткие шаги, примеры и частые ошибки. 10 разделов, 20 правил, 100 слов.',
    'Follows English A2: the Present Perfect, conditions, the passive, reported speech, polite questions. Every rule has a picture that is easy to remember, short steps, examples and common mistakes. 10 units, 20 rules, 100 words.'
  ),
  units: [...B1_1, ...B1_2]
}
