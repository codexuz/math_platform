/** Maths for grade 2: four lessons in a unit, four units in each half of the year. */
import { l } from './kit'
import * as Z from './logic'
import { L, U } from './outline'
import * as P from './primary'
import * as M from './primary-more'

export const GRADE_2 = [
  U(l('100 gacha sonlar', 'Числа до 100', 'Numbers to 100'), '💯',
    L(l('O‘nliklar va birliklar', 'Десятки и единицы', 'Tens and ones'), l(
      'Raqamning qiymati turgan joyiga bog‘liq. $47$ da $4$ — bu $40$, $74$ da esa $4$ — bu atigi $4$.\n\n**Misol.** $58 = 50 + 8$: $5$ ta o‘nlik va $8$ ta birlik.',
      'Значение цифры зависит от её места. В числе $47$ цифра $4$ — это $40$, а в числе $74$ она всего лишь $4$.\n\n**Пример.** $58 = 50 + 8$: $5$ десятков и $8$ единиц.',
      'What a digit is worth depends on its place. In $47$ the $4$ is $40$, but in $74$ it is only $4$.\n\n**Example.** $58 = 50 + 8$: $5$ tens and $8$ ones.'
    ), { skill: 'numbers', max: 100 }, P.place(2), M.roundSums(10)),
    L(l('Taqqoslash va tartiblash', 'Сравнение и порядок', 'Comparing and ordering'), l(
      'Avval o‘nliklarni solishtiramiz. Ular teng bo‘lsa, birliklarni.\n\n**Misol.** $39, 41, 47$. $39$ ning o‘nligi eng kam, $41$ va $47$ da o‘nliklar teng, birliklarda $1 < 7$.\n\n**Eslab qoling.** Belgi — och timsoh: og‘zini doim katta songa ochadi.',
      'Сначала сравниваем десятки, а если их поровну — единицы.\n\n**Пример.** $39, 41, 47$. У $39$ десятков меньше всего, у $41$ и $47$ десятков поровну, а в единицах $1 < 7$.\n\n**Запомните.** Знак — голодный крокодил: он всегда открывает рот к большему числу.',
      'Compare the tens first. If they are equal, compare the ones.\n\n**Example.** $39, 41, 47$. $39$ has the fewest tens; $41$ and $47$ have the same tens, and $1 < 7$.\n\n**Remember.** The sign is a hungry crocodile: its mouth always opens towards the larger number.'
    ), { skill: 'numbers', max: 100 }, P.compare(100), P.order(100), P.neighbour(100)),
    L(l('Juft va toq sonlar', 'Чётные и нечётные числа', 'Even and odd numbers'), l(
      'Juft sonlar $0, 2, 4, 6, 8$ bilan, toq sonlar $1, 3, 5, 7, 9$ bilan tugaydi. Juft sondagi narsalarni qoldiqsiz ikkitadan ajratish mumkin.\n\n**Misol.** $38$ — juft, $45$ — toq.',
      'Чётные числа оканчиваются на $0, 2, 4, 6, 8$, нечётные — на $1, 3, 5, 7, 9$. Чётное число предметов делится на пары без остатка.\n\n**Пример.** $38$ — чётное, $45$ — нечётное.',
      'Even numbers end in $0, 2, 4, 6, 8$ and odd numbers in $1, 3, 5, 7, 9$. An even number of things makes pairs with none left over.\n\n**Example.** $38$ is even, $45$ is odd.'
    ), { skill: 'numbers', max: 100 }, P.evenOdd(100)),
    L(l('Sonlar qatori', 'Числовые ряды', 'Number patterns'), l(
      'Yonma-yon turgan sonlarning farqini toping. Farq doim bir xil bo‘lsa, qoida topildi.\n\n**Misol.** $4, 7, 10, 13, ?$ Har safar $3$ ta ko‘payadi, keyingisi $16$.',
      'Найдите разность соседних чисел. Если она всегда одна и та же, правило найдено.\n\n**Пример.** $4, 7, 10, 13, ?$ Каждый раз прибавляется $3$, следующее число $16$.',
      'Find the difference between neighbours. If it is always the same, you have the rule.\n\n**Example.** $4, 7, 10, 13, ?$ goes up by $3$ each time, so the next is $16$.'
    ), { skill: 'numbers', max: 100 }, P.pattern([2, 3, 4, 5, 6, 10], 30))
  ),
  U(l('100 ichida qo‘shish', 'Сложение до 100', 'Adding to 100'), '➕',
    L(l('O‘nlikdan o‘tmasdan', 'Без перехода через десяток', 'Without crossing a ten'), l(
      'O‘nliklarni o‘nliklarga, birliklarni birliklarga qo‘shamiz.\n\n**Misol.** $53 + 24$: $50 + 20 = 70$, $3 + 4 = 7$. Javob: $77$.',
      'Десятки складываем с десятками, единицы с единицами.\n\n**Пример.** $53 + 24$: $50 + 20 = 70$, $3 + 4 = 7$. Ответ: $77$.',
      'Add tens to tens and ones to ones.\n\n**Example.** $53 + 24$: $50 + 20 = 70$, $3 + 4 = 7$. The answer is $77$.'
    ), { skill: 'add', max: 100 }, M.noCarry('both', '+'), M.noCarry('tens', '+')),
    L(l('Qo‘shish', 'Сложение', 'Adding'), l(
      'O‘nliklarni o‘nliklarga, birliklarni birliklarga qo‘shamiz.\n\n**Misol.** $36 + 27$. $30 + 20 = 50$, $6 + 7 = 13$, $50 + 13 = 63$.',
      'Складываем десятки с десятками, единицы с единицами.\n\n**Пример.** $36 + 27$. $30 + 20 = 50$, $6 + 7 = 13$, $50 + 13 = 63$.',
      'Add tens to tens and ones to ones.\n\n**Example.** $36 + 27$. $30 + 20 = 50$, $6 + 7 = 13$, $50 + 13 = 63$.'
    ), { skill: 'add', max: 100 }, P.add(100, 15)),
    L(l('Qulay qo‘shamiz', 'Складываем удобно', 'Adding the easy way'), l(
      'Uchta sonni istalgan tartibda qo‘shish mumkin. Yumaloq son beradigan juftni birinchi qo‘shing.\n\n**Misol.** $17 + 25 + 13$. $17 + 13 = 30$, $30 + 25 = 55$.\n\n**Eslab qoling.** Oxirgi raqamlari $10$ ning do‘stlari bo‘lgan sonlarni qidiring: $7$ va $3$, $8$ va $2$.',
      'Три числа можно складывать в любом порядке. Первой сложите пару, которая даёт круглое число.\n\n**Пример.** $17 + 25 + 13$. $17 + 13 = 30$, $30 + 25 = 55$.\n\n**Запомните.** Ищите числа, у которых последние цифры — друзья десятки: $7$ и $3$, $8$ и $2$.',
      'Three numbers can be added in any order. First add the pair that makes a round number.\n\n**Example.** $17 + 25 + 13$. $17 + 13 = 30$, $30 + 25 = 55$.\n\n**Remember.** Look for numbers whose last digits are friends of ten: $7$ and $3$, $8$ and $2$.'
    ), { skill: 'add', max: 100 }, M.roundPair(100)),
    L(l('Qo‘shishga oid masalalar', 'Задачи на сложение', 'Adding in problems'), l(
      'Masalani uch qadamda yechamiz. 1) Nima ma’lum? 2) Nima so‘ralyapti? 3) Qaysi amal kerak?\n\n**Misol.** Ertalab $26$ ta, kechqurun $38$ ta non sotildi. Jami: $26 + 38 = 64$ ta.',
      'Решаем задачу в три шага. 1) Что известно? 2) О чём спрашивают? 3) Какое действие нужно?\n\n**Пример.** Утром продали $26$ лепёшек, вечером $38$. Всего $26 + 38 = 64$.',
      'Solve a problem in three steps. 1) What do you know? 2) What is asked? 3) Which operation do you need?\n\n**Example.** $26$ loaves were sold in the morning and $38$ in the evening: $26 + 38 = 64$ in all.'
    ), { skill: 'add', max: 100 }, P.storyAdd(100), P.storyMore(60))
  ),
  U(l('100 ichida ayirish', 'Вычитание до 100', 'Subtracting within 100'), '➖',
    L(l('O‘nlikni buzmasdan', 'Без разбиения десятка', 'Without breaking a ten'), l(
      'O‘nliklardan o‘nliklarni, birliklardan birliklarni ayiramiz.\n\n**Misol.** $78 - 35$: $70 - 30 = 40$, $8 - 5 = 3$. Javob: $43$.',
      'Из десятков вычитаем десятки, из единиц — единицы.\n\n**Пример.** $78 - 35$: $70 - 30 = 40$, $8 - 5 = 3$. Ответ: $43$.',
      'Take tens from tens and ones from ones.\n\n**Example.** $78 - 35$: $70 - 30 = 40$, $8 - 5 = 3$. The answer is $43$.'
    ), { skill: 'subtract', max: 100 }, M.noCarry('both', '-'), M.noCarry('tens', '-')),
    L(l('Ayirish', 'Вычитание', 'Subtracting'), l(
      'Birliklar yetmasa, bitta o‘nlikni maydalaymiz.\n\n**Misol.** $52 - 17$. $52 - 10 = 42$, $42 - 7 = 35$.\n\nTekshirish: $35 + 17 = 52$.',
      'Если единиц не хватает, занимаем один десяток.\n\n**Пример.** $52 - 17$. $52 - 10 = 42$, $42 - 7 = 35$.\n\nПроверка: $35 + 17 = 52$.',
      'When there are not enough ones, break up a ten.\n\n**Example.** $52 - 17$. $52 - 10 = 42$, $42 - 7 = 35$.\n\nCheck: $35 + 17 = 52$.'
    ), { skill: 'subtract', max: 100 }, P.subtract(100, 15)),
    L(l('Noma’lum sonni topamiz', 'Находим неизвестное число', 'Finding the hidden number'), l(
      'Yashiringan sonni topish uchun teskari amalni bajaramiz.\n\n**Misol.** $? + 28 = 60$: $60 - 28 = 32$. $? - 15 = 40$: $40 + 15 = 55$.\n\n**Tekshiramiz.** Topilgan sonni o‘rniga qo‘ying: $32 + 28 = 60$.',
      'Чтобы найти спрятанное число, выполняем обратное действие.\n\n**Пример.** $? + 28 = 60$: $60 - 28 = 32$. $? - 15 = 40$: $40 + 15 = 55$.\n\n**Проверим.** Поставьте найденное число на место: $32 + 28 = 60$.',
      'To find a hidden number do the opposite operation.\n\n**Example.** $? + 28 = 60$: $60 - 28 = 32$. $? - 15 = 40$: $40 + 15 = 55$.\n\n**Check.** Put the number back in its place: $32 + 28 = 60$.'
    ), { skill: 'subtract', max: 100 }, P.missing(100), M.bonds(20)),
    L(l('Ayirishga oid masalalar', 'Задачи на вычитание', 'Subtracting in problems'), l(
      'Ayirish ikki xil savolga javob beradi: «Nechta qoldi?» va «Nechta ko‘p yoki kam?»\n\n**Misol.** Arg‘amchi $90$ sm, undan $35$ sm qirqildi. Qoldi: $90 - 35 = 55$ sm.',
      'Вычитание отвечает на два вопроса: «Сколько осталось?» и «На сколько больше или меньше?»\n\n**Пример.** От верёвки в $90$ см отрезали $35$ см. Осталось $90 - 35 = 55$ см.',
      'Subtracting answers two questions: “How many are left?” and “How many more or fewer?”\n\n**Example.** $35$ cm was cut off a rope $90$ cm long. $90 - 35 = 55$ cm is left.'
    ), { skill: 'subtract', max: 100 }, P.storySub(100), M.difference(100))
  ),
  U(l('Ikki amalli hisoblar', 'Два действия', 'Two steps'), '🧮',
    L(l('Chapdan o‘ngga', 'Слева направо', 'From left to right'), l(
      'Faqat qo‘shish va ayirish bo‘lsa, amallarni yozilgan tartibda bajaramiz.\n\n**Misol.** $40 + 25 - 18$: $40 + 25 = 65$, $65 - 18 = 47$.',
      'Если есть только сложение и вычитание, считаем по порядку.\n\n**Пример.** $40 + 25 - 18$: $40 + 25 = 65$, $65 - 18 = 47$.',
      'With only adding and subtracting, work in the order written.\n\n**Example.** $40 + 25 - 18$: $40 + 25 = 65$, $65 - 18 = 47$.'
    ), { skill: 'add', max: 100 }, M.chain(100)),
    L(l('«Ko‘p» va «jami»', '«На … больше» и «всего»', '“More than” and “altogether”'), l(
      '«Undan $5$ ta ko‘p» — bu hali javob emas, faqat ikkinchi sonni topish yo‘li.\n\n**Misol.** Birinchi qutida $20$ ta, ikkinchisida undan $5$ ta ko‘p shar. Jami nechta? Ikkinchisida $25$ ta, jami $20 + 25 = 45$ ta.',
      '«На $5$ больше» — ещё не ответ, а способ найти второе число.\n\n**Пример.** В первой коробке $20$ шаров, во второй на $5$ больше. Сколько всего? Во второй $25$, всего $20 + 25 = 45$.',
      '“$5$ more than” is not the answer yet. It is the way to find the second number.\n\n**Example.** One box has $20$ balls and the other has $5$ more. How many altogether? The other has $25$, so $20 + 25 = 45$.'
    ), { skill: 'add', max: 100 }, P.storyMore(100), M.difference(60)),
    L(l('Pul va qaytim', 'Деньги и сдача', 'Money and change'), l(
      'Qaytim $=$ bergan pulimiz $-$ narxi.\n\n**Misol.** $3$ ta muzqaymoq $4$ ming so‘mdan: $4 + 4 + 4 = 12$ ming. $20$ ming berdik, qaytim $20 - 12 = 8$ ming so‘m.',
      'Сдача $=$ сколько дали $-$ сколько стоит.\n\n**Пример.** $3$ мороженых по $4$ тысячи: $4 + 4 + 4 = 12$ тысяч. Дали $20$ тысяч, сдача $20 - 12 = 8$ тысяч сум.',
      'Change $=$ money given $-$ cost.\n\n**Example.** $3$ ice creams at $4$ thousand: $4 + 4 + 4 = 12$ thousand. We gave $20$ thousand, so the change is $20 - 12 = 8$ thousand soum.'
    ), { skill: 'subtract', max: 100 }, M.notes([1, 2, 5, 10, 20], 5), P.storyChange()),
    L(l('Navbat va o‘rinlar', 'Очередь и места', 'Queues and places'), l(
      'Bunday masalalarda rasm chizing: har bir odam yoki daraxt uchun bitta nuqta.\n\n**Misol.** Bir qatorda $4$ ta daraxt. Ular orasida nechta oraliq bor? Chizamiz: $\\bullet - \\bullet - \\bullet - \\bullet$. Oraliqlar $3$ ta, daraxtlardan bitta kam.',
      'В таких задачах сделайте рисунок: одна точка — один человек или одно дерево.\n\n**Пример.** В ряду $4$ дерева. Сколько между ними промежутков? Рисуем: $\\bullet - \\bullet - \\bullet - \\bullet$. Промежутков $3$, на один меньше, чем деревьев.',
      'For problems like these make a drawing: one dot for each person or tree.\n\n**Example.** There are $4$ trees in a row. How many gaps are between them? Draw $\\bullet - \\bullet - \\bullet - \\bullet$. There are $3$ gaps, one fewer than the trees.'
    ), undefined, Z.ranking, M.lineUp)
  ),
  U(l('Ko‘paytirish', 'Умножение', 'Multiplying'), '✖️',
    L(l('Teng guruhlar', 'Равные группы', 'Equal groups'), l(
      'Bir xil sonlarni qo‘shishning qisqa yo‘li — ko‘paytirish. $4 + 4 + 4$ — bu $4$ dan $3$ marta: $4 \\cdot 3 = 12$.\n\n**Eslab qoling.** Stollar atrofidagi stullarni o‘ylang: $3$ ta stol, har birida $4$ ta stul.',
      'Умножение — короткий способ сложить одинаковые числа. $4 + 4 + 4$ — это по $4$ взять $3$ раза: $4 \\cdot 3 = 12$.\n\n**Запомните.** Представьте стулья у столов: $3$ стола, у каждого $4$ стула.',
      'Multiplying is a short way to add equal numbers. $4 + 4 + 4$ is $4$ taken $3$ times: $4 \\cdot 3 = 12$.\n\n**Remember.** Think of chairs at tables: $3$ tables with $4$ chairs at each.'
    ), { skill: 'multiply', tables: [2, 3] }, M.rows),
    L(l('2 va 5 ga ko‘paytirish', 'Умножение на 2 и 5', 'Times 2 and 5'), l(
      '$2$ ga ko‘paytirish — ikki baravar qilish: $7 \\cdot 2 = 7 + 7 = 14$. Javob doim juft.\n\n$5$ ga ko‘paytirganda javob $0$ yoki $5$ bilan tugaydi: $5, 10, 15, 20, 25$…\n\n**Eslab qoling.** Bir qo‘lda $5$ barmoq: $4$ ta qo‘lda $20$ ta.',
      'Умножить на $2$ — значит удвоить: $7 \\cdot 2 = 7 + 7 = 14$. Ответ всегда чётный.\n\nПри умножении на $5$ ответ кончается на $0$ или $5$: $5, 10, 15, 20, 25$…\n\n**Запомните.** На одной руке $5$ пальцев, на $4$ руках $20$.',
      'Times $2$ means double: $7 \\cdot 2 = 7 + 7 = 14$. The answer is always even.\n\nTimes $5$ ends in $0$ or $5$: $5, 10, 15, 20, 25$…\n\n**Remember.** One hand has $5$ fingers, so $4$ hands have $20$.'
    ), { skill: 'multiply', tables: [2, 5] }, P.multiply([2, 5]), M.rows),
    L(l('3 va 4 ga ko‘paytirish', 'Умножение на 3 и 4', 'Times 3 and 4'), l(
      '$3$ ga ko‘paytirish: ikki baravariga yana bir marta qo‘shing. $6 \\cdot 3 = 12 + 6 = 18$.\n\n$4$ ga ko‘paytirish: ikki baravarini yana ikki baravar qiling. $6 \\cdot 4$: $6, 12, 24$.',
      'Умножить на $3$: удвойте и прибавьте ещё раз. $6 \\cdot 3 = 12 + 6 = 18$.\n\nУмножить на $4$: удвойте и удвойте ещё раз. $6 \\cdot 4$: $6, 12, 24$.',
      'Times $3$: double it and add it once more. $6 \\cdot 3 = 12 + 6 = 18$.\n\nTimes $4$: double it and double again. $6 \\cdot 4$: $6, 12, 24$.'
    ), { skill: 'multiply', tables: [3, 4] }, P.multiply([3, 4])),
    L(l('2, 3, 4 va 5 ga ko‘paytirish', 'Умножение на 2, 3, 4 и 5', 'Times 2, 3, 4 and 5'), l(
      'Ko‘paytirish — bir xil sonlarni qisqa qo‘shish: $4 \\cdot 3 = 4 + 4 + 4 = 12$.\n\nO‘rinlar almashsa ham, natija o‘zgarmaydi: $3 \\cdot 4 = 4 \\cdot 3$.',
      'Умножение — короткая запись сложения одинаковых чисел: $4 \\cdot 3 = 4 + 4 + 4 = 12$.\n\nОт перестановки множителей результат не меняется: $3 \\cdot 4 = 4 \\cdot 3$.',
      'Multiplying is a short way to add equal numbers: $4 \\cdot 3 = 4 + 4 + 4 = 12$.\n\nSwapping the numbers changes nothing: $3 \\cdot 4 = 4 \\cdot 3$.'
    ), { skill: 'multiply', tables: [2, 3, 4, 5] }, P.storyMul([2, 3, 4, 5]), P.multiply([2, 3, 4, 5]))
  ),
  U(l('Bo‘lish', 'Деление', 'Dividing'), '➗',
    L(l('Bo‘lish', 'Деление', 'Dividing'), l(
      'Bo‘lish — teng ulashish. U ko‘paytirishning teskarisi: $12 : 3 = 4$, chunki $4 \\cdot 3 = 12$.\n\n**Misol.** $15$ ta olma $5$ bolaga teng bo‘linsa, har biriga $15 : 5 = 3$ tadan tegadi.',
      'Разделить — значит раздать поровну. Деление обратно умножению: $12 : 3 = 4$, потому что $4 \\cdot 3 = 12$.\n\n**Пример.** $15$ яблок поровну на $5$ детей — по $15 : 5 = 3$.',
      'Dividing means sharing equally. It undoes multiplying: $12 : 3 = 4$, because $4 \\cdot 3 = 12$.\n\n**Example.** $15$ apples shared by $5$ children is $15 : 5 = 3$ each.'
    ), { skill: 'divide', tables: [2, 3] }, P.divide([2, 3]), P.storyDiv([2, 3])),
    L(l('2 va 5 ga bo‘lish', 'Деление на 2 и 5', 'Dividing by 2 and 5'), l(
      '$2$ ga bo‘lish — teng ikkiga ajratish: $16 : 2 = 8$.\n\n$5$ ga bo‘lishda o‘ylang: nechta qo‘lda shuncha barmoq bor? $30 : 5 = 6$, chunki $6 \\cdot 5 = 30$.',
      'Разделить на $2$ — значит разбить пополам: $16 : 2 = 8$.\n\nПри делении на $5$ подумайте: на скольких руках столько пальцев? $30 : 5 = 6$, потому что $6 \\cdot 5 = 30$.',
      'Dividing by $2$ means halving: $16 : 2 = 8$.\n\nTo divide by $5$, ask how many hands have that many fingers. $30 : 5 = 6$ because $6 \\cdot 5 = 30$.'
    ), { skill: 'divide', tables: [2, 5] }, P.divide([2, 5]), P.storyDiv([2, 5])),
    L(l('3 va 4 ga bo‘lish', 'Деление на 3 и 4', 'Dividing by 3 and 4'), l(
      'Bo‘lish va ko‘paytirish — bitta oila: $3 \\cdot 7 = 21$, $21 : 3 = 7$, $21 : 7 = 3$. Bittasini bilsangiz, uchalasini bilasiz.\n\n$4$ ga bo‘lish uchun ikki marta yarmini oling: $28$, $14$, $7$.',
      'Деление и умножение — одна семья: $3 \\cdot 7 = 21$, $21 : 3 = 7$, $21 : 7 = 3$. Знаете один пример — знаете все три.\n\nЧтобы разделить на $4$, дважды возьмите половину: $28$, $14$, $7$.',
      'Dividing and multiplying are one family: $3 \\cdot 7 = 21$, $21 : 3 = 7$, $21 : 7 = 3$. Know one and you know all three.\n\nTo divide by $4$, halve twice: $28$, $14$, $7$.'
    ), { skill: 'divide', tables: [3, 4] }, P.divide([3, 4]), P.storyDiv([3, 4])),
    L(l('Qavs va amallar tartibi', 'Скобки и порядок действий', 'Brackets and order'), l(
      'Avval qavs ichini, keyin ko‘paytirish va bo‘lishni, oxirida qo‘shish va ayirishni bajaramiz.\n\n**Misol.** $2 + 3 \\cdot 4 = 2 + 12 = 14$, lekin $(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20$.',
      'Сначала считаем в скобках, потом умножаем и делим, в конце складываем и вычитаем.\n\n**Пример.** $2 + 3 \\cdot 4 = 2 + 12 = 14$, но $(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20$.',
      'Work out brackets first, then multiply and divide, and add and subtract last.\n\n**Example.** $2 + 3 \\cdot 4 = 2 + 12 = 14$, but $(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20$.'
    ), { skill: 'multiply', tables: [2, 3, 4, 5] }, P.orderOps([2, 3, 4, 5], true))
  ),
  U(l('Uzunlik va shakllar', 'Длина и фигуры', 'Length and shapes'), '📏',
    L(l('Chizg‘ich va santimetr', 'Линейка и сантиметр', 'Ruler and centimetre'), l(
      'Narsa chizg‘ichning $0$ idan boshlanmasa ham uni o‘lchash mumkin: oxiridagi sondan boshidagi sonni ayiring.\n\n**Misol.** Qalam $2$ dan $9$ gacha yotibdi: $9 - 2 = 7$ sm.',
      'Измерить можно и предмет, который начинается не у $0$: из числа в конце вычтите число в начале.\n\n**Пример.** Карандаш лежит от $2$ до $9$: $9 - 2 = 7$ см.',
      'You can measure a thing even if it does not start at $0$: take the first number from the last.\n\n**Example.** A pencil lies from $2$ to $9$: $9 - 2 = 7$ cm.'
    ), undefined, M.ruler(false), M.ruler(true)),
    L(l('Metr, detsimetr, santimetr', 'Метр, дециметр, сантиметр', 'Metre, decimetre, centimetre'), l(
      '$1$ m $= 100$ sm, $1$ dm $= 10$ sm, $1$ sm $= 10$ mm.\n\n**Eslab qoling.** Katta qadam — taxminan $1$ metr, kaft eni — taxminan $1$ detsimetr, barmoq eni — taxminan $1$ santimetr.',
      '$1$ м $= 100$ см, $1$ дм $= 10$ см, $1$ см $= 10$ мм.\n\n**Запомните.** Большой шаг — примерно $1$ метр, ширина ладони — примерно $1$ дециметр, ширина пальца — примерно $1$ сантиметр.',
      '$1$ m $= 100$ cm, $1$ dm $= 10$ cm, $1$ cm $= 10$ mm.\n\n**Remember.** A big step is about $1$ metre, your palm is about $1$ decimetre wide and your finger about $1$ centimetre.'
    ), undefined, P.units(['length'], false)),
    L(l('Shakllar va burchaklar', 'Фигуры и углы', 'Shapes and corners'), l(
      'To‘rt tomoni bor shakl — to‘rtburchak. Hamma burchagi to‘g‘ri bo‘lsa — to‘g‘ri to‘rtburchak. Tomonlari ham teng bo‘lsa — kvadrat.',
      'Фигура с четырьмя сторонами — четырёхугольник. Если все углы прямые — прямоугольник. Если и стороны равны — квадрат.',
      'A shape with four sides is a quadrilateral. If all its corners are right angles it is a rectangle. If its sides are equal too, it is a square.'
    ), undefined, P.nameShape, P.sidesOf()),
    L(l('Uzunlik va perimetr', 'Длина и периметр', 'Length and perimeter'), l(
      '$1$ m $= 100$ sm, $1$ dm $= 10$ sm, $1$ sm $= 10$ mm.\n\nPerimetr — barcha tomonlar yig‘indisi. Tomonlari $5$ sm va $3$ sm bo‘lgan to‘g‘ri to‘rtburchakda: $5 + 3 + 5 + 3 = 16$ sm.',
      '$1$ м $= 100$ см, $1$ дм $= 10$ см, $1$ см $= 10$ мм.\n\nПериметр — сумма всех сторон. У прямоугольника со сторонами $5$ см и $3$ см: $5 + 3 + 5 + 3 = 16$ см.',
      '$1$ m $= 100$ cm, $1$ dm $= 10$ cm, $1$ cm $= 10$ mm.\n\nThe perimeter is the sum of all sides. For a rectangle $5$ cm by $3$ cm it is $5 + 3 + 5 + 3 = 16$ cm.'
    ), undefined, P.perimeter(12))
  ),
  U(l('Vaqt va ma’lumot', 'Время и данные', 'Time and data'), '🕒',
    L(l('Soat va daqiqa', 'Часы и минуты', 'Hours and minutes'), l(
      '$1$ soat $= 60$ daqiqa. Uzun mil bir raqamdan keyingisiga $5$ daqiqada o‘tadi.\n\n**Misol.** Uzun mil $3$ da — $3 \\cdot 5 = 15$ daqiqa. Kalta mil $7$ dan sal o‘tgan bo‘lsa, soat 7:15.',
      '$1$ час $= 60$ минут. От одной цифры до следующей длинная стрелка идёт $5$ минут.\n\n**Пример.** Длинная на $3$ — это $3 \\cdot 5 = 15$ минут. Короткая чуть дальше $7$ — на часах 7:15.',
      '$1$ hour $= 60$ minutes. The long hand takes $5$ minutes from one number to the next.\n\n**Example.** With the long hand on $3$, it is $3 \\cdot 5 = 15$ minutes past. If the short hand is just after $7$, it is 7:15.'
    ), undefined, P.readClock([5, 10, 15, 20, 30, 40, 45, 50])),
    L(l('Qancha vaqt o‘tdi?', 'Сколько прошло времени?', 'How long did it take?'), l(
      'Boshlanish vaqtidan tugash vaqtigacha sanaymiz.\n\n**Misol.** Dars 9:10 da boshlanib, 9:40 da tugadi. $40 - 10 = 30$ daqiqa o‘tdi.',
      'Считаем от начала до конца.\n\n**Пример.** Урок начался в 9:10 и кончился в 9:40. Прошло $40 - 10 = 30$ минут.',
      'Count from the start to the end.\n\n**Example.** A lesson began at 9:10 and ended at 9:40. That is $40 - 10 = 30$ minutes.'
    ), undefined, P.elapsed(false), M.weekDay),
    L(l('Jadvalni o‘qiymiz', 'Читаем таблицу', 'Reading a table'), l(
      'Jadvalda har bir qator bitta odam yoki narsa haqida. Kerakli qatorni topib, sonini o‘qing.\n\n«Jami» — hammasini qo‘shamiz. «Farqi» — kattasidan kichigini ayiramiz.',
      'В таблице каждая строка рассказывает об одном человеке или предмете. Найдите нужную строку и прочитайте число.\n\n«Всего» — складываем всё. «Разница» — из большего вычитаем меньшее.',
      'Each row of a table is about one person or thing. Find the row you need and read its number.\n\n“Altogether” means add them all. “The difference” means take the smaller from the larger.'
    ), { skill: 'add', max: 100 }, P.readTable, M.difference(60)),
    L(l('Yil bo‘yi o‘rganganlarimiz', 'Что узнали за год', 'What we learnt this year'), l(
      'Masalada qaysi amal kerak?\n\n**Qo‘shish** — birga yig‘ish. **Ayirish** — olish yoki solishtirish. **Ko‘paytirish** — teng guruhlar. **Bo‘lish** — teng bo‘lib berish.',
      'Какое действие нужно в задаче?\n\n**Сложение** — собрать вместе. **Вычитание** — убрать или сравнить. **Умножение** — равные группы. **Деление** — раздать поровну.',
      'Which operation does a problem need?\n\n**Adding** puts together. **Subtracting** takes away or compares. **Multiplying** is for equal groups. **Dividing** shares equally.'
    ), { skill: 'multiply', tables: [2, 3, 4, 5] }, P.storyMul([2, 3, 4, 5]), P.storyDiv([2, 3, 4, 5]), P.storyMore(80), P.storyChange())
  )
]
