/** Maths for grade 4: four lessons in a unit, four units in each half of the year. */
import * as A from './algebra'
import * as K from './classic'
import * as G from './geometry'
import { l } from './kit'
import * as Z from './logic'
import * as N from './numbers'
import { L, U } from './outline'
import * as P from './primary'
import * as M from './primary-more'
import * as S from './stories'

export const GRADE_4 = [
  U(l('Ko‘p xonali sonlar', 'Многозначные числа', 'Large numbers'), '🏔️',
    L(l('Xonalar va yaxlitlash', 'Разряды и округление', 'Place value and rounding'), l(
      'Ko‘p xonali sonni o‘ngdan uchtadan ajratib o‘qiymiz: $385\\,204$ — uch yuz sakson besh ming ikki yuz to‘rt.\n\n**Yaxlitlash.** $385\\,204$ minglargacha: keyingi raqam $2$, demak $385\\,000$.',
      'Многозначное число делим справа по три цифры: $385\\,204$ — триста восемьдесят пять тысяч двести четыре.\n\n**Округление.** $385\\,204$ до тысяч: следующая цифра $2$, значит, $385\\,000$.',
      'Split a large number into threes from the right: $385\\,204$ is three hundred and eighty-five thousand, two hundred and four.\n\n**Rounding.** $385\\,204$ to the nearest thousand: the next digit is $2$, so $385\\,000$.'
    ), { skill: 'numbers', max: 1000 }, P.place(5), K.placeValue),
    L(l('Taqqoslash va tartiblash', 'Сравнение и порядок', 'Comparing and ordering'), l(
      'Avval raqamlar sonini solishtiring: raqami ko‘p son katta. Teng bo‘lsa, chapdan xonama-xona.\n\n**Misol.** $98\\,000 < 102\\,000$, chunki $5$ ta raqam $6$ tadan kam. $45\\,310 > 45\\,290$, chunki yuzliklarda $3 > 2$.',
      'Сначала сравните количество цифр: где их больше, то число и больше. Если поровну — разряд за разрядом слева.\n\n**Пример.** $98\\,000 < 102\\,000$, потому что $5$ цифр меньше, чем $6$. $45\\,310 > 45\\,290$, потому что в сотнях $3 > 2$.',
      'First compare how many digits they have: more digits means larger. If equal, go place by place from the left.\n\n**Example.** $98\\,000 < 102\\,000$ because $5$ digits are fewer than $6$. $45\\,310 > 45\\,290$ because in the hundreds $3 > 2$.'
    ), { skill: 'numbers', max: 1000 }, P.compare(100000), P.order(100000), P.neighbour(100000)),
    L(l('Yaxlitlash', 'Округление', 'Rounding'), l(
      'Yaxlitlanadigan xonaning o‘ng tomonidagi raqamga qaraymiz: $0$–$4$ bo‘lsa, xona o‘zgarmaydi, $5$–$9$ bo‘lsa, bittaga ortadi. O‘ngdagi hamma raqam nolga aylanadi.\n\n**Misol.** $7\\,482$ ni yuzlikkacha: $8$ katta, demak $7\\,500$.\n\n**Eslab qoling.** Tepalik ustidagi to‘p: $5$ dan boshlab narigi tomonga dumalaydi.',
      'Смотрим на цифру справа от нужного разряда: $0$–$4$ — разряд не меняется, $5$–$9$ — увеличивается на один. Все цифры правее становятся нулями.\n\n**Пример.** $7\\,482$ до сотен: $8$ большая, значит $7\\,500$.\n\n**Запомните.** Мяч на горке: начиная с $5$ он скатывается на другую сторону.',
      'Look at the digit to the right of the place you round to: $0$–$4$ leaves it alone, $5$–$9$ makes it one more. Everything to the right becomes zero.\n\n**Example.** $7\\,482$ to the nearest hundred: $8$ is large, so $7\\,500$.\n\n**Remember.** A ball on a hill: from $5$ on it rolls down the other side.'
    ), { skill: 'numbers', max: 1000 }, P.roundTo(100000), M.roundSums(1000)),
    L(l('Qo‘shish va ayirish', 'Сложение и вычитание', 'Adding and subtracting'), l(
      'Xonalarni aniq ustma-ust yozing. Natijani teskari amal bilan tekshiring.\n\n**Misol.** $4\\,302 - 1\\,756 = 2\\,546$. Tekshirish: $2\\,546 + 1\\,756 = 4\\,302$.',
      'Пишите разряды точно друг под другом. Проверяйте обратным действием.\n\n**Пример.** $4\\,302 - 1\\,756 = 2\\,546$. Проверка: $2\\,546 + 1\\,756 = 4\\,302$.',
      'Line up the places exactly. Check with the opposite operation.\n\n**Example.** $4\\,302 - 1\\,756 = 2\\,546$. Check: $2\\,546 + 1\\,756 = 4\\,302$.'
    ), { skill: 'subtract', max: 1000 }, P.add(10000, 1000), P.subtract(10000, 1000), P.missing(5000))
  ),
  U(l('Ko‘paytirish va bo‘lish', 'Умножение и деление', 'Multiplying and dividing'), '✖️',
    L(l('Ko‘paytirish va bo‘lish', 'Умножение и деление', 'Multiplying and dividing'), l(
      'Sonni xonalarga ajratib ko‘paytiramiz: $213 \\cdot 4 = 800 + 40 + 12 = 852$.\n\nBo‘lishda ham sonni qulay qismlarga ajratamiz: $852 : 4 = 800 : 4 + 40 : 4 + 12 : 4 = 200 + 10 + 3 = 213$.',
      'Умножаем по разрядам: $213 \\cdot 4 = 800 + 40 + 12 = 852$.\n\nПри делении тоже разбиваем число на удобные части: $852 : 4 = 800 : 4 + 40 : 4 + 12 : 4 = 200 + 10 + 3 = 213$.',
      'Multiply place by place: $213 \\cdot 4 = 800 + 40 + 12 = 852$.\n\nTo divide, split the number into handy parts too: $852 : 4 = 800 : 4 + 40 : 4 + 12 : 4 = 200 + 10 + 3 = 213$.'
    ), { skill: 'multiply', tables: [6, 7, 8, 9] }, P.longOp(900)),
    L(l('10, 100 va 1000 bilan', 'С числами 10, 100 и 1000', 'With 10, 100 and 1,000'), l(
      'Ko‘paytirganda o‘ngiga nollar yozamiz, bo‘lganda shuncha nolni olib tashlaymiz.\n\n**Misol.** $58 \\cdot 100 = 5\\,800$. $7\\,000 : 100 = 70$.\n\nNollar sonini doim sanang.',
      'При умножении приписываем нули справа, при делении столько же нулей убираем.\n\n**Пример.** $58 \\cdot 100 = 5\\,800$. $7\\,000 : 100 = 70$.\n\nВсегда считайте количество нулей.',
      'When you multiply, write the zeros on the right; when you divide, take off as many.\n\n**Example.** $58 \\cdot 100 = 5\\,800$. $7\\,000 : 100 = 70$.\n\nAlways count the zeros.'
    ), { skill: 'multiply', tables: [9, 11, 12] }, M.easyTimes([10, 100, 1000])),
    L(l('Ikki xonali songa ko‘paytirish', 'Умножение на двузначное число', 'Multiplying by a two-digit number'), l(
      'Ikkinchi sonni o‘nlik va birliklarga ajratamiz.\n\n**Misol.** $34 \\cdot 12 = 34 \\cdot 10 + 34 \\cdot 2 = 340 + 68 = 408$.\n\n**Ehtiyot bo‘ling.** O‘nlikka ko‘paytirganda nolni unutmang: $34 \\cdot 10$, $34 \\cdot 1$ emas.',
      'Второе число разбиваем на десятки и единицы.\n\n**Пример.** $34 \\cdot 12 = 34 \\cdot 10 + 34 \\cdot 2 = 340 + 68 = 408$.\n\n**Осторожно.** Умножая на десятки, не забудьте нуль: это $34 \\cdot 10$, а не $34 \\cdot 1$.',
      'Split the second number into tens and ones.\n\n**Example.** $34 \\cdot 12 = 34 \\cdot 10 + 34 \\cdot 2 = 340 + 68 = 408$.\n\n**Careful.** Do not lose the zero of the tens: it is $34 \\cdot 10$, not $34 \\cdot 1$.'
    ), { skill: 'multiply', tables: [6, 7, 8, 9] }, M.twoDigits('*')),
    L(l('Ikki xonali songa bo‘lish', 'Деление на двузначное число', 'Dividing by a two-digit number'), l(
      'Taxminan nechta sig‘ishini chamalang: avval o‘nlab, keyin birlab.\n\n**Misol.** $368 : 16$. $16 \\cdot 20 = 320$, qoldi $48$. $16 \\cdot 3 = 48$. Javob: $20 + 3 = 23$.\n\n**Tekshiramiz.** $23 \\cdot 16 = 368$.',
      'Прикиньте, сколько раз помещается: сначала десятками, потом единицами.\n\n**Пример.** $368 : 16$. $16 \\cdot 20 = 320$, осталось $48$. $16 \\cdot 3 = 48$. Ответ: $20 + 3 = 23$.\n\n**Проверим.** $23 \\cdot 16 = 368$.',
      'Estimate how many times it fits: first in tens and then in ones.\n\n**Example.** $368 : 16$. $16 \\cdot 20 = 320$, which leaves $48$. $16 \\cdot 3 = 48$. The answer is $20 + 3 = 23$.\n\n**Check.** $23 \\cdot 16 = 368$.'
    ), { skill: 'divide', tables: [6, 7, 8, 9] }, M.twoDigits(':'), N.remainder)
  ),
  U(l('Ifodalar', 'Выражения', 'Expressions'), '🧠',
    L(l('Amallar tartibi', 'Порядок действий', 'Order of operations'), l(
      'Qavs → ko‘paytirish va bo‘lish → qo‘shish va ayirish.\n\n**Misol.** $(24 - 8) : 4 + 3 \\cdot 5 = 16 : 4 + 15 = 4 + 15 = 19$.',
      'Скобки → умножение и деление → сложение и вычитание.\n\n**Пример.** $(24 - 8) : 4 + 3 \\cdot 5 = 16 : 4 + 15 = 4 + 15 = 19$.',
      'Brackets → multiply and divide → add and subtract.\n\n**Example.** $(24 - 8) : 4 + 3 \\cdot 5 = 16 : 4 + 15 = 4 + 15 = 19$.'
    ), { skill: 'divide', tables: [6, 7, 8, 9, 11, 12] }, P.orderOps([6, 7, 8, 9, 11, 12], true), N.longExpr),
    L(l('Qulay hisoblash', 'Удобные вычисления', 'Working the easy way'), l(
      'Avval atrofga qarang: yumaloq son beradigan juft bormi?\n\n**Misol.** $17 \\cdot 6 + 17 \\cdot 4 = 17 \\cdot 10 = 170$. $25 \\cdot 7 \\cdot 4 = 100 \\cdot 7 = 700$.\n\n**Eslab qoling.** $25 \\cdot 4 = 100$, $125 \\cdot 8 = 1\\,000$, $5 \\cdot 2 = 10$ — eng yaqin do‘stlar.',
      'Сначала оглядитесь: нет ли пары, которая даёт круглое число?\n\n**Пример.** $17 \\cdot 6 + 17 \\cdot 4 = 17 \\cdot 10 = 170$. $25 \\cdot 7 \\cdot 4 = 100 \\cdot 7 = 700$.\n\n**Запомните.** $25 \\cdot 4 = 100$, $125 \\cdot 8 = 1\\,000$, $5 \\cdot 2 = 10$ — лучшие друзья.',
      'Look around first: is there a pair that makes a round number?\n\n**Example.** $17 \\cdot 6 + 17 \\cdot 4 = 17 \\cdot 10 = 170$. $25 \\cdot 7 \\cdot 4 = 100 \\cdot 7 = 700$.\n\n**Remember.** $25 \\cdot 4 = 100$, $125 \\cdot 8 = 1\\,000$ and $5 \\cdot 2 = 10$ are best friends.'
    ), { skill: 'multiply', tables: [6, 7, 8, 9] }, N.handy, M.roundPair(300)),
    L(l('Harfli ifodalar', 'Выражения с буквой', 'Expressions with a letter'), l(
      'Harf — sonning vaqtinchalik ismi. Harf o‘rniga sonni qo‘ying va hisoblang.\n\n**Misol.** $x = 6$ bo‘lsa, $4 \\cdot x + 5 = 4 \\cdot 6 + 5 = 24 + 5 = 29$.\n\n**Eslab qoling.** Harf — bo‘sh quti: ichiga aytilgan sonni solamiz.',
      'Буква — временное имя числа. Поставьте вместо буквы число и вычислите.\n\n**Пример.** Если $x = 6$, то $4 \\cdot x + 5 = 4 \\cdot 6 + 5 = 24 + 5 = 29$.\n\n**Запомните.** Буква — пустая коробка: кладём в неё названное число.',
      'A letter is a number’s nickname for a while. Put the number in its place and work it out.\n\n**Example.** If $x = 6$, then $4 \\cdot x + 5 = 4 \\cdot 6 + 5 = 24 + 5 = 29$.\n\n**Remember.** A letter is an empty box: put the given number in it.'
    ), { skill: 'multiply', tables: [6, 7, 8, 9] }, M.letter),
    L(l('Tenglamalar', 'Уравнения', 'Equations'), l(
      'Teskari amal bilan $x$ ni yolg‘iz qoldiramiz.\n\n$x + 120 = 300$: $x = 300 - 120 = 180$.\n\n$x : 8 = 15$: $x = 15 \\cdot 8 = 120$.\n\n**Tekshiramiz.** Topilgan sonni tenglamaga qo‘ying: ikkala tomon teng chiqsa, javob to‘g‘ri.',
      'Обратным действием оставляем $x$ в одиночестве.\n\n$x + 120 = 300$: $x = 300 - 120 = 180$.\n\n$x : 8 = 15$: $x = 15 \\cdot 8 = 120$.\n\n**Проверим.** Подставьте найденное число: если обе части равны, ответ верный.',
      'Use the opposite operation to leave $x$ on its own.\n\n$x + 120 = 300$: $x = 300 - 120 = 180$.\n\n$x : 8 = 15$: $x = 15 \\cdot 8 = 120$.\n\n**Check.** Put the number into the equation: if both sides are equal, it is right.'
    ), { skill: 'divide', tables: [6, 7, 8, 9] }, M.equation('sum', 1000), M.equation('product', 200), A.thinkOf)
  ),
  U(l('Kasrlar', 'Дроби', 'Fractions'), '🍰',
    L(l('Kasrlarni taqqoslash', 'Сравнение дробей', 'Comparing fractions'), l(
      'Bo‘laklar bir xil bo‘lsa, ko‘pi katta: $\\frac{3}{7} < \\frac{5}{7}$.\n\nOlingan bo‘laklar soni teng bo‘lsa, bo‘lagi yirigi katta: $\\frac{1}{3} > \\frac{1}{6}$.',
      'Если части одинаковые, больше там, где их больше: $\\frac{3}{7} < \\frac{5}{7}$.\n\nЕсли частей поровну, больше там, где они крупнее: $\\frac{1}{3} > \\frac{1}{6}$.',
      'With parts of the same size, more parts is greater: $\\frac{3}{7} < \\frac{5}{7}$.\n\nWith the same number of parts, larger parts win: $\\frac{1}{3} > \\frac{1}{6}$.'
    ), { skill: 'fractions', dens: [3, 4, 5, 6, 8] }, P.compareFractions, P.readFraction),
    L(l('Qo‘shish va ayirish', 'Сложение и вычитание дробей', 'Adding and subtracting fractions'), l(
      'Maxrajlar bir xil bo‘lsa, faqat suratlarni qo‘shamiz yoki ayiramiz.\n\n**Misol.** $\\frac{2}{9} + \\frac{5}{9} = \\frac{7}{9}$, $\\frac{7}{9} - \\frac{3}{9} = \\frac{4}{9}$.',
      'Если знаменатели одинаковые, складываем или вычитаем только числители.\n\n**Пример.** $\\frac{2}{9} + \\frac{5}{9} = \\frac{7}{9}$, $\\frac{7}{9} - \\frac{3}{9} = \\frac{4}{9}$.',
      'When the denominators match, add or subtract only the numerators.\n\n**Example.** $\\frac{2}{9} + \\frac{5}{9} = \\frac{7}{9}$ and $\\frac{7}{9} - \\frac{3}{9} = \\frac{4}{9}$.'
    ), { skill: 'fractions', dens: [4, 5, 6, 8, 10] }, P.addFractions),
    L(l('Sonning qismi va butun', 'Часть и целое', 'The part and the whole'), l(
      '**Qismni topish:** pastkisiga bo‘lamiz, ustkisiga ko‘paytiramiz. $40$ ning $\\frac{3}{5}$ qismi: $40 : 5 \\cdot 3 = 24$.\n\n**Butunni topish:** ustkisiga bo‘lamiz, pastkisiga ko‘paytiramiz. $\\frac{3}{5}$ qismi $24$ bo‘lsa: $24 : 3 \\cdot 5 = 40$.',
      '**Находим часть:** делим на нижнее число, умножаем на верхнее. $\\frac{3}{5}$ от $40$: $40 : 5 \\cdot 3 = 24$.\n\n**Находим целое:** делим на верхнее, умножаем на нижнее. Если $\\frac{3}{5}$ — это $24$: $24 : 3 \\cdot 5 = 40$.',
      '**Finding the part:** divide by the bottom number and multiply by the top. $\\frac{3}{5}$ of $40$: $40 : 5 \\cdot 3 = 24$.\n\n**Finding the whole:** divide by the top and multiply by the bottom. If $\\frac{3}{5}$ is $24$: $24 : 3 \\cdot 5 = 40$.'
    ), { skill: 'fractions', dens: [3, 4, 5, 6, 8] }, P.partOf(100), M.wholeOf, N.wholeFromPart),
    L(l('Aralash sonlar', 'Смешанные числа', 'Mixed numbers'), l(
      'Surati maxrajidan katta kasrda butun qism yashiringan.\n\n**Misol.** $\\frac{11}{4}$: $11 = 4 \\cdot 2 + 3$. Demak, $\\frac{11}{4} = 2\\frac{3}{4}$.\n\nOrqaga: $2 \\cdot 4 + 3 = 11$.\n\n**Eslab qoling.** $11$ bo‘lak pitsa, har bir pitsa $4$ bo‘lak: $2$ ta butun pitsa va yana $3$ bo‘lak.',
      'Если числитель больше знаменателя, в дроби прячется целая часть.\n\n**Пример.** $\\frac{11}{4}$: $11 = 4 \\cdot 2 + 3$. Значит, $\\frac{11}{4} = 2\\frac{3}{4}$.\n\nОбратно: $2 \\cdot 4 + 3 = 11$.\n\n**Запомните.** $11$ кусков пиццы, в каждой по $4$ куска: $2$ целые пиццы и ещё $3$ куска.',
      'If the top number is larger than the bottom one, a whole part is hiding in the fraction.\n\n**Example.** $\\frac{11}{4}$: $11 = 4 \\cdot 2 + 3$. So $\\frac{11}{4} = 2\\frac{3}{4}$.\n\nBack again: $2 \\cdot 4 + 3 = 11$.\n\n**Remember.** $11$ slices of pizza, $4$ slices in each: $2$ whole pizzas and $3$ slices.'
    ), { skill: 'fractions', dens: [3, 4, 5, 6] }, M.mixedNumber)
  ),
  U(l('Harakat', 'Движение', 'Movement'), '🚲',
    L(l('Tezlik, vaqt, masofa', 'Скорость, время, расстояние', 'Speed, time, distance'), l(
      'Masofa $=$ tezlik $\\cdot$ vaqt. Tezlik $=$ masofa $:$ vaqt. Vaqt $=$ masofa $:$ tezlik.\n\n**Misol.** Velosipedchi $12$ km/soat tezlik bilan $3$ soatda $12 \\cdot 3 = 36$ km yo‘l bosadi.',
      'Расстояние $=$ скорость $\\cdot$ время. Скорость $=$ расстояние $:$ время. Время $=$ расстояние $:$ скорость.\n\n**Пример.** Велосипедист со скоростью $12$ км/ч за $3$ часа проедет $12 \\cdot 3 = 36$ км.',
      'Distance $=$ speed $\\cdot$ time. Speed $=$ distance $:$ time. Time $=$ distance $:$ speed.\n\n**Example.** A cyclist at $12$ km/h covers $12 \\cdot 3 = 36$ km in $3$ hours.'
    ), { skill: 'multiply', tables: [4, 5, 6, 7, 8, 9, 12] }, S.speed),
    L(l('Uchrashma harakat', 'Движение навстречу', 'Moving towards each other'), l(
      'Ikki kishi bir-biriga qarab yursa, oradagi masofa ikkala tezlik yig‘indisi bilan qisqaradi.\n\n**Misol.** Tezliklari $5$ va $4$ km/soat, orasi $27$ km. Har soatda $5 + 4 = 9$ km yaqinlashadi: $27 : 9 = 3$ soatda uchrashadi.',
      'Если двое идут навстречу, расстояние между ними сокращается со скоростью, равной сумме скоростей.\n\n**Пример.** Скорости $5$ и $4$ км/ч, между ними $27$ км. За час сближаются на $5 + 4 = 9$ км: встретятся через $27 : 9 = 3$ часа.',
      'When two people walk towards each other, the gap closes at the sum of their speeds.\n\n**Example.** Their speeds are $5$ and $4$ km/h and they are $27$ km apart. Every hour they come $5 + 4 = 9$ km closer and meet after $27 : 9 = 3$ hours.'
    ), { skill: 'add', max: 1000 }, M.towards, S.apart),
    L(l('Narx, miqdor, qiymat', 'Цена, количество, стоимость', 'Price, quantity, cost'), l(
      'Qiymat $=$ narx $\\cdot$ miqdor. Qaytim $=$ berilgan pul $-$ qiymat.\n\nMasalani jadvalga yozsangiz, qaysi son nimani bildirishi aniq ko‘rinadi.',
      'Стоимость $=$ цена $\\cdot$ количество. Сдача $=$ деньги $-$ стоимость.\n\nЗапишите задачу в таблицу — станет ясно, что означает каждое число.',
      'Cost $=$ price $\\cdot$ quantity. Change $=$ money given $-$ cost.\n\nWrite the problem in a table and you will see what every number stands for.'
    ), { skill: 'add', max: 1000 }, P.storyChange(), S.bargain, S.savings),
    L(l('O‘lchov birliklari', 'Единицы измерения', 'Units of measure'), l(
      '$1$ km $= 1\\,000$ m, $1$ t $= 1\\,000$ kg, $1$ kg $= 1\\,000$ g, $1$ l $= 1\\,000$ ml, $1$ soat $= 60$ daqiqa.\n\nYirikdan maydaga — ko‘paytiramiz, maydadan yirikka — bo‘lamiz.\n\n**Misol.** $4$ kg $50$ g: $4 \\cdot 1\\,000 + 50 = 4\\,050$ g.\n\n**Eslab qoling.** «Kilo» — ming degani.',
      '$1$ км $= 1\\,000$ м, $1$ т $= 1\\,000$ кг, $1$ кг $= 1\\,000$ г, $1$ л $= 1\\,000$ мл, $1$ час $= 60$ минут.\n\nОт крупных к мелким — умножаем, от мелких к крупным — делим.\n\n**Пример.** $4$ кг $50$ г: $4 \\cdot 1\\,000 + 50 = 4\\,050$ г.\n\n**Запомните.** «Кило» значит тысяча.',
      '$1$ km $= 1\\,000$ m, $1$ t $= 1\\,000$ kg, $1$ kg $= 1\\,000$ g, $1$ l $= 1\\,000$ ml, $1$ hour $= 60$ minutes.\n\nFrom large units to small, multiply. From small to large, divide.\n\n**Example.** $4$ kg $50$ g: $4 \\cdot 1\\,000 + 50 = 4\\,050$ g.\n\n**Remember.** “Kilo” means a thousand.'
    ), undefined, P.units(['length', 'mass', 'time'], true), P.units(['length', 'mass', 'time', 'volume'], false))
  ),
  U(l('Murakkab masalalar', 'Сложные задачи', 'Harder problems'), '🔎',
    L(l('Yig‘indi va ayirma', 'Сумма и разность', 'Sum and difference'), l(
      'Ikki sonning yig‘indisi va farqi ma’lum. Farqni qo‘shsak, ikkita teng katta son chiqadi.\n\n**Misol.** Yig‘indisi $30$, farqi $6$. Kattasi: $(30 + 6) : 2 = 18$. Kichigi: $30 - 18 = 12$.\n\n**Eslab qoling.** Ikkita lentani tenglashtiring: farqni qirqing yoki qo‘shing.',
      'Известны сумма и разность двух чисел. Если прибавить разность, получим два одинаковых больших числа.\n\n**Пример.** Сумма $30$, разность $6$. Большее: $(30 + 6) : 2 = 18$. Меньшее: $30 - 18 = 12$.\n\n**Запомните.** Уравняйте две ленты: отрежьте разницу или добавьте её.',
      'You know the sum and the difference of two numbers. Add the difference and you get twice the larger one.\n\n**Example.** Sum $30$, difference $6$. The larger is $(30 + 6) : 2 = 18$ and the smaller $30 - 18 = 12$.\n\n**Remember.** Make two ribbons equal: cut off the difference or add it.'
    ), { skill: 'add', max: 100 }, S.sumDiff, S.timesMore),
    L(l('«Hammasi bir xil bo‘lsa-chi?»', '«А если бы все были одинаковыми?»', '“What if they were all the same?”'), l(
      'Hovlida tovuq va qo‘ylar bor: $10$ ta bosh, $26$ ta oyoq. Nechta qo‘y?\n\nHammasi tovuq deb faraz qilamiz: $10 \\cdot 2 = 20$ ta oyoq. Yana $26 - 20 = 6$ ta oyoq ortiqcha. Har bir qo‘yda $2$ ta ortiq oyoq: $6 : 2 = 3$ ta qo‘y.\n\n**Eslab qoling.** Avval hammani tovuq qiling, keyin ortiqcha oyoqlarni qo‘ylarga bering.',
      'Во дворе куры и овцы: $10$ голов и $26$ ног. Сколько овец?\n\nПредставим, что все — куры: $10 \\cdot 2 = 20$ ног. Лишних ног $26 - 20 = 6$. У каждой овцы на $2$ ноги больше: $6 : 2 = 3$ овцы.\n\n**Запомните.** Сначала превратите всех в кур, а лишние ноги раздайте овцам.',
      'A yard has hens and sheep: $10$ heads and $26$ legs. How many sheep?\n\nSuppose they are all hens: $10 \\cdot 2 = 20$ legs. That leaves $26 - 20 = 6$ legs over. Each sheep has $2$ more legs than a hen: $6 : 2 = 3$ sheep.\n\n**Remember.** First turn them all into hens, then give the extra legs to the sheep.'
    ), { skill: 'multiply', tables: [2, 4, 6] }, S.headsLegs),
    L(l('Jamg‘arma va taksi', 'Копилка и такси', 'Savings and taxis'), l(
      'Bunday masalalarda bir qismi boshidan bor, qolgani bir xil bo‘lib qo‘shiladi. Avval borini ayiring, keyin bo‘ling.\n\n**Misol.** $50$ ming so‘m bor, har oy $20$ ming qo‘shiladi. $130$ ming qachon bo‘ladi? $130 - 50 = 80$, $80 : 20 = 4$ oydan keyin.',
      'В таких задачах часть есть с самого начала, а остальное прибавляется поровну. Сначала вычтите то, что есть, потом разделите.\n\n**Пример.** Есть $50$ тысяч сум, каждый месяц прибавляется $20$ тысяч. Когда будет $130$ тысяч? $130 - 50 = 80$, $80 : 20 = 4$: через $4$ месяца.',
      'In problems like these some is there from the start and the rest is added in equal steps. First take away what is there, then divide.\n\n**Example.** You have $50$ thousand soum and add $20$ thousand every month. When will you have $130$ thousand? $130 - 50 = 80$, $80 : 20 = 4$: after $4$ months.'
    ), { skill: 'divide', tables: [6, 7, 8, 9] }, S.savings, S.taxi),
    L(l('Oxiridan boshlaymiz', 'Решаем с конца', 'Working backwards'), l(
      'Oxirgi natija ma’lum bo‘lsa, orqaga yuring va har bir amalni teskarisiga almashtiring.\n\n**Misol.** Sonni $3$ ga ko‘paytirib, $5$ qo‘shdim, $26$ chiqdi. Orqaga: $26 - 5 = 21$, $21 : 3 = 7$.\n\n**Eslab qoling.** Uyga qaytganda ko‘chalar teskari tartibda keladi.',
      'Если известен конец, идите назад и меняйте каждое действие на обратное.\n\n**Пример.** Число умножили на $3$, прибавили $5$ и получили $26$. Назад: $26 - 5 = 21$, $21 : 3 = 7$.\n\n**Запомните.** По дороге домой улицы идут в обратном порядке.',
      'If you know the end, go backwards and turn every operation into its opposite.\n\n**Example.** I multiplied a number by $3$, added $5$ and got $26$. Backwards: $26 - 5 = 21$, $21 : 3 = 7$.\n\n**Remember.** On the way home the streets come in the opposite order.'
    ), { skill: 'subtract', max: 1000 }, A.thinkOf, S.ageSum)
  ),
  U(l('Geometriya', 'Геометрия', 'Geometry'), '📐',
    L(l('Burchak turlari', 'Виды углов', 'Kinds of angles'), l(
      'To‘g‘ri burchak — daftar burchagidek. Undan kichigi — o‘tkir, kattasi — o‘tmas. Tomonlari bitta chiziq bo‘lsa — yoyiq burchak.\n\n**Eslab qoling.** O‘tkir burchak ignadek o‘tkir, o‘tmas burchak ochilgan yelpig‘ichdek keng.',
      'Прямой угол — как угол тетради. Меньше него — острый, больше — тупой. Если стороны составляют прямую — развёрнутый.\n\n**Запомните.** Острый угол колется, как игла, а тупой широко раскрыт, как веер.',
      'A right angle is like the corner of a page. A smaller one is acute and a larger one obtuse. If the sides make one straight line, it is a straight angle.\n\n**Remember.** An acute angle is sharp like a needle, and an obtuse one is wide like an open fan.'
    ), undefined, M.angleKind),
    L(l('Yuza va perimetr masalalari', 'Задачи на площадь и периметр', 'Area and perimeter problems'), l(
      'Kvadrat perimetri $4a$, yuzi $a \\cdot a$. Perimetr ma’lum bo‘lsa, tomon $P : 4$.\n\n**Misol.** $P = 28$ sm. Tomoni $28 : 4 = 7$ sm, yuzi $7 \\cdot 7 = 49$ sm².',
      'Периметр квадрата $4a$, площадь $a \\cdot a$. Если известен периметр, сторона $P : 4$.\n\n**Пример.** $P = 28$ см. Сторона $28 : 4 = 7$ см, площадь $7 \\cdot 7 = 49$ см².',
      'A square has perimeter $4a$ and area $a \\cdot a$. From the perimeter, the side is $P : 4$.\n\n**Example.** $P = 28$ cm. The side is $28 : 4 = 7$ cm and the area $7 \\cdot 7 = 49$ cm².'
    ), undefined, P.area(20), P.perimeter(40), G.squareFrom),
    L(l('Murakkab shakllar', 'Сложные фигуры', 'Shapes made of rectangles'), l(
      'Murakkab shaklni to‘g‘ri to‘rtburchaklarga bo‘ling: yuzalarini qo‘shing.\n\nPerimetr uchun esa shakl chetidan yurib chiqing: faqat tashqi tomonlar hisoblanadi.\n\n**Misol.** $5 \\cdot 3$ va $2 \\cdot 2$ bo‘laklar: yuza $15 + 4 = 19$ kv. sm.',
      'Разбейте сложную фигуру на прямоугольники и сложите их площади.\n\nДля периметра обойдите фигуру по краю: считаются только наружные стороны.\n\n**Пример.** Части $5 \\cdot 3$ и $2 \\cdot 2$: площадь $15 + 4 = 19$ кв. см.',
      'Cut the shape into rectangles and add their areas.\n\nFor the perimeter walk along the edge: only the outer sides count.\n\n**Example.** Parts of $5 \\cdot 3$ and $2 \\cdot 2$: the area is $15 + 4 = 19$ sq. cm.'
    ), undefined, K.lShape, K.gridShape),
    L(l('Shakllarni sanaymiz', 'Считаем фигуры', 'Counting shapes'), l(
      'Avval kichik shakllarni, keyin ikkitasidan tuzilganlarni, keyin kattalarini sanang. Shunda birortasi ham qolib ketmaydi.',
      'Сначала считайте маленькие фигуры, потом составленные из двух, потом большие. Тогда ни одна не потеряется.',
      'Count the small shapes first, then those made of two, then the larger ones. That way none is missed.'
    ), undefined, K.triangles, G.countRects)
  ),
  U(l('Vaqt, ma’lumot va mantiq', 'Время, данные и логика', 'Time, data and logic'), '📊',
    L(l('Kalendar va vaqt', 'Календарь и время', 'Calendar and time'), l(
      '$1$ hafta $= 7$ kun, $1$ sutka $= 24$ soat, $1$ yil $= 12$ oy.\n\nHafta kunini topish uchun kunlar sonini $7$ ga bo‘lib, qoldiqqa qaraymiz. Dushanbadan $10$ kun keyin: $10 = 7 + 3$, payshanba.',
      '$1$ неделя $= 7$ дней, $1$ сутки $= 24$ часа, $1$ год $= 12$ месяцев.\n\nЧтобы найти день недели, делим число дней на $7$ и смотрим на остаток. Через $10$ дней после понедельника: $10 = 7 + 3$, четверг.',
      '$1$ week $= 7$ days, $1$ day $= 24$ hours, $1$ year $= 12$ months.\n\nTo find a day of the week, divide the days by $7$ and use the remainder. $10$ days after Monday: $10 = 7 + 3$, Thursday.'
    ), undefined, K.calendar, P.elapsed(true), P.units(['time'], true)),
    L(l('Diagramma va o‘rtacha son', 'Диаграмма и среднее', 'Charts and the average'), l(
      'O‘rtacha sonni topish uchun hammasini qo‘shib, nechta ekaniga bo‘lamiz.\n\n**Misol.** Uch kunda $4$, $7$ va $10$ bet o‘qildi: $(4 + 7 + 10) : 3 = 7$ bet.\n\n**Eslab qoling.** O‘rtacha — hammaga teng bo‘lib berilsa, har biriga tegadigani.',
      'Чтобы найти среднее, складываем всё и делим на количество.\n\n**Пример.** За три дня прочитано $4$, $7$ и $10$ страниц: $(4 + 7 + 10) : 3 = 7$ страниц.\n\n**Запомните.** Среднее — это сколько досталось бы каждому, если раздать поровну.',
      'To find the average, add everything and divide by how many there are.\n\n**Example.** $4$, $7$ and $10$ pages were read in three days: $(4 + 7 + 10) : 3 = 7$ pages.\n\n**Remember.** The average is what each would get if it were shared equally.'
    ), { skill: 'divide', tables: [3, 4, 5, 6] }, M.mean, K.barChart, P.readTable),
    L(l('Qonuniyatlar', 'Закономерности', 'Patterns'), l(
      'Yonma-yon sonlar farqini yozib chiqing. Farqlar bir xilmi? Ular ham o‘syaptimi? Balki har safar ko‘paytirilyaptimi?\n\n**Misol.** $3, 6, 12, 24, ?$ Farqlar har xil, lekin har safar $2$ ga ko‘paytirilyapti: $48$.',
      'Выпишите разности соседних чисел. Они одинаковые? Тоже растут? А может, каждый раз умножают?\n\n**Пример.** $3, 6, 12, 24, ?$ Разности разные, но каждый раз умножают на $2$: $48$.',
      'Write down the differences between neighbours. Are they the same? Do they grow too? Or is it multiplied each time?\n\n**Example.** $3, 6, 12, 24, ?$ The differences vary, but each time it is multiplied by $2$: $48$.'
    ), { skill: 'numbers', max: 1000 }, P.pattern([7, 8, 9, 11, 12, 15, 25], 100), K.sequence, Z.repeating),
    L(l('Ma’lumot va mantiq', 'Данные и логика', 'Data and logic'), l(
      'Diagrammada ustun balandligi sonni bildiradi. Avval o‘qdagi bitta bo‘linma nechaga tengligini toping.\n\nQatorlarda sonlar orasidagi farqni yozib chiqing: qoida shunda ko‘rinadi.',
      'На диаграмме высота столбца показывает число. Сначала узнайте, чему равно одно деление.\n\nВ числовых рядах выпишите разности: так видно правило.',
      'On a chart the height of a bar shows the number. First find what one step on the axis is worth.\n\nFor number patterns write down the differences, and the rule will show.'
    ), undefined, Z.ranking, Z.queue, Z.outfits, K.balance)
  )
]
