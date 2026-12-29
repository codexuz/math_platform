/** English A2: the everyday tenses, how many, comparing, plans, duties. */
import { l } from '../kit'
import { A2_1 } from './a2-1'
import { A2_2 } from './a2-2'
import type { Course } from './plan'

export const A2: Course = {
  file: 'english-a2',
  seed: 2201,
  perPart: 5,
  title: l('Ingliz tili A2: oson qoidalar', 'Английский A2: простые правила', 'English A2: easy rules'),
  description: l(
    'Grammatika qadam-baqadam: har bir qoida avval esda qoladigan tasavvur bilan, keyin qisqa qadamlar, misollar va ko‘p uchraydigan xatolar bilan beriladi. So‘zlar ham eslab qolish uchun bog‘lanishlar bilan o‘rgatiladi. 10 ta bo‘lim, 20 ta qoida, 100 ta so‘z.',
    'Грамматика шаг за шагом: к каждому правилу — образ, который легко запомнить, затем короткие шаги, примеры и частые ошибки. Слова тоже учатся через ассоциации. 10 разделов, 20 правил, 100 слов.',
    'Grammar step by step: every rule starts with a picture that is easy to remember, then come short steps, examples and common mistakes. Words are learned through associations too. 10 units, 20 rules, 100 words.'
  ),
  units: [...A2_1, ...A2_2]
}
