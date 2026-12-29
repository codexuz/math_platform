/** Maths for grade 3: four lessons in a unit, four units in each half of the year. */
import * as K from './classic'
import { l } from './kit'
import * as Z from './logic'
import * as N from './numbers'
import { L, U } from './outline'
import * as P from './primary'
import * as M from './primary-more'

export const GRADE_3 = [
  U(l('1000 gacha sonlar', 'Числа до 1000', 'Numbers to 1,000'), '🔢',
    L(l('Yuzlik, o‘nlik, birlik', 'Сотни, десятки, единицы', 'Hundreds, tens, ones'), l(
      '$583$ — bu $5$ ta yuzlik, $8$ ta o‘nlik va $3$ ta birlik: $500 + 80 + 3$.\n\nSonlarni taqqoslashda avval yuzliklarga, teng bo‘lsa o‘nliklarga, keyin birliklarga qaraymiz: $583 > 549$.',
      '$583$ — это $5$ сотен, $8$ десятков и $3$ единицы: $500 + 80 + 3$.\n\nСравнивая числа, смотрим сначала на сотни, если они равны — на десятки, потом на единицы: $583 > 549$.',
      '$583$ is $5$ hundreds, $8$ tens and $3$ ones: $500 + 80 + 3$.\n\nTo compare, look at the hundreds first, then the tens, then the ones: $583 > 549$.'
    ), { skill: 'numbers', max: 1000 }, P.place(3), M.roundSums(100)),
    L(l('Taqqoslash va tartiblash', 'Сравнение и порядок', 'Comparing and ordering'), l(
      'Chapdan boshlaymiz: avval yuzliklar, keyin o‘nliklar, keyin birliklar. Birinchi farq qilgan xona hammasini hal qiladi.\n\n**Misol.** $734 > 729$: yuzliklar teng, o‘nliklarda $3 > 2$.\n\n**Eslab qoling.** Bu xuddi lug‘atda so‘z qidirishga o‘xshaydi: harfma-harf, chapdan o‘ngga.',
      'Начинаем слева: сотни, потом десятки, потом единицы. Всё решает первый разряд, в котором числа различаются.\n\n**Пример.** $734 > 729$: сотен поровну, а в десятках $3 > 2$.\n\n**Запомните.** Это как искать слово в словаре: буква за буквой, слева направо.',
      'Start from the left: hundreds, then tens, then ones. The first place where they differ decides.\n\n**Example.** $734 > 729$: the hundreds are equal, and in the tens $3 > 2$.\n\n**Remember.** It is like looking up a word in a dictionary: letter by letter from the left.'
    ), { skill: 'numbers', max: 1000 }, P.compare(1000), P.order(1000), P.neighbour(1000)),
    L(l('Yaxlitlash', 'Округление', 'Rounding'), l(
      'O‘nliklargacha yaxlitlashda birliklar raqamiga qaraymiz: $0$–$4$ bo‘lsa, pastga, $5$–$9$ bo‘lsa, yuqoriga.\n\n**Misol.** $347 \\approx 350$, $342 \\approx 340$.',
      'Округляя до десятков, смотрим на цифру единиц: $0$–$4$ — вниз, $5$–$9$ — вверх.\n\n**Пример.** $347 \\approx 350$, $342 \\approx 340$.',
      'To round to the nearest ten, look at the ones digit: $0$–$4$ goes down, $5$–$9$ goes up.\n\n**Example.** $347 \\approx 350$ and $342 \\approx 340$.'
    ), { skill: 'numbers', max: 1000 }, P.roundTo(1000)),
    L(l('Rim raqamlari', 'Римские цифры', 'Roman numerals'), l(
      'I $= 1$, V $= 5$, X $= 10$, L $= 50$, C $= 100$.\n\nKichik raqam o‘ngda tursa, qo‘shamiz: VI $= 6$. Chapda tursa, ayiramiz: IV $= 4$, IX $= 9$, XL $= 40$.\n\n**Eslab qoling.** V — ochilgan kaft ($5$ barmoq), X — ikkita kaft ($10$).',
      'I $= 1$, V $= 5$, X $= 10$, L $= 50$, C $= 100$.\n\nМеньшая цифра справа — прибавляем: VI $= 6$. Слева — вычитаем: IV $= 4$, IX $= 9$, XL $= 40$.\n\n**Запомните.** V — раскрытая ладонь ($5$ пальцев), X — две ладони ($10$).',
      'I $= 1$, V $= 5$, X $= 10$, L $= 50$, C $= 100$.\n\nA smaller numeral on the right is added: VI $= 6$. On the left it is taken away: IV $= 4$, IX $= 9$, XL $= 40$.\n\n**Remember.** V is an open hand ($5$ fingers) and X is two hands ($10$).'
    ), undefined, K.romanGen)
  ),
  U(l('Uch xonali sonlar bilan amallar', 'Действия с трёхзначными числами', 'Working with three-digit numbers'), '➕',
    L(l('Uch xonali sonlar bilan amallar', 'Действия с трёхзначными числами', 'Working with three-digit numbers'), l(
      'Ustun shaklida yozganda birliklar birliklar ostida turadi. $10$ dan oshsa, keyingi xonaga $1$ o‘tkazamiz.\n\n**Misol.** $268 + 157$: $8 + 7 = 15$ ($5$ yozamiz, $1$ dilda), $6 + 5 + 1 = 12$, $2 + 1 + 1 = 4$. Javob $425$.',
      'При записи столбиком единицы стоят под единицами. Если получилось $10$ или больше, переносим $1$ в следующий разряд.\n\n**Пример.** $268 + 157$: $8 + 7 = 15$ ($5$ пишем, $1$ в уме), $6 + 5 + 1 = 12$, $2 + 1 + 1 = 4$. Ответ $425$.',
      'In columns, ones stand under ones. If a column makes $10$ or more, carry $1$ to the next place.\n\n**Example.** $268 + 157$: $8 + 7 = 15$ (write $5$, carry $1$), $6 + 5 + 1 = 12$, $2 + 1 + 1 = 4$. The answer is $425$.'
    ), { skill: 'add', max: 1000 }, P.add(1000, 100), M.roundSums(100)),
    L(l('Ustun shaklida ayirish', 'Вычитание столбиком', 'Subtracting in columns'), l(
      'Birliklardan boshlaymiz. Yetmasa, qo‘shni xonadan bitta o‘nlik qarz olamiz.\n\n**Misol.** $532 - 218$. $12 - 8 = 4$ (o‘nlikdan qarz oldik), $2 - 1 = 1$, $5 - 2 = 3$. Javob: $314$.\n\n**Tekshiramiz.** $314 + 218 = 532$.',
      'Начинаем с единиц. Если не хватает, занимаем десяток у соседнего разряда.\n\n**Пример.** $532 - 218$. $12 - 8 = 4$ (заняли десяток), $2 - 1 = 1$, $5 - 2 = 3$. Ответ: $314$.\n\n**Проверим.** $314 + 218 = 532$.',
      'Start with the ones. If there are not enough, borrow a ten from the next place.\n\n**Example.** $532 - 218$. $12 - 8 = 4$ (we borrowed a ten), $2 - 1 = 1$, $5 - 2 = 3$. The answer is $314$.\n\n**Check.** $314 + 218 = 532$.'
    ), { skill: 'subtract', max: 1000 }, P.subtract(1000, 100)),
    L(l('Oddiy tenglamalar', 'Простые уравнения', 'Simple equations'), l(
      'Tenglamada noma’lum son $x$ harfi bilan belgilanadi. Uni topish uchun teskari amal bajaramiz.\n\n**Misol.** $x + 45 = 120$. $x = 120 - 45 = 75$.\n\n**Eslab qoling.** Tenglama — tarozi: ikkala pallasi doim teng.',
      'В уравнении неизвестное число обозначают буквой $x$. Чтобы его найти, выполняем обратное действие.\n\n**Пример.** $x + 45 = 120$. $x = 120 - 45 = 75$.\n\n**Запомните.** Уравнение — это весы: обе чаши всегда равны.',
      'In an equation the unknown number is written as $x$. To find it, do the opposite operation.\n\n**Example.** $x + 45 = 120$. $x = 120 - 45 = 75$.\n\n**Remember.** An equation is a pair of scales: both sides are always equal.'
    ), { skill: 'add', max: 1000 }, M.equation('sum', 400), P.missing(1000)),
    L(l('Ikki amalli masalalar', 'Задачи в два действия', 'Two-step problems'), l(
      'Avval nimani topish kerakligini aniqlang, keyin unga yetaklaydigan oraliq qadamni bajaring.\n\n**Misol.** $3$ ta non $4$ ming so‘mdan, $20$ ming so‘m berildi. Narxi $3 \\cdot 4 = 12$, qaytim $20 - 12 = 8$ ming so‘m.',
      'Сначала поймите, что нужно найти, потом выполните промежуточный шаг.\n\n**Пример.** $3$ лепёшки по $4$ тыс. сум, дали $20$ тыс. сум. Стоимость $3 \\cdot 4 = 12$, сдача $20 - 12 = 8$ тыс. сум.',
      'First see what must be found, then do the step that leads there.\n\n**Example.** $3$ loaves at $4$ thousand soum, paid with $20$ thousand. Cost $3 \\cdot 4 = 12$, change $20 - 12 = 8$ thousand soum.'
    ), { skill: 'add', max: 100 }, P.storyChange(), P.storyMore(200), M.difference(300))
  ),
  U(l('Ko‘paytirish jadvali', 'Таблица умножения', 'Times tables'), '✖️',
    L(l('6 va 7 ga ko‘paytirish', 'Умножение на 6 и 7', 'Times 6 and 7'), l(
      'Bilganingizdan foydalaning: $6$ ga ko‘paytirish — $5$ ga ko‘paytirib, yana bir marta qo‘shish. $8 \\cdot 6 = 40 + 8 = 48$.\n\n$7$ ga ko‘paytirish: $5$ marta va yana $2$ marta. $8 \\cdot 7 = 40 + 16 = 56$.\n\n**Eslab qoling.** $5, 6, 7, 8$: $56 = 7 \\cdot 8$.',
      'Опирайтесь на то, что знаете: умножить на $6$ — это умножить на $5$ и прибавить ещё раз. $8 \\cdot 6 = 40 + 8 = 48$.\n\nНа $7$: пять раз и ещё два. $8 \\cdot 7 = 40 + 16 = 56$.\n\n**Запомните.** $5, 6, 7, 8$: $56 = 7 \\cdot 8$.',
      'Use what you know: times $6$ is times $5$ and once more. $8 \\cdot 6 = 40 + 8 = 48$.\n\nTimes $7$ is five times and two more. $8 \\cdot 7 = 40 + 16 = 56$.\n\n**Remember.** $5, 6, 7, 8$: $56 = 7 \\cdot 8$.'
    ), { skill: 'multiply', tables: [6, 7] }, P.multiply([6, 7])),
    L(l('8 va 9 ga ko‘paytirish', 'Умножение на 8 и 9', 'Times 8 and 9'), l(
      '$8$ ga ko‘paytirish — uch marta ikkilash: $6 \\cdot 8$: $12, 24, 48$.\n\n$9$ ga ko‘paytirish: $10$ ga ko‘paytirib, bir martasini ayiring. $7 \\cdot 9 = 70 - 7 = 63$.\n\n**Eslab qoling.** $9$ lik jadvalda javob raqamlarining yig‘indisi $9$: $63$, $6 + 3 = 9$.',
      'Умножить на $8$ — трижды удвоить: $6 \\cdot 8$: $12, 24, 48$.\n\nНа $9$: умножьте на $10$ и вычтите один раз. $7 \\cdot 9 = 70 - 7 = 63$.\n\n**Запомните.** В таблице на $9$ сумма цифр ответа равна $9$: $63$, $6 + 3 = 9$.',
      'Times $8$ is doubling three times: $6 \\cdot 8$: $12, 24, 48$.\n\nTimes $9$: multiply by $10$ and take one away. $7 \\cdot 9 = 70 - 7 = 63$.\n\n**Remember.** In the nine times table the digits of the answer add up to $9$: $63$, $6 + 3 = 9$.'
    ), { skill: 'multiply', tables: [8, 9] }, P.multiply([8, 9])),
    L(l('Jadval ichida bo‘lish', 'Табличное деление', 'Dividing with the tables'), l(
      '$56 : 8$ ni topish uchun o‘ylang: $8$ ni nechaga ko‘paytirsak, $56$ chiqadi? $8 \\cdot 7 = 56$, demak $56 : 8 = 7$.',
      'Чтобы найти $56 : 8$, подумайте: на сколько умножить $8$, чтобы получить $56$? $8 \\cdot 7 = 56$, значит, $56 : 8 = 7$.',
      'To find $56 : 8$, ask what times $8$ makes $56$. $8 \\cdot 7 = 56$, so $56 : 8 = 7$.'
    ), { skill: 'divide', tables: [6, 7, 8, 9] }, P.divide([6, 7, 8, 9]), P.storyDiv([6, 7, 8, 9])),
    L(l('0, 1, 10 va 100 bilan', 'С числами 0, 1, 10 и 100', 'With 0, 1, 10 and 100'), l(
      '$0$ ga ko‘paytirsak, doim $0$. $1$ ga ko‘paytirsak, son o‘zgarmaydi. $10$ ga ko‘paytirsak, o‘ngiga bitta nol, $100$ ga — ikkita nol yoziladi.\n\n**Misol.** $37 \\cdot 0 = 0$, $37 \\cdot 1 = 37$, $37 \\cdot 10 = 370$.\n\nNolga bo‘lish mumkin emas.',
      'При умножении на $0$ всегда получается $0$, при умножении на $1$ число не меняется. На $10$ — приписываем один нуль, на $100$ — два.\n\n**Пример.** $37 \\cdot 0 = 0$, $37 \\cdot 1 = 37$, $37 \\cdot 10 = 370$.\n\nНа нуль делить нельзя.',
      'Times $0$ is always $0$, and times $1$ leaves the number as it is. For $10$ write one zero on the right and for $100$ two.\n\n**Example.** $37 \\cdot 0 = 0$, $37 \\cdot 1 = 37$, $37 \\cdot 10 = 370$.\n\nYou cannot divide by zero.'
    ), { skill: 'multiply', tables: [6, 7, 8, 9] }, M.easyTimes([0, 1, 10, 100]), M.easyTimes([10, 100]))
  ),
  U(l('Bo‘lish va tartib', 'Деление и порядок действий', 'Dividing and order'), '➗',
    L(l('Qoldiqli bo‘lish', 'Деление с остатком', 'Remainders'), l(
      'Teng bo‘linmaganda qoldiq chiqadi. U har doim bo‘luvchidan kichik.\n\n**Misol.** $17 : 5$. $5 \\cdot 3 = 15$, qoldiq $17 - 15 = 2$.',
      'Если поровну не делится, получается остаток. Он всегда меньше делителя.\n\n**Пример.** $17 : 5$. $5 \\cdot 3 = 15$, остаток $17 - 15 = 2$.',
      'When things do not share equally there is a remainder. It is always less than the divisor.\n\n**Example.** $17 : 5$. $5 \\cdot 3 = 15$ and the remainder is $17 - 15 = 2$.'
    ), { skill: 'divide', tables: [2, 3, 4, 5, 6, 7, 8, 9] }, K.sharing, N.remainder),
    L(l('Marta ko‘p, marta kam', 'В несколько раз больше и меньше', 'Times as many'), l(
      '«$3$ **ta** ko‘p» — qo‘shamiz, «$3$ **marta** ko‘p» — ko‘paytiramiz. «$3$ marta kam» — bo‘lamiz.\n\n**Misol.** Alida $6$ ta stiker. Boburda $3$ ta ko‘p: $6 + 3 = 9$. Zuhrada $3$ marta ko‘p: $6 \\cdot 3 = 18$.',
      '«**На** $3$ больше» — прибавляем, «**в** $3$ раза больше» — умножаем. «В $3$ раза меньше» — делим.\n\n**Пример.** У Али $6$ наклеек. У Бобура на $3$ больше: $6 + 3 = 9$. У Зухры в $3$ раза больше: $6 \\cdot 3 = 18$.',
      '“$3$ **more**” means add, “$3$ **times** as many” means multiply. “$3$ times fewer” means divide.\n\n**Example.** Ali has $6$ stickers. Bobur has $3$ more: $6 + 3 = 9$. Zuhra has $3$ times as many: $6 \\cdot 3 = 18$.'
    ), { skill: 'multiply', tables: [2, 3, 4, 5, 6, 7, 8, 9] }, M.timesAs, P.storyMul([6, 7, 8, 9]), P.storyDiv([6, 7, 8, 9])),
    L(l('Amallar tartibi', 'Порядок действий', 'Order of operations'), l(
      '1) Qavs ichi. 2) Ko‘paytirish va bo‘lish. 3) Qo‘shish va ayirish. Darajasi bir xil amallar — chapdan o‘ngga.\n\n**Misol.** $50 - 6 \\cdot 7 = 50 - 42 = 8$, lekin $(50 - 43) \\cdot 7 = 7 \\cdot 7 = 49$.\n\n**Eslab qoling.** Qavs — VIP mehmon: doim birinchi kiradi.',
      '1) Скобки. 2) Умножение и деление. 3) Сложение и вычитание. Равные по силе действия — слева направо.\n\n**Пример.** $50 - 6 \\cdot 7 = 50 - 42 = 8$, но $(50 - 43) \\cdot 7 = 7 \\cdot 7 = 49$.\n\n**Запомните.** Скобки — почётный гость: их пропускают первыми.',
      '1) Brackets. 2) Multiply and divide. 3) Add and subtract. Operations of the same rank go from left to right.\n\n**Example.** $50 - 6 \\cdot 7 = 50 - 42 = 8$, but $(50 - 43) \\cdot 7 = 7 \\cdot 7 = 49$.\n\n**Remember.** Brackets are the guest of honour: they always go in first.'
    ), { skill: 'divide', tables: [3, 4, 6, 7, 8, 9] }, P.orderOps([3, 4, 6, 7, 8, 9], true), M.chain(300)),
    L(l('Ko‘paytirishli tenglamalar', 'Уравнения с умножением', 'Equations with multiplying'), l(
      'Ko‘paytirish va bo‘lish bir-biriga teskari.\n\n$x \\cdot 7 = 56$: bo‘lamiz, $x = 56 : 7 = 8$.\n\n$x : 6 = 9$: ko‘paytiramiz, $x = 9 \\cdot 6 = 54$.\n\n$45 : x = 5$: katta sonni bo‘lamiz, $x = 45 : 5 = 9$.',
      'Умножение и деление обратны друг другу.\n\n$x \\cdot 7 = 56$: делим, $x = 56 : 7 = 8$.\n\n$x : 6 = 9$: умножаем, $x = 9 \\cdot 6 = 54$.\n\n$45 : x = 5$: делим большее число, $x = 45 : 5 = 9$.',
      'Multiplying and dividing undo each other.\n\n$x \\cdot 7 = 56$: divide, $x = 56 : 7 = 8$.\n\n$x : 6 = 9$: multiply, $x = 9 \\cdot 6 = 54$.\n\n$45 : x = 5$: divide the larger number, $x = 45 : 5 = 9$.'
    ), { skill: 'divide', tables: [6, 7, 8, 9] }, M.equation('product', 90))
  ),
  U(l('Jadvaldan tashqari', 'Внетабличные случаи', 'Beyond the tables'), '🧮',
    L(l('Ikki xonali sonni ko‘paytirish', 'Умножаем двузначное число', 'Multiplying a two-digit number'), l(
      'Sonni o‘nlik va birliklarga ajratib, har birini ko‘paytiramiz.\n\n**Misol.** $24 \\cdot 3 = 20 \\cdot 3 + 4 \\cdot 3 = 60 + 12 = 72$.\n\n**Eslab qoling.** Har bir qismga alohida salom bering: o‘nlikka ham, birlikka ham.',
      'Разбиваем число на десятки и единицы и умножаем каждую часть.\n\n**Пример.** $24 \\cdot 3 = 20 \\cdot 3 + 4 \\cdot 3 = 60 + 12 = 72$.\n\n**Запомните.** Поздоровайтесь с каждой частью: и с десятками, и с единицами.',
      'Split the number into tens and ones and multiply each part.\n\n**Example.** $24 \\cdot 3 = 20 \\cdot 3 + 4 \\cdot 3 = 60 + 12 = 72$.\n\n**Remember.** Shake hands with every part: the tens and the ones.'
    ), { skill: 'multiply', tables: [6, 7, 8, 9] }, M.splitTimes('*')),
    L(l('Ikki xonali sonni bo‘lish', 'Делим двузначное число', 'Dividing a two-digit number'), l(
      'Sonni bo‘lish oson bo‘lgan ikki qismga ajratamiz: biri — bo‘luvchining $10, 20, 30$ baravari.\n\n**Misol.** $78 : 3 = 60 : 3 + 18 : 3 = 20 + 6 = 26$.\n\n**Tekshiramiz.** $26 \\cdot 3 = 78$.',
      'Разбиваем число на две части, которые легко делить: одна — делитель, взятый $10, 20, 30$ раз.\n\n**Пример.** $78 : 3 = 60 : 3 + 18 : 3 = 20 + 6 = 26$.\n\n**Проверим.** $26 \\cdot 3 = 78$.',
      'Split the number into two parts that are easy to divide. One of them is $10$, $20$ or $30$ times the divisor.\n\n**Example.** $78 : 3 = 60 : 3 + 18 : 3 = 20 + 6 = 26$.\n\n**Check.** $26 \\cdot 3 = 78$.'
    ), { skill: 'divide', tables: [3, 4, 6, 7, 8, 9] }, M.splitTimes(':')),
    L(l('Nechta quti kerak?', 'Сколько нужно коробок?', 'How many boxes?'), l(
      'Qoldiq qolsa, hayotda o‘ylab ko‘rish kerak: qolganlarga ham joy kerakmi?\n\n**Misol.** $20$ ta tuxum $6$ talik qutilarga: $20 = 6 \\cdot 3 + 2$. $3$ ta quti to‘ladi, qolgan $2$ ta tuxumga yana bitta quti kerak. Jami $4$ ta quti.',
      'Если есть остаток, подумайте: нужно ли место и для того, что осталось?\n\n**Пример.** $20$ яиц кладут в коробки по $6$: $20 = 6 \\cdot 3 + 2$. $3$ коробки полные, а для $2$ оставшихся яиц нужна ещё одна. Всего $4$ коробки.',
      'When there is a remainder, think: do the ones left over need a place too?\n\n**Example.** $20$ eggs go into boxes of $6$: $20 = 6 \\cdot 3 + 2$. $3$ boxes are full and the $2$ eggs left need one more. That is $4$ boxes.'
    ), { skill: 'divide', tables: [6, 7, 8, 9] }, N.fullBoxes, K.sharing),
    L(l('Masalalarda ko‘paytirish va bo‘lish', 'Умножение и деление в задачах', 'Multiplying and dividing in problems'), l(
      'Teng guruhlar bo‘lsa, savolga qarang.\n\n**Hammasi nechta?** — ko‘paytiramiz: $6$ ta quti, har birida $8$ ta: $6 \\cdot 8 = 48$.\n\n**Har birida nechta?** yoki **Nechta guruh?** — bo‘lamiz: $48 : 6 = 8$.',
      'Если есть равные группы, смотрите на вопрос.\n\n**Сколько всего?** — умножаем: $6$ коробок по $8$: $6 \\cdot 8 = 48$.\n\n**Сколько в каждой?** или **Сколько групп?** — делим: $48 : 6 = 8$.',
      'When there are equal groups, look at the question.\n\n**How many in all?** Multiply: $6$ boxes with $8$ in each, $6 \\cdot 8 = 48$.\n\n**How many in each?** or **How many groups?** Divide: $48 : 6 = 8$.'
    ), { skill: 'multiply', tables: [6, 7, 8, 9] }, P.storyMul([6, 7, 8, 9]), P.storyDiv([6, 7, 8, 9]), P.storyChange(), M.timesAs)
  ),
  U(l('Ulushlar', 'Доли и дроби', 'Fractions'), '🍕',
    L(l('Ulush', 'Доли', 'Parts of a whole'), l(
      'Butunni teng bo‘laklarga bo‘lsak, har bir bo‘lak — ulush. $4$ ta teng bo‘lakdan $3$ tasi: $\\frac{3}{4}$. Pastdagi son — jami bo‘laklar, tepadagisi — olinganlari.',
      'Если разделить целое на равные части, каждая часть — доля. $3$ части из $4$ равных: $\\frac{3}{4}$. Нижнее число — сколько частей всего, верхнее — сколько взяли.',
      'Cut a whole into equal parts and each one is a fraction of it. $3$ out of $4$ equal parts is $\\frac{3}{4}$. The bottom number is all the parts, the top number those taken.'
    ), { skill: 'fractions', dens: [2, 3, 4] }, P.readFraction),
    L(l('Ulushlarni taqqoslaymiz', 'Сравниваем доли', 'Comparing fractions'), l(
      'Bo‘laklar bir xil kattalikda bo‘lsa, ko‘p bo‘lak — ko‘p: $\\frac{2}{5} < \\frac{4}{5}$.\n\nBo‘laklar soni bir xil bo‘lsa, mayda bo‘lak — kam: $\\frac{1}{8} < \\frac{1}{3}$.\n\n**Eslab qoling.** Tortni qancha ko‘p odamga bo‘lsak, har biriga shuncha kichik bo‘lak tegadi.',
      'Если доли одинаковые, больше та дробь, где долей больше: $\\frac{2}{5} < \\frac{4}{5}$.\n\nЕсли долей поровну, меньше та, где они мельче: $\\frac{1}{8} < \\frac{1}{3}$.\n\n**Запомните.** Чем больше людей делят торт, тем меньше кусок у каждого.',
      'With pieces of the same size, more pieces is more: $\\frac{2}{5} < \\frac{4}{5}$.\n\nWith the same number of pieces, smaller pieces are less: $\\frac{1}{8} < \\frac{1}{3}$.\n\n**Remember.** The more people share a cake, the smaller each slice.'
    ), { skill: 'fractions', dens: [2, 3, 4, 5, 6] }, P.compareFractions),
    L(l('Sonning ulushi', 'Доля числа', 'A fraction of a number'), l(
      'Avval pastdagi songa bo‘lamiz, keyin tepadagi songa ko‘paytiramiz.\n\n**Misol.** $24$ ning $\\frac{2}{3}$ qismi: $24 : 3 = 8$, $8 \\cdot 2 = 16$.',
      'Сначала делим на нижнее число, потом умножаем на верхнее.\n\n**Пример.** $\\frac{2}{3}$ от $24$: $24 : 3 = 8$, $8 \\cdot 2 = 16$.',
      'Divide by the bottom number, then multiply by the top.\n\n**Example.** $\\frac{2}{3}$ of $24$: $24 : 3 = 8$, $8 \\cdot 2 = 16$.'
    ), { skill: 'fractions', dens: [2, 3, 4, 5] }, P.partOf(60)),
    L(l('Ulushiga ko‘ra butunni topamiz', 'Целое по его доле', 'The whole from its part'), l(
      'Bitta ulush ma’lum bo‘lsa, uni ulushlar soniga ko‘paytiramiz.\n\n**Misol.** Sonning $\\frac{1}{4}$ qismi $7$ ga teng. Butun $4$ ta shunday qismdan iborat: $7 \\cdot 4 = 28$.\n\n**Eslab qoling.** Ulushni topish — bo‘lish, butunni topish — ko‘paytirish.',
      'Если известна одна доля, умножаем её на число долей.\n\n**Пример.** $\\frac{1}{4}$ числа равна $7$. Целое состоит из $4$ таких частей: $7 \\cdot 4 = 28$.\n\n**Запомните.** Ищем долю — делим, ищем целое — умножаем.',
      'If you know one part, multiply it by the number of parts.\n\n**Example.** $\\frac{1}{4}$ of a number is $7$. The whole has $4$ such parts: $7 \\cdot 4 = 28$.\n\n**Remember.** To find a part, divide; to find the whole, multiply.'
    ), { skill: 'fractions', dens: [2, 3, 4, 5] }, M.wholeOf, P.partOf(60))
  ),
  U(l('O‘lchovlar va yuza', 'Величины и площадь', 'Measures and area'), '📏',
    L(l('O‘lchov birliklari', 'Единицы измерения', 'Units'), l(
      '$1$ km $= 1\\,000$ m, $1$ m $= 100$ sm, $1$ kg $= 1\\,000$ g, $1$ soat $= 60$ daqiqa.\n\n**Misol.** $3$ m $20$ sm: $3 \\cdot 100 + 20 = 320$ sm.',
      '$1$ км $= 1\\,000$ м, $1$ м $= 100$ см, $1$ кг $= 1\\,000$ г, $1$ час $= 60$ минут.\n\n**Пример.** $3$ м $20$ см: $3 \\cdot 100 + 20 = 320$ см.',
      '$1$ km $= 1\\,000$ m, $1$ m $= 100$ cm, $1$ kg $= 1\\,000$ g, $1$ hour $= 60$ minutes.\n\n**Example.** $3$ m $20$ cm is $3 \\cdot 100 + 20 = 320$ cm.'
    ), undefined, P.units(['length', 'mass'], false), P.units(['length', 'mass'], true)),
    L(l('Vaqt oralig‘i', 'Промежутки времени', 'How much time has passed'), l(
      'Soatdan o‘tsa, ikki bo‘lakka ajrating: avval to‘liq soatgacha, keyin qolgani.\n\n**Misol.** 8:40 dan 9:25 gacha. 9:00 gacha $20$ daqiqa, keyin yana $25$ daqiqa: $20 + 25 = 45$ daqiqa.',
      'Если переходим через час, разбейте время на две части: до ровного часа и после него.\n\n**Пример.** С 8:40 до 9:25. До 9:00 проходит $20$ минут, потом ещё $25$: $20 + 25 = 45$ минут.',
      'If the time passes the hour, split it in two: up to the full hour and after it.\n\n**Example.** From 8:40 to 9:25. It is $20$ minutes to 9:00 and $25$ more: $20 + 25 = 45$ minutes.'
    ), undefined, P.elapsed(true), P.units(['time'], true), P.readClock([5, 10, 20, 25, 35, 40, 50, 55])),
    L(l('Perimetr', 'Периметр', 'Perimeter'), l(
      'Perimetr — shaklni aylanib chiqish yo‘li. To‘g‘ri to‘rtburchakda: $(a + b) \\cdot 2$, kvadratda: $a \\cdot 4$.\n\n**Misol.** $7$ sm va $4$ sm: $(7 + 4) \\cdot 2 = 22$ sm.\n\n**Eslab qoling.** Perimetr — bog‘ atrofidagi panjara.',
      'Периметр — путь вокруг фигуры. У прямоугольника: $(a + b) \\cdot 2$, у квадрата: $a \\cdot 4$.\n\n**Пример.** $7$ см и $4$ см: $(7 + 4) \\cdot 2 = 22$ см.\n\n**Запомните.** Периметр — это забор вокруг сада.',
      'The perimeter is the way round a shape. For a rectangle it is $(a + b) \\cdot 2$ and for a square $a \\cdot 4$.\n\n**Example.** $7$ cm by $4$ cm: $(7 + 4) \\cdot 2 = 22$ cm.\n\n**Remember.** The perimeter is the fence round a garden.'
    ), undefined, P.perimeter(30), P.perimeter(12)),
    L(l('Perimetr va yuza', 'Периметр и площадь', 'Perimeter and area'), l(
      'To‘g‘ri to‘rtburchak perimetri: $(a + b) \\cdot 2$. Yuzi: $a \\cdot b$.\n\n**Misol.** $6$ sm va $4$ sm: perimetri $(6 + 4) \\cdot 2 = 20$ sm, yuzi $6 \\cdot 4 = 24$ sm².',
      'Периметр прямоугольника: $(a + b) \\cdot 2$. Площадь: $a \\cdot b$.\n\n**Пример.** $6$ см и $4$ см: периметр $(6 + 4) \\cdot 2 = 20$ см, площадь $6 \\cdot 4 = 24$ см².',
      'The perimeter of a rectangle is $(a + b) \\cdot 2$ and its area is $a \\cdot b$.\n\n**Example.** $6$ cm by $4$ cm: perimeter $(6 + 4) \\cdot 2 = 20$ cm, area $6 \\cdot 4 = 24$ cm².'
    ), undefined, P.area(12), P.perimeter(20))
  ),
  U(l('Ma’lumot va mantiq', 'Данные и логика', 'Data and logic'), '🧩',
    L(l('Jadval o‘qiymiz', 'Читаем таблицу', 'Reading a table'), l(
      'Jadvalda kerakli qatorni toping va sonni o‘qing. «Jami» — hammasini qo‘shamiz, «qancha ko‘p» — kattasidan kichigini ayiramiz.',
      'Найдите в таблице нужную строку и прочитайте число. «Всего» — складываем все, «на сколько больше» — вычитаем меньшее из большего.',
      'Find the row you need and read the number. “Altogether” means add them all; “how many more” means take the smaller from the larger.'
    ), { skill: 'add', max: 100 }, P.readTable, P.evenOdd(1000)),
    L(l('Ustunli diagramma', 'Столбчатая диаграмма', 'Bar charts'), l(
      'Diagrammada har bir ustunning balandligi sonni bildiradi. Ustun tepasidan chapdagi sonlarga qarang.\n\n**Misol.** Dushanba ustuni $4$ ga, seshanba ustuni $7$ ga yetgan. Farqi: $7 - 4 = 3$.',
      'На диаграмме высота столбца показывает число. От верха столбца посмотрите влево, на шкалу.\n\n**Пример.** Столбец понедельника доходит до $4$, вторника — до $7$. Разница: $7 - 4 = 3$.',
      'On a bar chart the height of a bar shows the number. Look from the top of the bar to the scale on the left.\n\n**Example.** Monday’s bar reaches $4$ and Tuesday’s $7$. The difference is $7 - 4 = 3$.'
    ), { skill: 'add', max: 100 }, K.barChart),
    L(l('Nechta xil usul?', 'Сколько способов?', 'How many ways?'), l(
      'Har bir tanlovni keyingisi bilan juftlaymiz, shuning uchun sonlarni ko‘paytiramiz.\n\n**Misol.** $3$ ta ko‘ylak va $2$ ta shim. Har bir ko‘ylakka $2$ xil shim: $3 \\cdot 2 = 6$ xil kiyinish usuli.',
      'Каждый вариант соединяем с каждым следующим, поэтому числа перемножаем.\n\n**Пример.** $3$ рубашки и $2$ брюк. К каждой рубашке подходят $2$ пары брюк: $3 \\cdot 2 = 6$ способов одеться.',
      'Each choice goes with every next one, so multiply.\n\n**Example.** $3$ shirts and $2$ pairs of trousers. Every shirt goes with $2$ pairs: $3 \\cdot 2 = 6$ ways to dress.'
    ), { skill: 'multiply', tables: [2, 3, 4, 5] }, Z.outfits),
    L(l('Mantiqiy masalalar', 'Логические задачи', 'Logic puzzles'), l(
      'Ismlarni yoki sonlarni bir qatorga yozib chiqing — javob ko‘pincha rasmdan ko‘rinadi.\n\n**Misol.** Ali Boburdan baland, Bobur Diyordan baland. Yozamiz: Ali, Bobur, Diyor. Eng past — Diyor.',
      'Запишите имена или числа в ряд — ответ часто виден сразу.\n\n**Пример.** Али выше Бобура, Бобур выше Диёра. Пишем: Али, Бобур, Диёр. Самый низкий — Диёр.',
      'Write the names or numbers in a line and the answer often shows itself.\n\n**Example.** Ali is taller than Bobur, Bobur is taller than Diyor. Write: Ali, Bobur, Diyor. Diyor is the shortest.'
    ), undefined, Z.ranking, P.pattern([3, 4, 6, 7, 9, 11], 60), Z.queue, Z.repeating)
  )
]
