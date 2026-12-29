/** Maths for grade 1: four lessons in a unit, four units in each half of the year. */
import { l } from './kit'
import * as Z from './logic'
import { L, U } from './outline'
import * as P from './primary'
import * as M from './primary-more'

export const GRADE_1 = [
  U(l('10 ichida sonlar', 'Числа до 10', 'Numbers to 10'), '🍎',
    L(l('Sanaymiz', 'Считаем', 'Counting'), l(
      'Narsalarni birma-bir, hech birini tashlab ketmay sanaymiz. Oxirgi aytilgan son — jami nechta ekani.\n\n**Misol.** Bir, ikki, uch, to‘rt — $4$ ta olma.',
      'Считаем предметы по одному, никого не пропуская. Последнее названное число — сколько их всего.\n\n**Пример.** Один, два, три, четыре — $4$ яблока.',
      'Count things one by one and skip none. The last number you say is how many there are.\n\n**Example.** One, two, three, four: $4$ apples.'
    ), { skill: 'numbers', max: 10 }, P.count(10), P.neighbour(10)),
    L(l('Oldin va keyin', 'До и после', 'Before and after'), l(
      'Sanaganda har bir sonning qo‘shnilari bor: biri oldin, biri keyin keladi. Keyingi son $1$ taga ko‘p, oldingi son $1$ taga kam.\n\n**Misol.** $6$ ning qo‘shnilari: $5$ va $7$.\n\n**Eslab qoling.** Sonlar bir ko‘chadagi uylardek yonma-yon turadi.',
      'У каждого числа есть соседи: одно стоит перед ним, другое после. Следующее число на $1$ больше, предыдущее на $1$ меньше.\n\n**Пример.** Соседи числа $6$: $5$ и $7$.\n\n**Запомните.** Числа стоят рядом, как дома на одной улице.',
      'Every number has neighbours: one comes before it and one after. The next number is $1$ more and the one before is $1$ less.\n\n**Example.** The neighbours of $6$ are $5$ and $7$.\n\n**Remember.** Numbers stand side by side like houses in a street.'
    ), { skill: 'numbers', max: 10 }, P.neighbour(10), P.missing(10), P.count(10)),
    L(l('Katta, kichik, teng', 'Больше, меньше, равно', 'Greater, less, equal'), l(
      'Sanashda keyin keladigan son katta. $>$ belgisi — «katta», $<$ — «kichik», $=$ — «teng». Belgining ochiq tomoni doim katta songa qaraydi.\n\n**Misol.** $7 > 4$, $3 < 8$, $5 = 5$.',
      'Больше то число, которое при счёте идёт позже. Знак $>$ — «больше», $<$ — «меньше», $=$ — «равно». Широкая сторона знака смотрит на большее число.\n\n**Пример.** $7 > 4$, $3 < 8$, $5 = 5$.',
      'The number you say later when counting is greater. $>$ means “greater than”, $<$ “less than” and $=$ “equal to”. The open side faces the larger number.\n\n**Example.** $7 > 4$, $3 < 8$, $5 = 5$.'
    ), { skill: 'numbers', max: 10 }, P.compare(10), P.order(20)),
    L(l('Nechanchi?', 'Который по счёту?', 'Which one in the row?'), l(
      '«Nechta?» — hammasini sanaymiz. «Nechanchi?» — qatordagi o‘rnini aytamiz: birinchi, ikkinchi, uchinchi…\n\nAvval qaysi tomondan sanashni bilib oling: chapdanmi yoki o‘ngdan.',
      '«Сколько?» — считаем всё. «Который?» — называем место в ряду: первый, второй, третий…\n\nСначала узнайте, с какой стороны считать: слева или справа.',
      '“How many?” means count them all. “Which one?” means name the place in the row: first, second, third…\n\nFirst find out which side to count from: the left or the right.'
    ), { skill: 'numbers', max: 10 }, M.ordinal)
  ),
  U(l('10 ichida qo‘shish va ayirish', 'Сложение и вычитание до 10', 'Adding and subtracting to 10'), '➕',
    L(l('Sonning qismlari', 'Состав числа', 'Parts of a number'), l(
      'Har bir sonni ikki qismga ajratish mumkin. $5$ — bu $1$ va $4$ yoki $2$ va $3$.\n\n**Eslab qoling.** $10$ ning do‘stlari: $1$ va $9$, $2$ va $8$, $3$ va $7$, $4$ va $6$, $5$ va $5$. Ular uchrashsa, doim $10$ bo‘ladi.',
      'Любое число можно разбить на две части. $5$ — это $1$ и $4$ или $2$ и $3$.\n\n**Запомните.** Друзья десятки: $1$ и $9$, $2$ и $8$, $3$ и $7$, $4$ и $6$, $5$ и $5$. Вместе они всегда дают $10$.',
      'Every number can be split into two parts. $5$ is $1$ and $4$, or $2$ and $3$.\n\n**Remember.** The friends of ten are $1$ and $9$, $2$ and $8$, $3$ and $7$, $4$ and $6$, $5$ and $5$. When they meet they always make $10$.'
    ), { skill: 'add', max: 10 }, M.bonds(10), P.missing(10)),
    L(l('10 ichida qo‘shamiz', 'Складываем до 10', 'Adding to 10'), l(
      'Qo‘shish — birga yig‘ish. Katta sondan boshlab, kichigini sanab qo‘shing.\n\n**Misol.** $2 + 6$. $6$ dan boshlaymiz: $7, 8$. Demak, $2 + 6 = 8$.\n\nO‘rnini almashtirsak ham javob o‘sha: $2 + 6 = 6 + 2$.',
      'Сложить — значит собрать вместе. Начинайте с большего числа и присчитывайте меньшее.\n\n**Пример.** $2 + 6$. Начинаем с $6$: $7, 8$. Значит, $2 + 6 = 8$.\n\nОт перестановки ответ не меняется: $2 + 6 = 6 + 2$.',
      'Adding means putting together. Start from the larger number and count on the smaller.\n\n**Example.** $2 + 6$. Start from $6$: $7, 8$. So $2 + 6 = 8$.\n\nSwapping changes nothing: $2 + 6 = 6 + 2$.'
    ), { skill: 'add', max: 10 }, P.add(10), P.missing(10), P.storyAdd(10)),
    L(l('10 ichida ayiramiz', 'Вычитаем до 10', 'Subtracting within 10'), l(
      'Ayirish — olib qo‘yish. Orqaga sanaymiz.\n\n**Misol.** $9 - 3$: $8, 7, 6$. Demak, $9 - 3 = 6$.\n\n**Tekshiramiz.** $6 + 3 = 9$. Qo‘shganda boshidagi son qaytsa, javob to‘g‘ri.',
      'Вычесть — значит убрать. Считаем назад.\n\n**Пример.** $9 - 3$: $8, 7, 6$. Значит, $9 - 3 = 6$.\n\n**Проверим.** $6 + 3 = 9$. Если вернулось первое число, ответ верный.',
      'Subtracting means taking away. Count back.\n\n**Example.** $9 - 3$: $8, 7, 6$. So $9 - 3 = 6$.\n\n**Check.** $6 + 3 = 9$. If you get the first number back, the answer is right.'
    ), { skill: 'subtract', max: 10 }, P.subtract(10), P.storySub(10), P.missing(10)),
    L(l('Qo‘shamizmi yoki ayiramizmi?', 'Складывать или вычитать?', 'Add or subtract?'), l(
      'Masalani o‘qib, ko‘z oldingizga keltiring. Narsalar ko‘paydimi? Qo‘shamiz. Kamaydimi? Ayiramiz.\n\n**Misol.** Daraxtda $7$ ta qush bor edi, $3$ tasi uchib ketdi. Qushlar kamaydi: $7 - 3 = 4$.',
      'Прочитайте задачу и представьте её. Предметов стало больше? Складываем. Стало меньше? Вычитаем.\n\n**Пример.** На дереве было $7$ птиц, $3$ улетели. Птиц стало меньше: $7 - 3 = 4$.',
      'Read the problem and picture it. Are there more things now? Add. Are there fewer? Subtract.\n\n**Example.** There were $7$ birds in a tree and $3$ flew away. There are fewer birds: $7 - 3 = 4$.'
    ), { skill: 'add', max: 10 }, P.storyAdd(10), P.storySub(10), M.whichOperation)
  ),
  U(l('20 ichida sonlar', 'Числа до 20', 'Numbers to 20'), '🎈',
    L(l('11 dan 20 gacha', 'От 11 до 20', 'From 11 to 20'), l(
      '$11$ dan $19$ gacha har bir sonda bitta o‘nlik yashiringan. $14$ — bu $10$ va yana $4$.\n\n**Misol.** $10 + 6 = 16$, $16 - 6 = 10$, $16 - 10 = 6$.\n\n**Eslab qoling.** O‘nlik — to‘la quti, birliklar — qutiga sig‘maganlari.',
      'В каждом числе от $11$ до $19$ прячется один десяток. $14$ — это $10$ и ещё $4$.\n\n**Пример.** $10 + 6 = 16$, $16 - 6 = 10$, $16 - 10 = 6$.\n\n**Запомните.** Десяток — полная коробка, а единицы — то, что в неё не вошло.',
      'Every number from $11$ to $19$ hides one ten. $14$ is $10$ and $4$ more.\n\n**Example.** $10 + 6 = 16$, $16 - 6 = 10$, $16 - 10 = 6$.\n\n**Remember.** A ten is a full box, and the ones are what did not fit in.'
    ), { skill: 'numbers', max: 20 }, M.teens, P.neighbour(20), P.compare(20)),
    L(l('20 ichida qo‘shish', 'Сложение до 20', 'Adding to 20'), l(
      'Avval $10$ gacha to‘ldiramiz, keyin qolganini qo‘shamiz.\n\n**Misol.** $8 + 5$. $8$ ga $2$ qo‘shsak, $10$. $5$ dan yana $3$ qoldi: $10 + 3 = 13$.',
      'Сначала дополняем до $10$, потом прибавляем остаток.\n\n**Пример.** $8 + 5$. К $8$ прибавим $2$ — будет $10$. От $5$ осталось $3$: $10 + 3 = 13$.',
      'First make $10$, then add what is left.\n\n**Example.** $8 + 5$. Add $2$ to $8$ to make $10$. There are $3$ left from the $5$: $10 + 3 = 13$.'
    ), { skill: 'add', max: 20 }, P.add(20, 3), P.storyAdd(20)),
    L(l('20 ichida ayirish', 'Вычитание до 20', 'Subtracting within 20'), l(
      'Avval $10$ gacha tushamiz, keyin qolganini ayiramiz.\n\n**Misol.** $13 - 5$. $13 - 3 = 10$, yana $2$ ni ayiramiz: $10 - 2 = 8$.\n\nTekshirish: $8 + 5 = 13$.',
      'Сначала спускаемся до $10$, потом вычитаем остаток.\n\n**Пример.** $13 - 5$. $13 - 3 = 10$, вычитаем ещё $2$: $10 - 2 = 8$.\n\nПроверка: $8 + 5 = 13$.',
      'First go down to $10$, then take away what is left.\n\n**Example.** $13 - 5$. $13 - 3 = 10$, then take away $2$ more: $10 - 2 = 8$.\n\nCheck: $8 + 5 = 13$.'
    ), { skill: 'subtract', max: 20 }, P.subtract(20, 3), P.storySub(20)),
    L(l('Noma’lum son', 'Неизвестное число', 'The missing number'), l(
      'Yashiringan sonni topish uchun teskari amalni bajaramiz: qo‘shishning teskarisi — ayirish.\n\n**Misol.** $? + 6 = 14$. $14 - 6 = 8$, demak yashiringan son $8$.',
      'Чтобы найти спрятанное число, делаем обратное действие: обратное сложению — вычитание.\n\n**Пример.** $? + 6 = 14$. $14 - 6 = 8$, значит, спрятано число $8$.',
      'To find a hidden number, do the opposite: subtracting undoes adding.\n\n**Example.** $? + 6 = 14$. $14 - 6 = 8$, so the hidden number is $8$.'
    ), { skill: 'subtract', max: 20 }, P.missing(20), P.neighbour(20))
  ),
  U(l('Masalalar', 'Задачи', 'Word problems'), '📖',
    L(l('Hammasi bo‘lib nechta?', 'Сколько всего?', 'How many altogether?'), l(
      'Ikki guruhdagi narsalarni birga sanash uchun qo‘shamiz.\n\n**Misol.** Tokchada $8$ ta, stolda $5$ ta kitob. Jami: $8 + 5 = 13$ ta.\n\nJavobni o‘qib chiqing: u masaladagi ikkala sondan ham katta bo‘lishi kerak.',
      'Чтобы сосчитать две группы вместе, складываем.\n\n**Пример.** На полке $8$ книг, на столе $5$. Всего $8 + 5 = 13$ книг.\n\nПроверьте ответ: он должен быть больше обоих чисел из задачи.',
      'To count two groups together, add.\n\n**Example.** There are $8$ books on the shelf and $5$ on the table: $8 + 5 = 13$ in all.\n\nLook at your answer: it must be larger than both numbers in the problem.'
    ), { skill: 'add', max: 20 }, P.storyAdd(20), P.add(20, 3)),
    L(l('Nechta qoldi?', 'Сколько осталось?', 'How many are left?'), l(
      'Bir qismi ketsa, yeyilsa yoki berib yuborilsa, ayiramiz.\n\n**Misol.** $14$ ta shardan $6$ tasi yorildi. Qoldi: $14 - 6 = 8$ ta.\n\nJavob boshidagi sondan kichik bo‘lishi kerak.',
      'Если часть ушла, съедена или отдана, вычитаем.\n\n**Пример.** Из $14$ шаров $6$ лопнули. Осталось $14 - 6 = 8$.\n\nОтвет должен быть меньше первого числа.',
      'When some go away, are eaten or are given away, subtract.\n\n**Example.** $6$ of $14$ balloons burst. There are $14 - 6 = 8$ left.\n\nThe answer must be smaller than the number you began with.'
    ), { skill: 'subtract', max: 20 }, P.storySub(20), P.subtract(20, 3)),
    L(l('Nechta ko‘p, nechta kam?', 'На сколько больше, на сколько меньше?', 'How many more, how many fewer?'), l(
      'Ikki narsani solishtirish uchun kattasidan kichigini ayiramiz.\n\n**Misol.** Alida $9$ ta, Zuhrada $5$ ta qalam. $9 - 5 = 4$. Alida $4$ ta ko‘p, Zuhrada $4$ ta kam.\n\n**Eslab qoling.** Qalamlarni juftlang: jufti yo‘q qolganlari — farq.',
      'Чтобы сравнить, из большего числа вычитаем меньшее.\n\n**Пример.** У Али $9$ карандашей, у Зухры $5$. $9 - 5 = 4$. У Али на $4$ больше, у Зухры на $4$ меньше.\n\n**Запомните.** Сложите карандаши парами: те, что остались без пары, и есть разница.',
      'To compare two amounts, take the smaller from the larger.\n\n**Example.** Ali has $9$ pencils and Zuhra has $5$. $9 - 5 = 4$. Ali has $4$ more and Zuhra has $4$ fewer.\n\n**Remember.** Put the pencils in pairs: those with no partner are the difference.'
    ), { skill: 'subtract', max: 20 }, M.difference(20)),
    L(l('Ikki amalli masala', 'Задача в два действия', 'Two steps'), l(
      'Ba’zan javobga ikki qadamda boriladi. Avval yetishmayotgan sonni toping, keyin savolga javob bering.\n\n**Misol.** Kamolada $4$ ta olma, Jasurda undan $2$ ta ko‘p. Jami nechta? 1-qadam: Jasurda $4 + 2 = 6$. 2-qadam: jami $4 + 6 = 10$.',
      'Иногда к ответу ведут два шага. Сначала найдите число, которого не хватает, потом ответьте на вопрос.\n\n**Пример.** У Камолы $4$ яблока, у Жасура на $2$ больше. Сколько вместе? Шаг 1: у Жасура $4 + 2 = 6$. Шаг 2: вместе $4 + 6 = 10$.',
      'Sometimes it takes two steps. First find the number that is missing, then answer the question.\n\n**Example.** Kamola has $4$ apples and Jasur has $2$ more than she does. How many together? Step 1: Jasur has $4 + 2 = 6$. Step 2: together $4 + 6 = 10$.'
    ), { skill: 'add', max: 20 }, P.storyMore(20), M.chain(20))
  ),
  U(l('100 ichida sonlar', 'Числа до 100', 'Numbers to 100'), '💯',
    L(l('O‘ntalab sanaymiz', 'Считаем десятками', 'Counting in tens'), l(
      '$10$ ta birlik — bitta o‘nlik. $10, 20, 30, 40, 50, 60, 70, 80, 90, 100$.\n\nO‘nliklar oddiy sonlardek qo‘shiladi: $3$ o‘nlik va $4$ o‘nlik — $7$ o‘nlik, ya’ni $30 + 40 = 70$.',
      '$10$ единиц — это один десяток. $10, 20, 30, 40, 50, 60, 70, 80, 90, 100$.\n\nДесятки складывают как обычные числа: $3$ десятка и $4$ десятка — это $7$ десятков, то есть $30 + 40 = 70$.',
      '$10$ ones make one ten. $10, 20, 30, 40, 50, 60, 70, 80, 90, 100$.\n\nTens add up like ordinary numbers: $3$ tens and $4$ tens are $7$ tens, so $30 + 40 = 70$.'
    ), { skill: 'numbers', max: 100 }, M.roundSums(10), P.pattern([10], 40)),
    L(l('O‘nlik va birlik', 'Десятки и единицы', 'Tens and ones'), l(
      'Ikki xonali sonda birinchi raqam o‘nliklar, ikkinchisi birliklar sonini bildiradi.\n\n**Misol.** $47$ — bu $4$ ta o‘nlik va $7$ ta birlik: $40 + 7$.',
      'В двузначном числе первая цифра показывает десятки, вторая — единицы.\n\n**Пример.** $47$ — это $4$ десятка и $7$ единиц: $40 + 7$.',
      'In a two-digit number the first digit shows the tens and the second the ones.\n\n**Example.** $47$ is $4$ tens and $7$ ones: $40 + 7$.'
    ), { skill: 'numbers', max: 100 }, P.place(2), P.compare(100)),
    L(l('Ikki xonali sonlarni taqqoslaymiz', 'Сравниваем двузначные числа', 'Comparing two-digit numbers'), l(
      'Avval o‘nliklarga qaraymiz: o‘nligi ko‘p son katta. O‘nliklar teng bo‘lsa, birliklarga qaraymiz.\n\n**Misol.** $52 > 48$, chunki $5$ o‘nlik $4$ o‘nlikdan ko‘p. $63 < 67$, chunki $3 < 7$.',
      'Сначала смотрим на десятки: где их больше, то число и больше. Если десятков поровну, смотрим на единицы.\n\n**Пример.** $52 > 48$, потому что $5$ десятков больше $4$. $63 < 67$, потому что $3 < 7$.',
      'Look at the tens first: more tens means a larger number. If the tens are equal, look at the ones.\n\n**Example.** $52 > 48$ because $5$ tens are more than $4$. $63 < 67$ because $3 < 7$.'
    ), { skill: 'numbers', max: 100 }, P.compare(100), P.order(100), P.neighbour(100)),
    L(l('Qatorni davom ettiramiz', 'Продолжаем ряд', 'Carry on the pattern'), l(
      'Avval sonlar nechtadan o‘sayotgan yoki kamayayotganini toping, keyin shu qadamni davom ettiring.\n\n**Misol.** $5, 10, 15, 20, ?$ — har safar $5$ qo‘shiladi, keyingisi $25$.',
      'Сначала найдите, на сколько растут или уменьшаются числа, потом сделайте ещё один такой шаг.\n\n**Пример.** $5, 10, 15, 20, ?$ — каждый раз прибавляем $5$, следующее $25$.',
      'First find how much the numbers go up or down by, then take one more step.\n\n**Example.** $5, 10, 15, 20, ?$ goes up by $5$ each time, so the next is $25$.'
    ), { skill: 'numbers', max: 100 }, P.pattern([2, 5, 10], 20), P.order(100))
  ),
  U(l('100 ichida oson hisoblar', 'Простые вычисления до 100', 'Easy sums to 100'), '🚀',
    L(l('Birliklarni qo‘shamiz', 'Прибавляем единицы', 'Adding ones'), l(
      'Bir xonali sonni qo‘shganda faqat birliklar o‘zgaradi, o‘nliklar joyida turadi.\n\n**Misol.** $34 + 5$. $4 + 5 = 9$, demak $34 + 5 = 39$.',
      'Когда прибавляем однозначное число, меняются только единицы, а десятки остаются на месте.\n\n**Пример.** $34 + 5$. $4 + 5 = 9$, значит $34 + 5 = 39$.',
      'When you add a one-digit number only the ones change. The tens stay where they are.\n\n**Example.** $34 + 5$. $4 + 5 = 9$, so $34 + 5 = 39$.'
    ), { skill: 'add', max: 100 }, M.noCarry('ones', '+'), M.teens),
    L(l('Birliklarni ayiramiz', 'Вычитаем единицы', 'Taking away ones'), l(
      'Birliklardan birliklarni ayiramiz, o‘nliklarga tegmaymiz.\n\n**Misol.** $58 - 5$. $8 - 5 = 3$, demak $58 - 5 = 53$.\n\n**Ehtiyot bo‘ling.** $5$ ni o‘nliklardan ayirmang: $58 - 5$ bu $8$ emas.',
      'Из единиц вычитаем единицы, десятки не трогаем.\n\n**Пример.** $58 - 5$. $8 - 5 = 3$, значит $58 - 5 = 53$.\n\n**Осторожно.** Не вычитайте $5$ из десятков: $58 - 5$ — это не $8$.',
      'Take ones from ones and leave the tens alone.\n\n**Example.** $58 - 5$. $8 - 5 = 3$, so $58 - 5 = 53$.\n\n**Careful.** Do not take the $5$ from the tens: $58 - 5$ is not $8$.'
    ), { skill: 'subtract', max: 100 }, M.noCarry('ones', '-'), M.teens),
    L(l('O‘nliklarni qo‘shamiz va ayiramiz', 'Прибавляем и вычитаем десятки', 'Adding and taking away tens'), l(
      'Yumaloq sonni qo‘shsak yoki ayirsak, faqat o‘nliklar o‘zgaradi.\n\n**Misol.** $34 + 20$: $3 + 2 = 5$ o‘nlik, birliklar o‘sha $4$. Javob: $54$.\n\n$67 - 30$: $6 - 3 = 3$ o‘nlik. Javob: $37$.',
      'Если прибавить или вычесть круглое число, меняются только десятки.\n\n**Пример.** $34 + 20$: $3 + 2 = 5$ десятков, единиц по-прежнему $4$. Ответ: $54$.\n\n$67 - 30$: $6 - 3 = 3$ десятка. Ответ: $37$.',
      'Adding or taking away a round number changes only the tens.\n\n**Example.** $34 + 20$: $3 + 2 = 5$ tens and still $4$ ones. The answer is $54$.\n\n$67 - 30$: $6 - 3 = 3$ tens. The answer is $37$.'
    ), { skill: 'add', max: 100 }, M.noCarry('tens'), M.roundSums(10)),
    L(l('O‘nlikka o‘nlik, birlikka birlik', 'Десятки к десяткам, единицы к единицам', 'Tens to tens, ones to ones'), l(
      'Ikki xonali sonlarda o‘nliklarni o‘nliklar bilan, birliklarni birliklar bilan hisoblaymiz.\n\n**Misol.** $42 + 35$: $40 + 30 = 70$, $2 + 5 = 7$, javob $77$.\n\n**Eslab qoling.** Paypoqni paypoq bilan, qo‘lqopni qo‘lqop bilan juftlaymiz.',
      'В двузначных числах десятки складываем с десятками, а единицы с единицами.\n\n**Пример.** $42 + 35$: $40 + 30 = 70$, $2 + 5 = 7$, ответ $77$.\n\n**Запомните.** Носок подбираем к носку, а перчатку к перчатке.',
      'With two-digit numbers, work tens with tens and ones with ones.\n\n**Example.** $42 + 35$: $40 + 30 = 70$, $2 + 5 = 7$, so $77$.\n\n**Remember.** A sock goes with a sock and a glove with a glove.'
    ), { skill: 'add', max: 100 }, M.noCarry('both'))
  ),
  U(l('Shakllar va uzunlik', 'Фигуры и длина', 'Shapes and length'), '🔺',
    L(l('Shakllar', 'Фигуры', 'Shapes'), l(
      'Ko‘pburchak nomi uning burchaklari soniga qarab qo‘yiladi: uchburchakda $3$ ta, to‘rtburchakda $4$ ta, beshburchakda $5$ ta tomon va burchak bor.',
      'Многоугольник называют по числу углов: у треугольника $3$, у четырёхугольника $4$, у пятиугольника $5$ сторон и углов.',
      'A polygon is named after its corners: a triangle has $3$ sides and corners, a quadrilateral $4$ and a pentagon $5$.'
    ), undefined, P.nameShape),
    L(l('Tomonlar va burchaklar', 'Стороны и углы', 'Sides and corners'), l(
      'Tomon — shaklning to‘g‘ri chizig‘i, burchak — ikki tomon uchrashgan joy. Ko‘pburchakda tomonlar qancha bo‘lsa, burchaklar ham shuncha.\n\nDoirada tomon ham, burchak ham yo‘q.',
      'Сторона — прямая линия фигуры, угол — место, где две стороны встречаются. В многоугольнике сторон столько же, сколько углов.\n\nУ круга нет ни сторон, ни углов.',
      'A side is a straight line of a shape, and a corner is where two sides meet. A polygon has as many corners as sides.\n\nA circle has no sides and no corners.'
    ), undefined, P.sidesOf(), P.nameShape),
    L(l('Chizg‘ich bilan o‘lchaymiz', 'Измеряем линейкой', 'Measuring with a ruler'), l(
      'Uzunlikni santimetrda o‘lchaymiz. Narsaning bir uchini chizg‘ichning $0$ siga qo‘ying va ikkinchi uchi qaysi songa yetganini o‘qing.\n\n**Ehtiyot bo‘ling.** $1$ dan emas, $0$ dan boshlang.',
      'Длину измеряют в сантиметрах. Приложите один конец предмета к $0$ на линейке и прочитайте число у другого конца.\n\n**Осторожно.** Начинайте с $0$, а не с $1$.',
      'Length is measured in centimetres. Put one end of the thing at $0$ on the ruler and read the number at the other end.\n\n**Careful.** Start from $0$, not from $1$.'
    ), { skill: 'numbers', max: 20 }, M.ruler(true), M.difference(20)),
    L(l('Navbatda turibmiz', 'Кто где стоит', 'Who stands where'), l(
      'Kim baland, kim past? Ismlarni bir qatorga yozing: boshida eng baland, oxirida eng past.\n\n**Misol.** Ali Zuhradan baland, Zuhra Boburdan baland. Qator: Ali, Zuhra, Bobur. Eng pasti — Bobur.',
      'Кто выше, кто ниже? Запишите имена в ряд: первым самого высокого, последним самого низкого.\n\n**Пример.** Али выше Зухры, Зухра выше Бобура. Ряд: Али, Зухра, Бобур. Ниже всех Бобур.',
      'Who is taller and who is shorter? Write the names in a row, the tallest first and the shortest last.\n\n**Example.** Ali is taller than Zuhra and Zuhra is taller than Bobur. The row is Ali, Zuhra, Bobur. Bobur is the shortest.'
    ), { skill: 'numbers', max: 20 }, M.ordinal, Z.ranking)
  ),
  U(l('Vaqt va pul', 'Время и деньги', 'Time and money'), '🕒',
    L(l('Soat', 'Часы', 'The clock'), l(
      'Kalta mil soatni, uzun mil daqiqani ko‘rsatadi. Uzun mil $12$ da bo‘lsa, soat roppa-rosa. U $6$ da bo‘lsa, yarim soat o‘tgan.\n\n**Misol.** Kalta mil $3$ da, uzun mil $12$ da: soat 3:00.',
      'Короткая стрелка показывает часы, длинная — минуты. Если длинная на $12$, время ровно. Если на $6$, прошло полчаса.\n\n**Пример.** Короткая на $3$, длинная на $12$: 3:00.',
      'The short hand shows the hours and the long hand the minutes. When the long hand is on $12$, it is exactly on the hour. On $6$, half an hour has passed.\n\n**Example.** Short hand on $3$, long hand on $12$: it is 3:00.'
    ), undefined, P.readClock([0, 30])),
    L(l('Hafta kunlari', 'Дни недели', 'Days of the week'), l(
      'Haftada $7$ kun bor: dushanba, seshanba, chorshanba, payshanba, juma, shanba, yakshanba. Yakshanbadan keyin yana dushanba keladi.\n\n**Eslab qoling.** Kunlar aylanma karuseldek: oxiridan yana boshiga qaytadi.',
      'В неделе $7$ дней: понедельник, вторник, среда, четверг, пятница, суббота, воскресенье. После воскресенья снова идёт понедельник.\n\n**Запомните.** Дни идут по кругу, как карусель: после последнего снова первый.',
      'A week has $7$ days: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday. After Sunday comes Monday again.\n\n**Remember.** The days go round like a merry-go-round: after the last comes the first.'
    ), undefined, M.weekDay),
    L(l('Pulni sanaymiz', 'Считаем деньги', 'Counting money'), l(
      'Avval katta pullarni, keyin kichiklarini sanang.\n\n**Misol.** $10$ ming, $5$ ming va yana $2$ ming: $10 + 5 = 15$, $15 + 2 = 17$ ming so‘m.',
      'Сначала считайте крупные купюры, потом мелкие.\n\n**Пример.** $10$ тысяч, $5$ тысяч и ещё $2$ тысячи: $10 + 5 = 15$, $15 + 2 = 17$ тысяч сум.',
      'Count the large notes first and then the small ones.\n\n**Example.** $10$ thousand, $5$ thousand and $2$ thousand: $10 + 5 = 15$, $15 + 2 = 17$ thousand soum.'
    ), { skill: 'add', max: 20 }, M.notes([1, 2, 5, 10], 4), P.storyAdd(20)),
    L(l('Masalalar', 'Задачи', 'Word problems'), l(
      'Masalani o‘qib, ikki savolga javob bering: nima ma’lum? nimani topish kerak?\n\n«Ko‘p», «jami», «yana» ko‘pincha qo‘shishni, «qoldi», «kam» ayirishni bildiradi. Lekin avval masalani tasavvur qiling, so‘zning o‘ziga ishonib qolmang.',
      'Прочитайте задачу и ответьте на два вопроса: что известно? что нужно найти?\n\n«Больше», «всего», «ещё» часто говорят о сложении, «осталось», «меньше» — о вычитании. Но сначала представьте задачу, не полагайтесь только на слово.',
      'Read the problem and answer two questions: what do you know, and what must you find?\n\n“More”, “altogether” and “another” often mean adding, while “left” and “fewer” mean taking away. But picture the story first; do not trust the word alone.'
    ), { skill: 'add', max: 20 }, P.storyAdd(20), P.storySub(20), P.storyMore(20), M.difference(20))
  )
]
