/** More tasks for grades 1–4: number bonds, tens, rulers, money, days, equal rows, equations, mixed numbers, angles. */
import { C, circle, line, rect, svg, text } from './draw'
import { en, frac, gcd, int, l, numAsk, perLang, ru, same, texAsk, wordAsk, type L, type Maker, type Question } from './kit'

const calc = (tex: string): L => l(`Hisoblang: $${tex}$`, `Вычислите: $${tex}$`, `Work out: $${tex}$`)
const NAMES = [l('Ali', 'Али', 'Ali'), l('Madina', 'Мадина', 'Madina'), l('Jasur', 'Жасур', 'Jasur'), l('Nilufar', 'Нилуфар', 'Nilufar'), l('Bobur', 'Бобур', 'Bobur'), l('Zuhra', 'Зухра', 'Zuhra')]

// ── Numbers ───────────────────────────────────────────────────────────────────────────────────

const COLOURS: [L, string, string][] = [
  [l('qizil', 'красный', 'red'), '#f87171', '#b91c1c'], [l('sariq', 'жёлтый', 'yellow'), '#fde047', '#a16207'], [l('yashil', 'зелёный', 'green'), '#4ade80', '#15803d'],
  [l('ko‘k', 'синий', 'blue'), '#60a5fa', '#1d4ed8'], [l('oq', 'белый', 'white'), '#ffffff', '#475569'], [l('pushti', 'розовый', 'pink'), '#f9a8d4', '#be185d']
]
const PLACES = [l('birinchi', 'первым', 'first'), l('ikkinchi', 'вторым', 'second'), l('uchinchi', 'третьим', 'third'), l('to‘rtinchi', 'четвёртым', 'fourth'), l('beshinchi', 'пятым', 'fifth'), l('oltinchi', 'шестым', 'sixth')]
/** Balls in a row: which one stands third? */
export const ordinal: Maker = (r) => {
  const row = r.shuffle(COLOURS)
  const right = r.bool()
  const k = r.int(right ? 0 : 1, 5)
  const at = right ? 5 - k : k
  const c = row[at]!
  const side = right ? l('o‘ngdan', 'справа', 'from the right') : l('chapdan', 'слева', 'from the left')
  return wordAsk({
    d: 1, cols: 2, right: c[0], wrong: r.shuffle(row.filter(x => x !== c)).map(x => x[0]),
    figure: svg(316, 60, row.map(([, fill, stroke], i) => circle(33 + i * 50, 30, 20, { fill, stroke })).join(''), 'balls'),
    stem: l(`${side.uz} sanaganda ${PLACES[k]!.uz} shar qaysi rangda?`.replace(/^./, s => s.toUpperCase()), `Какого цвета шар, который стоит ${PLACES[k]!.ru} ${side.ru}?`, `Count ${side.en}. What colour is the ${PLACES[k]!.en} ball?`),
    sol: l(`${side.uz} sanaymiz: ${PLACES[k]!.uz} o‘rinda ${c[0].uz} shar.`.replace(/^./, s => s.toUpperCase()), `Считаем ${side.ru}: ${PLACES[k]!.ru} стоит ${c[0].ru} шар.`, `Count ${side.en}: the ${PLACES[k]!.en} ball is ${c[0].en}.`)
  })
}

/** A number and one of its two parts, drawn as a whole over its parts. */
export const bonds = (max: number): Maker => (r) => {
  const n = r.int(max > 10 ? 11 : 4, max)
  const a = r.int(1, n - 1)
  const ans = n - a
  const cell = (x: number, y: number, s: string | number, fill: string, stroke: string) => circle(x, y, 26, { fill, stroke }) + text(x, y, s, { size: 20, weight: 700 })
  return numAsk(r, {
    ans, d: 1, wrong: [ans + 1, ans - 1, n + a, a], figure: svg(200, 150, line(100, 32, 48, 114) + line(100, 32, 152, 114) + cell(100, 32, n, C.violet, C.violetLine) + cell(48, 114, a, C.blue, C.blueLine) + cell(152, 114, '?', C.yellow, C.yellowLine), 'number bond'),
    stem: l(`$${n}$ sonini ikki qismga ajratamiz. Bir qismi $${a}$. Ikkinchi qismi nechta?`, `Число $${n}$ разбили на две части. Одна часть — $${a}$. Чему равна вторая?`, `$${n}$ is split into two parts. One part is $${a}$. What is the other?`),
    sol: l(`$${a}$ va $${ans}$ birga $${n}$ bo‘ladi: $${n} - ${a} = ${ans}$.`, `$${a}$ и $${ans}$ вместе дают $${n}$: $${n} - ${a} = ${ans}$.`, `$${a}$ and $${ans}$ make $${n}$: $${n} - ${a} = ${ans}$.`)
  })
}

/** Ten and some more: 14 is 10 and 4. */
export const teens: Maker = (r) => {
  const b = r.int(1, 9)
  const n = 10 + b
  const k = r.int(0, 2)
  if (k === 0) return numAsk(r, { ans: n, d: 1, wrong: [b * 10 + 1, n + 1, n - 1, b], stem: calc(`10 + ${b}`), sol: l(`Bitta o‘nlik va $${b}$ ta birlik: $10 + ${b} = ${n}$.`, `Один десяток и $${b}$ ${ru(b, 'единица', 'единицы', 'единиц')}: $10 + ${b} = ${n}$.`, `One ten and $${b}$ ${en(b, 'one')}: $10 + ${b} = ${n}$.`) })
  const ans = k === 1 ? 10 : b
  const off = k === 1 ? b : 10
  return numAsk(r, { ans, d: 1, wrong: [ans + 1, ans - 1, n], stem: calc(`${n} - ${off}`), sol: l(`$${n}$ — bu $10$ va $${b}$: $${n} - ${off} = ${ans}$.`, `$${n}$ — это $10$ и $${b}$: $${n} - ${off} = ${ans}$.`, `$${n}$ is $10$ and $${b}$: $${n} - ${off} = ${ans}$.`) })
}

/** Round tens (or hundreds): 30 + 40 is 3 tens and 4 tens. */
export const roundSums = (unit: 10 | 100 | 1000): Maker => (r) => {
  const a = r.int(2, 9)
  const b = r.int(1, unit === 10 ? 9 : 8)
  const u = unit === 10 ? l('o‘nlik', 'дес.', 'tens') : unit === 100 ? l('yuzlik', 'сот.', 'hundreds') : l('minglik', 'тыс.', 'thousands')
  const plus = a + b <= 10 && r.bool()
  if (!plus && a <= b) return roundSums(unit)(r)
  const ans = plus ? a + b : a - b
  const op = plus ? '+' : '-'
  const v = (n: number) => int(n * unit)
  return numAsk(r, { ans: ans * unit, d: 1, wrong: [(ans + 1) * unit, (ans - 1) * unit, ans, ans * unit + 1].filter(x => x > 0), stem: calc(`${v(a)} ${op} ${v(b)}`), sol: perLang(lg => `$${a}$ ${u[lg]} $${op}$ $${b}$ ${u[lg]} $=$ $${ans}$ ${u[lg]}: $${v(a)} ${op} ${v(b)} = ${v(ans)}$.`) })
}

/** 34 + 5, 38 − 5, 34 + 20, 54 − 20, 42 + 35, 87 − 35: no ten is crossed. */
export const noCarry = (kind: 'ones' | 'tens' | 'both', sign?: '+' | '-'): Maker => (r) => {
  const plus = sign ? sign === '+' : r.bool()
  const [t, o] = [r.int(2, 7), r.int(1, 8)]
  const [dt, d1] = [kind === 'ones' ? 0 : r.int(1, plus ? 9 - t : t - 1), kind === 'tens' ? 0 : r.int(1, plus ? 9 - o : o)]
  const a = t * 10 + o
  const b = dt * 10 + d1
  const ans = plus ? a + b : a - b
  const op = plus ? '+' : '-'
  const steps = kind === 'ones' ? `$${o} ${op} ${d1} = ${plus ? o + d1 : o - d1}$` : kind === 'tens' ? `$${t * 10} ${op} ${dt * 10} = ${plus ? (t + dt) * 10 : (t - dt) * 10}$` : `$${t * 10} ${op} ${dt * 10} = ${(plus ? t + dt : t - dt) * 10}$, $${o} ${op} ${d1} = ${plus ? o + d1 : o - d1}$`
  return numAsk(r, { ans, d: 1, wrong: [plus ? a - b : a + b, ans + 10, ans - 10, kind === 'ones' ? (plus ? a + d1 * 10 : a - 10) : ans + 1], stem: calc(`${a} ${op} ${b}`), max: 100, sol: same(`${steps}; $${a} ${op} ${b} = ${ans}$.`) })
}

/** Three numbers in one line. */
export const chain = (max: number): Maker => (r) => {
  const a = r.int(Math.ceil(max * 0.3), Math.ceil(max * 0.6))
  const b = r.int(2, max - a)
  const mid = a + b
  const c = r.int(2, mid - 2)
  if (c === b || c === a) return chain(max)(r)
  const ans = mid - c
  return numAsk(r, { ans, wrong: [mid + c, Math.abs(a - b) + c, ans + 10, ans - 10], stem: calc(`${a} + ${b} - ${c}`), sol: l(`Chapdan o‘ngga: $${a} + ${b} = ${mid}$, $${mid} - ${c} = ${ans}$.`, `Слева направо: $${a} + ${b} = ${mid}$, $${mid} - ${c} = ${ans}$.`, `From left to right: $${a} + ${b} = ${mid}$, $${mid} - ${c} = ${ans}$.`) })
}

/** 38 + 27 + 12: the pair that makes a round number goes first. */
export const roundPair = (max: number): Maker => (r) => {
  const o = r.int(1, 9)
  const [x, y] = [r.int(1, Math.floor(max / 30)) * 10 + o, r.int(1, Math.floor(max / 30)) * 10 + 10 - o]
  const b = r.int(11, Math.max(12, max - x - y))
  if (x + y + b > max || b % 10 === 0 || b === x || b === y) return roundPair(max)(r)
  const ans = x + y + b
  return numAsk(r, { ans, wrong: [ans + 10, ans - 10, ans + 1, ans - 1], stem: calc(`${x} + ${b} + ${y}`), sol: l(`Avval yumaloq son beradiganlarini qo‘shamiz: $${x} + ${y} = ${x + y}$, $${x + y} + ${b} = ${ans}$.`, `Сначала сложим те, что дают круглое число: $${x} + ${y} = ${x + y}$, $${x + y} + ${b} = ${ans}$.`, `First add the two that make a round number: $${x} + ${y} = ${x + y}$, $${x + y} + ${b} = ${ans}$.`) })
}

/** Times 0, 1, 10 and 100. */
export const easyTimes = (by: number[]): Maker => (r) => {
  const k = r.pick(by)
  const a = r.int(3, k === 1000 ? 99 : k >= 10 ? 90 : 40)
  if (k >= 10 && r.bool()) return numAsk(r, { ans: a, d: 1, wrong: [a * 10, a * k * 10, a + 1, a - 1], stem: calc(`${int(a * k)} : ${int(k)}`), sol: l(`Oxiridan $${String(k).length - 1}$ ta nol olib tashlanadi: $${int(a * k)} : ${int(k)} = ${a}$.`, `Убираем нули справа, сколько их в $${int(k)}$: $${int(a * k)} : ${int(k)} = ${a}$.`, `Take off as many zeros as $${int(k)}$ has: $${int(a * k)} : ${int(k)} = ${a}$.`) })
  const ans = a * k
  return texAsk({
    d: 1, right: int(ans), typed: String(ans), wrong: [...new Set([k === 0 ? a : 0, a + k, a * 10 + 1, k === 1 ? 1 : a * k + 1, a * k * 10 || 10])].filter(v => v !== ans).map(int), stem: calc(`${a} \\cdot ${int(k)}`),
    sol: k === 0
      ? l(`Har qanday sonni $0$ ga ko‘paytirsak, $0$ chiqadi: $${a} \\cdot 0 = 0$.`, `Любое число, умноженное на $0$, даёт $0$: $${a} \\cdot 0 = 0$.`, `Any number times $0$ is $0$: $${a} \\cdot 0 = 0$.`)
      : k === 1
        ? l(`Sonni $1$ ga ko‘paytirsak, u o‘zgarmaydi: $${a} \\cdot 1 = ${a}$.`, `При умножении на $1$ число не меняется: $${a} \\cdot 1 = ${a}$.`, `Times $1$ leaves a number as it is: $${a} \\cdot 1 = ${a}$.`)
        : l(`O‘ngiga nollar yoziladi: $${a} \\cdot ${int(k)} = ${int(ans)}$.`, `Приписываем справа нули: $${a} \\cdot ${int(k)} = ${int(ans)}$.`, `Write the zeros on the right: $${a} \\cdot ${int(k)} = ${int(ans)}$.`)
  })
}

/** 23 · 4 and 92 : 4, by tens and ones. */
export const splitTimes = (op: '*' | ':'): Maker => (r) => {
  const k = r.int(2, 9)
  const q = r.int(12, Math.min(48, Math.floor(199 / k)))
  if (q % 10 === 0) return splitTimes(op)(r)
  const n = q * k
  const [t, o] = [Math.floor(q / 10) * 10, q % 10]
  return op === '*'
    ? numAsk(r, { ans: n, wrong: [n + k, n - k, n + 10, n - 10, t * k + o], stem: calc(`${q} \\cdot ${k}`), sol: same(`$${q} \\cdot ${k} = ${t} \\cdot ${k} + ${o} \\cdot ${k} = ${t * k} + ${o * k} = ${n}$.`) })
    : numAsk(r, { ans: q, wrong: [q + 1, q - 1, q + 10, q - 10], stem: calc(`${n} : ${k}`), sol: same(`$${n} : ${k} = ${t * k} : ${k} + ${o * k} : ${k} = ${t} + ${o} = ${q}$.`) })
}

/** Two digits by two digits, and dividing by a two-digit number. */
export const twoDigits = (op: '*' | ':'): Maker => (r) => {
  const a = r.int(12, 68)
  const b = r.int(12, op === '*' ? 39 : 28)
  if (a % 10 === 0 || b % 10 === 0) return twoDigits(op)(r)
  const n = a * b
  const [t, o] = [Math.floor(b / 10) * 10, b % 10]
  return op === '*'
    ? numAsk(r, { ans: n, d: 3, wrong: [a * o + a * (t / 10), n + a, n - a, n + 100, n - 10], stem: calc(`${a} \\cdot ${b}`), sol: same(`$${a} \\cdot ${b} = ${a} \\cdot ${t} + ${a} \\cdot ${o} = ${int(a * t)} + ${a * o} = ${int(n)}$.`) })
    : numAsk(r, { ans: a, d: 3, wrong: [a + 1, a - 1, a + 10, a - 10], stem: calc(`${int(n)} : ${b}`), sol: l(`$${b} \\cdot ${Math.floor(a / 10) * 10} = ${int(b * Math.floor(a / 10) * 10)}$, qoladi $${b * (a % 10)}$; $${b * (a % 10)} : ${b} = ${a % 10}$. Javob: $${a}$.`, `$${b} \\cdot ${Math.floor(a / 10) * 10} = ${int(b * Math.floor(a / 10) * 10)}$, остаётся $${b * (a % 10)}$; $${b * (a % 10)} : ${b} = ${a % 10}$. Ответ: $${a}$.`, `$${b} \\cdot ${Math.floor(a / 10) * 10} = ${int(b * Math.floor(a / 10) * 10)}$ leaves $${b * (a % 10)}$; $${b * (a % 10)} : ${b} = ${a % 10}$. The answer is $${a}$.`) })
}

/** An equation with one step. */
export const equation = (kind: 'sum' | 'product', max: number): Maker => (r) => {
  const WORK = l('Tenglamani yeching', 'Решите уравнение', 'Solve the equation')
  let x: number
  let [tex, how] = ['', '']
  let wrong: number[] = []
  if (kind === 'sum') {
    const a = r.int(Math.ceil(max / 8), Math.floor(max / 2))
    x = r.int(Math.ceil(max / 8), Math.floor(max / 2))
    const k = r.int(0, 2)
    if (k === 0) [tex, how, wrong] = [`x + ${int(a)} = ${int(x + a)}`, `${int(x + a)} - ${int(a)}`, [x + a + a, x + 10, x - 10]]
    if (k === 1) [tex, how, wrong] = [`x - ${int(a)} = ${int(x)}`, `${int(x)} + ${int(a)}`, [Math.abs(x - a), x + a + 10, x + a - 10]]
    if (k === 2) [tex, how, wrong] = [`${int(x + a)} - x = ${int(a)}`, `${int(x + a)} - ${int(a)}`, [x + a + a, x + 10, x - 10]]
    if (k === 1) x += a
  } else {
    const a = r.int(3, 9)
    x = r.int(4, Math.floor(max / a))
    const k = r.int(0, 2)
    if (k === 0) [tex, how, wrong] = [`x \\cdot ${a} = ${int(x * a)}`, `${int(x * a)} : ${a}`, [x * a - a, x * a * a, x + 1, x - 1]]
    if (k === 1) [tex, how, wrong] = [`x : ${a} = ${x}`, `${x} \\cdot ${a}`, [x + a, Math.abs(x - a), x * a + a, x * a - a]]
    if (k === 2) [tex, how, wrong] = [`${int(x * a)} : x = ${a}`, `${int(x * a)} : ${a}`, [x * a - a, x * a * a, x + 1, x - 1]]
    if (k === 1) x *= a
  }
  return numAsk(r, { ans: x, wrong, stem: perLang(lg => `${WORK[lg]}: $${tex}$. $x = ?$`), sol: same(`$x = ${how} = ${int(x)}$.`) })
}

/** The value of an expression with one letter. */
export const letter: Maker = (r) => {
  const x = r.int(2, 9)
  const a = r.int(2, 9)
  const b = r.int(2, 30)
  const minus = a * x > b && r.bool()
  const ans = minus ? a * x - b : a * x + b
  const op = minus ? '-' : '+'
  const show = `${a} \\cdot x ${op} ${b}`
  return numAsk(r, { ans, wrong: [minus ? a * Math.abs(x - b) : a * (x + b), a + x + b, Number(`${a}${x}`) + b, ans + a], stem: l(`$x = ${x}$ bo‘lsa, $${show}$ ifodaning qiymatini toping.`, `Найдите значение выражения $${show}$ при $x = ${x}$.`, `Find the value of $${show}$ when $x = ${x}$.`), sol: same(`$${a} \\cdot ${x} ${op} ${b} = ${a * x} ${op} ${b} = ${ans}$.`) })
}

// ── Stories ───────────────────────────────────────────────────────────────────────────────────

/** How many more, how many fewer: the difference. */
export const difference = (max: number): Maker => (r) => {
  const [p, q] = r.shuffle(NAMES)
  const b = r.int(2, Math.floor(max * 0.6))
  const a = r.int(b + 1, max)
  const ans = a - b
  const more = r.bool()
  const stem = r.pick([
    more
      ? l(`${p!.uz}da $${a}$ ta, ${q!.uz}da $${b}$ ta kitob bor. ${p!.uz}ning kitobi nechta ko‘p?`, `У одного ребёнка книг $${a}$, у другого — $${b}$. На сколько книг больше у первого?`, `${p!.en} has $${a}$ books and ${q!.en} has $${b}$. How many more books does ${p!.en} have?`)
      : l(`${p!.uz}da $${a}$ ta, ${q!.uz}da $${b}$ ta kitob bor. ${q!.uz}ning kitobi nechta kam?`, `У одного ребёнка книг $${a}$, у другого — $${b}$. На сколько книг меньше у второго?`, `${p!.en} has $${a}$ books and ${q!.en} has $${b}$. How many fewer books does ${q!.en} have?`),
    more
      ? l(`Qizil lenta $${a}$ sm, ko‘k lenta $${b}$ sm. Qizil lenta necha santimetr uzun?`, `Красная лента $${a}$ см, синяя $${b}$ см. На сколько сантиметров красная длиннее?`, `The red ribbon is $${a}$ cm and the blue one $${b}$ cm. How many centimetres longer is the red one?`)
      : l(`Qizil lenta $${a}$ sm, ko‘k lenta $${b}$ sm. Ko‘k lenta necha santimetr qisqa?`, `Красная лента $${a}$ см, синяя $${b}$ см. На сколько сантиметров синяя короче?`, `The red ribbon is $${a}$ cm and the blue one $${b}$ cm. How many centimetres shorter is the blue one?`)
  ])
  return numAsk(r, { ans, wrong: [a + b, ans + 1, ans - 1, b], stem, sol: l(`Farqni topish uchun kattasidan kichigini ayiramiz: $${a} - ${b} = ${ans}$.`, `Чтобы найти разницу, из большего вычитаем меньшее: $${a} - ${b} = ${ans}$.`, `For the difference take the smaller from the larger: $${a} - ${b} = ${ans}$.`) })
}

/** "3 times more" beside "3 more". */
export const timesAs: Maker = (r) => {
  const k = r.int(2, 9)
  const b = r.int(2, 9)
  const a = b * k
  const v = r.int(0, 2)
  if (v === 0) return numAsk(r, { ans: a, wrong: [b + k, a + b, a - b, Math.abs(b - k)], stem: l(`Likopchada $${b}$ ta o‘rik, savatda esa undan $${k}$ marta ko‘p. Savatda nechta o‘rik bor?`, `На тарелке абрикосов: $${b}$, а в корзине в $${k}$ ${ru(k, 'раз', 'раза', 'раз')} больше. Сколько абрикосов в корзине?`, `There are $${b}$ apricots on a plate and $${k}$ times as many in a basket. How many are in the basket?`), sol: same(`$${b} \\cdot ${k} = ${a}$.`) })
  if (v === 1) return numAsk(r, { ans: b, wrong: [a - k, a + k, b + 1, a * k], stem: l(`Bog‘da $${a}$ tup olma bor, nok esa undan $${k}$ marta kam. Necha tup nok bor?`, `В саду яблонь: $${a}$, а груш в $${k}$ ${ru(k, 'раз', 'раза', 'раз')} меньше. Сколько груш?`, `A garden has $${a}$ apple trees and $${k}$ times fewer pear trees. How many pear trees are there?`), sol: same(`$${a} : ${k} = ${b}$.`) })
  return numAsk(r, { ans: k, wrong: [a - b, k + 1, k - 1, a + b], stem: l(`Akasi $${a}$ ta, ukasi $${b}$ ta masala yechdi. Akasi necha marta ko‘p yechgan?`, `Старший брат решил задач: $${a}$, младший: $${b}$. Во сколько раз больше решил старший?`, `The older brother solved $${a}$ problems and the younger $${b}$. How many times as many did the older one solve?`), sol: l(`«Necha marta» — bo‘lamiz: $${a} : ${b} = ${k}$.`, `«Во сколько раз» — делим: $${a} : ${b} = ${k}$.`, `“How many times” means divide: $${a} : ${b} = ${k}$.`) })
}

/** The whole by one of its equal parts: a third is 5. */
export const wholeOf: Maker = (r) => {
  const b = r.int(2, 8)
  const p = r.int(2, 12)
  const ans = b * p
  return numAsk(r, { ans, wrong: [p + b, ans + p, ans - p, p], stem: l(`Sonning $${frac(1, b)}$ qismi $${p}$ ga teng. Shu sonni toping.`, `$${frac(1, b)}$ числа равна $${p}$. Найдите это число.`, `$${frac(1, b)}$ of a number is $${p}$. What is the number?`), sol: l(`Butun — $${b}$ ta shunday qism: $${p} \\cdot ${b} = ${ans}$.`, `Целое — это $${b}$ ${ru(b, 'такая часть', 'такие части', 'таких частей')}: $${p} \\cdot ${b} = ${ans}$.`, `The whole is $${b}$ such parts: $${p} \\cdot ${b} = ${ans}$.`) })
}

/** The average of three or four numbers. */
export const mean: Maker = (r) => {
  const n = r.int(3, 4)
  const ans = r.int(6, 20)
  const v = Array.from({ length: n - 1 }, () => ans + r.int(-5, 5))
  const last = ans * n - v.reduce((a, b) => a + b, 0)
  if (last < 1 || last > 30 || new Set([...v, last]).size < n) return mean(r)
  const all = [...v, last]
  const total = ans * n
  return numAsk(r, { ans, d: 2, wrong: [total, ans + 1, ans - 1, Math.max(...all)], stem: l(`Bola $${n}$ kunda $${all.join('$, $')}$ bet kitob o‘qidi. Kuniga o‘rtacha necha bet o‘qigan?`, `За $${n}$ дня ребёнок прочитал $${all.join('$, $')}$ страниц. Сколько страниц в среднем он читал в день?`, `A child read $${all.join('$, $')}$ pages in $${n}$ days. How many pages is that a day on average?`), sol: same(`$${all.join(' + ')} = ${total}$, $${total} : ${n} = ${ans}$.`) })
}

/** Places in a queue and gaps between trees, with small numbers. */
export const lineUp: Maker = (r) => {
  if (r.bool()) {
    const [a, b] = [r.int(2, 9), r.int(2, 9)]
    const ans = a + b - 1
    return numAsk(r, { ans, d: 3, wrong: [a + b, a + b - 2, a + b + 1, Math.abs(a - b)], stem: l(`Lola navbatda oldindan $${a}$-, orqadan $${b}$-bo‘lib turibdi. Navbatda nechta bola bor?`, `Лола стоит в очереди $${a}$-й спереди и $${b}$-й сзади. Сколько детей в очереди?`, `Lola is number $${a}$ from the front of a queue and number $${b}$ from the back. How many children are in the queue?`), sol: l(`Lolani ikki marta sanadik, bitta ayiramiz: $${a} + ${b} - 1 = ${ans}$.`, `Лолу посчитали дважды, вычитаем один: $${a} + ${b} - 1 = ${ans}$.`, `Lola is counted twice, so take one away: $${a} + ${b} - 1 = ${ans}$.`) })
  }
  const n = r.int(4, 9)
  const m = r.int(2, 5)
  const ans = (n - 1) * m
  return numAsk(r, { ans, d: 3, unit: l('m', 'м', 'm'), wrong: [n * m, (n + 1) * m, n + m, ans + 1], stem: l(`Yo‘lda bir qatorda $${n}$ ta daraxt bor. Qo‘shni daraxtlar orasi $${m}$ m. Birinchi va oxirgi daraxt orasi necha metr?`, `Вдоль дороги в один ряд растут деревья, их $${n}$. Между соседними по $${m}$ м. Сколько метров между первым и последним?`, `There are $${n}$ trees in a row along a road, $${m}$ m apart. How many metres are there between the first tree and the last?`), sol: l(`Oraliqlar daraxtlardan bitta kam: $${n} - 1 = ${n - 1}$. $${n - 1} \\cdot ${m} = ${ans}$ m.`, `Промежутков на один меньше, чем деревьев: $${n} - 1 = ${n - 1}$. $${n - 1} \\cdot ${m} = ${ans}$ м.`, `There is one gap fewer than there are trees: $${n} - 1 = ${n - 1}$. $${n - 1} \\cdot ${m} = ${ans}$ m.`) })
}

/** Two people set out towards each other: when do they meet, or how far apart were they? */
export const towards: Maker = (r) => {
  const car = r.bool()
  const [a, b] = car ? [r.int(5, 9) * 10, r.int(4, 8) * 10] : [r.int(4, 6), r.int(3, 6)]
  if (a === b) return towards(r)
  const t = r.int(2, car ? 5 : 6)
  const v = a + b
  const km = v * t
  const who = car ? l('ikki mashina', 'выехали две машины', 'two cars') : l('ikki yo‘lovchi', 'вышли два пешехода', 'two walkers')
  return r.bool()
    ? numAsk(r, { ans: t, d: 3, unit: l('soat', 'ч', 'h'), wrong: [t + 1, t - 1, t + 2, t + 3], stem: l(`Orasi $${km}$ km bo‘lgan ikki joydan ${who.uz} bir vaqtda bir-biriga qarab yo‘lga chiqdi. Tezliklari $${a}$ va $${b}$ km/soat. Necha soatdan keyin uchrashadi?`, `Из двух мест, между которыми $${km}$ км, навстречу друг другу одновременно ${who.ru}. Скорости $${a}$ и $${b}$ км/ч. Через сколько часов они встретятся?`, `From two places $${km}$ km apart, ${who.en} set out towards each other at the same time. Their speeds are $${a}$ and $${b}$ km/h. In how many hours will they meet?`), sol: l(`Bir soatda $${a} + ${b} = ${v}$ km yaqinlashadi. $${km} : ${v} = ${t}$ soat.`, `За час сближаются на $${a} + ${b} = ${v}$ км. $${km} : ${v} = ${t}$ ч.`, `Every hour they come $${a} + ${b} = ${v}$ km closer. $${km} : ${v} = ${t}$ h.`) })
    : numAsk(r, { ans: km, d: 3, unit: l('km', 'км', 'km'), wrong: [a * t, b * t, Math.abs(a - b) * t, km + v], stem: l(`Ikki joydan ${who.uz} bir vaqtda bir-biriga qarab yo‘lga chiqdi va $${t}$ soatdan keyin uchrashdi. Tezliklari $${a}$ va $${b}$ km/soat. Joylar orasi necha kilometr?`, `Из двух мест навстречу друг другу одновременно ${who.ru} и встретились через $${t}$ ч. Скорости $${a}$ и $${b}$ км/ч. Сколько километров между этими местами?`, `From two places ${who.en} set out towards each other at the same time and met after $${t}$ hours. Their speeds were $${a}$ and $${b}$ km/h. How far apart are the places?`), sol: l(`Bir soatda birga $${a} + ${b} = ${v}$ km yuradi. $${v} \\cdot ${t} = ${km}$ km.`, `За час вместе проходят $${a} + ${b} = ${v}$ км. $${v} \\cdot ${t} = ${km}$ км.`, `Together they cover $${a} + ${b} = ${v}$ km an hour. $${v} \\cdot ${t} = ${km}$ km.`) })
}

// ── Pictures ──────────────────────────────────────────────────────────────────────────────────

/** Equal rows of dots: what multiplying means. */
export const rows: Maker = (r) => {
  const a = r.int(2, 5)
  const b = r.int(3, 7)
  if (a === b) return rows(r)
  const fig = svg(b * 34 + 10, a * 34 + 10, Array.from({ length: a * b }, (_, i) => circle(22 + (i % b) * 34, 22 + Math.floor(i / b) * 34, 11, { fill: C.violet, stroke: C.violetLine })).join(''), 'rows of dots')
  const sum = Array.from({ length: a }, () => b).join(' + ')
  if (r.bool()) return texAsk({ d: 1, right: `${b} \\cdot ${a}`, wrong: [`${b} + ${a}`, `${b} \\cdot ${a + 1}`, `${b - 1} \\cdot ${a}`], figure: fig, stem: l('Rasmda nechta nuqta borligini qaysi amal ko‘rsatadi?', 'Какое действие показывает, сколько точек на рисунке?', 'Which calculation gives the number of dots?'), sol: l(`Har qatorda $${b}$ tadan, qatorlar $${a}$ ta: $${sum} = ${b} \\cdot ${a}$.`, `В каждом ряду по $${b}$, рядов $${a}$: $${sum} = ${b} \\cdot ${a}$.`, `There are $${b}$ in a row and $${a}$ rows: $${sum} = ${b} \\cdot ${a}$.`) })
  return numAsk(r, { ans: a * b, d: 1, wrong: [a + b, a * b + b, a * b - b, a * b + 1], figure: fig, stem: l('Rasmda nechta nuqta bor?', 'Сколько точек на рисунке?', 'How many dots are there?'), sol: l(`Har qatorda $${b}$ tadan, qatorlar $${a}$ ta: $${b} \\cdot ${a} = ${a * b}$.`, `В каждом ряду по $${b}$, рядов $${a}$: $${b} \\cdot ${a} = ${a * b}$.`, `There are $${b}$ in a row and $${a}$ rows: $${b} \\cdot ${a} = ${a * b}$.`) })
}

/** A strip on a ruler. In grade 2 it need not begin at 0. */
export const ruler = (fromZero: boolean): Maker => (r) => {
  const from = fromZero ? 0 : r.int(1, 4)
  const ans = r.int(2, 10 - from)
  const X = (v: number) => 20 + v * 30
  const fig = svg(340, 96, rect(X(from), 12, ans * 30, 18, { fill: C.coral, stroke: C.coralLine }) + rect(8, 38, 324, 48, { fill: C.yellow, stroke: C.yellowLine }) + Array.from({ length: 11 }, (_, v) => line(X(v), 38, X(v), 52, { sw: 1.5 }) + text(X(v), 68, v, { size: 14 })).join(''), 'ruler')
  return numAsk(r, {
    ans, d: fromZero ? 1 : 2, unit: l('sm', 'см', 'cm'), wrong: [ans + 1, ans - 1, from + ans, ans + 2], figure: fig,
    stem: l('Qizil tasmaning uzunligi necha santimetr?', 'Какова длина красной полоски в сантиметрах?', 'How many centimetres long is the red strip?'),
    sol: from ? l(`Tasma $${from}$ dan $${from + ans}$ gacha: $${from + ans} - ${from} = ${ans}$ sm.`, `Полоска идёт от $${from}$ до $${from + ans}$: $${from + ans} - ${from} = ${ans}$ см.`, `The strip goes from $${from}$ to $${from + ans}$: $${from + ans} - ${from} = ${ans}$ cm.`) : l(`Tasma $0$ dan boshlanib, $${ans}$ da tugaydi: $${ans}$ sm.`, `Полоска начинается у $0$ и кончается у $${ans}$: $${ans}$ см.`, `The strip starts at $0$ and ends at $${ans}$: $${ans}$ cm.`)
  })
}

/** Banknotes of 1 to 50 thousand soum. */
export const notes = (kinds: number[], most: number): Maker => (r) => {
  const has = Array.from({ length: r.int(2, most) }, () => r.pick(kinds)).sort((a, b) => b - a)
  const ans = has.reduce((a, b) => a + b, 0)
  const look: Record<number, [string, string]> = { 1: [C.green, C.greenLine], 2: [C.blue, C.blueLine], 5: [C.coral, C.coralLine], 10: [C.violet, C.violetLine], 20: [C.yellow, C.yellowLine], 50: [C.green, C.greenLine] }
  const fig = svg(Math.min(3, has.length) * 104 + 8, Math.ceil(has.length / 3) * 58 + 6, has.map((v, i) => rect(8 + (i % 3) * 104, 8 + Math.floor(i / 3) * 58, 94, 46, { fill: look[v]![0], stroke: look[v]![1], r: 5 }) + text(55 + (i % 3) * 104, 31 + Math.floor(i / 3) * 58, `${v} 000`, { weight: 700 })).join(''), 'banknotes')
  return numAsk(r, { ans, d: 1, unit: l('ming so‘m', 'тыс. сум', 'thousand soum'), wrong: [ans + 1, ans - 1, ans + 5, ans + 10, has.length], figure: fig, stem: l('Rasmda necha ming so‘m bor?', 'Сколько тысяч сум на рисунке?', 'How many thousand soum are in the picture?'), sol: same(`$${has.join(' + ')} = ${ans}$.`) })
}

const DAYS = [l('dushanba', 'понедельник', 'Monday'), l('seshanba', 'вторник', 'Tuesday'), l('chorshanba', 'среда', 'Wednesday'), l('payshanba', 'четверг', 'Thursday'), l('juma', 'пятница', 'Friday'), l('shanba', 'суббота', 'Saturday'), l('yakshanba', 'воскресенье', 'Sunday')]
export const weekDay: Maker = (r) => {
  const d = r.int(0, 6)
  const k = r.pick([1, 2, 3, -1, -2])
  const day = (i: number) => DAYS[(i + 14) % 7]!
  const ans = day(d + k)
  const n = Math.abs(k)
  return wordAsk({
    d: 1, cols: 2, right: ans, wrong: [day(d - k), day(d + k + 1), day(d + k - 1), day(d + k + 2)].filter(x => x !== ans),
    stem: k > 0 ? l(`Bugun ${day(d).uz}. $${n}$ kundan keyin qaysi kun bo‘ladi?`, `Сегодня ${day(d).ru}. Какой день будет через $${n}$ ${ru(n, 'день', 'дня', 'дней')}?`, `Today is ${day(d).en}. What day will it be in $${n}$ ${en(n, 'day')}?`) : l(`Bugun ${day(d).uz}. $${n}$ kun oldin qaysi kun edi?`, `Сегодня ${day(d).ru}. Какой день был $${n}$ ${ru(n, 'день', 'дня', 'дней')} назад?`, `Today is ${day(d).en}. What day was it $${n}$ ${en(n, 'day')} ago?`),
    sol: perLang(lg => `${Array.from({ length: n + 1 }, (_, i) => day(d + Math.sign(k) * i)[lg]).join(' → ')}.`.replace(/^./, s => s.toUpperCase()))
  })
}

/** Acute, right, obtuse. */
export const angleKind: Maker = (r) => {
  const KINDS = [l('o‘tkir', 'острый', 'acute'), l('to‘g‘ri', 'прямой', 'right'), l('o‘tmas', 'тупой', 'obtuse'), l('yoyiq', 'развёрнутый', 'straight')]
  const WHY = [l('to‘g‘ri burchakdan kichik', 'меньше прямого угла', 'smaller than a right angle'), l('kitob burchagidek', 'как угол тетради', 'like the corner of a page'), l('to‘g‘ri burchakdan katta', 'больше прямого угла', 'larger than a right angle'), l('tomonlari bitta to‘g‘ri chiziq', 'стороны лежат на одной прямой', 'its sides make one straight line')]
  const k = r.int(0, 3)
  const a = [r.int(4, 13) * 5, 90, r.int(23, 32) * 5, 180][k]!
  const at = (deg: number): [number, number] => [120 + Math.cos(deg * Math.PI / 180) * 95, 115 - Math.sin(deg * Math.PI / 180) * 95]
  const turn = k === 3 ? 0 : r.int(0, 1) * (a < 100 ? 20 : 0)
  const [p, q] = [at(turn), at(turn + a)]
  return wordAsk({
    d: 1, cols: 2, right: KINDS[k]!, wrong: KINDS.filter((_, i) => i !== k), figure: svg(240, 150, line(120, 115, ...p, { stroke: C.violetLine, sw: 4 }) + line(120, 115, ...q, { stroke: C.violetLine, sw: 4 }) + circle(120, 115, 4, { fill: C.violetLine, stroke: C.violetLine }), 'angle'),
    stem: l('Rasmda qanday burchak?', 'Какой угол на рисунке?', 'What kind of angle is this?'), sol: l(`Bu burchak ${WHY[k]!.uz}: ${KINDS[k]!.uz} burchak.`, `Этот угол: ${WHY[k]!.ru}. Это ${KINDS[k]!.ru} угол.`, `It is ${WHY[k]!.en}: ${/^[ao]/.test(KINDS[k]!.en) ? 'an' : 'a'} ${KINDS[k]!.en} angle.`)
  })
}

// ── Fractions ─────────────────────────────────────────────────────────────────────────────────

/** 7/3 as 2 1/3 and back. */
export const mixedNumber: Maker = (r) => {
  const b = r.int(2, 9)
  const w = r.int(1, 5)
  const a = r.int(1, b - 1)
  const top = w * b + a
  if (gcd(a, b) > 1) return mixedNumber(r)
  return r.bool()
    ? texAsk({ d: 2, right: `${w}${frac(a, b)}`, wrong: [`${w + 1}${frac(a, b)}`, `${a}${frac(w, b)}`, `${w}${frac(a, b + 1)}`, `${top}${frac(1, b)}`], stem: l(`$${frac(top, b)}$ kasrni aralash son qilib yozing.`, `Запишите дробь $${frac(top, b)}$ смешанным числом.`, `Write $${frac(top, b)}$ as a mixed number.`), sol: l(`$${top} : ${b}$ — butun qismi $${w}$, qoldiq $${a}$. Javob: $${w}${frac(a, b)}$.`, `$${top} : ${b}$ — целая часть $${w}$, остаток $${a}$. Ответ: $${w}${frac(a, b)}$.`, `$${top} : ${b}$ is $${w}$ with $${a}$ left over. The answer is $${w}${frac(a, b)}$.`) })
    : texAsk({ d: 2, right: frac(top, b), wrong: [frac(w + a, b), frac(w * a + b, b), frac(top + b, b), frac(top, b + 1), frac(w * b, b)], stem: l(`$${w}${frac(a, b)}$ aralash sonni noto‘g‘ri kasr qilib yozing.`, `Запишите $${w}${frac(a, b)}$ неправильной дробью.`, `Write $${w}${frac(a, b)}$ as an improper fraction.`), sol: same(`$${w} \\cdot ${b} + ${a} = ${top}$, $${w}${frac(a, b)} = ${frac(top, b)}$.`) })
}

/** Words that show what to do, told apart from their opposites. */
export const whichOperation: Maker = (r): Question => {
  const all: [L, string][] = [
    [l('Jami nechta?', 'Сколько всего?', 'How many altogether?'), '+'], [l('Nechta qoldi?', 'Сколько осталось?', 'How many are left?'), '-'], [l('Nechta ko‘p?', 'На сколько больше?', 'How many more?'), '-'],
    [l('Unga yana berishdi', 'Ему дали ещё', 'He was given more'), '+'], [l('Bir qismini yeyishdi', 'Часть съели', 'Some were eaten'), '-'], [l('Ikkalasi birga', 'Оба вместе', 'Both together'), '+']
  ]
  const [text, op] = r.pick(all)
  const [p, m] = [l('Qo‘shamiz', 'Складываем', 'We add'), l('Ayiramiz', 'Вычитаем', 'We subtract')]
  return {
    type: 'single', difficulty: 1, cols: 2, options: [p, m], answer: { kind: 'choice', value: op === '+' ? 'A' : 'B' },
    stem: perLang(lg => `${{ uz: 'Odatda qaysi amal kerak', ru: 'Какое действие здесь обычно нужно', en: 'Which operation is usually needed here' }[lg]}: ${{ uz: '«', ru: '«', en: '“' }[lg]}${text[lg]}${{ uz: '»', ru: '»', en: '”' }[lg]}`),
    solution: op === '+' ? l('Qo‘shamiz: narsalar birga yig‘iladi yoki ko‘payadi.', 'Складываем: предметы собирают вместе или их становится больше.', 'We add: things are put together or become more.') : l('Ayiramiz: narsalar kamayadi yoki farqi so‘raladi.', 'Вычитаем: предметов становится меньше или спрашивают о разнице.', 'We subtract: things become fewer, or the question is about the difference.')
  }
}
