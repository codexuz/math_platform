/** Maths for grades 1–4: a short explanation, a game and exercises in every lesson; two mock tests after each half of the year. */
import { GRADE_1 } from './grade-1'
import { GRADE_2 } from './grade-2'
import { GRADE_3 } from './grade-3'
import { GRADE_4 } from './grade-4'
import { l } from './kit'
import type { CoursePlan, PartPlan, UnitPlan } from './plan'

const test = (n: number) => l(`sinov testi ${n}`, `пробный тест ${n}`, `mock test ${n}`)
const half = (units: UnitPlan[], k: 0 | 1, n: number, minutes: number): PartPlan => ({
  title: [l('1-yarim yil', '1-е полугодие', 'First half of the year'), l('2-yarim yil', '2-е полугодие', 'Second half of the year')][k]!,
  units: units.slice(k * 4, k * 4 + 4), mocks: [1, 2].map(i => ({ title: test(i), n, minutes }))
})
const GRADES: [UnitPlan[], questions: number, minutes: number][] = [[GRADE_1, 15, 25], [GRADE_2, 15, 25], [GRADE_3, 20, 35], [GRADE_4, 20, 40]]

/** A course for each grade. */
export const SCHOOL: CoursePlan[] = GRADES.map(([units, n, minutes], i) => {
  const g = i + 1
  return {
    file: `matematika-${g}-sinf`, emoji: '🧮', seed: 1420 + g,
    title: l(`${g}-sinf matematika`, `${g} класс: математика`, `Grade ${g} maths`),
    description: l(
      `${g}-sinf matematikasi: ${units.length} bo‘lim, ${units.length * 4} dars. Har darsda qisqa tushuntirish, o‘yin va mashqlar. Har bo‘limdan keyin test, har yarim yil oxirida ikkita sinov testi bor.`,
      `Математика для ${g} класса: разделов ${units.length}, уроков ${units.length * 4}. В каждом уроке короткое объяснение, игра и упражнения. Тест после каждого раздела и два пробных теста в конце каждого полугодия.`,
      `Maths for grade ${g}: ${units.length} units and ${units.length * 4} lessons. Every lesson has a short explanation, a game and exercises. There is a test after every unit and two mock tests after each half of the year.`
    ),
    perLesson: 10, perTest: 10,
    grade: g,
    parts: [half(units, 0, n, minutes), half(units, 1, n, minutes)]
  }
})
