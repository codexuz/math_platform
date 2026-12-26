/** Tasks for grades 1–4: counting, the four operations, short stories, measures, first shapes and fractions. */
import { apple, C, circle, line, poly, rect, slice, svg, text } from './draw'
import { en, frac, gcd, int, l, LET, numAsk, perLang, ru, same, texAsk, wordAsk, type L, type Maker, type Question } from './kit'

const WORK = l('Hisoblang:', 'Вычислите:', 'Work out:')
const calc = (tex: string): L => l(`${WORK.uz} $${tex}$`, `${WORK.ru} $${tex}$`, `${WORK.en} $${tex}$`)

// ── Numbers ───────────────────────────────────────────────────────────────────────────────────

export const count = (max: number): Maker => (r) => {
  const n = r.int(4, max)
  const cols = 5
  return numAsk(r, {
    ans: n, d: 1, wrong: [n + 1, n - 1, n + 2, n - 2],
    stem: l('Rasmda nechta olma bor?', 'Сколько яблок на рисунке?', 'How many apples are in the picture?'),
    figure: svg(cols * 46 + 8, Math.ceil(n / cols) * 46 + 8, Array.from({ length: n }, (_, i) => apple(27 + (i % cols) * 46, 30 + Math.floor(i / cols) * 46)).join(''), 'apples'),
    sol: n > 5
      ? l(`Har qatorda $5$ tadan. Sanaymiz: jami $${n}$ ta.`, `В ряду по $5$. Считаем: всего $${n}$.`, `There are $5$ in a row. Count them: $${n}$ in all.`)
      : l(`Birma-bir sanaymiz: $${n}$ ta.`, `Считаем по одному: $${n}$.`, `Count one by one: $${n}$.`)
  })
}

export const neighbour = (max: number): Maker => (r) => {
  const n = r.int(3, max - 2)
  const after = r.bool()
  const ans = after ? n + 1 : n - 1
  return numAsk(r, {
    ans, d: 1, wrong: [after ? n - 1 : n + 1, n + 2, n - 2, n],
    stem: after ? l(`$${int(n)}$ sonidan keyin qaysi son keladi?`, `Какое число идёт сразу после $${int(n)}$?`, `Which number comes right after $${int(n)}$?`) : l(`$${int(n)}$ sonidan oldin qaysi son keladi?`, `Какое число стоит прямо перед $${int(n)}$?`, `Which number comes right before $${int(n)}$?`),
    sol: after ? same(`$${int(n)} + 1 = ${int(ans)}$`) : same(`$${int(n)} - 1 = ${int(ans)}$`)
  })
}

export const compare = (max: number): Maker => (r) => {
  const a = r.int(Math.floor(max / 10), max)
  const digits = String(a).split('')
  const turned = Number([...digits].reverse().join(''))
  const b = r.bool() && turned !== a && String(turned).length === digits.length ? turned : r.int(0, 5) === 0 ? a : r.int(Math.floor(max / 10), max)
  const sign = a > b ? '>' : a < b ? '<' : '='
  return texAsk({
    d: 1, right: sign, wrong: ['>', '<', '='].filter(s => s !== sign), count: 3,
    stem: l(`$${int(a)}$ va $${int(b)}$ sonlari orasiga qaysi belgi qo‘yiladi?`, `Какой знак поставить между $${int(a)}$ и $${int(b)}$?`, `Which sign goes between $${int(a)}$ and $${int(b)}$?`),
    sol: a === b ? l('Sonlar bir xil, shuning uchun teng.', 'Числа одинаковые, значит, они равны.', 'The numbers are the same, so they are equal.') : l(`Eng katta xonadan boshlab solishtiramiz: $${int(a)} ${sign} ${int(b)}$.`, `Сравниваем, начиная со старшего разряда: $${int(a)} ${sign} ${int(b)}$.`, `Compare from the largest place: $${int(a)} ${sign} ${int(b)}$.`)
  })
}

const PLACE: L[] = [l('birlar', 'единиц', 'ones'), l('o‘nlar', 'десятков', 'tens'), l('yuzlar', 'сотен', 'hundreds'), l('minglar', 'тысяч', 'thousands'), l('o‘n minglar', 'десятков тысяч', 'ten thousands')]
export const place = (digits: number): Maker => (r) => {
  const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, digits)
  const n = Number(ds.join(''))
  if (r.bool()) {
    const i = r.int(0, digits - 1)
    const p = digits - 1 - i
    return numAsk(r, {
      ans: ds[i]!, d: 1, wrong: ds.filter((_, k) => k !== i), max: 9,
      stem: l(`$${int(n)}$ sonining ${PLACE[p]!.uz} xonasida qaysi raqam turibdi?`, `Какая цифра стоит в разряде ${PLACE[p]!.ru} числа $${int(n)}$?`, `Which digit of $${int(n)}$ is in the ${PLACE[p]!.en} place?`),
      sol: same(`$${int(n)} = ${ds.map((d, k) => int(d * 10 ** (digits - 1 - k))).join(' + ')}$`)
    })
  }
  const parts = ds.map((d, k) => d * 10 ** (digits - 1 - k))
  return numAsk(r, {
    ans: n, d: 1, wrong: [Number([...ds].reverse().join('')), Number([ds[1], ds[0], ...ds.slice(2)].join('')), Number([...ds.slice(0, -2), ds[digits - 1], ds[digits - 2]].join(''))],
    stem: l(`Qaysi son $${parts.map(int).join(' + ')}$ ga teng?`, `Какое число равно $${parts.map(int).join(' + ')}$?`, `Which number equals $${parts.map(int).join(' + ')}$?`),
    sol: same(`$${parts.map(int).join(' + ')} = ${int(n)}$`)
  })
}

export const order = (max: number): Maker => (r): Question => {
  const xs = new Set<number>()
  while (xs.size < 4) xs.add(r.int(Math.floor(max / 10) || 1, max))
  const s = [...xs].sort((a, b) => a - b)
  const show = s.map(n => same(`$${int(n)}$`))
  return {
    type: 'order', difficulty: 2, items: show, answer: { kind: 'order', value: LET.slice(0, 4) },
    stem: l('Sonlarni kichigidan kattasiga qarab joylashtiring.', 'Расставьте числа от меньшего к большему.', 'Put the numbers in order, smallest first.'),
    solution: same(`$${s.map(int).join(' < ')}$`)
  }
}

export const evenOdd = (max: number): Maker => (r): Question => {
  const xs = new Set<number>()
  while (xs.size < 6 || ![...xs].some(n => n % 2) || ![...xs].some(n => n % 2 === 0)) {
    if (xs.size >= 6) xs.clear()
    xs.add(r.int(1, max))
  }
  const list = [...xs]
  const even = r.bool()
  const hits = list.filter(n => (n % 2 === 0) === even)
  return {
    type: 'multi', difficulty: 2, cols: 2, options: list.map(n => `$${n}$`),
    answer: { kind: 'choices', value: hits.map(n => LET[list.indexOf(n)]!) },
    stem: even ? l('Barcha juft sonlarni belgilang.', 'Отметьте все чётные числа.', 'Tick all the even numbers.') : l('Barcha toq sonlarni belgilang.', 'Отметьте все нечётные числа.', 'Tick all the odd numbers.'),
    solution: even
      ? l(`Juft sonlar $0, 2, 4, 6, 8$ bilan tugaydi: ${hits.join(', ')}.`, `Чётные числа оканчиваются на $0, 2, 4, 6, 8$: ${hits.join(', ')}.`, `Even numbers end in $0, 2, 4, 6, 8$: ${hits.join(', ')}.`)
      : l(`Toq sonlar $1, 3, 5, 7, 9$ bilan tugaydi: ${hits.join(', ')}.`, `Нечётные числа оканчиваются на $1, 3, 5, 7, 9$: ${hits.join(', ')}.`, `Odd numbers end in $1, 3, 5, 7, 9$: ${hits.join(', ')}.`)
  }
}

export const pattern = (steps: number[], start: number): Maker => (r) => {
  const d = r.pick(steps)
  const down = r.int(0, 2) === 0
  const a = down ? r.int(5 * d, 5 * d + start) : r.int(1, start)
  const t = Array.from({ length: 5 }, (_, i) => a + (down ? -d : d) * i)
  const gap = r.int(2, 4)
  const ans = t[gap]!
  return numAsk(r, {
    ans, d: 2, wrong: [ans + d, ans - d, ans + 1, ans - 1],
    stem: l(`Qatorda qaysi son tushib qolgan? $${t.map((v, i) => (i === gap ? '?' : v)).join(';\\ ')}$`, `Какое число пропущено в ряду? $${t.map((v, i) => (i === gap ? '?' : v)).join(';\\ ')}$`, `Which number is missing? $${t.map((v, i) => (i === gap ? '?' : v)).join(',\\ ')}$`),
    sol: down
      ? l(`Har bir son oldingisidan $${d}$ ta kam: $${t[gap - 1]} - ${d} = ${ans}$.`, `Каждое число на $${d}$ меньше предыдущего: $${t[gap - 1]} - ${d} = ${ans}$.`, `Each number is $${d}$ less than the one before: $${t[gap - 1]} - ${d} = ${ans}$.`)
      : l(`Har bir son oldingisidan $${d}$ ta ko‘p: $${t[gap - 1]} + ${d} = ${ans}$.`, `Каждое число на $${d}$ больше предыдущего: $${t[gap - 1]} + ${d} = ${ans}$.`, `Each number is $${d}$ more than the one before: $${t[gap - 1]} + ${d} = ${ans}$.`)
  })
}

export const roundTo = (max: number): Maker => (r) => {
  const p = max >= 10000 ? r.pick([100, 1000]) : max >= 1000 ? r.pick([10, 100]) : 10
  let n: number
  do n = r.int(p + 5, max - 1); while (n % p === 0)
  const ans = Math.round(n / p) * p
  const other = ans > n ? ans - p : ans + p
  const name = p === 10 ? l('o‘nliklargacha', 'десятков', 'nearest ten') : p === 100 ? l('yuzliklargacha', 'сотен', 'nearest hundred') : l('mingliklargacha', 'тысяч', 'nearest thousand')
  const next = Math.floor((n % p) / (p / 10))
  return numAsk(r, {
    ans, wrong: [other, ans + p, ans - p, ans + p * 10], spread: [2 * p, 3 * p, -2 * p, 4 * p],
    stem: l(`$${int(n)}$ sonini ${name.uz} yaxlitlang.`, `Округлите $${int(n)}$ до ${name.ru}.`, `Round $${int(n)}$ to the ${name.en}.`),
    sol: next >= 5
      ? l(`Keyingi raqam $${next}$, u $5$ dan kichik emas, yuqoriga yaxlitlaymiz: $${int(ans)}$.`, `Следующая цифра $${next}$, она не меньше $5$, округляем вверх: $${int(ans)}$.`, `The next digit is $${next}$, which is $5$ or more, so round up: $${int(ans)}$.`)
      : l(`Keyingi raqam $${next}$, u $5$ dan kichik, pastga yaxlitlaymiz: $${int(ans)}$.`, `Следующая цифра $${next}$, она меньше $5$, округляем вниз: $${int(ans)}$.`, `The next digit is $${next}$, which is less than $5$, so round down: $${int(ans)}$.`)
  })
}

// ── The four operations ───────────────────────────────────────────────────────────────────────

export const add = (max: number, min = 1): Maker => (r) => {
  const ans = r.int(Math.max(min * 2, Math.ceil(max * 0.4)), max)
  const a = r.int(min, ans - min)
  const b = ans - a
  return numAsk(r, { ans, d: 1, wrong: [ans + 1, ans - 1, ans + 10, ans - 10, Math.abs(a - b)], stem: calc(`${int(a)} + ${int(b)}`), sol: same(`$${int(a)} + ${int(b)} = ${int(ans)}$`) })
}
export const subtract = (max: number, min = 1): Maker => (r) => {
  const a = r.int(Math.max(min * 2 + 1, Math.ceil(max * 0.4)), max)
  const b = r.int(min, a - 1)
  const ans = a - b
  return numAsk(r, {
    ans, d: 1, wrong: [ans + 1, ans - 1, ans + 10, ans - 10, a + b], stem: calc(`${int(a)} - ${int(b)}`),
    sol: l(`$${int(a)} - ${int(b)} = ${int(ans)}$. Tekshiramiz: $${int(ans)} + ${int(b)} = ${int(a)}$.`, `$${int(a)} - ${int(b)} = ${int(ans)}$. Проверка: $${int(ans)} + ${int(b)} = ${int(a)}$.`, `$${int(a)} - ${int(b)} = ${int(ans)}$. Check: $${int(ans)} + ${int(b)} = ${int(a)}$.`)
  })
}
export const multiply = (tables: number[], to = 10): Maker => (r) => {
  const a = r.pick(tables)
  const b = r.int(2, to)
  const swap = r.bool()
  const ans = a * b
  return numAsk(r, { ans, d: 1, wrong: [a * (b + 1), a * (b - 1), (a + 1) * b, a + b], stem: calc(swap ? `${int(b)} \\cdot ${int(a)}` : `${int(a)} \\cdot ${int(b)}`), sol: same(swap ? `$${int(b)} \\cdot ${int(a)} = ${int(ans)}$` : `$${int(a)} \\cdot ${int(b)} = ${int(ans)}$`) })
}
export const divide = (tables: number[], to = 10): Maker => (r) => {
  const a = r.pick(tables)
  const ans = r.int(2, to)
  const n = a * ans
  return numAsk(r, {
    ans, d: 1, wrong: [ans + 1, ans - 1, ans + 2, a], stem: calc(`${int(n)} : ${int(a)}`),
    sol: l(`$${int(n)} : ${int(a)} = ${int(ans)}$, chunki $${int(ans)} \\cdot ${int(a)} = ${int(n)}$.`, `$${int(n)} : ${int(a)} = ${int(ans)}$, потому что $${int(ans)} \\cdot ${int(a)} = ${int(n)}$.`, `$${int(n)} : ${int(a)} = ${int(ans)}$, because $${int(ans)} \\cdot ${int(a)} = ${int(n)}$.`)
  })
}
/** Multiplying or dividing a larger number by one digit. */
export const longOp = (max: number): Maker => (r) => {
  const k = r.int(3, 9)
  const q = r.int(Math.ceil(max / 40), Math.floor(max / k))
  const n = q * k
  return r.bool()
    ? numAsk(r, { ans: n, wrong: [n + k, n - k, n + 10, n - 10, n + 100], stem: calc(`${int(q)} \\cdot ${k}`), sol: same(`$${int(q)} \\cdot ${k} = ${int(Math.floor(q / 10) * 10 * k)} + ${(q % 10) * k} = ${int(n)}$`) })
    : numAsk(r, { ans: q, wrong: [q + 1, q - 1, q + 10, q - 10], stem: calc(`${int(n)} : ${k}`), sol: l(`$${int(n)} : ${k} = ${int(q)}$. Tekshiramiz: $${int(q)} \\cdot ${k} = ${int(n)}$.`, `$${int(n)} : ${k} = ${int(q)}$. Проверка: $${int(q)} \\cdot ${k} = ${int(n)}$.`, `$${int(n)} : ${k} = ${int(q)}$. Check: $${int(q)} \\cdot ${k} = ${int(n)}$.`) })
}

export const missing = (max: number): Maker => (r) => {
  const b = r.int(Math.ceil(max / 2), max)
  const a = r.int(1, b - 1)
  const x = b - a
  const plus = r.bool()
  return numAsk(r, {
    ans: x, wrong: [a + b, x + 1, x - 1, x + 10],
    stem: plus ? l(`Bo‘sh katakdagi sonni toping: $${a} + \\square = ${b}$`, `Найдите число в квадрате: $${a} + \\square = ${b}$`, `Find the missing number: $${a} + \\square = ${b}$`) : l(`Bo‘sh katakdagi sonni toping: $${b} - \\square = ${a}$`, `Найдите число в квадрате: $${b} - \\square = ${a}$`, `Find the missing number: $${b} - \\square = ${a}$`),
    sol: same(`$${b} - ${a} = ${x}$`)
  })
}

export const orderOps = (tables: number[], brackets: boolean): Maker => (r) => {
  const a = r.pick(tables)
  const b = r.int(2, 9)
  const c = r.int(2, 9)
  const kind = r.int(0, brackets ? 3 : 1)
  if (kind === 0) {
    const n = r.int(5, 40)
    const ans = n + a * b
    return numAsk(r, { ans, wrong: [(n + a) * b, n + a + b], stem: calc(`${n} + ${a} \\cdot ${b}`), sol: l(`Avval ko‘paytirish: $${a} \\cdot ${b} = ${a * b}$, keyin $${n} + ${a * b} = ${ans}$.`, `Сначала умножение: $${a} \\cdot ${b} = ${a * b}$, потом $${n} + ${a * b} = ${ans}$.`, `Multiply first: $${a} \\cdot ${b} = ${a * b}$, then $${n} + ${a * b} = ${ans}$.`) })
  }
  if (kind === 1) {
    const n = a * b + r.int(3, 30)
    const ans = n - a * b
    return numAsk(r, { ans, wrong: [(n - a) * b, n - a - b], stem: calc(`${n} - ${a} \\cdot ${b}`), sol: l(`Avval ko‘paytirish: $${a} \\cdot ${b} = ${a * b}$, keyin $${n} - ${a * b} = ${ans}$.`, `Сначала умножение: $${a} \\cdot ${b} = ${a * b}$, потом $${n} - ${a * b} = ${ans}$.`, `Multiply first: $${a} \\cdot ${b} = ${a * b}$, then $${n} - ${a * b} = ${ans}$.`) })
  }
  if (kind === 2) {
    const ans = a * (b + c)
    return numAsk(r, { ans, d: 3, wrong: [a * b + c, a + b + c], stem: calc(`${a} \\cdot (${b} + ${c})`), sol: l(`Avval qavs: $${b} + ${c} = ${b + c}$, keyin $${a} \\cdot ${b + c} = ${ans}$.`, `Сначала скобки: $${b} + ${c} = ${b + c}$, потом $${a} \\cdot ${b + c} = ${ans}$.`, `Brackets first: $${b} + ${c} = ${b + c}$, then $${a} \\cdot ${b + c} = ${ans}$.`) })
  }
  const s = a * b
  const n = r.int(1, s - 1)
  return numAsk(r, { ans: b, d: 3, wrong: [n + Math.floor((s - n) / a), s], stem: calc(`(${n} + ${s - n}) : ${a}`), sol: l(`Avval qavs: $${n} + ${s - n} = ${s}$, keyin $${s} : ${a} = ${b}$.`, `Сначала скобки: $${n} + ${s - n} = ${s}$, потом $${s} : ${a} = ${b}$.`, `Brackets first: $${n} + ${s - n} = ${s}$, then $${s} : ${a} = ${b}$.`) })
}

// ── Stories ───────────────────────────────────────────────────────────────────────────────────

export const storyAdd = (max: number): Maker => (r) => {
  const ans = r.int(Math.ceil(max * 0.5), max)
  const a = r.int(2, ans - 2)
  const b = ans - a
  const stem = r.pick([
    l(`Alida $${a}$ ta stiker bor edi. Unga yana $${b}$ ta sovg‘a qilishdi. Endi Alida nechta stiker bor?`, `У Али было $${a}$ ${ru(a, 'наклейка', 'наклейки', 'наклеек')}. Ему подарили ещё $${b}$. Сколько наклеек у него теперь?`, `Ali had $${a}$ ${en(a, 'sticker')}. He was given $${b}$ more. How many stickers does he have now?`),
    l(`Tokchada $${a}$ ta kitob, stolda $${b}$ ta kitob bor. Hammasi bo‘lib nechta kitob?`, `На полке $${a}$ ${ru(a, 'книга', 'книги', 'книг')}, на столе $${b}$. Сколько книг всего?`, `There are $${a}$ ${en(a, 'book')} on the shelf and $${b}$ on the table. How many books are there altogether?`),
    l(`Poyezdda $${a}$ ta yo‘lovchi bor edi. Bekatda yana $${b}$ kishi o‘tirdi. Endi poyezdda nechta yo‘lovchi bor?`, `В поезде ехало $${a}$ ${ru(a, 'пассажир', 'пассажира', 'пассажиров')}. На остановке вошло ещё $${b}$. Сколько пассажиров стало в поезде?`, `A train had $${a}$ ${en(a, 'passenger')}. At the stop $${b}$ more got on. How many passengers are on the train now?`),
    l(`Madina ertalab $${a}$ ta, kechqurun $${b}$ ta masala yechdi. U jami nechta masala yechgan?`, `Мадина решила утром $${a}$ ${ru(a, 'задачу', 'задачи', 'задач')}, а вечером $${b}$. Сколько задач она решила всего?`, `Madina solved $${a}$ ${en(a, 'problem')} in the morning and $${b}$ in the evening. How many did she solve in all?`)
  ])
  return numAsk(r, { ans, wrong: [Math.abs(a - b), ans + 1, ans - 1, ans + 10], stem, sol: same(`$${a} + ${b} = ${ans}$`) })
}
export const storySub = (max: number): Maker => (r) => {
  const a = r.int(Math.ceil(max * 0.5), max)
  const b = r.int(2, a - 2)
  const ans = a - b
  const stem = r.pick([
    l(`Savatda $${a}$ ta olma bor edi. $${b}$ tasini yeyishdi. Nechta olma qoldi?`, `В корзине было $${a}$ ${ru(a, 'яблоко', 'яблока', 'яблок')}. $${b}$ съели. Сколько яблок осталось?`, `There were $${a}$ apples in a basket. $${b}$ were eaten. How many are left?`),
    l(`Bobur $${a}$ sahifali kitobning $${b}$ sahifasini o‘qidi. Yana necha sahifa qoldi?`, `В книге $${a}$ ${ru(a, 'страница', 'страницы', 'страниц')}. Бобур прочитал $${b}$. Сколько страниц ему осталось?`, `Bobur has read $${b}$ pages of a book that has $${a}$ pages. How many pages are left?`),
    l(`Festivalda $${a}$ ta bola qatnashdi, ulardan $${b}$ tasi qiz bola. Nechta o‘g‘il bola qatnashdi?`, `На фестиваль пришло детей: $${a}$, из них девочек: $${b}$. Сколько пришло мальчиков?`, `$${a}$ children came to a festival and $${b}$ of them were girls. How many boys came?`),
    l(`Nilufar $${a}$ sm lentadan $${b}$ sm qirqib oldi. Necha santimetr lenta qoldi?`, `От ленты длиной $${a}$ см отрезали $${b}$ см. Сколько сантиметров осталось?`, `Nilufar cut $${b}$ cm off a ribbon $${a}$ cm long. How many centimetres are left?`)
  ])
  return numAsk(r, { ans, wrong: [a + b, ans + 1, ans - 1, ans + 10], stem, sol: same(`$${a} - ${b} = ${ans}$`) })
}
/** "Jasur has 5 more than …": two steps. */
export const storyMore = (max: number): Maker => (r) => {
  const a = r.int(3, Math.floor(max / 3))
  const d = r.int(2, Math.floor(max / 4))
  const b = a + d
  const ans = a + b
  return numAsk(r, {
    ans, d: 3, wrong: [b, a + d + d, 2 * a - d],
    stem: l(`Kamolada $${a}$ ta qalam bor, Jasurda esa undan $${d}$ ta ko‘p. Ikkalasida jami nechta qalam bor?`, `У Камолы $${a}$ ${ru(a, 'карандаш', 'карандаша', 'карандашей')}, а у Жасура на $${d}$ больше. Сколько карандашей у них вместе?`, `Kamola has $${a}$ pencils and Jasur has $${d}$ more than she does. How many pencils do they have together?`),
    sol: l(`Jasurda: $${a} + ${d} = ${b}$. Jami: $${a} + ${b} = ${ans}$.`, `У Жасура: $${a} + ${d} = ${b}$. Вместе: $${a} + ${b} = ${ans}$.`, `Jasur has $${a} + ${d} = ${b}$. Together: $${a} + ${b} = ${ans}$.`)
  })
}
export const storyMul = (tables: number[], to = 9): Maker => (r) => {
  const a = r.int(3, to)
  const b = r.pick(tables)
  const ans = a * b
  const stem = r.pick([
    l(`Har bir qutida $${b}$ ta tuxum bor. $${a}$ ta qutida nechta tuxum bor?`, `В каждой коробке $${b}$ ${ru(b, 'яйцо', 'яйца', 'яиц')}. Сколько яиц в $${a}$ коробках?`, `Each box holds $${b}$ eggs. How many eggs are in $${a}$ boxes?`),
    l(`Bog‘da $${a}$ qator daraxt bor, har qatorda $${b}$ tadan. Bog‘da nechta daraxt bor?`, `В саду $${a}$ ${ru(a, 'ряд', 'ряда', 'рядов')} деревьев, по $${b}$ в каждом. Сколько деревьев в саду?`, `An orchard has $${a}$ rows with $${b}$ trees in each. How many trees are there?`),
    l(`Bitta daftar $${b}$ ming so‘m turadi. $${a}$ ta daftar necha ming so‘m turadi?`, `Одна тетрадь стоит $${b}$ тыс. сум. Сколько тысяч сум стоят $${a}$ ${ru(a, 'тетрадь', 'тетради', 'тетрадей')}?`, `One notebook costs $${b}$ thousand soum. How many thousand soum do $${a}$ notebooks cost?`)
  ])
  return numAsk(r, { ans, wrong: [a + b, ans + b, ans - b, ans + 1], stem, sol: same(`$${b} \\cdot ${a} = ${ans}$`) })
}
export const storyDiv = (tables: number[], to = 9): Maker => (r) => {
  const b = r.pick(tables)
  const ans = r.int(3, to)
  const n = b * ans
  const stem = r.pick([
    l(`$${n}$ ta konfet $${b}$ ta bolaga teng bo‘lib berildi. Har biriga nechtadan tegdi?`, `$${n}$ ${ru(n, 'конфету', 'конфеты', 'конфет')} разделили поровну между $${b}$ детьми. Сколько получил каждый?`, `$${n}$ sweets were shared equally among $${b}$ children. How many did each get?`),
    l(`$${n}$ ta gul $${b}$ tadan guldasta qilindi. Nechta guldasta chiqdi?`, `Из $${n}$ ${ru(n, 'цветка', 'цветков', 'цветков')} сделали букеты по $${b}$. Сколько получилось букетов?`, `$${n}$ flowers were made into bunches of $${b}$. How many bunches are there?`),
    l(`$${n}$ o‘quvchi $${b}$ ta qatorga teng bo‘lib saf tortdi. Har qatorda nechta o‘quvchi bor?`, `$${n}$ ${ru(n, 'ученик построился', 'ученика построились', 'учеников построились')} в $${b}$ ${ru(b, 'равный ряд', 'равных ряда', 'равных рядов')}. Сколько учеников в каждом ряду?`, `$${n}$ pupils stand in $${b}$ equal rows. How many are in each row?`)
  ])
  return numAsk(r, { ans, wrong: [n - b, ans + 1, ans - 1, ans + 2], stem, sol: l(`$${n} : ${b} = ${ans}$`, `$${n} : ${b} = ${ans}$`, `$${n} : ${b} = ${ans}$`) })
}
export const storyChange = (): Maker => (r) => {
  const n = r.int(2, 6)
  const p = r.int(2, 9)
  const pay = r.pick([20, 50, 100].filter(v => v > n * p))
  const ans = pay - n * p
  return numAsk(r, {
    ans, d: 3, wrong: [n * p, pay - p, pay - n - p], unit: l('ming so‘m', 'тыс. сум', 'thousand soum'),
    stem: l(`Muzqaymoq $${p}$ ming so‘m turadi. Sardor $${n}$ ta oldi va $${pay}$ ming so‘m berdi. Unga necha ming so‘m qaytim berishadi?`, `Мороженое стоит $${p}$ тыс. сум. Сардор купил $${n}$ и дал $${pay}$ тыс. сум. Сколько тысяч сум сдачи он получит?`, `An ice cream costs $${p}$ thousand soum. Sardor buys $${n}$ and pays with $${pay}$ thousand soum. How much change does he get?`),
    sol: l(`Narxi: $${n} \\cdot ${p} = ${n * p}$. Qaytim: $${pay} - ${n * p} = ${ans}$.`, `Стоимость: $${n} \\cdot ${p} = ${n * p}$. Сдача: $${pay} - ${n * p} = ${ans}$.`, `Cost: $${n} \\cdot ${p} = ${n * p}$. Change: $${pay} - ${n * p} = ${ans}$.`)
  })
}

// ── Measures, time and shapes ─────────────────────────────────────────────────────────────────

type Unit = { from: L, to: L, k: number }
const U: Record<'length' | 'mass' | 'time' | 'volume', Unit[]> = {
  length: [
    { from: l('dm', 'дм', 'dm'), to: l('sm', 'см', 'cm'), k: 10 }, { from: l('m', 'м', 'm'), to: l('sm', 'см', 'cm'), k: 100 },
    { from: l('sm', 'см', 'cm'), to: l('mm', 'мм', 'mm'), k: 10 }, { from: l('km', 'км', 'km'), to: l('m', 'м', 'm'), k: 1000 }
  ],
  mass: [{ from: l('kg', 'кг', 'kg'), to: l('g', 'г', 'g'), k: 1000 }, { from: l('t', 'т', 't'), to: l('kg', 'кг', 'kg'), k: 1000 }],
  time: [{ from: l('soat', 'ч', 'h'), to: l('daqiqa', 'мин', 'min'), k: 60 }, { from: l('daqiqa', 'мин', 'min'), to: l('soniya', 'с', 's'), k: 60 }],
  volume: [{ from: l('l', 'л', 'l'), to: l('ml', 'мл', 'ml'), k: 1000 }]
}
export const units = (kinds: (keyof typeof U)[], mixed: boolean): Maker => (r) => {
  const u = r.pick(U[r.pick(kinds)])
  const a = r.int(2, 9)
  if (!mixed) {
    const back = r.bool()
    const ans = back ? a : a * u.k
    const [f, t] = back ? [u.to, u.from] : [u.from, u.to]
    const n = back ? a * u.k : a
    return numAsk(r, {
      ans, unit: t, wrong: back ? [a * 10, a + 1, a - 1, a + 10] : [a * 10, a * 100, a * 1000, a * 60].filter(v => v !== ans),
      stem: perLang(lg => `$${int(n)}$ ${f[lg]} = ? ${t[lg]}`),
      sol: back ? perLang(lg => `$1$ ${u.from[lg]} = $${int(u.k)}$ ${u.to[lg]}: $${int(n)} : ${int(u.k)} = ${a}$.`) : perLang(lg => `$1$ ${u.from[lg]} = $${int(u.k)}$ ${u.to[lg]}: $${a} \\cdot ${int(u.k)} = ${int(ans)}$.`)
    })
  }
  const b = r.int(1, u.k === 10 ? 9 : u.k === 60 ? 59 : u.k / 10 - 1) * (u.k >= 1000 ? 10 : 1)
  const ans = a * u.k + b
  return numAsk(r, {
    ans, unit: u.to, wrong: [a * 10 + b, a * 100 + b, a * u.k, a + b, Number(`${a}${b}`)],
    stem: perLang(lg => `$${a}$ ${u.from[lg]} $${b}$ ${u.to[lg]} = ? ${u.to[lg]}`),
    sol: perLang(lg => `$1$ ${u.from[lg]} = $${int(u.k)}$ ${u.to[lg]}: $${a} \\cdot ${int(u.k)} + ${b} = ${int(ans)}$.`)
  })
}

const hhmm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
export function clockFace(h: number, m: number) {
  const [cx, cy, R] = [110, 110, 96]
  const ha = (((h % 12) + m / 60) * Math.PI) / 6
  const ma = (m * Math.PI) / 30
  return svg(220, 220, circle(cx, cy, R, { fill: '#fffbeb', stroke: C.yellowLine, sw: 4 })
    + Array.from({ length: 12 }, (_, i) => {
      const t = (i * Math.PI) / 6
      return text(cx + Math.sin(t) * 78, cy - Math.cos(t) * 78, i || 12, { size: 16, weight: 600 })
    }).join('')
    + line(cx, cy, cx + Math.sin(ha) * 42, cy - Math.cos(ha) * 42, { sw: 6, stroke: C.ink })
    + line(cx, cy, cx + Math.sin(ma) * 64, cy - Math.cos(ma) * 64, { sw: 4, stroke: C.blueLine })
    + circle(cx, cy, 5, { fill: C.ink, stroke: C.ink }), 'clock')
}
export const readClock = (minutes: number[]): Maker => (r) => {
  const h = r.int(1, 12)
  const m = r.pick(minutes)
  const t = (a: number, b: number) => same(`${((a + 11) % 12) + 1}:${String((b + 60) % 60).padStart(2, '0')}`)
  const swapped = m % 5 === 0 && m > 0 ? t(m / 5, (h % 12) * 5) : t(h + 2, m)
  return wordAsk({
    d: 1, cols: 2, right: t(h, m), wrong: [t(h + 1, m), swapped, t(h, m + 30), t(h - 1, m), t(h, m + 15), t(h + 3, m)], figure: clockFace(h, m),
    stem: l('Soat nechani ko‘rsatmoqda?', 'Сколько времени показывают часы?', 'What time does the clock show?'),
    sol: l(`Kalta mil soatni, uzun mil daqiqani ko‘rsatadi: ${t(h, m).uz}.`, `Короткая стрелка показывает часы, длинная — минуты: ${t(h, m).ru}.`, `The short hand shows the hour and the long hand the minutes: ${t(h, m).en}.`)
  })
}
export const elapsed = (hard: boolean): Maker => (r) => {
  const from = r.int(8, 15) * 60 + r.pick([0, 10, 15, 20, 30, 40, 45, 50])
  const len = hard ? r.pick([45, 50, 55, 70, 75, 80, 95, 100, 110]) : r.pick([20, 30, 40, 60])
  const to = from + len
  if (r.bool()) {
    const wrong = [to + 10, to - 10, to + 60, to - 60, to + 5].map(hhmm)
    return wordAsk({
      cols: 2, right: hhmm(to), wrong,
      stem: l(`Film soat ${hhmm(from)} da boshlandi va $${len}$ daqiqa davom etdi. U soat nechada tugadi?`, `Фильм начался в ${hhmm(from)} и длился $${len}$ минут. Во сколько он закончился?`, `A film started at ${hhmm(from)} and lasted $${len}$ minutes. When did it end?`),
      sol: l(`${hhmm(from)} ga $${len}$ daqiqa qo‘shamiz: ${hhmm(to)}.`, `К ${hhmm(from)} прибавляем $${len}$ минут: ${hhmm(to)}.`, `Add $${len}$ minutes to ${hhmm(from)}: ${hhmm(to)}.`)
    })
  }
  return numAsk(r, {
    ans: len, unit: l('daqiqa', 'мин', 'min'), wrong: [len + 10, len - 10, len + 40, len + 60], spread: [5, -5, 15, 20],
    stem: l(`Mashg‘ulot soat ${hhmm(from)} da boshlanib, ${hhmm(to)} da tugadi. U necha daqiqa davom etgan?`, `Занятие началось в ${hhmm(from)} и закончилось в ${hhmm(to)}. Сколько минут оно длилось?`, `A class began at ${hhmm(from)} and ended at ${hhmm(to)}. How many minutes did it last?`),
    sol: l(`${hhmm(from)} dan ${hhmm(to)} gacha $${len}$ daqiqa.`, `От ${hhmm(from)} до ${hhmm(to)} — $${len}$ минут.`, `From ${hhmm(from)} to ${hhmm(to)} is $${len}$ minutes.`)
  })
}

const SHAPES: { name: L, sides: number }[] = [
  { name: l('uchburchak', 'треугольник', 'triangle'), sides: 3 }, { name: l('to‘rtburchak', 'четырёхугольник', 'quadrilateral'), sides: 4 },
  { name: l('beshburchak', 'пятиугольник', 'pentagon'), sides: 5 }, { name: l('oltiburchak', 'шестиугольник', 'hexagon'), sides: 6 }, { name: l('sakkizburchak', 'восьмиугольник', 'octagon'), sides: 8 }
]
export const nameShape: Maker = (r) => {
  const s = r.pick(SHAPES)
  const turn = r.int(0, 11) * 0.1
  const pts = Array.from({ length: s.sides }, (_, i): [number, number] => [100 + Math.sin(turn + (i * 2 * Math.PI) / s.sides) * 78, 100 - Math.cos(turn + (i * 2 * Math.PI) / s.sides) * 78])
  const fill = r.pick([[C.blue, C.blueLine], [C.green, C.greenLine], [C.yellow, C.yellowLine], [C.violet, C.violetLine], [C.coral, C.coralLine]])
  return wordAsk({
    d: 1, cols: 2, right: s.name, wrong: r.shuffle(SHAPES.filter(o => o !== s).map(o => o.name)), figure: svg(200, 200, poly(pts, { fill: fill[0], stroke: fill[1], sw: 3 }), 'shape'),
    stem: l('Bu shakl qanday ataladi?', 'Как называется эта фигура?', 'What is this shape called?'),
    sol: l(`Tomonlarini sanaymiz: $${s.sides}$ ta. Bu ${s.name.uz}.`, `Считаем стороны: $${s.sides}$. Это ${s.name.ru}.`, `Count the sides: $${s.sides}$. It is ${/^[ao]/.test(s.name.en) ? 'an' : 'a'} ${s.name.en}.`)
  })
}
export const sidesOf = (): Maker => (r) => {
  const [a, b] = r.shuffle(SHAPES).slice(0, 2) as [typeof SHAPES[number], typeof SHAPES[number]]
  const n = r.int(2, 3)
  const ans = n * a.sides + b.sides
  return numAsk(r, {
    ans, d: 3, wrong: [a.sides + b.sides, ans + 1, ans - 1, ans + a.sides],
    stem: l(`$${n}$ ta ${a.name.uz} va $1$ ta ${b.name.uz}ning jami nechta tomoni bor?`, `Сколько всего сторон у $${n}$ ${a.name.ru}ов и $1$ ${b.name.ru}а?`, `How many sides do $${n}$ ${a.name.en}s and $1$ ${b.name.en} have altogether?`),
    sol: same(`$${n} \\cdot ${a.sides} + ${b.sides} = ${ans}$`)
  })
}

export const perimeter = (max: number): Maker => (r) => {
  const sq = r.int(0, 2) === 0
  const a = r.int(4, max)
  const b = sq ? a : r.int(2, Math.max(3, a - 1))
  const ans = 2 * (a + b)
  const k = 200 / a
  const h = Math.max(46, b * k)
  const cm = l('sm', 'см', 'cm')
  return numAsk(r, {
    ans, unit: cm, wrong: [a * b, a + b, ans + 2, ans - 2],
    stem: sq ? l(`Tomoni $${a}$ sm bo‘lgan kvadratning perimetrini toping.`, `Найдите периметр квадрата со стороной $${a}$ см.`, `Find the perimeter of a square with side $${a}$ cm.`) : l('To‘g‘ri to‘rtburchakning perimetrini toping.', 'Найдите периметр прямоугольника.', 'Find the perimeter of the rectangle.'),
    figure: perLang(lg => svg(290, h + 50, rect(20, 14, 200, h, { fill: C.blue, stroke: C.blueLine }) + text(120, h + 34, `${a} ${cm[lg]}`, { weight: 600 }) + text(254, 14 + h / 2, `${b} ${cm[lg]}`, { weight: 600 }), 'rectangle')),
    sol: sq ? perLang(lg => `$4 \\cdot ${a} = ${ans}$ ${cm[lg]}.`) : perLang(lg => `$2 \\cdot (${a} + ${b}) = ${ans}$ ${cm[lg]}.`)
  })
}
export const area = (max: number): Maker => (r) => {
  const a = r.int(4, max)
  const b = r.int(2, Math.max(3, a - 1))
  const ans = a * b
  const k = 210 / a
  const cells = a <= 9
  const sq = l('sm²', 'см²', 'cm²')
  const cm = l('sm', 'см', 'cm')
  return numAsk(r, {
    ans, unit: sq, wrong: [2 * (a + b), a + b, ans + a, ans - b],
    stem: l('To‘g‘ri to‘rtburchakning yuzini toping.', 'Найдите площадь прямоугольника.', 'Find the area of the rectangle.'),
    figure: perLang(lg => svg(300, Math.max(b * k, 40) + 46, rect(16, 12, 210, Math.max(b * k, 40), { fill: C.green, stroke: C.greenLine })
    + (cells ? Array.from({ length: a - 1 }, (_, i) => line(16 + (i + 1) * k, 12, 16 + (i + 1) * k, 12 + b * k, { stroke: C.greenLine, sw: 1 })).join('') + Array.from({ length: b - 1 }, (_, i) => line(16, 12 + (i + 1) * k, 226, 12 + (i + 1) * k, { stroke: C.greenLine, sw: 1 })).join('') : '')
    + text(121, Math.max(b * k, 40) + 30, `${a} ${cm[lg]}`, { weight: 600 }) + text(262, 12 + Math.max(b * k, 40) / 2, `${b} ${cm[lg]}`, { weight: 600 }), 'rectangle')),
    sol: perLang(lg => `$${a} \\cdot ${b} = ${ans}$ ${sq[lg]}.`)
  })
}

// ── First fractions ───────────────────────────────────────────────────────────────────────────

export function pie(a: number, b: number, fill = '#fbbf24') {
  return svg(200, 200, Array.from({ length: b }, (_, i) => slice(100, 100, 86, i / b, (i + 1) / b, { fill: i < a ? fill : 'white', stroke: '#b45309', sw: 2.5 })).join(''), 'fraction')
}
export const readFraction: Maker = (r) => {
  const b = r.int(3, 10)
  const a = r.int(1, b - 1)
  const free = r.int(0, 2) === 0
  const n = free ? b - a : a
  return texAsk({
    d: 1, right: frac(n, b), wrong: [frac(b - n, b), frac(n, b + n), frac(n, b + 1), frac(n + 1, b), frac(b, n + b + 1)].filter(f => f !== frac(n, b)), figure: pie(a, b),
    stem: free ? l('Doiraning qancha qismi bo‘yalmagan?', 'Какая часть круга не закрашена?', 'What fraction of the circle is not shaded?') : l('Doiraning qancha qismi bo‘yalgan?', 'Какая часть круга закрашена?', 'What fraction of the circle is shaded?'),
    sol: l(`Doira $${b}$ ta teng bo‘lakka bo‘lingan, ulardan $${n}$ tasi: $${frac(n, b)}$.`, `Круг разделён на $${b}$ равных частей, взято $${n}$: $${frac(n, b)}$.`, `The circle is cut into $${b}$ equal parts and $${n}$ of them count: $${frac(n, b)}$.`)
  })
}
export const compareFractions: Maker = (r) => {
  const sameDen = r.bool()
  const n = r.int(3, 9)
  const [x, y] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2) as [number, number]
  const [p, q]: [[number, number], [number, number]] = sameDen ? [[x, n + 6], [y, n + 6]] : [[1, x + 1], [1, y + 1]]
  const sign = p[0] * q[1] > q[0] * p[1] ? '>' : '<'
  return texAsk({
    right: sign, wrong: ['>', '<', '='].filter(s => s !== sign), count: 3,
    stem: l(`Qaysi belgi to‘g‘ri? $${frac(...p)} \\ \\square\\ ${frac(...q)}$`, `Какой знак верный? $${frac(...p)} \\ \\square\\ ${frac(...q)}$`, `Which sign is right? $${frac(...p)} \\ \\square\\ ${frac(...q)}$`),
    sol: sameDen
      ? l(`Maxrajlar teng, surati kattasi katta: $${frac(...p)} ${sign} ${frac(...q)}$.`, `Знаменатели равны, больше та дробь, у которой больше числитель: $${frac(...p)} ${sign} ${frac(...q)}$.`, `The denominators are the same, so the larger numerator wins: $${frac(...p)} ${sign} ${frac(...q)}$.`)
      : l(`Suratlar teng, maxraji kichigi katta: $${frac(...p)} ${sign} ${frac(...q)}$.`, `Числители равны, больше та дробь, у которой меньше знаменатель: $${frac(...p)} ${sign} ${frac(...q)}$.`, `The numerators are the same, so the smaller denominator wins: $${frac(...p)} ${sign} ${frac(...q)}$.`)
  })
}
export const addFractions: Maker = (r) => {
  const b = r.int(5, 12)
  const x = r.int(1, b - 3)
  const y = r.int(1, b - 1 - x)
  const minus = r.bool()
  const [p, q] = minus ? [x + y, y] : [x, y]
  const n = minus ? x : x + y
  const op = minus ? '-' : '+'
  return texAsk({
    right: frac(n, b), wrong: [frac(n, 2 * b), frac(n + 1, b), frac(minus ? p + q : Math.max(1, Math.abs(x - y) || n + 2), b), frac(n, b + 1), frac(n + 2, b)].filter(f => f !== frac(n, b)),
    stem: calc(`${frac(p, b)} ${op} ${frac(q, b)}`),
    sol: l(`Maxraj o‘zgarmaydi, suratlar bilan amal bajaramiz: $${frac(p, b)} ${op} ${frac(q, b)} = ${frac(n, b)}$.`, `Знаменатель не меняется, действие выполняем с числителями: $${frac(p, b)} ${op} ${frac(q, b)} = ${frac(n, b)}$.`, `Keep the denominator and work with the numerators: $${frac(p, b)} ${op} ${frac(q, b)} = ${frac(n, b)}$.`)
  })
}
export const partOf = (max: number): Maker => (r) => {
  const b = r.pick([2, 3, 4, 5, 6, 8, 10])
  let a: number
  do a = r.int(1, b - 1); while (gcd(a, b) > 1)
  const n = b * r.int(2, Math.floor(max / b))
  const ans = (n / b) * a
  return numAsk(r, {
    ans, wrong: [n / b, n - ans, n * a, ans + b],
    stem: l(`$${n}$ ning $${frac(a, b)}$ qismini toping.`, `Найдите $${frac(a, b)}$ от числа $${n}$.`, `Find $${frac(a, b)}$ of $${n}$.`),
    sol: a === 1 ? same(`$${n} : ${b} = ${ans}$`) : same(`$${n} : ${b} = ${n / b}$, $${n / b} \\cdot ${a} = ${ans}$`)
  })
}

/** Which statement about a small table of numbers is true: reading data. */
export const readTable: Maker = (r): Question => {
  const names = r.shuffle([l('Ali', 'Али', 'Ali'), l('Madina', 'Мадина', 'Madina'), l('Jasur', 'Жасур', 'Jasur'), l('Nilufar', 'Нилуфар', 'Nilufar')])
  let v: number[] = []
  do v = names.map(() => r.int(3, 18)); while (new Set(v).size < 4)
  const fig = perLang(lg => svg(340, 176, names.map((n, i) => rect(6, 6 + i * 41, 328, 41, { fill: i % 2 ? 'white' : C.violet, stroke: C.grid, sw: 1 }) + text(20, 27 + i * 41, n[lg], { anchor: 'start', weight: 600 }) + text(300, 27 + i * 41, v[i]!, { weight: 700 })).join(''), 'table'))
  const best = v.indexOf(Math.max(...v))
  const least = v.indexOf(Math.min(...v))
  const diff = v[best]! - v[least]!
  return {
    type: 'blanks', difficulty: 2, figure: fig,
    stem: l('Jadvalda bolalar yig‘gan yulduzlar soni berilgan. Hammasi bo‘lib {{1}} ta yulduz yig‘ilgan. Eng ko‘p va eng kam natija orasidagi farq {{2}} ta.', 'В таблице — сколько звёзд собрали дети. Всего собрано {{1}}. Разница между лучшим и наименьшим результатом: {{2}}.', 'The table shows how many stars the children collected. Altogether they collected {{1}}. The difference between the best and the lowest result is {{2}}.'),
    answer: { kind: 'parts', value: { 1: { kind: 'number', value: String(v.reduce((a, b) => a + b, 0)) }, 2: { kind: 'number', value: String(diff) } } },
    solution: same(`$${v.join(' + ')} = ${v.reduce((a, b) => a + b, 0)}$; $${v[best]} - ${v[least]} = ${diff}$`)
  }
}
