/** Maths for grades 1–4: a short explanation, a game and written tasks in every lesson. */
import * as K from './classic'
import * as G from './geometry'
import { l, type Maker } from './kit'
import * as Z from './logic'
import * as N from './numbers'
import type { CoursePlan, GamePlan, LessonPlan } from './plan'
import * as P from './primary'
import * as S from './stories'

type T = ReturnType<typeof l>
const L = (title: T, text: T, game: GamePlan | undefined, ...tasks: (Maker | { make: Maker })[]): LessonPlan => ({ title, text, game, tasks: tasks.map(t => (typeof t === 'function' ? t : t.make)) })
const test = (n: number) => l(`Sinov testi ${n}`, `Пробный тест ${n}`, `Mock test ${n}`)

export const SCHOOL: CoursePlan = {
  file: 'matematika-1-4-sinf', emoji: '🧮', seed: 1420,
  title: l('Matematika, 1–4-sinflar', 'Математика, 1–4 классы', 'Maths, grades 1–4'),
  description: l('Boshlang‘ich sinf matematikasi: qisqa tushuntirish, o‘yin va mashqlar. Har bo‘lim testi va har sinf sinovi bilan.', 'Математика начальной школы: короткое объяснение, игра и упражнения. Тест после каждого раздела и пробные тесты для каждого класса.', 'Primary maths: a short explanation, a game and exercises. A test after every unit and mock tests for every grade.'),
  perLesson: 8, perTest: 10,
  levels: [
    {
      title: l('1-sinf', '1 класс', 'Grade 1'), grade: 1,
      mocks: [{ title: test(1), n: 15, minutes: 25 }, { title: test(2), n: 15, minutes: 25 }],
      units: [
        {
          title: l('10 ichida sonlar', 'Числа до 10', 'Numbers to 10'), emoji: '🍎',
          lessons: [
            L(l('Sanaymiz', 'Считаем', 'Counting'), l(
              'Narsalarni birma-bir, hech birini tashlab ketmay sanaymiz. Oxirgi aytilgan son — jami nechta ekani.\n\n**Misol.** Bir, ikki, uch, to‘rt — $4$ ta olma.',
              'Считаем предметы по одному, никого не пропуская. Последнее названное число — сколько их всего.\n\n**Пример.** Один, два, три, четыре — $4$ яблока.',
              'Count things one by one and skip none. The last number you say is how many there are.\n\n**Example.** One, two, three, four: $4$ apples.'
            ), { skill: 'numbers', max: 10 }, P.count(10), P.neighbour(10)),
            L(l('Katta, kichik, teng', 'Больше, меньше, равно', 'Greater, less, equal'), l(
              'Sanashda keyin keladigan son katta. $>$ belgisi — «katta», $<$ — «kichik», $=$ — «teng». Belgining ochiq tomoni doim katta songa qaraydi.\n\n**Misol.** $7 > 4$, $3 < 8$, $5 = 5$.',
              'Больше то число, которое при счёте идёт позже. Знак $>$ — «больше», $<$ — «меньше», $=$ — «равно». Широкая сторона знака смотрит на большее число.\n\n**Пример.** $7 > 4$, $3 < 8$, $5 = 5$.',
              'The number you say later when counting is greater. $>$ means “greater than”, $<$ “less than” and $=$ “equal to”. The open side faces the larger number.\n\n**Example.** $7 > 4$, $3 < 8$, $5 = 5$.'
            ), { skill: 'numbers', max: 10 }, P.compare(10), P.order(20)),
            L(l('10 ichida qo‘shamiz va ayiramiz', 'Складываем и вычитаем до 10', 'Adding and subtracting to 10'), l(
              'Qo‘shish — birlashtirish, ayirish — olib qo‘yish.\n\n**Misol.** $5 + 3$: $5$ dan keyin yana $3$ ta sanaymiz — $6, 7, 8$. Demak, $5 + 3 = 8$.\n\n$8 - 3$: orqaga sanaymiz — $7, 6, 5$. Demak, $8 - 3 = 5$.',
              'Сложить — значит объединить, вычесть — убрать.\n\n**Пример.** $5 + 3$: от $5$ отсчитываем ещё $3$ — $6, 7, 8$. Значит, $5 + 3 = 8$.\n\n$8 - 3$: считаем назад — $7, 6, 5$. Значит, $8 - 3 = 5$.',
              'Adding puts together, subtracting takes away.\n\n**Example.** $5 + 3$: count on $3$ from $5$: $6, 7, 8$. So $5 + 3 = 8$.\n\n$8 - 3$: count back: $7, 6, 5$. So $8 - 3 = 5$.'
            ), { skill: 'add', max: 10 }, P.add(10), P.subtract(10))
          ]
        },
        {
          title: l('20 ichida amallar', 'Действия до 20', 'Numbers to 20'), emoji: '🎈',
          lessons: [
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
          ]
        },
        {
          title: l('100 gacha sonlar', 'Числа до 100', 'Numbers to 100'), emoji: '💯',
          lessons: [
            L(l('O‘nlik va birlik', 'Десятки и единицы', 'Tens and ones'), l(
              'Ikki xonali sonda birinchi raqam o‘nliklar, ikkinchisi birliklar sonini bildiradi.\n\n**Misol.** $47$ — bu $4$ ta o‘nlik va $7$ ta birlik: $40 + 7$.',
              'В двузначном числе первая цифра показывает десятки, вторая — единицы.\n\n**Пример.** $47$ — это $4$ десятка и $7$ единиц: $40 + 7$.',
              'In a two-digit number the first digit shows the tens and the second the ones.\n\n**Example.** $47$ is $4$ tens and $7$ ones: $40 + 7$.'
            ), { skill: 'numbers', max: 100 }, P.place(2), P.compare(100)),
            L(l('Qatorni davom ettiramiz', 'Продолжаем ряд', 'Carry on the pattern'), l(
              'Avval sonlar nechtadan o‘sayotgan yoki kamayayotganini toping, keyin shu qadamni davom ettiring.\n\n**Misol.** $5, 10, 15, 20, ?$ — har safar $5$ qo‘shiladi, keyingisi $25$.',
              'Сначала найдите, на сколько растут или уменьшаются числа, потом сделайте ещё один такой шаг.\n\n**Пример.** $5, 10, 15, 20, ?$ — каждый раз прибавляем $5$, следующее $25$.',
              'First find how much the numbers go up or down by, then take one more step.\n\n**Example.** $5, 10, 15, 20, ?$ goes up by $5$ each time, so the next is $25$.'
            ), { skill: 'numbers', max: 100 }, P.pattern([2, 5, 10], 20), P.order(100))
          ]
        },
        {
          title: l('Shakl, soat va o‘lchov', 'Фигуры, часы, измерения', 'Shapes, clocks and measures'), emoji: '🕒',
          lessons: [
            L(l('Shakllar', 'Фигуры', 'Shapes'), l(
              'Ko‘pburchak nomi uning burchaklari soniga qarab qo‘yiladi: uchburchakda $3$ ta, to‘rtburchakda $4$ ta, beshburchakda $5$ ta tomon va burchak bor.',
              'Многоугольник называют по числу углов: у треугольника $3$, у четырёхугольника $4$, у пятиугольника $5$ сторон и углов.',
              'A polygon is named after its corners: a triangle has $3$ sides and corners, a quadrilateral $4$ and a pentagon $5$.'
            ), undefined, P.nameShape, P.sidesOf()),
            L(l('Soat', 'Часы', 'The clock'), l(
              'Kalta mil soatni, uzun mil daqiqani ko‘rsatadi. Uzun mil $12$ da bo‘lsa, soat roppa-rosa. U $6$ da bo‘lsa, yarim soat o‘tgan.\n\n**Misol.** Kalta mil $3$ da, uzun mil $12$ da: soat 3:00.',
              'Короткая стрелка показывает часы, длинная — минуты. Если длинная на $12$, время ровно. Если на $6$, прошло полчаса.\n\n**Пример.** Короткая на $3$, длинная на $12$: 3:00.',
              'The short hand shows the hours and the long hand the minutes. When the long hand is on $12$, it is exactly on the hour. On $6$, half an hour has passed.\n\n**Example.** Short hand on $3$, long hand on $12$: it is 3:00.'
            ), undefined, P.readClock([0, 30])),
            L(l('Masalalar', 'Задачи', 'Word problems'), l(
              'Masalani o‘qib, ikki savolga javob bering: nima ma’lum? nimani topish kerak?\n\n«Ko‘p», «jami», «yana» ko‘pincha qo‘shishni, «qoldi», «kam» ayirishni bildiradi. Lekin avval masalani tasavvur qiling, so‘zning o‘ziga ishonib qolmang.',
              'Прочитайте задачу и ответьте на два вопроса: что известно? что нужно найти?\n\n«Больше», «всего», «ещё» часто говорят о сложении, «осталось», «меньше» — о вычитании. Но сначала представьте задачу, не полагайтесь только на слово.',
              'Read the problem and answer two questions: what do you know, and what must you find?\n\n“More”, “altogether” and “another” often mean adding, while “left” and “fewer” mean taking away. But picture the story first; do not trust the word alone.'
            ), { skill: 'add', max: 20 }, P.storyAdd(20), P.storySub(20), P.storyMore(20))
          ]
        }
      ]
    },
    {
      title: l('2-sinf', '2 класс', 'Grade 2'), grade: 2,
      mocks: [{ title: test(1), n: 15, minutes: 30 }, { title: test(2), n: 15, minutes: 30 }],
      units: [
        {
          title: l('100 ichida qo‘shish va ayirish', 'Сложение и вычитание до 100', 'Adding and subtracting to 100'), emoji: '➕',
          lessons: [
            L(l('Qo‘shish', 'Сложение', 'Adding'), l(
              'O‘nliklarni o‘nliklarga, birliklarni birliklarga qo‘shamiz.\n\n**Misol.** $36 + 27$. $30 + 20 = 50$, $6 + 7 = 13$, $50 + 13 = 63$.',
              'Складываем десятки с десятками, единицы с единицами.\n\n**Пример.** $36 + 27$. $30 + 20 = 50$, $6 + 7 = 13$, $50 + 13 = 63$.',
              'Add tens to tens and ones to ones.\n\n**Example.** $36 + 27$. $30 + 20 = 50$, $6 + 7 = 13$, $50 + 13 = 63$.'
            ), { skill: 'add', max: 100 }, P.add(100, 10), P.storyAdd(100)),
            L(l('Ayirish', 'Вычитание', 'Subtracting'), l(
              'Birliklar yetmasa, bitta o‘nlikni maydalaymiz.\n\n**Misol.** $52 - 17$. $52 - 10 = 42$, $42 - 7 = 35$.\n\nTekshirish: $35 + 17 = 52$.',
              'Если единиц не хватает, занимаем один десяток.\n\n**Пример.** $52 - 17$. $52 - 10 = 42$, $42 - 7 = 35$.\n\nПроверка: $35 + 17 = 52$.',
              'When there are not enough ones, break up a ten.\n\n**Example.** $52 - 17$. $52 - 10 = 42$, $42 - 7 = 35$.\n\nCheck: $35 + 17 = 52$.'
            ), { skill: 'subtract', max: 100 }, P.subtract(100, 10), P.storySub(100), P.missing(100)),
            L(l('Juft va toq sonlar', 'Чётные и нечётные числа', 'Even and odd numbers'), l(
              'Juft sonlar $0, 2, 4, 6, 8$ bilan, toq sonlar $1, 3, 5, 7, 9$ bilan tugaydi. Juft sondagi narsalarni qoldiqsiz ikkitadan ajratish mumkin.\n\n**Misol.** $38$ — juft, $45$ — toq.',
              'Чётные числа оканчиваются на $0, 2, 4, 6, 8$, нечётные — на $1, 3, 5, 7, 9$. Чётное число предметов делится на пары без остатка.\n\n**Пример.** $38$ — чётное, $45$ — нечётное.',
              'Even numbers end in $0, 2, 4, 6, 8$ and odd numbers in $1, 3, 5, 7, 9$. An even number of things makes pairs with none left over.\n\n**Example.** $38$ is even, $45$ is odd.'
            ), { skill: 'numbers', max: 100 }, P.evenOdd(100), P.pattern([3, 4, 6], 30))
          ]
        },
        {
          title: l('Ko‘paytirish va bo‘lish', 'Умножение и деление', 'Multiplying and dividing'), emoji: '✖️',
          lessons: [
            L(l('2, 3, 4 va 5 ga ko‘paytirish', 'Умножение на 2, 3, 4 и 5', 'Times 2, 3, 4 and 5'), l(
              'Ko‘paytirish — bir xil sonlarni qisqa qo‘shish: $4 \\cdot 3 = 4 + 4 + 4 = 12$.\n\nO‘rinlar almashsa ham, natija o‘zgarmaydi: $3 \\cdot 4 = 4 \\cdot 3$.',
              'Умножение — короткая запись сложения одинаковых чисел: $4 \\cdot 3 = 4 + 4 + 4 = 12$.\n\nОт перестановки множителей результат не меняется: $3 \\cdot 4 = 4 \\cdot 3$.',
              'Multiplying is a short way to add equal numbers: $4 \\cdot 3 = 4 + 4 + 4 = 12$.\n\nSwapping the numbers changes nothing: $3 \\cdot 4 = 4 \\cdot 3$.'
            ), { skill: 'multiply', tables: [2, 3, 4, 5] }, P.multiply([2, 3, 4, 5]), P.storyMul([2, 3, 4, 5])),
            L(l('Bo‘lish', 'Деление', 'Dividing'), l(
              'Bo‘lish — teng ulashish. U ko‘paytirishning teskarisi: $12 : 3 = 4$, chunki $4 \\cdot 3 = 12$.\n\n**Misol.** $15$ ta olma $5$ bolaga teng bo‘linsa, har biriga $15 : 5 = 3$ tadan tegadi.',
              'Разделить — значит раздать поровну. Деление обратно умножению: $12 : 3 = 4$, потому что $4 \\cdot 3 = 12$.\n\n**Пример.** $15$ яблок поровну на $5$ детей — по $15 : 5 = 3$.',
              'Dividing means sharing equally. It undoes multiplying: $12 : 3 = 4$, because $4 \\cdot 3 = 12$.\n\n**Example.** $15$ apples shared by $5$ children is $15 : 5 = 3$ each.'
            ), { skill: 'divide', tables: [2, 3, 4, 5] }, P.divide([2, 3, 4, 5]), P.storyDiv([2, 3, 4, 5])),
            L(l('Qavs va amallar tartibi', 'Скобки и порядок действий', 'Brackets and order'), l(
              'Avval qavs ichini, keyin ko‘paytirish va bo‘lishni, oxirida qo‘shish va ayirishni bajaramiz.\n\n**Misol.** $2 + 3 \\cdot 4 = 2 + 12 = 14$, lekin $(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20$.',
              'Сначала считаем в скобках, потом умножаем и делим, в конце складываем и вычитаем.\n\n**Пример.** $2 + 3 \\cdot 4 = 2 + 12 = 14$, но $(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20$.',
              'Work out brackets first, then multiply and divide, and add and subtract last.\n\n**Example.** $2 + 3 \\cdot 4 = 2 + 12 = 14$, but $(2 + 3) \\cdot 4 = 5 \\cdot 4 = 20$.'
            ), { skill: 'multiply', tables: [2, 3, 4, 5] }, P.orderOps([2, 3, 4, 5], true))
          ]
        },
        {
          title: l('O‘lchov va vaqt', 'Измерения и время', 'Measures and time'), emoji: '📏',
          lessons: [
            L(l('Uzunlik va perimetr', 'Длина и периметр', 'Length and perimeter'), l(
              '$1$ m $= 100$ sm, $1$ dm $= 10$ sm, $1$ sm $= 10$ mm.\n\nPerimetr — barcha tomonlar yig‘indisi. Tomonlari $5$ sm va $3$ sm bo‘lgan to‘g‘ri to‘rtburchakda: $5 + 3 + 5 + 3 = 16$ sm.',
              '$1$ м $= 100$ см, $1$ дм $= 10$ см, $1$ см $= 10$ мм.\n\nПериметр — сумма всех сторон. У прямоугольника со сторонами $5$ см и $3$ см: $5 + 3 + 5 + 3 = 16$ см.',
              '$1$ m $= 100$ cm, $1$ dm $= 10$ cm, $1$ cm $= 10$ mm.\n\nThe perimeter is the sum of all sides. For a rectangle $5$ cm by $3$ cm it is $5 + 3 + 5 + 3 = 16$ cm.'
            ), undefined, P.units(['length'], false), P.perimeter(12)),
            L(l('Soat va daqiqa', 'Часы и минуты', 'Hours and minutes'), l(
              '$1$ soat $= 60$ daqiqa. Uzun mil bir raqamdan keyingisiga $5$ daqiqada o‘tadi.\n\n**Misol.** Uzun mil $3$ da — $3 \\cdot 5 = 15$ daqiqa. Kalta mil $7$ dan sal o‘tgan bo‘lsa, soat 7:15.',
              '$1$ час $= 60$ минут. От одной цифры до следующей длинная стрелка идёт $5$ минут.\n\n**Пример.** Длинная на $3$ — это $3 \\cdot 5 = 15$ минут. Короткая чуть дальше $7$ — на часах 7:15.',
              '$1$ hour $= 60$ minutes. The long hand takes $5$ minutes from one number to the next.\n\n**Example.** With the long hand on $3$, it is $3 \\cdot 5 = 15$ minutes past. If the short hand is just after $7$, it is 7:15.'
            ), undefined, P.readClock([5, 10, 15, 20, 30, 40, 45, 50]), P.elapsed(false))
          ]
        }
      ]
    },
    {
      title: l('3-sinf', '3 класс', 'Grade 3'), grade: 3,
      mocks: [{ title: test(1), n: 20, minutes: 40 }, { title: test(2), n: 20, minutes: 40 }],
      units: [
        {
          title: l('1 000 gacha sonlar', 'Числа до 1000', 'Numbers to 1,000'), emoji: '🔢',
          lessons: [
            L(l('Yuzlik, o‘nlik, birlik', 'Сотни, десятки, единицы', 'Hundreds, tens, ones'), l(
              '$583$ — bu $5$ ta yuzlik, $8$ ta o‘nlik va $3$ ta birlik: $500 + 80 + 3$.\n\nSonlarni taqqoslashda avval yuzliklarga, teng bo‘lsa o‘nliklarga, keyin birliklarga qaraymiz: $583 > 549$.',
              '$583$ — это $5$ сотен, $8$ десятков и $3$ единицы: $500 + 80 + 3$.\n\nСравнивая числа, смотрим сначала на сотни, если они равны — на десятки, потом на единицы: $583 > 549$.',
              '$583$ is $5$ hundreds, $8$ tens and $3$ ones: $500 + 80 + 3$.\n\nTo compare, look at the hundreds first, then the tens, then the ones: $583 > 549$.'
            ), { skill: 'numbers', max: 1000 }, P.place(3), P.compare(1000), P.order(1000)),
            L(l('Yaxlitlash', 'Округление', 'Rounding'), l(
              'O‘nliklargacha yaxlitlashda birliklar raqamiga qaraymiz: $0$–$4$ bo‘lsa, pastga, $5$–$9$ bo‘lsa, yuqoriga.\n\n**Misol.** $347 \\approx 350$, $342 \\approx 340$.',
              'Округляя до десятков, смотрим на цифру единиц: $0$–$4$ — вниз, $5$–$9$ — вверх.\n\n**Пример.** $347 \\approx 350$, $342 \\approx 340$.',
              'To round to the nearest ten, look at the ones digit: $0$–$4$ goes down, $5$–$9$ goes up.\n\n**Example.** $347 \\approx 350$ and $342 \\approx 340$.'
            ), { skill: 'numbers', max: 1000 }, P.roundTo(1000), P.neighbour(1000)),
            L(l('Uch xonali sonlar bilan amallar', 'Действия с трёхзначными числами', 'Working with three-digit numbers'), l(
              'Ustun shaklida yozganda birliklar birliklar ostida turadi. $10$ dan oshsa, keyingi xonaga $1$ o‘tkazamiz.\n\n**Misol.** $268 + 157$: $8 + 7 = 15$ ($5$ yozamiz, $1$ dilda), $6 + 5 + 1 = 12$, $2 + 1 + 1 = 4$. Javob $425$.',
              'При записи столбиком единицы стоят под единицами. Если получилось $10$ или больше, переносим $1$ в следующий разряд.\n\n**Пример.** $268 + 157$: $8 + 7 = 15$ ($5$ пишем, $1$ в уме), $6 + 5 + 1 = 12$, $2 + 1 + 1 = 4$. Ответ $425$.',
              'In columns, ones stand under ones. If a column makes $10$ or more, carry $1$ to the next place.\n\n**Example.** $268 + 157$: $8 + 7 = 15$ (write $5$, carry $1$), $6 + 5 + 1 = 12$, $2 + 1 + 1 = 4$. The answer is $425$.'
            ), { skill: 'add', max: 1000 }, P.add(1000, 100), P.subtract(1000, 100), P.missing(1000))
          ]
        },
        {
          title: l('Ko‘paytirish jadvali', 'Таблица умножения', 'Times tables'), emoji: '✖️',
          lessons: [
            L(l('6, 7, 8 va 9 ga ko‘paytirish', 'Умножение на 6, 7, 8 и 9', 'Times 6, 7, 8 and 9'), l(
              'Bilganingizdan foydalaning: $7 \\cdot 8 = 7 \\cdot 7 + 7 = 49 + 7 = 56$.\n\n$9$ ga ko‘paytirish oson: $10$ ga ko‘paytirib, bir marta ayiring: $9 \\cdot 6 = 60 - 6 = 54$.',
              'Опирайтесь на то, что уже знаете: $7 \\cdot 8 = 7 \\cdot 7 + 7 = 49 + 7 = 56$.\n\nНа $9$ умножать просто: умножьте на $10$ и вычтите один раз: $9 \\cdot 6 = 60 - 6 = 54$.',
              'Use what you already know: $7 \\cdot 8 = 7 \\cdot 7 + 7 = 49 + 7 = 56$.\n\nTimes $9$ is easy: multiply by $10$ and take one away: $9 \\cdot 6 = 60 - 6 = 54$.'
            ), { skill: 'multiply', tables: [6, 7, 8, 9] }, P.multiply([6, 7, 8, 9]), P.storyMul([6, 7, 8, 9])),
            L(l('Jadval ichida bo‘lish', 'Табличное деление', 'Dividing with the tables'), l(
              '$56 : 8$ ni topish uchun o‘ylang: $8$ ni nechaga ko‘paytirsak, $56$ chiqadi? $8 \\cdot 7 = 56$, demak $56 : 8 = 7$.',
              'Чтобы найти $56 : 8$, подумайте: на сколько умножить $8$, чтобы получить $56$? $8 \\cdot 7 = 56$, значит, $56 : 8 = 7$.',
              'To find $56 : 8$, ask what times $8$ makes $56$. $8 \\cdot 7 = 56$, so $56 : 8 = 7$.'
            ), { skill: 'divide', tables: [6, 7, 8, 9] }, P.divide([6, 7, 8, 9]), P.storyDiv([6, 7, 8, 9])),
            L(l('Qoldiqli bo‘lish', 'Деление с остатком', 'Remainders'), l(
              'Teng bo‘linmaganda qoldiq chiqadi. U har doim bo‘luvchidan kichik.\n\n**Misol.** $17 : 5$. $5 \\cdot 3 = 15$, qoldiq $17 - 15 = 2$.',
              'Если поровну не делится, получается остаток. Он всегда меньше делителя.\n\n**Пример.** $17 : 5$. $5 \\cdot 3 = 15$, остаток $17 - 15 = 2$.',
              'When things do not share equally there is a remainder. It is always less than the divisor.\n\n**Example.** $17 : 5$. $5 \\cdot 3 = 15$ and the remainder is $17 - 15 = 2$.'
            ), { skill: 'divide', tables: [2, 3, 4, 5, 6, 7, 8, 9] }, K.sharing, P.orderOps([3, 4, 6, 7, 8, 9], true))
          ]
        },
        {
          title: l('Kasr va o‘lchov', 'Доли и измерения', 'Fractions and measures'), emoji: '🍕',
          lessons: [
            L(l('Ulush', 'Доли', 'Parts of a whole'), l(
              'Butunni teng bo‘laklarga bo‘lsak, har bir bo‘lak — ulush. $4$ ta teng bo‘lakdan $3$ tasi: $\\frac{3}{4}$. Pastdagi son — jami bo‘laklar, tepadagisi — olinganlari.',
              'Если разделить целое на равные части, каждая часть — доля. $3$ части из $4$ равных: $\\frac{3}{4}$. Нижнее число — сколько частей всего, верхнее — сколько взяли.',
              'Cut a whole into equal parts and each one is a fraction of it. $3$ out of $4$ equal parts is $\\frac{3}{4}$. The bottom number is all the parts, the top number those taken.'
            ), { skill: 'fractions', dens: [2, 3, 4] }, P.readFraction, P.compareFractions),
            L(l('Sonning ulushi', 'Доля числа', 'A fraction of a number'), l(
              'Avval pastdagi songa bo‘lamiz, keyin tepadagi songa ko‘paytiramiz.\n\n**Misol.** $24$ ning $\\frac{2}{3}$ qismi: $24 : 3 = 8$, $8 \\cdot 2 = 16$.',
              'Сначала делим на нижнее число, потом умножаем на верхнее.\n\n**Пример.** $\\frac{2}{3}$ от $24$: $24 : 3 = 8$, $8 \\cdot 2 = 16$.',
              'Divide by the bottom number, then multiply by the top.\n\n**Example.** $\\frac{2}{3}$ of $24$: $24 : 3 = 8$, $8 \\cdot 2 = 16$.'
            ), { skill: 'fractions', dens: [2, 3, 4, 5] }, P.partOf(60)),
            L(l('O‘lchov birliklari', 'Единицы измерения', 'Units'), l(
              '$1$ km $= 1\\,000$ m, $1$ m $= 100$ sm, $1$ kg $= 1\\,000$ g, $1$ soat $= 60$ daqiqa.\n\n**Misol.** $3$ m $20$ sm: $3 \\cdot 100 + 20 = 320$ sm.',
              '$1$ км $= 1\\,000$ м, $1$ м $= 100$ см, $1$ кг $= 1\\,000$ г, $1$ час $= 60$ минут.\n\n**Пример.** $3$ м $20$ см: $3 \\cdot 100 + 20 = 320$ см.',
              '$1$ km $= 1\\,000$ m, $1$ m $= 100$ cm, $1$ kg $= 1\\,000$ g, $1$ hour $= 60$ minutes.\n\n**Example.** $3$ m $20$ cm is $3 \\cdot 100 + 20 = 320$ cm.'
            ), undefined, P.units(['length', 'mass', 'time'], false), P.units(['length', 'mass', 'time'], true), P.elapsed(true)),
            L(l('Perimetr va yuza', 'Периметр и площадь', 'Perimeter and area'), l(
              'To‘g‘ri to‘rtburchak perimetri: $(a + b) \\cdot 2$. Yuzi: $a \\cdot b$.\n\n**Misol.** $6$ sm va $4$ sm: perimetri $(6 + 4) \\cdot 2 = 20$ sm, yuzi $6 \\cdot 4 = 24$ sm².',
              'Периметр прямоугольника: $(a + b) \\cdot 2$. Площадь: $a \\cdot b$.\n\n**Пример.** $6$ см и $4$ см: периметр $(6 + 4) \\cdot 2 = 20$ см, площадь $6 \\cdot 4 = 24$ см².',
              'The perimeter of a rectangle is $(a + b) \\cdot 2$ and its area is $a \\cdot b$.\n\n**Example.** $6$ cm by $4$ cm: perimeter $(6 + 4) \\cdot 2 = 20$ cm, area $6 \\cdot 4 = 24$ cm².'
            ), undefined, P.perimeter(20), P.area(12))
          ]
        },
        {
          title: l('Masala va mantiq', 'Задачи и логика', 'Problems and logic'), emoji: '🧩',
          lessons: [
            L(l('Ikki amalli masalalar', 'Задачи в два действия', 'Two-step problems'), l(
              'Avval nimani topish kerakligini aniqlang, keyin unga yetaklaydigan oraliq qadamni bajaring.\n\n**Misol.** $3$ ta non $4$ ming so‘mdan, $20$ ming so‘m berildi. Narxi $3 \\cdot 4 = 12$, qaytim $20 - 12 = 8$ ming so‘m.',
              'Сначала поймите, что нужно найти, потом выполните промежуточный шаг.\n\n**Пример.** $3$ лепёшки по $4$ тыс. сум, дали $20$ тыс. сум. Стоимость $3 \\cdot 4 = 12$, сдача $20 - 12 = 8$ тыс. сум.',
              'First see what must be found, then do the step that leads there.\n\n**Example.** $3$ loaves at $4$ thousand soum, paid with $20$ thousand. Cost $3 \\cdot 4 = 12$, change $20 - 12 = 8$ thousand soum.'
            ), { skill: 'multiply', tables: [3, 4, 6, 7] }, P.storyChange(), P.storyMore(200), P.storyDiv([3, 4, 6, 7, 8])),
            L(l('Jadval o‘qiymiz', 'Читаем таблицу', 'Reading a table'), l(
              'Jadvalda kerakli qatorni toping va sonni o‘qing. «Jami» — hammasini qo‘shamiz, «qancha ko‘p» — kattasidan kichigini ayiramiz.',
              'Найдите в таблице нужную строку и прочитайте число. «Всего» — складываем все, «на сколько больше» — вычитаем меньшее из большего.',
              'Find the row you need and read the number. “Altogether” means add them all; “how many more” means take the smaller from the larger.'
            ), { skill: 'add', max: 100 }, P.readTable, P.evenOdd(1000)),
            L(l('Mantiqiy masalalar', 'Логические задачи', 'Logic puzzles'), l(
              'Ismlarni yoki sonlarni bir qatorga yozib chiqing — javob ko‘pincha rasmdan ko‘rinadi.\n\n**Misol.** Ali Boburdan baland, Bobur Diyordan baland. Yozamiz: Ali, Bobur, Diyor. Eng past — Diyor.',
              'Запишите имена или числа в ряд — ответ часто виден сразу.\n\n**Пример.** Али выше Бобура, Бобур выше Диёра. Пишем: Али, Бобур, Диёр. Самый низкий — Диёр.',
              'Write the names or numbers in a line and the answer often shows itself.\n\n**Example.** Ali is taller than Bobur, Bobur is taller than Diyor. Write: Ali, Bobur, Diyor. Diyor is the shortest.'
            ), undefined, Z.ranking, P.pattern([3, 4, 6, 7, 9, 11], 60), Z.queue)
          ]
        }
      ]
    },
    {
      title: l('4-sinf', '4 класс', 'Grade 4'), grade: 4,
      mocks: [{ title: test(1), n: 20, minutes: 40 }, { title: test(2), n: 25, minutes: 50 }],
      units: [
        {
          title: l('Ko‘p xonali sonlar', 'Многозначные числа', 'Large numbers'), emoji: '🏔️',
          lessons: [
            L(l('Xonalar va yaxlitlash', 'Разряды и округление', 'Place value and rounding'), l(
              'Ko‘p xonali sonni o‘ngdan uchtadan ajratib o‘qiymiz: $385\\,204$ — uch yuz sakson besh ming ikki yuz to‘rt.\n\n**Yaxlitlash.** $385\\,204$ minglargacha: keyingi raqam $2$, demak $385\\,000$.',
              'Многозначное число делим справа по три цифры: $385\\,204$ — триста восемьдесят пять тысяч двести четыре.\n\n**Округление.** $385\\,204$ до тысяч: следующая цифра $2$, значит, $385\\,000$.',
              'Split a large number into threes from the right: $385\\,204$ is three hundred and eighty-five thousand, two hundred and four.\n\n**Rounding.** $385\\,204$ to the nearest thousand: the next digit is $2$, so $385\\,000$.'
            ), { skill: 'numbers', max: 1000 }, P.place(5), P.roundTo(100000), P.compare(100000)),
            L(l('Qo‘shish va ayirish', 'Сложение и вычитание', 'Adding and subtracting'), l(
              'Xonalarni aniq ustma-ust yozing. Natijani teskari amal bilan tekshiring.\n\n**Misol.** $4\\,302 - 1\\,756 = 2\\,546$. Tekshirish: $2\\,546 + 1\\,756 = 4\\,302$.',
              'Пишите разряды точно друг под другом. Проверяйте обратным действием.\n\n**Пример.** $4\\,302 - 1\\,756 = 2\\,546$. Проверка: $2\\,546 + 1\\,756 = 4\\,302$.',
              'Line up the places exactly. Check with the opposite operation.\n\n**Example.** $4\\,302 - 1\\,756 = 2\\,546$. Check: $2\\,546 + 1\\,756 = 4\\,302$.'
            ), { skill: 'subtract', max: 1000 }, P.add(10000, 1000), P.subtract(10000, 1000), P.missing(5000)),
            L(l('Ko‘paytirish va bo‘lish', 'Умножение и деление', 'Multiplying and dividing'), l(
              'Sonni xonalarga ajratib ko‘paytiramiz: $213 \\cdot 4 = 800 + 40 + 12 = 852$.\n\nBo‘lishda ham sonni qulay qismlarga ajratamiz: $852 : 4 = 800 : 4 + 40 : 4 + 12 : 4 = 200 + 10 + 3 = 213$.',
              'Умножаем по разрядам: $213 \\cdot 4 = 800 + 40 + 12 = 852$.\n\nПри делении тоже разбиваем число на удобные части: $852 : 4 = 800 : 4 + 40 : 4 + 12 : 4 = 200 + 10 + 3 = 213$.',
              'Multiply place by place: $213 \\cdot 4 = 800 + 40 + 12 = 852$.\n\nTo divide, split the number into handy parts too: $852 : 4 = 800 : 4 + 40 : 4 + 12 : 4 = 200 + 10 + 3 = 213$.'
            ), { skill: 'multiply', tables: [6, 7, 8, 9, 11, 12] }, P.longOp(900), N.remainder),
            L(l('Amallar tartibi', 'Порядок действий', 'Order of operations'), l(
              'Qavs → ko‘paytirish va bo‘lish → qo‘shish va ayirish.\n\n**Misol.** $(24 - 8) : 4 + 3 \\cdot 5 = 16 : 4 + 15 = 4 + 15 = 19$.',
              'Скобки → умножение и деление → сложение и вычитание.\n\n**Пример.** $(24 - 8) : 4 + 3 \\cdot 5 = 16 : 4 + 15 = 4 + 15 = 19$.',
              'Brackets → multiply and divide → add and subtract.\n\n**Example.** $(24 - 8) : 4 + 3 \\cdot 5 = 16 : 4 + 15 = 4 + 15 = 19$.'
            ), { skill: 'divide', tables: [6, 7, 8, 9, 11, 12] }, P.orderOps([6, 7, 8, 9, 11, 12], true), N.handy)
          ]
        },
        {
          title: l('Kasrlar', 'Дроби', 'Fractions'), emoji: '🍰',
          lessons: [
            L(l('Kasrlarni taqqoslash', 'Сравнение дробей', 'Comparing fractions'), l(
              'Bo‘laklar bir xil bo‘lsa, ko‘pi katta: $\\frac{3}{7} < \\frac{5}{7}$.\n\nOlingan bo‘laklar soni teng bo‘lsa, bo‘lagi yirigi katta: $\\frac{1}{3} > \\frac{1}{6}$.',
              'Если части одинаковые, больше там, где их больше: $\\frac{3}{7} < \\frac{5}{7}$.\n\nЕсли частей поровну, больше там, где они крупнее: $\\frac{1}{3} > \\frac{1}{6}$.',
              'With parts of the same size, more parts is greater: $\\frac{3}{7} < \\frac{5}{7}$.\n\nWith the same number of parts, larger parts win: $\\frac{1}{3} > \\frac{1}{6}$.'
            ), { skill: 'fractions', dens: [3, 4, 5, 6, 8] }, P.compareFractions, P.readFraction),
            L(l('Qo‘shish va ayirish', 'Сложение и вычитание дробей', 'Adding and subtracting fractions'), l(
              'Maxrajlar bir xil bo‘lsa, faqat suratlarni qo‘shamiz yoki ayiramiz.\n\n**Misol.** $\\frac{2}{9} + \\frac{5}{9} = \\frac{7}{9}$, $\\frac{7}{9} - \\frac{3}{9} = \\frac{4}{9}$.',
              'Если знаменатели одинаковые, складываем или вычитаем только числители.\n\n**Пример.** $\\frac{2}{9} + \\frac{5}{9} = \\frac{7}{9}$, $\\frac{7}{9} - \\frac{3}{9} = \\frac{4}{9}$.',
              'When the denominators match, add or subtract only the numerators.\n\n**Example.** $\\frac{2}{9} + \\frac{5}{9} = \\frac{7}{9}$ and $\\frac{7}{9} - \\frac{3}{9} = \\frac{4}{9}$.'
            ), { skill: 'fractions', dens: [4, 5, 6, 8, 10] }, P.addFractions, P.partOf(100))
          ]
        },
        {
          title: l('Masalalar', 'Задачи', 'Word problems'), emoji: '🚲',
          lessons: [
            L(l('Tezlik, vaqt, masofa', 'Скорость, время, расстояние', 'Speed, time, distance'), l(
              'Masofa $=$ tezlik $\\cdot$ vaqt. Tezlik $=$ masofa $:$ vaqt. Vaqt $=$ masofa $:$ tezlik.\n\n**Misol.** Velosipedchi $12$ km/soat tezlik bilan $3$ soatda $12 \\cdot 3 = 36$ km yo‘l bosadi.',
              'Расстояние $=$ скорость $\\cdot$ время. Скорость $=$ расстояние $:$ время. Время $=$ расстояние $:$ скорость.\n\n**Пример.** Велосипедист со скоростью $12$ км/ч за $3$ часа проедет $12 \\cdot 3 = 36$ км.',
              'Distance $=$ speed $\\cdot$ time. Speed $=$ distance $:$ time. Time $=$ distance $:$ speed.\n\n**Example.** A cyclist at $12$ km/h covers $12 \\cdot 3 = 36$ km in $3$ hours.'
            ), { skill: 'multiply', tables: [4, 5, 6, 7, 8, 9, 12] }, S.speed, S.apart),
            L(l('Narx, miqdor, qiymat', 'Цена, количество, стоимость', 'Price, quantity, cost'), l(
              'Qiymat $=$ narx $\\cdot$ miqdor. Qaytim $=$ berilgan pul $-$ qiymat.\n\nMasalani jadvalga yozsangiz, qaysi son nimani bildirishi aniq ko‘rinadi.',
              'Стоимость $=$ цена $\\cdot$ количество. Сдача $=$ деньги $-$ стоимость.\n\nЗапишите задачу в таблицу — станет ясно, что означает каждое число.',
              'Cost $=$ price $\\cdot$ quantity. Change $=$ money given $-$ cost.\n\nWrite the problem in a table and you will see what every number stands for.'
            ), { skill: 'add', max: 1000 }, P.storyChange(), S.bargain, S.savings),
            L(l('Kalendar va vaqt', 'Календарь и время', 'Calendar and time'), l(
              '$1$ hafta $= 7$ kun, $1$ sutka $= 24$ soat, $1$ yil $= 12$ oy.\n\nHafta kunini topish uchun kunlar sonini $7$ ga bo‘lib, qoldiqqa qaraymiz. Dushanbadan $10$ kun keyin: $10 = 7 + 3$, payshanba.',
              '$1$ неделя $= 7$ дней, $1$ сутки $= 24$ часа, $1$ год $= 12$ месяцев.\n\nЧтобы найти день недели, делим число дней на $7$ и смотрим на остаток. Через $10$ дней после понедельника: $10 = 7 + 3$, четверг.',
              '$1$ week $= 7$ days, $1$ day $= 24$ hours, $1$ year $= 12$ months.\n\nTo find a day of the week, divide the days by $7$ and use the remainder. $10$ days after Monday: $10 = 7 + 3$, Thursday.'
            ), undefined, K.calendar, P.elapsed(true), P.units(['time'], true))
          ]
        },
        {
          title: l('Geometriya va mantiq', 'Геометрия и логика', 'Geometry and logic'), emoji: '📐',
          lessons: [
            L(l('Yuza va perimetr masalalari', 'Задачи на площадь и периметр', 'Area and perimeter problems'), l(
              'Kvadrat perimetri $4a$, yuzi $a \\cdot a$. Perimetr ma’lum bo‘lsa, tomon $P : 4$.\n\n**Misol.** $P = 28$ sm. Tomoni $28 : 4 = 7$ sm, yuzi $7 \\cdot 7 = 49$ sm².',
              'Периметр квадрата $4a$, площадь $a \\cdot a$. Если известен периметр, сторона $P : 4$.\n\n**Пример.** $P = 28$ см. Сторона $28 : 4 = 7$ см, площадь $7 \\cdot 7 = 49$ см².',
              'A square has perimeter $4a$ and area $a \\cdot a$. From the perimeter, the side is $P : 4$.\n\n**Example.** $P = 28$ cm. The side is $28 : 4 = 7$ cm and the area $7 \\cdot 7 = 49$ cm².'
            ), undefined, P.area(20), P.perimeter(40), G.squareFrom, K.gridShape),
            L(l('Shakllarni sanaymiz', 'Считаем фигуры', 'Counting shapes'), l(
              'Avval kichik shakllarni, keyin ikkitasidan tuzilganlarni, keyin kattalarini sanang. Shunda birortasi ham qolib ketmaydi.',
              'Сначала считайте маленькие фигуры, потом составленные из двух, потом большие. Тогда ни одна не потеряется.',
              'Count the small shapes first, then those made of two, then the larger ones. That way none is missed.'
            ), undefined, K.triangles, G.countRects),
            L(l('Ma’lumot va mantiq', 'Данные и логика', 'Data and logic'), l(
              'Diagrammada ustun balandligi sonni bildiradi. Avval o‘qdagi bitta bo‘linma nechaga tengligini toping.\n\nQatorlarda sonlar orasidagi farqni yozib chiqing: qoida shunda ko‘rinadi.',
              'На диаграмме высота столбца показывает число. Сначала узнайте, чему равно одно деление.\n\nВ числовых рядах выпишите разности: так видно правило.',
              'On a chart the height of a bar shows the number. First find what one step on the axis is worth.\n\nFor number patterns write down the differences, and the rule will show.'
            ), undefined, P.readTable, K.average, Z.ranking, P.pattern([7, 8, 9, 11, 12, 15, 25], 100))
          ]
        }
      ]
    }
  ]
}
