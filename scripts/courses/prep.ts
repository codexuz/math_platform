/** Maths for the entrance exams of the Presidential and specialised schools: three stages, each with its mock tests. */
import * as A from './algebra'
import * as K from './classic'
import * as G from './geometry'
import { l, type Maker } from './kit'
import * as Z from './logic'
import * as N from './numbers'
import * as P from './primary'
import * as S from './stories'
import { thinking } from './thinking'
import type { CoursePlan, LessonPlan } from './plan'

const L = (title: ReturnType<typeof l>, text: ReturnType<typeof l>, ...tasks: (Maker | { make: Maker })[]): LessonPlan => ({ title, text, tasks: tasks.map(t => (typeof t === 'function' ? t : t.make)) })
const support = thinking('support')
const weaken = thinking('weaken')

export const PREP: CoursePlan = {
  file: 'prezident-maktabi-matematika', emoji: '🎓', seed: 20260,
  title: l('Prezident maktabiga tayyorlov: matematika', 'Подготовка в Президентскую школу: математика', 'Presidential school prep: maths'),
  description: l('Kirish imtihoniga 4–9-sinf o‘quvchilari uchun: mavzular, mashqlar, bo‘lim testlari va sinov imtihonlari. 1–7-bo‘limlar 4–5-sinflar uchun, 8–14-bo‘limlar 6–7-sinflar uchun, 15–20-bo‘limlar 8–9-sinflar uchun.', 'К вступительному экзамену для 4–9 классов: темы, упражнения, тесты по разделам и пробные экзамены. Разделы 1–7 для 4–5 классов, 8–14 для 6–7 классов, 15–20 для 8–9 классов.', 'For the entrance exam, grades 4–9: topics, exercises, unit tests and mock exams. Units 1–7 are for grades 4–5, 8–14 for grades 6–7, 15–20 for grades 8–9.'),
  perLesson: 8, perTest: 12,
  // Pupils of grades 4 to 9 share it, so each may begin at the part for their grade.
  free: true,
  level: { title: l('4–9-sinflar', '4–9 классы', 'Grades 4–9'), grade: null },
  parts: [
    {
      title: l('4–5-sinflar', '4–5 классы', 'Grades 4–5'),
      mocks: [
        { n: 20, minutes: 40, title: l('Kirish sinovi', 'Вводный пробный тест', 'Warm-up mock test') },
        { n: 30, minutes: 60, title: l('Sinov imtihoni 1', 'Пробный экзамен 1', 'Mock exam 1') },
        { n: 30, minutes: 60, title: l('Sinov imtihoni 2', 'Пробный экзамен 2', 'Mock exam 2') },
        { n: 40, minutes: 80, title: l('Katta sinov imtihoni', 'Большой пробный экзамен', 'Full mock exam') }
      ],
      units: [
        {
          title: l('Sonlar va amallar', 'Числа и действия', 'Numbers and operations'), emoji: '🔢',
          lessons: [
            L(l('Ko‘p xonali sonlar', 'Многозначные числа', 'Large numbers'), l(
              'Raqamning qiymati u turgan **xonaga** bog‘liq: $4\\,725$ sonida $7$ — yuzlar xonasida, ya’ni $700$.\n\n**Yaxlitlash.** Kerakli xonadan keyingi raqamga qaraymiz: $5$ va undan katta bo‘lsa, yuqoriga, kichik bo‘lsa, pastga yaxlitlaymiz.\n\n**Misol.** $38\\,461$ ni minglargacha yaxlitlaymiz. Keyingi raqam $4$, demak $38\\,000$.',
              'Значение цифры зависит от **разряда**: в числе $4\\,725$ цифра $7$ стоит в разряде сотен, то есть это $700$.\n\n**Округление.** Смотрим на следующую цифру: если она $5$ или больше, округляем вверх, если меньше — вниз.\n\n**Пример.** Округлим $38\\,461$ до тысяч. Следующая цифра $4$, значит, $38\\,000$.',
              'What a digit is worth depends on its **place**: in $4\\,725$ the $7$ is in the hundreds place, so it means $700$.\n\n**Rounding.** Look at the next digit: $5$ or more rounds up, less than $5$ rounds down.\n\n**Example.** Round $38\\,461$ to the nearest thousand. The next digit is $4$, so it is $38\\,000$.'
            ), K.placeValue, N.digitCards, K.pages),
            L(l('Amallar tartibi', 'Порядок действий', 'Order of operations'), l(
              'Avval **qavs** ichidagi amallar, keyin **ko‘paytirish va bo‘lish**, oxirida **qo‘shish va ayirish** bajariladi. Bir xil darajali amallar chapdan o‘ngga bajariladi.\n\n**Misol.** $20 - 12 : 4 \\cdot 2$. Avval $12 : 4 = 3$, keyin $3 \\cdot 2 = 6$, oxirida $20 - 6 = 14$.',
              'Сначала действия в **скобках**, затем **умножение и деление**, в конце **сложение и вычитание**. Действия одной ступени выполняем слева направо.\n\n**Пример.** $20 - 12 : 4 \\cdot 2$. Сначала $12 : 4 = 3$, затем $3 \\cdot 2 = 6$, в конце $20 - 6 = 14$.',
              'First **brackets**, then **multiplying and dividing**, and last **adding and subtracting**. Work from left to right within each step.\n\n**Example.** $20 - 12 : 4 \\cdot 2$. First $12 : 4 = 3$, then $3 \\cdot 2 = 6$, and last $20 - 6 = 14$.'
            ), P.orderOps([3, 4, 6, 7, 8, 9], true), N.longExpr),
            L(l('Qulay hisoblash', 'Удобный счёт', 'Clever counting'), l(
              'Hisobni osonlashtiradigan uch usul:\n• sonlarni qulay guruhlash: $25 \\cdot 17 \\cdot 4 = 100 \\cdot 17 = 1\\,700$;\n• umumiy ko‘paytuvchini qavsdan chiqarish: $36 \\cdot 47 + 36 \\cdot 53 = 36 \\cdot 100 = 3\\,600$;\n• yaxlit songa keltirish: $23 \\cdot 99 = 2\\,300 - 23 = 2\\,277$.',
              'Три приёма, которые облегчают счёт:\n• удобно сгруппировать числа: $25 \\cdot 17 \\cdot 4 = 100 \\cdot 17 = 1\\,700$;\n• вынести общий множитель: $36 \\cdot 47 + 36 \\cdot 53 = 36 \\cdot 100 = 3\\,600$;\n• перейти к круглому числу: $23 \\cdot 99 = 2\\,300 - 23 = 2\\,277$.',
              'Three ways to make the work easier:\n• group the numbers: $25 \\cdot 17 \\cdot 4 = 100 \\cdot 17 = 1\\,700$;\n• take out a common factor: $36 \\cdot 47 + 36 \\cdot 53 = 36 \\cdot 100 = 3\\,600$;\n• use a round number: $23 \\cdot 99 = 2\\,300 - 23 = 2\\,277$.'
            ), N.handy),
            L(l('Qoldiqli bo‘lish', 'Деление с остатком', 'Division with a remainder'), l(
              '$a = b \\cdot q + r$: bo‘linuvchi = bo‘luvchi · bo‘linma + qoldiq. Qoldiq har doim bo‘luvchidan **kichik**.\n\n**Misol.** $47 : 6$. $6 \\cdot 7 = 42$, qoldiq $47 - 42 = 5$.\n\nMasalalarda o‘ylab ko‘ring: $47$ kishi $6$ o‘rinli qayiqlarga tushsa, $7$ ta emas, $8$ ta qayiq kerak, chunki qolgan $5$ kishiga ham joy kerak.',
              '$a = b \\cdot q + r$: делимое = делитель · частное + остаток. Остаток всегда **меньше** делителя.\n\n**Пример.** $47 : 6$. $6 \\cdot 7 = 42$, остаток $47 - 42 = 5$.\n\nВ задачах подумайте о смысле: если $47$ человек садятся в шестиместные лодки, нужно не $7$, а $8$ лодок, ведь оставшимся $5$ тоже нужно место.',
              '$a = b \\cdot q + r$: number = divisor · quotient + remainder. The remainder is always **less** than the divisor.\n\n**Example.** $47 : 6$. $6 \\cdot 7 = 42$, and the remainder is $47 - 42 = 5$.\n\nThink about what the story needs: $47$ people in boats for $6$ need $8$ boats, not $7$, because the last $5$ need a seat too.'
            ), K.sharing, N.remainder, N.fullBoxes),
            L(l('Rim raqamlari', 'Римские цифры', 'Roman numerals'), l(
              'I $= 1$, V $= 5$, X $= 10$, L $= 50$, C $= 100$.\n\nKichik belgi kattasidan **keyin** tursa, qo‘shiladi: XII $= 12$. **Oldin** tursa, ayiriladi: IX $= 9$, XL $= 40$. Bir belgi ketma-ket uch martadan ko‘p yozilmaydi.\n\n**Misol.** $94 = 90 + 4$: XCIV.',
              'I $= 1$, V $= 5$, X $= 10$, L $= 50$, C $= 100$.\n\nЕсли меньший знак стоит **после** большего, его прибавляют: XII $= 12$. Если **перед** — вычитают: IX $= 9$, XL $= 40$. Один знак не пишут подряд больше трёх раз.\n\n**Пример.** $94 = 90 + 4$: XCIV.',
              'I $= 1$, V $= 5$, X $= 10$, L $= 50$, C $= 100$.\n\nA smaller letter **after** a larger one is added: XII $= 12$. **Before** it, it is taken away: IX $= 9$, XL $= 40$. No letter is written more than three times in a row.\n\n**Example.** $94 = 90 + 4$: XCIV.'
            ), K.romanGen)
          ]
        },
        {
          title: l('Bo‘linish', 'Делимость', 'Divisibility'), emoji: '➗',
          lessons: [
            L(l('Bo‘linish belgilari', 'Признаки делимости', 'Divisibility rules'), l(
              'Son bo‘linadi:\n• $2$ ga — oxirgi raqami juft bo‘lsa;\n• $5$ ga — $0$ yoki $5$ bilan tugasa;\n• $4$ ga — oxirgi ikki raqamidan tuzilgan son $4$ ga bo‘linsa;\n• $3$ ga ($9$ ga) — raqamlari yig‘indisi $3$ ga ($9$ ga) bo‘linsa.\n\n**Misol.** $1\\,728$: $1 + 7 + 2 + 8 = 18$, demak u $9$ ga ham, $3$ ga ham bo‘linadi.',
              'Число делится:\n• на $2$ — если последняя цифра чётная;\n• на $5$ — если оканчивается на $0$ или $5$;\n• на $4$ — если число из двух последних цифр делится на $4$;\n• на $3$ (на $9$) — если сумма цифр делится на $3$ (на $9$).\n\n**Пример.** $1\\,728$: $1 + 7 + 2 + 8 = 18$, значит, оно делится и на $9$, и на $3$.',
              'A number is divisible:\n• by $2$ if its last digit is even;\n• by $5$ if it ends in $0$ or $5$;\n• by $4$ if its last two digits form a number divisible by $4$;\n• by $3$ (or $9$) if its digit sum is divisible by $3$ (or $9$).\n\n**Example.** $1\\,728$: $1 + 7 + 2 + 8 = 18$, so it is divisible by both $9$ and $3$.'
            ), K.birds, K.divisors, N.missingDigit),
            L(l('Bo‘luvchilar va tub sonlar', 'Делители и простые числа', 'Divisors and prime numbers'), l(
              '**Tub sonning** faqat ikkita bo‘luvchisi bor: $1$ va o‘zi ($2, 3, 5, 7, 11, 13, \\ldots$). $1$ tub son emas.\n\nBo‘luvchilarni juft-juft qidirish qulay.\n\n**Misol.** $18 = 1 \\cdot 18 = 2 \\cdot 9 = 3 \\cdot 6$, bo‘luvchilari $6$ ta: $1, 2, 3, 6, 9, 18$.',
              'У **простого числа** ровно два делителя: $1$ и оно само ($2, 3, 5, 7, 11, 13, \\ldots$). $1$ — не простое.\n\nДелители удобно искать парами.\n\n**Пример.** $18 = 1 \\cdot 18 = 2 \\cdot 9 = 3 \\cdot 6$, делителей $6$: $1, 2, 3, 6, 9, 18$.',
              'A **prime number** has exactly two divisors: $1$ and itself ($2, 3, 5, 7, 11, 13, \\ldots$). $1$ is not prime.\n\nIt is easiest to look for divisors in pairs.\n\n**Example.** $18 = 1 \\cdot 18 = 2 \\cdot 9 = 3 \\cdot 6$, so it has $6$ divisors: $1, 2, 3, 6, 9, 18$.'
            ), N.countDivisors, N.primes, Z.allTrue),
            L(l('EKUB va EKUK', 'НОД и НОК', 'GCD and LCM'), l(
              '**EKUB** — ikkala sonni bo‘ladigan eng katta son. Narsalarni teng guruhlarga bo‘lganda kerak.\n**EKUK** — ikkala songa bo‘linadigan eng kichik son. «Qachon yana birga?» degan savolda kerak.\n\n**Misol.** $12 = 6 \\cdot 2$ va $18 = 6 \\cdot 3$. EKUB $6$, EKUK $6 \\cdot 2 \\cdot 3 = 36$.',
              '**НОД** — наибольшее число, на которое делятся оба числа. Нужен, когда делим предметы на равные группы.\n**НОК** — наименьшее число, которое делится на оба. Нужен в вопросе «Когда снова вместе?».\n\n**Пример.** $12 = 6 \\cdot 2$ и $18 = 6 \\cdot 3$. НОД $6$, НОК $6 \\cdot 2 \\cdot 3 = 36$.',
              'The **greatest common divisor** is the largest number that divides both. Use it to make equal groups.\nThe **least common multiple** is the smallest number both divide into. Use it for “when will they meet again?”.\n\n**Example.** $12 = 6 \\cdot 2$ and $18 = 6 \\cdot 3$. The GCD is $6$ and the LCM is $6 \\cdot 2 \\cdot 3 = 36$.'
            ), N.gcdLcm, K.buses, N.gifts)
          ]
        },
        {
          title: l('Kasrlar', 'Дроби', 'Fractions'), emoji: '🍕',
          lessons: [
            L(l('Kasrlarni taqqoslash', 'Сравнение дробей', 'Comparing fractions'), l(
              'Maxraj butun nechta teng bo‘lakka bo‘linganini, surat nechta bo‘lak olinganini bildiradi.\n\nMaxrajlar teng bo‘lsa, surati kattasi katta: $\\frac{5}{9} > \\frac{4}{9}$. Suratlar teng bo‘lsa, maxraji **kichigi** katta: $\\frac{1}{3} > \\frac{1}{5}$.\n\nBoshqa holda umumiy maxrajga keltiramiz: $\\frac{2}{3} = \\frac{8}{12}$, $\\frac{3}{4} = \\frac{9}{12}$, demak $\\frac{2}{3} < \\frac{3}{4}$.',
              'Знаменатель показывает, на сколько равных частей разделили целое, числитель — сколько частей взяли.\n\nЕсли знаменатели равны, больше дробь с большим числителем: $\\frac{5}{9} > \\frac{4}{9}$. Если равны числители, больше дробь с **меньшим** знаменателем: $\\frac{1}{3} > \\frac{1}{5}$.\n\nИначе приводим к общему знаменателю: $\\frac{2}{3} = \\frac{8}{12}$, $\\frac{3}{4} = \\frac{9}{12}$, значит, $\\frac{2}{3} < \\frac{3}{4}$.',
              'The bottom number says how many equal parts the whole is cut into, and the top number how many are taken.\n\nWith equal denominators the larger numerator wins: $\\frac{5}{9} > \\frac{4}{9}$. With equal numerators the **smaller** denominator wins: $\\frac{1}{3} > \\frac{1}{5}$.\n\nOtherwise use a common denominator: $\\frac{2}{3} = \\frac{8}{12}$ and $\\frac{3}{4} = \\frac{9}{12}$, so $\\frac{2}{3} < \\frac{3}{4}$.'
            ), P.readFraction, P.compareFractions, K.fracMap),
            L(l('Bir xil maxrajli kasrlar', 'Дроби с одинаковым знаменателем', 'Fractions with the same denominator'), l(
              'Maxrajlari teng kasrlarni qo‘shganda yoki ayirganda **maxraj o‘zgarmaydi**, faqat suratlar qo‘shiladi yoki ayiriladi.\n\n**Misol.** $\\frac{3}{8} + \\frac{2}{8} = \\frac{5}{8}$. Ko‘p uchraydigan xato — maxrajlarni ham qo‘shish: $\\frac{5}{16}$ noto‘g‘ri.',
              'При сложении и вычитании дробей с равными знаменателями **знаменатель не меняется**, складываем или вычитаем только числители.\n\n**Пример.** $\\frac{3}{8} + \\frac{2}{8} = \\frac{5}{8}$. Частая ошибка — сложить и знаменатели: $\\frac{5}{16}$ неверно.',
              'When the denominators are the same, **the denominator stays** and only the numerators are added or subtracted.\n\n**Example.** $\\frac{3}{8} + \\frac{2}{8} = \\frac{5}{8}$. A common mistake is to add the denominators too: $\\frac{5}{16}$ is wrong.'
            ), P.addFractions),
            L(l('Sonning qismi', 'Часть числа', 'A part of a number'), l(
              '**Qismini topish:** maxrajga bo‘lib, suratga ko‘paytiramiz. $20$ ning $\\frac{3}{4}$ qismi: $20 : 4 \\cdot 3 = 15$.\n\n**Butunni topish:** suratga bo‘lib, maxrajga ko‘paytiramiz. Sonning $\\frac{3}{4}$ qismi $15$ bo‘lsa, son: $15 : 3 \\cdot 4 = 20$.',
              '**Найти часть:** делим на знаменатель и умножаем на числитель. $\\frac{3}{4}$ от $20$: $20 : 4 \\cdot 3 = 15$.\n\n**Найти целое:** делим на числитель и умножаем на знаменатель. Если $\\frac{3}{4}$ числа — это $15$, то число: $15 : 3 \\cdot 4 = 20$.',
              '**To find a part:** divide by the denominator and multiply by the numerator. $\\frac{3}{4}$ of $20$ is $20 : 4 \\cdot 3 = 15$.\n\n**To find the whole:** divide by the numerator and multiply by the denominator. If $\\frac{3}{4}$ of a number is $15$, the number is $15 : 3 \\cdot 4 = 20$.'
            ), K.fracOf, P.partOf(120), N.wholeFromPart),
            L(l('O‘nli kasrlar', 'Десятичные дроби', 'Decimals'), l(
              '$0{,}1 = \\frac{1}{10}$, $0{,}01 = \\frac{1}{100}$. Oxiriga nol qo‘shilsa, qiymat o‘zgarmaydi: $0{,}5 = 0{,}50$.\n\nTaqqoslaganda xonama-xona qaraymiz: $0{,}5 > 0{,}45$, chunki $0{,}50 > 0{,}45$. Qo‘shganda vergulni vergul ostiga yozamiz.\n\n**Misol.** $3{,}45 + 1{,}2 = 3{,}45 + 1{,}20 = 4{,}65$.',
              '$0{,}1 = \\frac{1}{10}$, $0{,}01 = \\frac{1}{100}$. Нули в конце значение не меняют: $0{,}5 = 0{,}50$.\n\nСравниваем по разрядам: $0{,}5 > 0{,}45$, потому что $0{,}50 > 0{,}45$. При сложении пишем запятую под запятой.\n\n**Пример.** $3{,}45 + 1{,}2 = 3{,}45 + 1{,}20 = 4{,}65$.',
              '$0.1 = \\frac{1}{10}$ and $0.01 = \\frac{1}{100}$. Zeros at the end change nothing: $0.5 = 0.50$.\n\nCompare place by place: $0.5 > 0.45$, because $0.50 > 0.45$. When adding, line up the decimal points.\n\n**Example.** $3.45 + 1.2 = 3.45 + 1.20 = 4.65$.'
            ), N.decOrder, N.decAdd)
          ]
        },
        {
          title: l('Matnli masalalar', 'Текстовые задачи', 'Word problems'), emoji: '🚗',
          lessons: [
            L(l('Harakat', 'Движение', 'Motion'), l(
              '$s = v \\cdot t$: yo‘l = tezlik · vaqt. Bundan $v = s : t$ va $t = s : v$.\n\n**Bir-biriga qarab** yoki qarama-qarshi yurganda tezliklar **qo‘shiladi**, biri ikkinchisini **quvganda** — **ayiriladi**.\n\n**Misol.** Oraliq $300$ km, tezliklar $60$ va $40$ km/soat. Uchrashuv: $300 : (60 + 40) = 3$ soatdan keyin.',
              '$s = v \\cdot t$: путь = скорость · время. Отсюда $v = s : t$ и $t = s : v$.\n\nПри движении **навстречу** или в разные стороны скорости **складывают**, когда один **догоняет** другого — **вычитают**.\n\n**Пример.** Расстояние $300$ км, скорости $60$ и $40$ км/ч. Встреча через $300 : (60 + 40) = 3$ ч.',
              '$s = v \\cdot t$: distance = speed · time. So $v = s : t$ and $t = s : v$.\n\nMoving **towards** each other or apart, the speeds are **added**. When one is **chasing** the other, they are **subtracted**.\n\n**Example.** The distance is $300$ km and the speeds are $60$ and $40$ km/h. They meet after $300 : (60 + 40) = 3$ hours.'
            ), S.speed, K.motion, S.apart),
            L(l('Narx va pul', 'Цена и деньги', 'Prices and money'), l(
              'Qiymat = narx · miqdor. Qaytim = berilgan pul − qiymat. Chegirmada avval chegirma summasini topamiz, keyin ayiramiz.\n\n**Misol.** $3$ ta daftar va $2$ ta ruchka $19$ ming so‘m, ruchka $2$ ming so‘m. Daftarlar: $19 - 2 \\cdot 2 = 15$, bittasi $15 : 3 = 5$ ming so‘m.',
              'Стоимость = цена · количество. Сдача = деньги − стоимость. При скидке сначала находим её размер, потом вычитаем.\n\n**Пример.** $3$ тетради и $2$ ручки стоят $19$ тыс. сум, ручка $2$ тыс. сум. Тетради: $19 - 2 \\cdot 2 = 15$, одна $15 : 3 = 5$ тыс. сум.',
              'Cost = price · quantity. Change = money given − cost. For a discount, find how much comes off, then subtract.\n\n**Example.** $3$ notebooks and $2$ pens cost $19$ thousand soum and a pen is $2$ thousand. The notebooks cost $19 - 2 \\cdot 2 = 15$, so one is $15 : 3 = 5$ thousand soum.'
            ), K.money, S.bargain, S.taxi, S.savings),
            L(l('Yig‘indi, ayirma va karra', 'Сумма, разность, кратность', 'Sums, differences and multiples'), l(
              'Ikki sonning yig‘indisi va ayirmasi ma’lum bo‘lsa:\n• katta son $=$ (yig‘indi $+$ ayirma) $: 2$;\n• kichik son $=$ (yig‘indi $-$ ayirma) $: 2$.\n\n«Biri ikkinchisidan $3$ marta ko‘p» bo‘lsa, jami $3 + 1 = 4$ ta teng ulush bor.\n\n**Misol.** Yig‘indi $40$, ayirma $6$: $(40 + 6) : 2 = 23$ va $17$.',
              'Если известны сумма и разность двух чисел:\n• большее $=$ (сумма $+$ разность) $: 2$;\n• меньшее $=$ (сумма $-$ разность) $: 2$.\n\nЕсли «одно в $3$ раза больше другого», всего $3 + 1 = 4$ равные части.\n\n**Пример.** Сумма $40$, разность $6$: $(40 + 6) : 2 = 23$ и $17$.',
              'When you know the sum and the difference of two numbers:\n• the larger is (sum $+$ difference) $: 2$;\n• the smaller is (sum $-$ difference) $: 2$.\n\nIf one is “$3$ times the other”, there are $3 + 1 = 4$ equal parts.\n\n**Example.** Sum $40$, difference $6$: $(40 + 6) : 2 = 23$ and $17$.'
            ), S.sumDiff, S.timesMore, S.headsLegs),
            L(l('Yoshga doir masalalar', 'Задачи на возраст', 'Ages'), l(
              'Yillar o‘tsa ham, yoshlar **farqi o‘zgarmaydi**. Har kim bir xil miqdorda ulg‘ayadi, shuning uchun $n$ yildan keyin ikki kishining yoshlari yig‘indisi $2n$ ga oshadi.\n\n**Misol.** Ota $36$, o‘g‘il $8$ yoshda. Farq $28$. Ota $3$ marta katta bo‘lganda farq $2$ ulush: o‘g‘il $28 : 2 = 14$ yoshda, ya’ni $6$ yildan keyin.',
              'Проходят годы, но **разница возрастов не меняется**. Все взрослеют одинаково, поэтому через $n$ лет сумма возрастов двоих вырастет на $2n$.\n\n**Пример.** Отцу $36$, сыну $8$. Разница $28$. Когда отец будет старше втрое, разница — $2$ части: сыну $28 : 2 = 14$, то есть через $6$ лет.',
              'Years pass, but **the difference in ages stays the same**. Everyone grows older by the same amount, so in $n$ years the sum of two ages grows by $2n$.\n\n**Example.** A father is $36$ and his son $8$. The difference is $28$. When the father is $3$ times as old, the difference is $2$ parts: the son is $28 : 2 = 14$, which is in $6$ years.'
            ), K.age, S.ageSum),
            L(l('Vaqt va kalendar', 'Время и календарь', 'Time and the calendar'), l(
              '$1$ soat $= 60$ daqiqa, $1$ hafta $= 7$ kun. Hafta kuni har $7$ kunda takrorlanadi, shuning uchun o‘tgan kunlarni $7$ ga bo‘lib, **qoldiqqa** qaraymiz.\n\n**Misol.** Bugun seshanba. $17$ kundan keyin: $17 = 7 \\cdot 2 + 3$, seshanbadan $3$ kun keyin — juma.',
              '$1$ час $= 60$ минут, $1$ неделя $= 7$ дней. День недели повторяется через $7$ дней, поэтому делим число дней на $7$ и смотрим на **остаток**.\n\n**Пример.** Сегодня вторник. Через $17$ дней: $17 = 7 \\cdot 2 + 3$, через $3$ дня после вторника — пятница.',
              '$1$ hour $= 60$ minutes and $1$ week $= 7$ days. The day of the week repeats every $7$ days, so divide the days by $7$ and look at the **remainder**.\n\n**Example.** Today is Tuesday. In $17$ days: $17 = 7 \\cdot 2 + 3$, and $3$ days after Tuesday is Friday.'
            ), K.calendar, P.elapsed(true))
          ]
        },
        {
          title: l('Shakllar va o‘lchovlar', 'Фигуры и измерения', 'Shapes and measures'), emoji: '📐',
          lessons: [
            L(l('Perimetr va yuza', 'Периметр и площадь', 'Perimeter and area'), l(
              '**Perimetr** — tomonlar uzunliklari yig‘indisi. **Yuza** — shakl ichiga nechta birlik kvadrat sig‘ishi.\n\nTo‘g‘ri to‘rtburchak uchun $P = 2(a + b)$, $S = a \\cdot b$.\n\nMurakkab shaklni to‘g‘ri to‘rtburchaklarga ajratamiz yoki katta shakldan kesilgan qismini ayiramiz. «Zinapoya» shaklning perimetri uni o‘rab turgan to‘g‘ri to‘rtburchaknikiga teng.',
              '**Периметр** — сумма длин сторон. **Площадь** — сколько единичных квадратов помещается внутри.\n\nДля прямоугольника $P = 2(a + b)$, $S = a \\cdot b$.\n\nСложную фигуру делим на прямоугольники или вычитаем вырезанную часть из большой. Периметр «лестницы» равен периметру прямоугольника вокруг неё.',
              'The **perimeter** is the sum of the sides. The **area** is how many unit squares fit inside.\n\nFor a rectangle $P = 2(a + b)$ and $S = a \\cdot b$.\n\nSplit a complicated shape into rectangles, or take the missing piece away from a larger one. A “staircase” shape has the same perimeter as the rectangle around it.'
            ), G.squareFrom, K.lShape, K.gridShape),
            L(l('Burchaklar', 'Углы', 'Angles'), l(
              'To‘g‘ri burchak $90^\\circ$, yoyiq burchak $180^\\circ$, to‘liq aylanish $360^\\circ$.\n\nSoatda qo‘shni raqamlar orasi $30^\\circ$. Minut mili $1$ daqiqada $6^\\circ$, soat mili esa $0{,}5^\\circ$ buriladi.\n\n**Misol.** Soat 3:30. Minut mili $180^\\circ$ da, soat mili $90^\\circ + 15^\\circ = 105^\\circ$ da. Orasi $75^\\circ$.',
              'Прямой угол $90^\\circ$, развёрнутый $180^\\circ$, полный оборот $360^\\circ$.\n\nНа часах между соседними числами $30^\\circ$. Минутная стрелка за минуту проходит $6^\\circ$, часовая — $0{,}5^\\circ$.\n\n**Пример.** 3:30. Минутная стрелка на $180^\\circ$, часовая на $90^\\circ + 15^\\circ = 105^\\circ$. Между ними $75^\\circ$.',
              'A right angle is $90^\\circ$, a straight angle $180^\\circ$ and a full turn $360^\\circ$.\n\nOn a clock, neighbouring numbers are $30^\\circ$ apart. In one minute the minute hand turns $6^\\circ$ and the hour hand $0.5^\\circ$.\n\n**Example.** At 3:30 the minute hand is at $180^\\circ$ and the hour hand at $90^\\circ + 15^\\circ = 105^\\circ$. The angle between them is $75^\\circ$.'
            ), G.straightAngle, K.clock),
            L(l('Shakllarni sanash', 'Подсчёт фигур', 'Counting shapes'), l(
              'Tartib bilan sanang: avval eng kichik shakllar, keyin ikkitasidan tuzilganlar, keyin uchtasidan va hokazo.\n\n**Misol.** Asosi $3$ bo‘lakka bo‘lingan uchburchakda: $3$ ta kichik, $2$ ta ikkitalik, $1$ ta butun. Jami $3 + 2 + 1 = 6$ ta uchburchak.',
              'Считайте по порядку: сначала самые маленькие фигуры, потом составленные из двух, потом из трёх и так далее.\n\n**Пример.** В треугольнике, основание которого разбито на $3$ части: $3$ маленьких, $2$ двойных, $1$ целый. Всего $3 + 2 + 1 = 6$.',
              'Count in order: first the smallest shapes, then those made of two, then of three, and so on.\n\n**Example.** A triangle whose base is cut into $3$ parts has $3$ small ones, $2$ doubles and $1$ whole. That is $3 + 2 + 1 = 6$ triangles.'
            ), K.triangles, G.countRects, P.sidesOf()),
            L(l('Kub va quti', 'Куб и коробка', 'Cubes and boxes'), l(
              'Qutining hajmi: $V = a \\cdot b \\cdot c$. To‘la sirti: $S = 2(ab + bc + ac)$, chunki qarama-qarshi yoqlar teng.\n\nKubning $6$ ta yog‘i, $12$ ta qirrasi va $8$ ta uchi bor.\n\n**Misol.** $3 \\times 4 \\times 5$ quti: $V = 60$, $S = 2(12 + 20 + 15) = 94$.',
              'Объём коробки: $V = a \\cdot b \\cdot c$. Полная поверхность: $S = 2(ab + bc + ac)$, ведь противоположные грани равны.\n\nУ куба $6$ граней, $12$ рёбер и $8$ вершин.\n\n**Пример.** Коробка $3 \\times 4 \\times 5$: $V = 60$, $S = 2(12 + 20 + 15) = 94$.',
              'The volume of a box is $V = a \\cdot b \\cdot c$. Its surface is $S = 2(ab + bc + ac)$, because opposite faces are equal.\n\nA cube has $6$ faces, $12$ edges and $8$ corners.\n\n**Example.** A $3 \\times 4 \\times 5$ box has $V = 60$ and $S = 2(12 + 20 + 15) = 94$.'
            ), K.cubes, G.boxVolume),
            L(l('O‘lchov birliklari', 'Единицы измерения', 'Units'), l(
              '$1$ km $= 1\\,000$ m, $1$ m $= 100$ sm, $1$ sm $= 10$ mm.\n$1$ t $= 1\\,000$ kg, $1$ kg $= 1\\,000$ g.\n$1$ soat $= 60$ daqiqa, $1$ l $= 1\\,000$ ml.\n\nKatta birlikdan kichigiga o‘tganda **ko‘paytiramiz**, kichigidan kattasiga o‘tganda **bo‘lamiz**.',
              '$1$ км $= 1\\,000$ м, $1$ м $= 100$ см, $1$ см $= 10$ мм.\n$1$ т $= 1\\,000$ кг, $1$ кг $= 1\\,000$ г.\n$1$ ч $= 60$ мин, $1$ л $= 1\\,000$ мл.\n\nОт крупной единицы к мелкой **умножаем**, от мелкой к крупной **делим**.',
              '$1$ km $= 1\\,000$ m, $1$ m $= 100$ cm, $1$ cm $= 10$ mm.\n$1$ t $= 1\\,000$ kg, $1$ kg $= 1\\,000$ g.\n$1$ h $= 60$ min, $1$ l $= 1\\,000$ ml.\n\nGoing to a smaller unit, **multiply**. Going to a larger unit, **divide**.'
            ), P.units(['length', 'mass', 'time', 'volume'], true), P.units(['length', 'mass', 'time', 'volume'], false))
          ]
        },
        {
          title: l('Ma’lumotlar', 'Данные', 'Data'), emoji: '📊',
          lessons: [
            L(l('Jadval va diagramma', 'Таблицы и диаграммы', 'Tables and charts'), l(
              'Avval diagramma **nima haqida** ekanini va o‘qdagi bir bo‘linma nechaga tengligini aniqlang. Keyin savolga kerakli ustunlarnigina o‘qing.\n\n«Qancha ko‘p?» — ayirma, «Hammasi qancha?» — yig‘indi.',
              'Сначала поймите, **о чём** диаграмма и чему равно одно деление на оси. Потом читайте только те столбцы, которые нужны для ответа.\n\n«На сколько больше?» — разность, «Сколько всего?» — сумма.',
              'First find out **what** the chart is about and how much one step on the axis is worth. Then read only the bars you need.\n\n“How many more?” means a difference; “how many altogether?” means a sum.'
            ), P.readTable, K.barChart, K.heights),
            L(l('O‘rta arifmetik', 'Среднее арифметическое', 'The average'), l(
              'O‘rta arifmetik $=$ yig‘indi $:$ sonlar soni. Bundan yig‘indi $=$ o‘rtacha $\\cdot$ soni.\n\n**Misol.** $4$ ta test o‘rtachasi $80$. Beshinchisidan keyin o‘rtacha $82$ bo‘lishi uchun: $5 \\cdot 82 - 4 \\cdot 80 = 410 - 320 = 90$ ball kerak.',
              'Среднее $=$ сумма $:$ количество. Отсюда сумма $=$ среднее $\\cdot$ количество.\n\n**Пример.** Среднее за $4$ теста — $80$. Чтобы после пятого стало $82$: $5 \\cdot 82 - 4 \\cdot 80 = 410 - 320 = 90$ баллов.',
              'Average $=$ sum $:$ how many. So the sum $=$ average $\\cdot$ how many.\n\n**Example.** The average of $4$ tests is $80$. To reach $82$ after the fifth you need $5 \\cdot 82 - 4 \\cdot 80 = 410 - 320 = 90$ points.'
            ), K.average)
          ]
        },
        {
          title: l('Mantiq', 'Логика', 'Logic'), emoji: '🧩',
          lessons: [
            L(l('Qonuniyatlar', 'Закономерности', 'Patterns'), l(
              'Qo‘shni sonlar orasidagi **farqni** yozib chiqing. Farq bir xil bo‘lmasa, tekshiring: ko‘paytirish bormi, ikki qoida navbatlashadimi, yoki sonlar kvadratlarmi ($1, 4, 9, 16$)?\n\nTakrorlanuvchi shakllarda o‘rin raqamini guruh uzunligiga bo‘lib, qoldiqqa qarang.',
              'Выпишите **разности** соседних чисел. Если они не одинаковы, проверьте: нет ли умножения, не чередуются ли два правила, не квадраты ли это ($1, 4, 9, 16$)?\n\nЕсли фигуры повторяются, разделите номер места на длину группы и посмотрите на остаток.',
              'Write down the **differences** between neighbours. If they are not all the same, check for multiplying, two rules taking turns, or square numbers ($1, 4, 9, 16$).\n\nWhen shapes repeat, divide the place number by the length of the group and look at the remainder.'
            ), K.sequence, K.dots, Z.repeating),
            L(l('Tarozi va sehrli kvadrat', 'Весы и магические квадраты', 'Scales and magic squares'), l(
              'Muvozanatdagi ikki tarozini solishtiring: birida **nima ortiqcha** bo‘lsa, og‘irliklar farqi o‘shaniki.\n\nSehrli kvadratda har bir qator, ustun va diagonal yig‘indisi teng. Ikki soni ma’lum qatordan boshlang.',
              'Сравните двое уравновешенных весов: **что лишнее** на одних, то и даёт разницу в весе.\n\nВ магическом квадрате суммы строк, столбцов и диагоналей равны. Начните с линии, где известны два числа.',
              'Compare two balanced scales: **whatever is extra** on one explains the difference in weight.\n\nIn a magic square every row, column and diagonal has the same sum. Start with a line where two numbers are known.'
            ), K.balance, K.magic),
            L(l('Navbat va tartib', 'Очередь и порядок', 'Queues and order'), l(
              'Ko‘p xato **bitta** farqda bo‘ladi:\n• navbatda boshidan $a$-, oxiridan $b$-bo‘lsangiz, jami $a + b - 1$ kishi (siz ikki marta sanaldingiz);\n• $n$ ta daraxt orasida $n - 1$ ta oraliq bor.\n\nKim kimdan baland kabi masalalarda ismlarni bir chiziqqa yozib boring.',
              'Чаще всего ошибаются на **единицу**:\n• если вы $a$-й с начала и $b$-й с конца, всего $a + b - 1$ человек (вас посчитали дважды);\n• между $n$ деревьями $n - 1$ промежутков.\n\nВ задачах «кто выше кого» записывайте имена в одну линию.',
              'Most mistakes here are out by **one**:\n• if you are number $a$ from the front and $b$ from the back, there are $a + b - 1$ people (you were counted twice);\n• between $n$ trees there are $n - 1$ gaps.\n\nIn “who is taller” problems, write the names on one line.'
            ), Z.queue, Z.ranking, Z.pigeonhole),
            L(l('Shifr, sxema va yangi amal', 'Шифры, схемы и новые действия', 'Codes, charts and new rules'), l(
              'Notanish qoida berilsa, shoshmang: uni avval **misolda** sinab ko‘ring, keyin savolga qo‘llang.\n\n**Misol.** $a \\ast b = 2a + b$ bo‘lsa, $3 \\ast 4 = 2 \\cdot 3 + 4 = 10$. Tartib muhim: $4 \\ast 3 = 11$.\n\nSxemada har bir shartni tekshirib, faqat o‘sha yo‘l bo‘ylab yuring.',
              'Если дано незнакомое правило, не спешите: сначала проверьте его **на примере**, потом применяйте к вопросу.\n\n**Пример.** Если $a \\ast b = 2a + b$, то $3 \\ast 4 = 2 \\cdot 3 + 4 = 10$. Порядок важен: $4 \\ast 3 = 11$.\n\nВ схеме проверяйте каждое условие и идите только по нужной стрелке.',
              'When a rule is new, take your time: try it **on an example** first, then use it on the question.\n\n**Example.** If $a \\ast b = 2a + b$, then $3 \\ast 4 = 2 \\cdot 3 + 4 = 10$. The order matters: $4 \\ast 3 = 11$.\n\nIn a chart, check each statement and follow only that arrow.'
            ), Z.cipher, K.tree, Z.newRule),
            L(l('Rost va yolg‘on', 'Правда и ложь', 'True or false'), l(
              'Fikrni **inkor qilish** uchun bitta misol yetadi. «Barcha tub sonlar toq» — noto‘g‘ri, chunki $2$ bor.\n\n«Kim rost gapiryapti?» masalasida har bir holatni navbat bilan faraz qilib, rost gaplar sonini sanang. Shartga mos keladigan holat bitta qoladi.',
              'Чтобы **опровергнуть** утверждение, хватит одного примера. «Все простые числа нечётные» — неверно, потому что есть $2$.\n\nВ задаче «Кто говорит правду?» по очереди предположите каждый случай и посчитайте верные фразы. Подойдёт только один случай.',
              'One example is enough to **disprove** a claim. “All primes are odd” is false because of $2$.\n\nIn “who is telling the truth?” problems, try each case in turn and count the true statements. Only one case will fit.'
            ), Z.truth, Z.always)
          ]
        }
      ]
    },
    {
      title: l('6–7-sinflar', '6–7 классы', 'Grades 6–7'),
      mocks: [
        { n: 20, minutes: 40, title: l('Kirish sinovi', 'Вводный пробный тест', 'Warm-up mock test') },
        { n: 30, minutes: 60, title: l('Sinov imtihoni 1', 'Пробный экзамен 1', 'Mock exam 1') },
        { n: 30, minutes: 60, title: l('Sinov imtihoni 2', 'Пробный экзамен 2', 'Mock exam 2') },
        { n: 40, minutes: 80, title: l('Katta sinov imtihoni', 'Большой пробный экзамен', 'Full mock exam') }
      ],
      units: [
        {
          title: l('Kasrlar ustida amallar', 'Действия с дробями', 'Working with fractions'), emoji: '🍰',
          lessons: [
            L(l('Har xil maxrajli kasrlar', 'Дроби с разными знаменателями', 'Fractions with different denominators'), l(
              'Avval kasrlarni **umumiy maxrajga** (maxrajlarning EKUKiga) keltiramiz, keyin suratlarni qo‘shamiz yoki ayiramiz va natijani qisqartiramiz.\n\n**Misol.** $\\frac{5}{6} - \\frac{3}{4} = \\frac{10}{12} - \\frac{9}{12} = \\frac{1}{12}$.',
              'Сначала приводим дроби к **общему знаменателю** (НОК знаменателей), потом складываем или вычитаем числители и сокращаем.\n\n**Пример.** $\\frac{5}{6} - \\frac{3}{4} = \\frac{10}{12} - \\frac{9}{12} = \\frac{1}{12}$.',
              'First bring the fractions to a **common denominator** (the LCM of the denominators), then add or subtract the numerators and simplify.\n\n**Example.** $\\frac{5}{6} - \\frac{3}{4} = \\frac{10}{12} - \\frac{9}{12} = \\frac{1}{12}$.'
            ), N.addUnlike),
            L(l('Kasrlarni ko‘paytirish va bo‘lish', 'Умножение и деление дробей', 'Multiplying and dividing fractions'), l(
              '$\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}$. Bo‘lishda ikkinchi kasr **ag‘dariladi**: $\\frac{a}{b} : \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$.\n\nKo‘paytirishdan oldin qisqartirsangiz, hisob osonlashadi.\n\n**Misol.** $\\frac{4}{9} : \\frac{2}{3} = \\frac{4}{9} \\cdot \\frac{3}{2} = \\frac{2}{3}$.',
              '$\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}$. При делении вторую дробь **переворачиваем**: $\\frac{a}{b} : \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$.\n\nСокращайте до умножения — считать будет легче.\n\n**Пример.** $\\frac{4}{9} : \\frac{2}{3} = \\frac{4}{9} \\cdot \\frac{3}{2} = \\frac{2}{3}$.',
              '$\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}$. To divide, **turn over** the second fraction: $\\frac{a}{b} : \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}$.\n\nSimplify before you multiply and the numbers stay small.\n\n**Example.** $\\frac{4}{9} : \\frac{2}{3} = \\frac{4}{9} \\cdot \\frac{3}{2} = \\frac{2}{3}$.'
            ), N.mulDivFractions, N.tank),
            L(l('O‘nli kasrlar ustida amallar', 'Действия с десятичными дробями', 'Working with decimals'), l(
              'Ko‘paytirishda vergulga e’tibor bermay ko‘paytiramiz, keyin ikkala sondagi verguldan keyingi xonalar sonicha xona ajratamiz: $1{,}2 \\cdot 0{,}3 = 0{,}36$.\n\nBo‘lishda ikkala sonni $10$ ga (yoki $100$ ga) ko‘paytirib, bo‘luvchini butun songa aylantiramiz: $4{,}5 : 0{,}5 = 45 : 5 = 9$.',
              'Умножаем, не обращая внимания на запятые, потом отделяем столько знаков, сколько их после запятой в обоих числах: $1{,}2 \\cdot 0{,}3 = 0{,}36$.\n\nПри делении умножаем оба числа на $10$ (или $100$), чтобы делитель стал целым: $4{,}5 : 0{,}5 = 45 : 5 = 9$.',
              'Multiply as if there were no points, then count off as many decimal places as both numbers have together: $1.2 \\cdot 0.3 = 0.36$.\n\nTo divide, multiply both numbers by $10$ (or $100$) so that the divisor is whole: $4.5 : 0.5 = 45 : 5 = 9$.'
            ), N.decMul, N.decAdd)
          ]
        },
        {
          title: l('Nisbat va foiz', 'Отношения и проценты', 'Ratio and percent'), emoji: '💯',
          lessons: [
            L(l('Nisbat', 'Отношение', 'Ratio'), l(
              '$a : b$ nisbatda bo‘lish uchun jami **ulushlar sonini** topamiz: $a + b$. Keyin bitta ulushni hisoblaymiz.\n\n**Misol.** $35$ ni $2 : 3$ nisbatda bo‘lamiz: $35 : 5 = 7$, ulushlar $14$ va $21$.\n\nMasshtab ham nisbat: $1 : 100\\,000$ da $1$ sm — bu $1$ km.',
              'Чтобы разделить в отношении $a : b$, находим **число частей** $a + b$, затем одну часть.\n\n**Пример.** Делим $35$ в отношении $2 : 3$: $35 : 5 = 7$, получаем $14$ и $21$.\n\nМасштаб — тоже отношение: при $1 : 100\\,000$ один сантиметр — это $1$ км.',
              'To share in the ratio $a : b$, count the **parts**, $a + b$, and then find one part.\n\n**Example.** Share $35$ in the ratio $2 : 3$: $35 : 5 = 7$, so the shares are $14$ and $21$.\n\nA map scale is a ratio too: at $1 : 100\\,000$, $1$ cm stands for $1$ km.'
            ), N.ratioSplit, G.mapScale),
            L(l('Proporsiya', 'Пропорция', 'Proportion'), l(
              '**To‘g‘ri proporsional:** biri necha marta oshsa, ikkinchisi ham shuncha oshadi (kitob soni va narx).\n**Teskari proporsional:** biri oshsa, ikkinchisi shuncha marta kamayadi (ishchilar soni va kunlar).\n\n**Misol.** $6$ ishchi $10$ kunda bajargan ish $60$ ishchi kuni. $5$ ishchi $60 : 5 = 12$ kunda bajaradi.',
              '**Прямая пропорциональность:** во сколько раз растёт одно, во столько раз и другое (число книг и стоимость).\n**Обратная:** одно растёт, другое во столько же раз уменьшается (рабочие и дни).\n\n**Пример.** $6$ рабочих за $10$ дней — это $60$ человеко-дней. $5$ рабочих справятся за $60 : 5 = 12$ дней.',
              '**Direct proportion:** when one grows, the other grows as many times (books and cost).\n**Inverse proportion:** when one grows, the other shrinks as many times (workers and days).\n\n**Example.** $6$ workers for $10$ days is $60$ worker-days. $5$ workers need $60 : 5 = 12$ days.'
            ), N.proportion),
            L(l('Foiz', 'Проценты', 'Percent'), l(
              '$1\\%$ — sonning yuzdan bir qismi.\n• Sonning $p\\%$ i: son $: 100 \\cdot p$.\n• $p\\%$ i ma’lum bo‘lsa, son: qism $: p \\cdot 100$.\n\nTez usul: $50\\%$ — yarmi, $25\\%$ — choragi, $10\\%$ — o‘ndan biri.\n\n**Misol.** $240$ ning $15\\%$ i: $24 + 12 = 36$.',
              '$1\\%$ — сотая часть числа.\n• $p\\%$ от числа: число $: 100 \\cdot p$.\n• Если известны $p\\%$, то число: часть $: p \\cdot 100$.\n\nБыстро: $50\\%$ — половина, $25\\%$ — четверть, $10\\%$ — десятая часть.\n\n**Пример.** $15\\%$ от $240$: $24 + 12 = 36$.',
              '$1\\%$ is one hundredth of a number.\n• $p\\%$ of a number: number $: 100 \\cdot p$.\n• If you know what $p\\%$ is, the number is part $: p \\cdot 100$.\n\nShortcuts: $50\\%$ is half, $25\\%$ a quarter, $10\\%$ a tenth.\n\n**Example.** $15\\%$ of $240$ is $24 + 12 = 36$.'
            ), N.percentOf, Z.pieData),
            L(l('Narx o‘zgarishi', 'Изменение цены', 'Changing prices'), l(
              'Necha foizga o‘zgarganini topish uchun farqni **eski** qiymatga bo‘lamiz.\n\nKetma-ket o‘zgarishlarda ikkinchi foiz **yangi** narxdan olinadi. $100$ ming so‘m $10\\%$ oshib, keyin $10\\%$ tushsa: $100 \\to 110 \\to 99$, avvalgi narxga qaytmaydi.',
              'Чтобы узнать, на сколько процентов изменилась цена, делим разницу на **старое** значение.\n\nПри нескольких изменениях второй процент берут от **новой** цены. $100$ тыс. сум $+10\\%$, потом $-10\\%$: $100 \\to 110 \\to 99$, к прежней цене не вернёмся.',
              'To find the percent change, divide the difference by the **old** value.\n\nWhen changes follow each other, the second percent is taken from the **new** price. $100$ thousand soum up $10\\%$ and then down $10\\%$: $100 \\to 110 \\to 99$, not back to where it was.'
            ), N.percentChange, N.percentTwice, S.offers),
            L(l('Eritmalar', 'Растворы', 'Solutions'), l(
              'Konsentratsiya $=$ modda massasi $:$ eritma massasi $\\cdot\\ 100\\%$.\n\nSuv qo‘shilganda **tuz miqdori o‘zgarmaydi**, faqat umumiy massa oshadi.\n\n**Misol.** $200$ g $15\\%$ li eritmada $30$ g tuz bor. $100$ g suv qo‘shsak: $30 : 300 \\cdot 100 = 10\\%$.',
              'Концентрация $=$ масса вещества $:$ масса раствора $\\cdot\\ 100\\%$.\n\nКогда добавляют воду, **соли остаётся столько же**, растёт только общая масса.\n\n**Пример.** В $200$ г $15\\%$-го раствора $30$ г соли. Добавим $100$ г воды: $30 : 300 \\cdot 100 = 10\\%$.',
              'Concentration $=$ mass of the substance $:$ mass of the solution $\\cdot\\ 100\\%$.\n\nWhen water is added, **the salt stays the same** and only the total mass grows.\n\n**Example.** $200$ g of a $15\\%$ solution holds $30$ g of salt. Add $100$ g of water: $30 : 300 \\cdot 100 = 10\\%$.'
            ), N.mixture(false))
          ]
        },
        {
          title: l('Butun sonlar va tenglamalar', 'Целые числа и уравнения', 'Integers and equations'), emoji: '⚖️',
          lessons: [
            L(l('Manfiy sonlar', 'Отрицательные числа', 'Negative numbers'), l(
              'Manfiy sonni ayirish — qo‘shish demak: $5 - (-3) = 8$.\n\nIshoralar **bir xil** bo‘lsa, ko‘paytma va bo‘linma musbat, **har xil** bo‘lsa, manfiy: $(-4) \\cdot (-6) = 24$, $(-4) \\cdot 6 = -24$.\n\n**Misol.** $-7 + 12 = 5$, $-7 - 12 = -19$.',
              'Вычесть отрицательное — значит прибавить: $5 - (-3) = 8$.\n\nЕсли знаки **одинаковые**, произведение и частное положительны, если **разные** — отрицательны: $(-4) \\cdot (-6) = 24$, $(-4) \\cdot 6 = -24$.\n\n**Пример.** $-7 + 12 = 5$, $-7 - 12 = -19$.',
              'Subtracting a negative means adding: $5 - (-3) = 8$.\n\nWith **the same** signs a product or quotient is positive, with **different** signs it is negative: $(-4) \\cdot (-6) = 24$ and $(-4) \\cdot 6 = -24$.\n\n**Example.** $-7 + 12 = 5$ and $-7 - 12 = -19$.'
            ), N.signed),
            L(l('Harfli ifodalar', 'Буквенные выражения', 'Expressions'), l(
              'Ifoda qiymatini topish uchun harf o‘rniga son qo‘yamiz: $x = 4$ da $3x + 2 = 3 \\cdot 4 + 2 = 14$.\n\nO‘xshash hadlarni yig‘amiz: $5x - 2x = 3x$. Qavs oldida minus bo‘lsa, ichidagi **barcha** ishoralar o‘zgaradi: $-(x - 3) = -x + 3$.',
              'Чтобы найти значение выражения, подставляем число вместо буквы: при $x = 4$ $3x + 2 = 3 \\cdot 4 + 2 = 14$.\n\nПриводим подобные: $5x - 2x = 3x$. Если перед скобкой минус, меняются **все** знаки внутри: $-(x - 3) = -x + 3$.',
              'To find the value of an expression, put the number in place of the letter: when $x = 4$, $3x + 2 = 3 \\cdot 4 + 2 = 14$.\n\nCollect like terms: $5x - 2x = 3x$. A minus before brackets changes **every** sign inside: $-(x - 3) = -x + 3$.'
            ), A.evalExpr, A.simplify),
            L(l('Chiziqli tenglamalar', 'Линейные уравнения', 'Linear equations'), l(
              'Noma’lumli hadlarni bir tomonga, sonlarni ikkinchi tomonga o‘tkazamiz. Tenglikdan o‘tgan had **ishorasini o‘zgartiradi**.\n\n**Misol.** $5x - 4 = 2x + 11$. $5x - 2x = 11 + 4$, $3x = 15$, $x = 5$.\n\nJavobni tenglamaga qo‘yib tekshiring: $21 = 21$.',
              'Слагаемые с неизвестным переносим в одну сторону, числа — в другую. При переносе **знак меняется**.\n\n**Пример.** $5x - 4 = 2x + 11$. $5x - 2x = 11 + 4$, $3x = 15$, $x = 5$.\n\nПроверьте, подставив ответ: $21 = 21$.',
              'Bring the unknowns to one side and the numbers to the other. A term **changes its sign** when it crosses over.\n\n**Example.** $5x - 4 = 2x + 11$. $5x - 2x = 11 + 4$, $3x = 15$, $x = 5$.\n\nCheck by putting the answer back: $21 = 21$.'
            ), A.linear, A.thinkOf),
            L(l('Tengsizliklar', 'Неравенства', 'Inequalities'), l(
              'Tengsizlik tenglama kabi yechiladi, lekin **manfiy songa** ko‘paytirilganda yoki bo‘linganda belgi teskarisiga o‘zgaradi.\n\n**Misol.** $4x + 3 < 21$: $4x < 18$, $x < 4{,}5$. Eng katta butun yechim $4$.\n\n$-2 \\le x < 3$ dagi butun sonlar: $-2, -1, 0, 1, 2$, jami $5$ ta.',
              'Неравенство решают как уравнение, но при умножении или делении на **отрицательное** число знак меняется на противоположный.\n\n**Пример.** $4x + 3 < 21$: $4x < 18$, $x < 4{,}5$. Наибольшее целое решение $4$.\n\nЦелые числа в $-2 \\le x < 3$: $-2, -1, 0, 1, 2$, всего $5$.',
              'Solve an inequality like an equation, but multiplying or dividing by a **negative** number turns the sign around.\n\n**Example.** $4x + 3 < 21$: $4x < 18$, $x < 4.5$. The largest whole solution is $4$.\n\nThe whole numbers in $-2 \\le x < 3$ are $-2, -1, 0, 1, 2$, five in all.'
            ), A.inequality, A.countWhole)
          ]
        },
        {
          title: l('Sonlar nazariyasi', 'Теория чисел', 'Number theory'), emoji: '🔍',
          lessons: [
            L(l('Tub ko‘paytuvchilar', 'Простые множители', 'Prime factors'), l(
              'Sonni tub ko‘paytuvchilarga yoyamiz: $72 = 2^3 \\cdot 3^2$.\n\n**Bo‘luvchilar soni:** har bir ko‘rsatkichga $1$ qo‘shib, ko‘paytiramiz: $(3 + 1)(2 + 1) = 12$ ta.\n\nEKUB uchun umumiy tub sonlarning **kichik**, EKUK uchun barchasining **katta** darajasini olamiz.',
              'Раскладываем число на простые множители: $72 = 2^3 \\cdot 3^2$.\n\n**Число делителей:** к каждому показателю прибавляем $1$ и перемножаем: $(3 + 1)(2 + 1) = 12$.\n\nДля НОД берём общие простые в **меньшей** степени, для НОК — все в **большей**.',
              'Break a number into primes: $72 = 2^3 \\cdot 3^2$.\n\n**How many divisors:** add $1$ to every power and multiply: $(3 + 1)(2 + 1) = 12$.\n\nFor the GCD take the shared primes at the **lower** power; for the LCM take all the primes at the **higher** power.'
            ), N.factorPowers, N.gcdLcm, N.gifts),
            L(l('Oxirgi raqam', 'Последняя цифра', 'The last digit'), l(
              'Darajalarning oxirgi raqami takrorlanadi. $2$ uchun: $2, 4, 8, 6, 2, 4, \\ldots$ — har $4$ qadamda.\n\nDaraja ko‘rsatkichini $4$ ga bo‘lib, qoldiqqa qaraymiz; qoldiq $0$ bo‘lsa, to‘rtinchi raqamni olamiz.\n\n**Misol.** $2^{27}$: $27 = 4 \\cdot 6 + 3$, uchinchi raqam $8$.',
              'Последние цифры степеней повторяются. Для $2$: $2, 4, 8, 6, 2, 4, \\ldots$ — через $4$ шага.\n\nДелим показатель на $4$ и смотрим на остаток; если он $0$, берём четвёртую цифру.\n\n**Пример.** $2^{27}$: $27 = 4 \\cdot 6 + 3$, третья цифра $8$.',
              'The last digits of powers repeat. For $2$: $2, 4, 8, 6, 2, 4, \\ldots$, every $4$ steps.\n\nDivide the power by $4$ and look at the remainder; if it is $0$, take the fourth digit.\n\n**Example.** $2^{27}$: $27 = 4 \\cdot 6 + 3$, and the third digit is $8$.'
            ), N.lastDigit, N.missingDigit)
          ]
        },
        {
          title: l('Masalalar', 'Задачи', 'Problems'), emoji: '🚆',
          lessons: [
            L(l('O‘rtacha tezlik va oqim', 'Средняя скорость и течение', 'Average speed and currents'), l(
              'O‘rtacha tezlik $=$ **butun yo‘l** $:$ **butun vaqt**. Tezliklarning o‘rta arifmetigi emas!\n\nOqim bo‘ylab tezlik $v + u$, oqimga qarshi $v - u$. Bundan $v$ — ikkalasining yarim yig‘indisi, $u$ — yarim ayirmasi.\n\nPoyezd ko‘prikdan o‘tganda ko‘prik uzunligiga **o‘z uzunligini** ham qo‘shadi.',
              'Средняя скорость $=$ **весь путь** $:$ **всё время**. Это не среднее арифметическое скоростей!\n\nПо течению скорость $v + u$, против $v - u$. Отсюда $v$ — полусумма, $u$ — полуразность.\n\nПроезжая мост, поезд проходит длину моста и ещё **свою длину**.',
              'Average speed $=$ **the whole distance** $:$ **the whole time**. It is not the average of the speeds!\n\nDownstream the speed is $v + u$, upstream $v - u$. So $v$ is half their sum and $u$ half their difference.\n\nTo cross a bridge, a train covers the bridge and **its own length**.'
            ), S.averageSpeed, S.river, S.train),
            L(l('Birgalikdagi ish', 'Совместная работа', 'Working together'), l(
              'Butun ishni $1$ deb olamiz. Ishni $a$ soatda bajaradigan kishi bir soatda $\\frac{1}{a}$ qismini bajaradi. Birga ishlaganda qismlar **qo‘shiladi**.\n\n**Misol.** $3$ va $6$ soat: $\\frac{1}{3} + \\frac{1}{6} = \\frac{1}{2}$, ya’ni birga $2$ soat.',
              'Всю работу принимаем за $1$. Кто делает её за $a$ часов, за час выполняет $\\frac{1}{a}$. При совместной работе части **складываются**.\n\n**Пример.** $3$ и $6$ часов: $\\frac{1}{3} + \\frac{1}{6} = \\frac{1}{2}$, вместе $2$ часа.',
              'Call the whole job $1$. Someone who needs $a$ hours does $\\frac{1}{a}$ of it in an hour. Working together, the parts are **added**.\n\n**Example.** $3$ and $6$ hours: $\\frac{1}{3} + \\frac{1}{6} = \\frac{1}{2}$, so together they need $2$ hours.'
            ), S.work, N.proportion),
            L(l('Tenglama bilan yechish', 'Решение уравнением', 'Using an equation'), l(
              'Noma’lumni $x$ bilan belgilang, qolganlarini $x$ orqali ifodalang va masala shartidan tenglama tuzing. Oxirida savolga javob berganingizni tekshiring.\n\n**Misol.** Ikki son yig‘indisi $50$, biri ikkinchisidan $4$ marta katta: $x + 4x = 50$, $x = 10$, ikkinchisi $40$.',
              'Обозначьте неизвестное через $x$, выразите остальное через $x$ и составьте уравнение по условию. В конце проверьте, что ответили на вопрос.\n\n**Пример.** Сумма двух чисел $50$, одно в $4$ раза больше другого: $x + 4x = 50$, $x = 10$, второе $40$.',
              'Call the unknown $x$, write everything else with $x$, and turn the story into an equation. At the end, check that you answered the question asked.\n\n**Example.** Two numbers add up to $50$ and one is $4$ times the other: $x + 4x = 50$, $x = 10$, and the other is $40$.'
            ), S.timesMore, S.ageSum, S.headsLegs, S.digitsPuzzle)
          ]
        },
        {
          title: l('Burchak, aylana va hajm', 'Углы, окружность и объём', 'Angles, circles and volume'), emoji: '📐',
          lessons: [
            L(l('Uchburchak burchaklari', 'Углы треугольника', 'Angles of a triangle'), l(
              'Uchburchak burchaklari yig‘indisi $180^\\circ$. Teng yonli uchburchakning asosidagi burchaklari teng. **Tashqi burchak** unga qo‘shni bo‘lmagan ikki ichki burchak yig‘indisiga teng.\n\n**Misol.** Uchidagi burchak $40^\\circ$ bo‘lsa, asosidagi har bir burchak $(180 - 40) : 2 = 70^\\circ$.',
              'Сумма углов треугольника $180^\\circ$. Углы при основании равнобедренного треугольника равны. **Внешний угол** равен сумме двух не смежных с ним внутренних.\n\n**Пример.** Если угол при вершине $40^\\circ$, углы при основании $(180 - 40) : 2 = 70^\\circ$.',
              'The angles of a triangle add up to $180^\\circ$. The base angles of an isosceles triangle are equal. An **exterior angle** equals the sum of the two opposite interior angles.\n\n**Example.** If the top angle is $40^\\circ$, each base angle is $(180 - 40) : 2 = 70^\\circ$.'
            ), G.triangleAngle),
            L(l('Parallel chiziqlar va ko‘pburchaklar', 'Параллельные прямые и многоугольники', 'Parallel lines and polygons'), l(
              'Parallel chiziqlar kesilganda **mos** va **ichki almashinuvchi** burchaklar teng, ichki bir tomonli burchaklar yig‘indisi $180^\\circ$.\n\n$n$ burchakli ko‘pburchak burchaklari yig‘indisi $(n - 2) \\cdot 180^\\circ$. Muntazam oltiburchakda har bir burchak $4 \\cdot 180 : 6 = 120^\\circ$.',
              'При параллельных прямых **соответственные** и **накрест лежащие** углы равны, а сумма односторонних $180^\\circ$.\n\nСумма углов $n$-угольника $(n - 2) \\cdot 180^\\circ$. В правильном шестиугольнике каждый угол $4 \\cdot 180 : 6 = 120^\\circ$.',
              'When parallel lines are cut, **corresponding** and **alternate** angles are equal, and the angles inside on the same side add up to $180^\\circ$.\n\nThe angles of a polygon with $n$ sides add up to $(n - 2) \\cdot 180^\\circ$. In a regular hexagon each is $4 \\cdot 180 : 6 = 120^\\circ$.'
            ), G.parallel, G.polygonAngles, G.straightAngle),
            L(l('Aylana va doira', 'Окружность и круг', 'Circles'), l(
              'Aylana uzunligi $C = 2\\pi r = \\pi d$, doira yuzi $S = \\pi r^2$. Diametr radiusdan $2$ marta katta: masalada qaysi biri berilganiga qarang.\n\nBo‘yalgan qism yuzini topish uchun katta shakldan kichigini ayiramiz.',
              'Длина окружности $C = 2\\pi r = \\pi d$, площадь круга $S = \\pi r^2$. Диаметр в $2$ раза больше радиуса: смотрите, что дано в задаче.\n\nЧтобы найти закрашенную часть, вычитаем из большей фигуры меньшую.',
              'The circumference is $C = 2\\pi r = \\pi d$ and the area is $S = \\pi r^2$. The diameter is twice the radius, so look at which one is given.\n\nTo find a shaded area, take the smaller shape away from the larger one.'
            ), G.circleSize, G.shaded),
            L(l('Hajm va kub kesish', 'Объём и распил куба', 'Volume and cutting cubes'), l(
              'Quti hajmi $V = abc$, sirti $S = 2(ab + bc + ac)$.\n\nSirti bo‘yalgan $n \\times n \\times n$ kub birlik kubchalarga kesilsa:\n• $3$ yog‘i bo‘yalgan — $8$ ta (burchaklar);\n• $2$ yog‘i — $12(n - 2)$ ta (qirralar);\n• $1$ yog‘i — $6(n - 2)^2$ ta (yoqlar);\n• bo‘yalmagan — $(n - 2)^3$ ta.',
              'Объём коробки $V = abc$, поверхность $S = 2(ab + bc + ac)$.\n\nЕсли окрашенный куб $n \\times n \\times n$ распилить на единичные:\n• $3$ окрашенные грани — у $8$ (углы);\n• $2$ грани — у $12(n - 2)$ (рёбра);\n• $1$ грань — у $6(n - 2)^2$ (грани);\n• ни одной — у $(n - 2)^3$.',
              'A box has volume $V = abc$ and surface $S = 2(ab + bc + ac)$.\n\nWhen a painted $n \\times n \\times n$ cube is cut into unit cubes:\n• $3$ painted faces: $8$ cubes (corners);\n• $2$ painted faces: $12(n - 2)$ (edges);\n• $1$ painted face: $6(n - 2)^2$ (faces);\n• none: $(n - 2)^3$.'
            ), G.boxVolume, G.cubeCuts)
          ]
        },
        {
          title: l('Ma’lumot, ehtimol va fikrlash', 'Данные, вероятность и мышление', 'Data, chance and thinking'), emoji: '🎲',
          lessons: [
            L(l('O‘rtacha, mediana, moda', 'Среднее, медиана, мода', 'Mean, median, mode'), l(
              '**O‘rtacha** — yig‘indini soniga bo‘lamiz. **Mediana** — tartiblangan qatorning o‘rtasidagi son. **Moda** — eng ko‘p uchragan son.\n\n**Misol.** $3, 9, 4, 3, 6$: tartiblaymiz $3, 3, 4, 6, 9$. O‘rtacha $25 : 5 = 5$, mediana $4$, moda $3$.\n\nIkki guruh o‘rtachasini qo‘shib $2$ ga bo‘lish faqat guruhlar teng bo‘lganda to‘g‘ri.',
              '**Среднее** — сумму делим на количество. **Медиана** — число в середине упорядоченного ряда. **Мода** — самое частое число.\n\n**Пример.** $3, 9, 4, 3, 6$: упорядочим $3, 3, 4, 6, 9$. Среднее $25 : 5 = 5$, медиана $4$, мода $3$.\n\nСредние двух групп можно складывать и делить на $2$, только если группы равны.',
              'The **mean** is the sum divided by how many. The **median** is the middle number once they are in order. The **mode** appears most often.\n\n**Example.** $3, 9, 4, 3, 6$ in order is $3, 3, 4, 6, 9$. The mean is $25 : 5 = 5$, the median $4$ and the mode $3$.\n\nYou may average two groups’ means only when the groups are the same size.'
            ), Z.middle, Z.meanJoin),
            L(l('Necha xil usul?', 'Сколько способов?', 'How many ways?'), l(
              'Tanlovlar ketma-ket bo‘lsa, usullar soni **ko‘paytiriladi**: $4$ xil ko‘ylak va $3$ xil shim — $12$ xil kiyim.\n\nJuftliklarda har bir juft ikki marta sanaladi, shuning uchun $2$ ga bo‘lamiz: $6$ kishining qo‘l berishlari $6 \\cdot 5 : 2 = 15$.\n\nIkki xonali son $0$ dan boshlanmasligini unutmang.',
              'Если выбираем одно за другим, числа способов **перемножаются**: $4$ рубашки и $3$ пары брюк — $12$ нарядов.\n\nВ парах каждая пара считается дважды, поэтому делим на $2$: рукопожатий у $6$ человек $6 \\cdot 5 : 2 = 15$.\n\nНе забывайте: двузначное число не начинается с $0$.',
              'When one choice follows another, the ways are **multiplied**: $4$ shirts and $3$ pairs of trousers make $12$ outfits.\n\nIn pairs each pair is counted twice, so divide by $2$: $6$ people make $6 \\cdot 5 : 2 = 15$ handshakes.\n\nRemember that a two-digit number cannot start with $0$.'
            ), Z.outfits, Z.arrange, Z.pigeonhole),
            L(l('Ehtimollik', 'Вероятность', 'Probability'), l(
              'Ehtimollik $=$ mos holatlar soni $:$ barcha holatlar soni. U $0$ bilan $1$ orasida bo‘ladi.\n\n«Bo‘lmaslik» ehtimoli $= 1$ $-$ «bo‘lish» ehtimoli.\n\n**Misol.** $3$ qizil va $5$ ko‘k shardan qizil chiqishi: $\\frac{3}{8}$, qizil chiqmasligi: $\\frac{5}{8}$.',
              'Вероятность $=$ число подходящих исходов $:$ число всех исходов. Она от $0$ до $1$.\n\nВероятность, что событие не произойдёт, $= 1$ $-$ вероятность, что произойдёт.\n\n**Пример.** Из $3$ красных и $5$ синих шаров красный: $\\frac{3}{8}$, не красный: $\\frac{5}{8}$.',
              'Probability $=$ outcomes that fit $:$ all outcomes. It lies between $0$ and $1$.\n\nThe chance that something does not happen is $1$ $-$ the chance that it does.\n\n**Example.** With $3$ red and $5$ blue balls, red has probability $\\frac{3}{8}$ and not red $\\frac{5}{8}$.'
            ), Z.chance),
            L(l('To‘plamlar', 'Множества', 'Sets'), l(
              'Ikki to‘garak a’zolarini qo‘shganda ikkalasiga boradiganlar **ikki marta** sanaladi:\n\nkamida bittasiga boradiganlar $=$ $A + B$ $-$ ikkalasi.\n\n**Misol.** $30$ kishidan $18$ tasi $A$ ga, $15$ tasi $B$ ga, $5$ tasi hech biriga bormaydi. Ikkalasiga: $18 + 15 - (30 - 5) = 8$.',
              'Складывая участников двух кружков, тех, кто ходит в оба, считают **дважды**:\n\nхотя бы в один $=$ $A + B$ $-$ оба.\n\n**Пример.** Из $30$ человек $18$ ходят в $A$, $15$ в $B$, $5$ никуда. В оба: $18 + 15 - (30 - 5) = 8$.',
              'When the members of two clubs are added, those in both are counted **twice**:\n\nin at least one $=$ $A + B$ $-$ both.\n\n**Example.** Of $30$ people $18$ go to $A$, $15$ to $B$ and $5$ to neither. In both: $18 + 15 - (30 - 5) = 8$.'
            ), Z.venn),
            L(l('Tanqidiy fikrlash', 'Критическое мышление', 'Critical thinking'), l(
              'Har bir fikrda **sabab** va **natija** bor. Uni qo‘llovchi gap sabab haqiqatan natijaga olib kelishini ko‘rsatadi. Zaiflashtiruvchi gap esa sabab bo‘lsa ham natija chiqmaganini ko‘rsatadi.\n\nMavzuga aloqador, lekin natija haqida hech narsa demaydigan gaplar to‘g‘ri javob emas.',
              'В каждом мнении есть **причина** и **результат**. Поддерживает его то, что показывает: причина действительно ведёт к результату. Ослабляет — то, что показывает: причина есть, а результата нет.\n\nФразы на ту же тему, которые ничего не говорят о результате, — неверные ответы.',
              'Every view has a **cause** and a **result**. A statement supports it if it shows that the cause really leads to the result. A statement weakens it if the cause is there but the result is not.\n\nStatements that are on the topic but say nothing about the result are not the answer.'
            ), support, weaken, Z.always, Z.truth)
          ]
        }
      ]
    },
    {
      title: l('8–9-sinflar', '8–9 классы', 'Grades 8–9'),
      mocks: [
        { n: 20, minutes: 45, title: l('Kirish sinovi', 'Вводный пробный тест', 'Warm-up mock test') },
        { n: 30, minutes: 70, title: l('Sinov imtihoni 1', 'Пробный экзамен 1', 'Mock exam 1') },
        { n: 30, minutes: 70, title: l('Sinov imtihoni 2', 'Пробный экзамен 2', 'Mock exam 2') },
        { n: 40, minutes: 90, title: l('Katta sinov imtihoni', 'Большой пробный экзамен', 'Full mock exam') }
      ],
      units: [
        {
          title: l('Daraja va ildiz', 'Степени и корни', 'Powers and roots'), emoji: '√',
          lessons: [
            L(l('Darajalar', 'Степени', 'Powers'), l(
              '$a^m \\cdot a^n = a^{m+n}$, $a^m : a^n = a^{m-n}$, $(a^m)^n = a^{mn}$, $a^{-n} = \\frac{1}{a^n}$, $a^0 = 1$ ($a \\ne 0$).\n\n**Misol.** $\\frac{2^7 \\cdot 2^5}{2^9} = 2^{7 + 5 - 9} = 2^3 = 8$.',
              '$a^m \\cdot a^n = a^{m+n}$, $a^m : a^n = a^{m-n}$, $(a^m)^n = a^{mn}$, $a^{-n} = \\frac{1}{a^n}$, $a^0 = 1$ ($a \\ne 0$).\n\n**Пример.** $\\frac{2^7 \\cdot 2^5}{2^9} = 2^{7 + 5 - 9} = 2^3 = 8$.',
              '$a^m \\cdot a^n = a^{m+n}$, $a^m : a^n = a^{m-n}$, $(a^m)^n = a^{mn}$, $a^{-n} = \\frac{1}{a^n}$, $a^0 = 1$ ($a \\ne 0$).\n\n**Example.** $\\frac{2^7 \\cdot 2^5}{2^9} = 2^{7 + 5 - 9} = 2^3 = 8$.'
            ), N.powers, N.lastDigit),
            L(l('Sonning standart shakli', 'Стандартный вид числа', 'Standard form'), l(
              'Juda katta yoki kichik sonni $a \\cdot 10^n$ shaklida yozamiz, bunda $1 \\le a < 10$.\n\n**Misol.** $47\\,000 = 4{,}7 \\cdot 10^4$ (vergul $4$ xona chapga), $0{,}0035 = 3{,}5 \\cdot 10^{-3}$ (vergul $3$ xona o‘ngga).',
              'Очень большое или маленькое число записывают как $a \\cdot 10^n$, где $1 \\le a < 10$.\n\n**Пример.** $47\\,000 = 4{,}7 \\cdot 10^4$ (запятая на $4$ знака влево), $0{,}0035 = 3{,}5 \\cdot 10^{-3}$ (на $3$ знака вправо).',
              'Very large or small numbers are written as $a \\cdot 10^n$, where $1 \\le a < 10$.\n\n**Example.** $47\\,000 = 4.7 \\cdot 10^4$ (the point moves $4$ places left) and $0.0035 = 3.5 \\cdot 10^{-3}$ ($3$ places right).'
            ), N.standardForm),
            L(l('Kvadrat ildiz', 'Квадратный корень', 'Square roots'), l(
              '$\\sqrt{ab} = \\sqrt{a} \\cdot \\sqrt{b}$. To‘liq kvadratni ildizdan chiqaramiz: $\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}$.\n\nIldizni baholash uchun qo‘shni kvadratlarni topamiz: $7^2 = 49 < 55 < 64 = 8^2$, demak $7 < \\sqrt{55} < 8$.\n\nEsda tuting: $\\sqrt{a + b} \\ne \\sqrt{a} + \\sqrt{b}$.',
              '$\\sqrt{ab} = \\sqrt{a} \\cdot \\sqrt{b}$. Полный квадрат выносим из-под корня: $\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}$.\n\nЧтобы оценить корень, находим соседние квадраты: $7^2 = 49 < 55 < 64 = 8^2$, значит, $7 < \\sqrt{55} < 8$.\n\nПомните: $\\sqrt{a + b} \\ne \\sqrt{a} + \\sqrt{b}$.',
              '$\\sqrt{ab} = \\sqrt{a} \\cdot \\sqrt{b}$. Take square numbers out of the root: $\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}$.\n\nTo estimate a root, find the squares on either side: $7^2 = 49 < 55 < 64 = 8^2$, so $7 < \\sqrt{55} < 8$.\n\nRemember that $\\sqrt{a + b} \\ne \\sqrt{a} + \\sqrt{b}$.'
            ), N.roots)
          ]
        },
        {
          title: l('Algebra', 'Алгебра', 'Algebra'), emoji: '🧮',
          lessons: [
            L(l('Qisqa ko‘paytirish formulalari', 'Формулы сокращённого умножения', 'Special products'), l(
              '$(a + b)^2 = a^2 + 2ab + b^2$\n$(a - b)^2 = a^2 - 2ab + b^2$\n$a^2 - b^2 = (a - b)(a + b)$\n\n**Misol.** $57^2 - 43^2 = (57 - 43)(57 + 43) = 14 \\cdot 100 = 1\\,400$.\n\nKo‘p uchraydigan xato: $2ab$ hadni unutish.',
              '$(a + b)^2 = a^2 + 2ab + b^2$\n$(a - b)^2 = a^2 - 2ab + b^2$\n$a^2 - b^2 = (a - b)(a + b)$\n\n**Пример.** $57^2 - 43^2 = (57 - 43)(57 + 43) = 14 \\cdot 100 = 1\\,400$.\n\nЧастая ошибка — забыть слагаемое $2ab$.',
              '$(a + b)^2 = a^2 + 2ab + b^2$\n$(a - b)^2 = a^2 - 2ab + b^2$\n$a^2 - b^2 = (a - b)(a + b)$\n\n**Example.** $57^2 - 43^2 = (57 - 43)(57 + 43) = 14 \\cdot 100 = 1\\,400$.\n\nA common mistake is to forget the term $2ab$.'
            ), A.expand, A.squaresTrick),
            L(l('Kvadrat tenglama', 'Квадратные уравнения', 'Quadratic equations'), l(
              '$ax^2 + bx + c = 0$: $D = b^2 - 4ac$, $x = \\frac{-b \\pm \\sqrt{D}}{2a}$. $D > 0$ bo‘lsa, ikkita, $D = 0$ bo‘lsa, bitta ildiz, $D < 0$ bo‘lsa, haqiqiy ildiz yo‘q.\n\n**Viyet teoremasi** ($a = 1$): $x_1 + x_2 = -b$, $x_1 x_2 = c$.\n\n**Misol.** $x^2 - 7x + 12 = 0$: yig‘indi $7$, ko‘paytma $12$, ildizlar $3$ va $4$.',
              '$ax^2 + bx + c = 0$: $D = b^2 - 4ac$, $x = \\frac{-b \\pm \\sqrt{D}}{2a}$. При $D > 0$ два корня, при $D = 0$ один, при $D < 0$ действительных корней нет.\n\n**Теорема Виета** ($a = 1$): $x_1 + x_2 = -b$, $x_1 x_2 = c$.\n\n**Пример.** $x^2 - 7x + 12 = 0$: сумма $7$, произведение $12$, корни $3$ и $4$.',
              '$ax^2 + bx + c = 0$: $D = b^2 - 4ac$, $x = \\frac{-b \\pm \\sqrt{D}}{2a}$. If $D > 0$ there are two roots, if $D = 0$ one, and if $D < 0$ no real roots.\n\n**Vieta’s rule** ($a = 1$): $x_1 + x_2 = -b$ and $x_1 x_2 = c$.\n\n**Example.** $x^2 - 7x + 12 = 0$: sum $7$, product $12$, so the roots are $3$ and $4$.'
            ), A.quadratic, A.vieta),
            L(l('Tenglamalar sistemasi', 'Системы уравнений', 'Systems of equations'), l(
              '**O‘rniga qo‘yish:** bir tenglamadan $y$ ni ifodalab, ikkinchisiga qo‘yamiz.\n**Qo‘shish:** tenglamalarni qo‘shib, bitta noma’lumni yo‘qotamiz.\n\n**Misol.** $x + y = 10$, $x - y = 4$. Qo‘shamiz: $2x = 14$, $x = 7$, $y = 3$.',
              '**Подстановка:** выражаем $y$ из одного уравнения и подставляем в другое.\n**Сложение:** складываем уравнения, чтобы одно неизвестное исчезло.\n\n**Пример.** $x + y = 10$, $x - y = 4$. Складываем: $2x = 14$, $x = 7$, $y = 3$.',
              '**Substitution:** write $y$ from one equation and put it into the other.\n**Adding:** add the equations so that one unknown disappears.\n\n**Example.** $x + y = 10$ and $x - y = 4$. Add them: $2x = 14$, $x = 7$, $y = 3$.'
            ), A.system, S.digitsPuzzle, S.headsLegs)
          ]
        },
        {
          title: l('Funksiya va progressiya', 'Функции и прогрессии', 'Functions and progressions'), emoji: '📈',
          lessons: [
            L(l('Chiziqli funksiya', 'Линейная функция', 'Linear functions'), l(
              '$y = kx + b$ grafigi — to‘g‘ri chiziq. $b$ — $Oy$ o‘qini kesish nuqtasi, $k$ — qiyalik: $x$ bir birlikka oshganda $y$ qanchaga o‘zgarishi.\n\nIkki nuqta bo‘yicha: $k = \\frac{y_2 - y_1}{x_2 - x_1}$.\n\n**Misol.** $(1;\\ 3)$ va $(3;\\ 7)$: $k = \\frac{7 - 3}{3 - 1} = 2$, $b = 1$.',
              'График $y = kx + b$ — прямая. $b$ — точка пересечения с осью $Oy$, $k$ — наклон: на сколько меняется $y$, когда $x$ растёт на $1$.\n\nПо двум точкам: $k = \\frac{y_2 - y_1}{x_2 - x_1}$.\n\n**Пример.** $(1;\\ 3)$ и $(3;\\ 7)$: $k = \\frac{7 - 3}{3 - 1} = 2$, $b = 1$.',
              'The graph of $y = kx + b$ is a straight line. $b$ is where it crosses the $y$-axis, and $k$ is the slope: how much $y$ changes when $x$ grows by $1$.\n\nFrom two points: $k = \\frac{y_2 - y_1}{x_2 - x_1}$.\n\n**Example.** $(1;\\ 3)$ and $(3;\\ 7)$: $k = \\frac{7 - 3}{3 - 1} = 2$ and $b = 1$.'
            ), A.lineGraph, A.lineThrough, A.pointOn),
            L(l('Kvadrat funksiya', 'Квадратичная функция', 'Quadratic functions'), l(
              '$y = ax^2 + bx + c$ grafigi — parabola. $a > 0$ bo‘lsa, shoxlari yuqoriga. Uchi: $x_0 = -\\frac{b}{2a}$, eng kichik qiymat $y(x_0)$.\n\n**Misol.** $y = x^2 - 4x + 1$: $x_0 = 2$, $y(2) = 4 - 8 + 1 = -3$.',
              'График $y = ax^2 + bx + c$ — парабола. При $a > 0$ ветви вверх. Вершина: $x_0 = -\\frac{b}{2a}$, наименьшее значение $y(x_0)$.\n\n**Пример.** $y = x^2 - 4x + 1$: $x_0 = 2$, $y(2) = 4 - 8 + 1 = -3$.',
              'The graph of $y = ax^2 + bx + c$ is a parabola. If $a > 0$ it opens upwards. Its vertex is at $x_0 = -\\frac{b}{2a}$, and $y(x_0)$ is the smallest value.\n\n**Example.** $y = x^2 - 4x + 1$: $x_0 = 2$ and $y(2) = 4 - 8 + 1 = -3$.'
            ), A.parabola),
            L(l('Progressiyalar', 'Прогрессии', 'Progressions'), l(
              '**Arifmetik:** har safar $d$ qo‘shiladi. $a_n = a_1 + (n - 1)d$, $S_n = \\frac{a_1 + a_n}{2} \\cdot n$.\n**Geometrik:** har safar $q$ ga ko‘paytiriladi. $b_n = b_1 q^{n-1}$.\n\n**Misol.** $5, 8, 11, \\ldots$: $a_{10} = 5 + 9 \\cdot 3 = 32$, $S_{10} = \\frac{5 + 32}{2} \\cdot 10 = 185$.',
              '**Арифметическая:** каждый раз прибавляем $d$. $a_n = a_1 + (n - 1)d$, $S_n = \\frac{a_1 + a_n}{2} \\cdot n$.\n**Геометрическая:** каждый раз умножаем на $q$. $b_n = b_1 q^{n-1}$.\n\n**Пример.** $5, 8, 11, \\ldots$: $a_{10} = 5 + 9 \\cdot 3 = 32$, $S_{10} = \\frac{5 + 32}{2} \\cdot 10 = 185$.',
              '**Arithmetic:** add $d$ each time. $a_n = a_1 + (n - 1)d$ and $S_n = \\frac{a_1 + a_n}{2} \\cdot n$.\n**Geometric:** multiply by $q$ each time. $b_n = b_1 q^{n-1}$.\n\n**Example.** $5, 8, 11, \\ldots$: $a_{10} = 5 + 9 \\cdot 3 = 32$ and $S_{10} = \\frac{5 + 32}{2} \\cdot 10 = 185$.'
            ), A.arithmetic, A.geometric)
          ]
        },
        {
          title: l('Murakkab masalalar', 'Сложные задачи', 'Harder problems'), emoji: '🧪',
          lessons: [
            L(l('Aralashma va foiz', 'Смеси и проценты', 'Mixtures and percent'), l(
              'Aralashtirishda **toza modda massalarini** qo‘shamiz, konsentratsiyalarni emas.\n\n**Misol.** $100$ g $20\\%$ li va $300$ g $40\\%$ li eritma: tuz $20 + 120 = 140$ g, eritma $400$ g, konsentratsiya $35\\%$ (o‘rtacha $30\\%$ emas).\n\nMurakkab foizda har yili foiz **yangi** summadan hisoblanadi.',
              'При смешивании складываем **массы чистого вещества**, а не концентрации.\n\n**Пример.** $100$ г $20\\%$-го и $300$ г $40\\%$-го раствора: соли $20 + 120 = 140$ г, раствора $400$ г, концентрация $35\\%$ (а не $30\\%$).\n\nВ сложных процентах каждый год процент считают от **новой** суммы.',
              'When mixing, add **the masses of the pure substance**, not the percentages.\n\n**Example.** $100$ g at $20\\%$ and $300$ g at $40\\%$: salt $20 + 120 = 140$ g, solution $400$ g, so $35\\%$ (not $30\\%$).\n\nWith compound interest, each year’s percent is taken from the **new** sum.'
            ), N.mixture(true), S.interest, N.percentTwice),
            L(l('Harakat va ish', 'Движение и работа', 'Motion and work'), l(
              'Chizma yoki jadval tuzing: tezlik, vaqt, yo‘l (yoki unumdorlik, vaqt, ish). Bitta ustun noma’lum bo‘lsa, qolgan ikkitasidan toping.\n\nPoyezd ko‘prikdan o‘tganda yo‘l $=$ ko‘prik $+$ poyezd uzunligi. Birgalikdagi ishda unumdorliklar qo‘shiladi: $\\frac{1}{a} + \\frac{1}{b} = \\frac{1}{t}$.',
              'Сделайте рисунок или таблицу: скорость, время, путь (или производительность, время, работа). Неизвестный столбец находим по двум другим.\n\nКогда поезд проезжает мост, путь $=$ мост $+$ длина поезда. При совместной работе производительности складываются: $\\frac{1}{a} + \\frac{1}{b} = \\frac{1}{t}$.',
              'Draw a picture or a table: speed, time, distance (or rate, time, work). Find the missing column from the other two.\n\nWhen a train crosses a bridge, the distance is the bridge plus the train. When people work together, their rates are added: $\\frac{1}{a} + \\frac{1}{b} = \\frac{1}{t}$.'
            ), S.train, S.work, S.river, S.averageSpeed)
          ]
        },
        {
          title: l('Pifagor, yuza va o‘xshashlik', 'Пифагор, площади и подобие', 'Pythagoras, areas and similarity'), emoji: '📐',
          lessons: [
            L(l('Pifagor teoremasi', 'Теорема Пифагора', 'Pythagoras’ theorem'), l(
              'To‘g‘ri burchakli uchburchakda $a^2 + b^2 = c^2$, bunda $c$ — gipotenuza (to‘g‘ri burchak qarshisidagi eng uzun tomon).\n\nYodda tuting: $3, 4, 5$; $5, 12, 13$; $8, 15, 17$ va ularning karralilari.\n\n**Misol.** Gipotenuza $13$, katet $5$: $\\sqrt{169 - 25} = \\sqrt{144} = 12$.',
              'В прямоугольном треугольнике $a^2 + b^2 = c^2$, где $c$ — гипотенуза (самая длинная сторона, напротив прямого угла).\n\nЗапомните: $3, 4, 5$; $5, 12, 13$; $8, 15, 17$ и кратные им.\n\n**Пример.** Гипотенуза $13$, катет $5$: $\\sqrt{169 - 25} = \\sqrt{144} = 12$.',
              'In a right-angled triangle $a^2 + b^2 = c^2$, where $c$ is the hypotenuse (the longest side, opposite the right angle).\n\nWorth remembering: $3, 4, 5$; $5, 12, 13$; $8, 15, 17$ and their multiples.\n\n**Example.** Hypotenuse $13$, one side $5$: $\\sqrt{169 - 25} = \\sqrt{144} = 12$.'
            ), G.pythagoras),
            L(l('Yuzalar', 'Площади', 'Areas'), l(
              'Uchburchak: $S = \\frac{1}{2} a h$. Parallelogramm: $S = a h$. Trapetsiya: $S = \\frac{a + b}{2} \\cdot h$. Doira: $S = \\pi r^2$.\n\nBalandlik asosga **perpendikulyar** bo‘ladi, yon tomon bilan adashtirmang.\n\n**Misol.** Asoslari $6$ va $10$, balandligi $5$ bo‘lgan trapetsiya: $\\frac{16}{2} \\cdot 5 = 40$.',
              'Треугольник: $S = \\frac{1}{2} a h$. Параллелограмм: $S = a h$. Трапеция: $S = \\frac{a + b}{2} \\cdot h$. Круг: $S = \\pi r^2$.\n\nВысота **перпендикулярна** основанию, не путайте её с боковой стороной.\n\n**Пример.** Трапеция с основаниями $6$ и $10$ и высотой $5$: $\\frac{16}{2} \\cdot 5 = 40$.',
              'Triangle: $S = \\frac{1}{2} a h$. Parallelogram: $S = a h$. Trapezium: $S = \\frac{a + b}{2} \\cdot h$. Circle: $S = \\pi r^2$.\n\nThe height is **perpendicular** to the base; do not mix it up with a slanting side.\n\n**Example.** A trapezium with parallel sides $6$ and $10$ and height $5$: $\\frac{16}{2} \\cdot 5 = 40$.'
            ), G.triangleArea, G.shaded, G.circleSize),
            L(l('O‘xshashlik', 'Подобие', 'Similar shapes'), l(
              'O‘xshash uchburchaklarda burchaklar teng, tomonlar proporsional: $\\frac{a_1}{a} = \\frac{b_1}{b} = k$.\n\nPerimetrlar nisbati $k$, **yuzlar nisbati** $k^2$.\n\n**Misol.** Tomonlar nisbati $1 : 3$, kichigining yuzi $4$ bo‘lsa, kattasiniki $4 \\cdot 9 = 36$.',
              'У подобных треугольников углы равны, стороны пропорциональны: $\\frac{a_1}{a} = \\frac{b_1}{b} = k$.\n\nПериметры относятся как $k$, **площади** — как $k^2$.\n\n**Пример.** Стороны относятся как $1 : 3$, площадь меньшего $4$, большего $4 \\cdot 9 = 36$.',
              'Similar triangles have equal angles and proportional sides: $\\frac{a_1}{a} = \\frac{b_1}{b} = k$.\n\nPerimeters are in the ratio $k$ and **areas** in the ratio $k^2$.\n\n**Example.** If the sides are $1 : 3$ and the smaller area is $4$, the larger is $4 \\cdot 9 = 36$.'
            ), G.similar),
            L(l('Aylanadagi burchaklar', 'Углы в окружности', 'Angles in a circle'), l(
              '**Markaziy burchak** o‘zi tiralgan yoyga teng. **Ichki chizilgan burchak** shu yoyga tiralgan markaziy burchakning yarmiga teng.\n\nDiametrga tiralgan ichki chizilgan burchak — $90^\\circ$.\n\n**Misol.** Markaziy burchak $110^\\circ$ bo‘lsa, ichki chizilgani $55^\\circ$.',
              '**Центральный угол** равен дуге, на которую опирается. **Вписанный угол** равен половине центрального, опирающегося на ту же дугу.\n\nВписанный угол, опирающийся на диаметр, — $90^\\circ$.\n\n**Пример.** Если центральный угол $110^\\circ$, вписанный $55^\\circ$.',
              'A **central angle** equals the arc it stands on. An **angle on the circle** is half the central angle standing on the same arc.\n\nAn angle standing on a diameter is $90^\\circ$.\n\n**Example.** If the central angle is $110^\\circ$, the angle on the circle is $55^\\circ$.'
            ), G.inscribed, G.polygonAngles),
            L(l('Koordinatalar', 'Координаты', 'Coordinates'), l(
              'Ikki nuqta orasidagi masofa: $AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. Kesma o‘rtasi: $\\left(\\frac{x_1 + x_2}{2};\\ \\frac{y_1 + y_2}{2}\\right)$.\n\n**Misol.** $A(1;\\ 2)$, $B(4;\\ 6)$: $AB = \\sqrt{9 + 16} = 5$.',
              'Расстояние между точками: $AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. Середина отрезка: $\\left(\\frac{x_1 + x_2}{2};\\ \\frac{y_1 + y_2}{2}\\right)$.\n\n**Пример.** $A(1;\\ 2)$, $B(4;\\ 6)$: $AB = \\sqrt{9 + 16} = 5$.',
              'The distance between two points is $AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. The midpoint is $\\left(\\frac{x_1 + x_2}{2};\\ \\frac{y_1 + y_2}{2}\\right)$.\n\n**Example.** $A(1;\\ 2)$ and $B(4;\\ 6)$: $AB = \\sqrt{9 + 16} = 5$.'
            ), G.coordinates)
          ]
        },
        {
          title: l('Statistika, ehtimol, mantiq', 'Статистика, вероятность, логика', 'Statistics, chance and logic'), emoji: '🎯',
          lessons: [
            L(l('Statistika', 'Статистика', 'Statistics'), l(
              'O‘rtacha, mediana, moda va kenglik (eng katta $-$ eng kichik) ma’lumotni turlicha tasvirlaydi. Bitta juda katta son o‘rtachani keskin oshiradi, medianani esa deyarli o‘zgartirmaydi.\n\nIkki guruh birlashganda umumiy o‘rtacha: $\\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$.',
              'Среднее, медиана, мода и размах (наибольшее $-$ наименьшее) описывают данные по-разному. Одно очень большое число сильно поднимает среднее, но почти не меняет медиану.\n\nСреднее двух групп вместе: $\\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$.',
              'The mean, median, mode and range (largest $-$ smallest) each describe data differently. One very large number pulls the mean up a lot but hardly moves the median.\n\nThe mean of two groups together is $\\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$.'
            ), Z.middle, Z.meanJoin, Z.pieData),
            L(l('Kombinatorika va ehtimol', 'Комбинаторика и вероятность', 'Counting and probability'), l(
              '$n$ ta narsani tartiblash: $n! = n(n - 1) \\cdots 1$. Tartib muhim bo‘lmagan juftlik: $\\frac{n(n - 1)}{2}$.\n\nIkki kubik tashlanganda $36$ ta teng imkoniyatli holat bor. Yig‘indisi $5$: $(1;4), (2;3), (3;2), (4;1)$ — ehtimoli $\\frac{4}{36} = \\frac{1}{9}$.',
              'Расставить $n$ предметов: $n! = n(n - 1) \\cdots 1$. Пара без учёта порядка: $\\frac{n(n - 1)}{2}$.\n\nПри броске двух кубиков $36$ равновозможных исходов. Сумма $5$: $(1;4), (2;3), (3;2), (4;1)$ — вероятность $\\frac{4}{36} = \\frac{1}{9}$.',
              'Arranging $n$ things: $n! = n(n - 1) \\cdots 1$. A pair where order does not matter: $\\frac{n(n - 1)}{2}$.\n\nTwo dice have $36$ equally likely outcomes. A total of $5$ comes from $(1;4), (2;3), (3;2), (4;1)$, so its probability is $\\frac{4}{36} = \\frac{1}{9}$.'
            ), Z.arrange, Z.chance, Z.outfits),
            L(l('Mantiqiy masalalar', 'Логические задачи', 'Logic puzzles'), l(
              '**Eng yomon holat** usuli: «albatta chiqishi uchun» deyilsa, avval omad kelmaydigan barcha holatni sanab, bittasini qo‘shing.\n\nRost-yolg‘on masalalarida har bir holatni tekshiring. Idishlar bilan o‘lchashda sig‘imlarning **umumiy bo‘luvchisiga** qarang.',
              'Метод **худшего случая**: если нужно «наверняка», посчитайте все неудачные варианты и прибавьте один.\n\nВ задачах о правде и лжи проверяйте каждый случай. При переливаниях смотрите на **общий делитель** объёмов.',
              'Think of the **worst case**: to be sure of something, count all the unlucky picks and add one.\n\nIn truth-and-lie puzzles, test every case. When measuring with jugs, look at the **common factor** of their sizes.'
            ), Z.pigeonhole, Z.truth, Z.jugs, Z.newRule),
            L(l('Tanqidiy fikrlash', 'Критическое мышление', 'Critical thinking'), l(
              'Savolni ikki marta o‘qing: fikrni **qo‘llaydigan** gapmi yoki **zaiflashtiradigan** gapmi so‘ralyapti?\n\nKeyin fikrdagi sabab va natijani ajrating. To‘g‘ri javob ikkalasi orasidagi bog‘liqlikka tegadi. Qiziqarli, lekin boshqa narsa haqidagi gaplarni o‘chirib tashlang.',
              'Прочитайте вопрос дважды: нужно то, что **поддерживает** мнение, или то, что **ослабляет**?\n\nВыделите в мнении причину и результат. Верный ответ касается связи между ними. Интересные фразы о другом вычёркивайте.',
              'Read the question twice: does it ask for a statement that **supports** the view or one that **weakens** it?\n\nThen separate the cause from the result. The right answer is about the link between them. Cross out statements that are interesting but about something else.'
            ), support, weaken, Z.always)
          ]
        }
      ]
    }
  ]
}
