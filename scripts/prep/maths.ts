/**
 * Maths for the school entrance exams (grades 4–8): olympiad-style tasks with pictures, as in the
 * real screening tests. Every figure is drawn from the task's own numbers.
 */
import { C, ARROW_DEFS, box, circle, image, line, poly, rect, svg, text } from './svg'
import { LET, choice, dec, gcd, int, l, nearNums, same, ta, type L, type Lang, type Opt, type PrepGen, type PrepQ } from './common'

const PIC = (name: string) => `/img/prep/pic-${name}.webp`
const perLang = (f: (lang: Lang) => string): L => ({ uz: f('uz'), ru: f('ru'), en: f('en') })

// ── Numbers ───────────────────────────────────────────────────────────────────────────────────

const birds: PrepGen = {
  key: 'birds', topic: 'p-divis',
  make(r) {
    const k = r.pick([3, 4, 6, 9])
    const m = r.int(2, 6)
    const nums: number[] = []
    while (nums.length < m) {
      const v = k * r.int(Math.ceil(20 / k), Math.floor(480 / k))
      if (!nums.includes(v)) nums.push(v)
    }
    while (nums.length < 10) {
      const v = r.int(20, 480)
      if (v % k && !nums.includes(v)) nums.push(v)
    }
    const order = r.shuffle(nums)
    const W = 620
    const body = line(10, 178, W - 10, 178, { stroke: '#92400e', sw: 7 })
      + order.map((n, i) => {
        const x = 18 + i * 60
        const y = i % 2 ? 58 : 40
        return line(x + 26, y + 20, x + 26, 112, { stroke: C.greenLine, sw: 1.5, dash: '3 3' })
          + circle(x + 26, y, 22, { fill: C.green, stroke: C.greenLine })
          + text(x + 26, y + 1, n, { size: 15, weight: 600 })
          + image(PIC('bird'), x, 116, 54, 58)
      }).join('')
    const hits = order.filter(n => n % k === 0)
    const wrong = nearNums(r, m, [1, -1, 2, -2, 3, -3]).filter(v => v <= 10).map(v => ta(v))
    const { options, answer } = choice(r, ta(m), wrong, 6)
    return {
      topic: 'p-divis', type: 'single', difficulty: 2, cols: 2,
      stem: l(
        `Daraxt shoxida $10$ ta qush o‘tiribdi, har birining tepasida son yozilgan. Ali $${k}$ ga qoldiqsiz bo‘linadigan sonli qushlarga don berdi. Ali nechta qushga don bergan?`,
        `На ветке сидят $10$ птиц, над каждой написано число. Али покормил птиц, у которых число делится на $${k}$ без остатка. Скольких птиц покормил Али?`,
        `Ten birds sit on a branch, each with a number above it. Ali fed the birds whose number is divisible by $${k}$. How many birds did Ali feed?`
      ),
      figure: svg(W, 190, body, 'birds'),
      options, answer,
      solution: l(
        `$${k}$ ga bo‘linadiganlari: ${hits.join(', ')}. Jami $${m}$ ta.`,
        `Делятся на $${k}$: ${hits.join(', ')}. Всего $${m}$.`,
        `Divisible by $${k}$: ${hits.join(', ')}. That is $${m}$ birds.`
      )
    }
  }
}

const DIVS = [2, 3, 4, 5, 6, 8, 9, 10]
const divisors: PrepGen = {
  key: 'divisors', topic: 'p-divis',
  make(r) {
    let n = 0
    let hits: number[] = []
    for (let k = 0; k < 500; k++) {
      n = r.int(1000, 9999)
      hits = DIVS.filter(d => n % d === 0)
      if (hits.length >= 2 && hits.length <= 5) break
    }
    const options = DIVS.map(d => `$${d}$`)
    const sum = String(n).split('').reduce((s, c) => s + Number(c), 0)
    return {
      topic: 'p-divis', type: 'multi', difficulty: 3, cols: 2,
      stem: l(`$${n}$ soni quyidagi sonlarning qaysilariga qoldiqsiz bo‘linadi?`, `На какие из этих чисел число $${n}$ делится без остатка?`, `Which of these numbers divide $${n}$ exactly?`),
      options,
      answer: { kind: 'choices', value: hits.map(d => LET[DIVS.indexOf(d)]!) },
      solution: l(
        `Raqamlar yig‘indisi $${sum}$, oxirgi raqamlar: $${n % 100}$. Bo‘luvchilar: ${hits.join(', ')}.`,
        `Сумма цифр $${sum}$, две последние цифры: $${n % 100}$. Делители: ${hits.join(', ')}.`,
        `The digit sum is $${sum}$ and the last two digits are $${n % 100}$. Divisors: ${hits.join(', ')}.`
      )
    }
  }
}

const PLACES: { p: number, uz: string, ru: string, en: string }[] = [
  { p: 1, uz: 'birlar', ru: 'единиц', en: 'ones' },
  { p: 10, uz: 'o‘nlar', ru: 'десятков', en: 'tens' },
  { p: 100, uz: 'yuzlar', ru: 'сотен', en: 'hundreds' },
  { p: 1000, uz: 'minglar', ru: 'тысяч', en: 'thousands' },
  { p: 10000, uz: 'o‘n minglar', ru: 'десятков тысяч', en: 'ten-thousands' }
]
const placeValue: PrepGen = {
  key: 'place', topic: 'p-place',
  make(r) {
    const n = r.int(100000, 9999999)
    if (r.int(0, 1)) {
      const [a, b] = r.shuffle(PLACES).slice(0, 2) as [typeof PLACES[number], typeof PLACES[number]]
      const da = Math.floor(n / a.p) % 10
      const db = Math.floor(n / b.p) % 10
      const ans = da + db
      const { options, answer } = choice(r, `$${ans}$`, nearNums(r, ans, [1, -1, 2, -2, 3, -3, 4, -4, -5]).filter(v => v <= 18).map(v => `$${v}$`))
      return {
        topic: 'p-place', type: 'single', difficulty: 2,
        stem: l(`$${int(n)}$ sonining ${a.uz} xonasidagi raqami bilan ${b.uz} xonasidagi raqami yig‘indisini toping.`, `Найдите сумму цифры разряда ${a.ru} и цифры разряда ${b.ru} числа $${int(n)}$.`, `Add the ${a.en} digit and the ${b.en} digit of $${int(n)}$.`),
        options, answer,
        solution: l(`${a.uz}: $${da}$, ${b.uz}: $${db}$; $${da} + ${db} = ${ans}$.`, `${a.ru}: $${da}$, ${b.ru}: $${db}$; $${da} + ${db} = ${ans}$.`, `${a.en}: $${da}$, ${b.en}: $${db}$; $${da} + ${db} = ${ans}$.`)
      }
    }
    const pl = r.pick(PLACES.slice(2, 5))
    const round = (v: number, p: number) => Math.round(v / p) * p
    const ans = round(n, pl.p)
    const wrong = [Math.floor(n / pl.p) * pl.p === ans ? Math.ceil(n / pl.p) * pl.p : Math.floor(n / pl.p) * pl.p, round(n, pl.p * 10), round(n, pl.p / 10), ans + pl.p * 2, ans - pl.p, ans + pl.p * 10]
    const { options, answer } = choice(r, `$${int(ans)}$`, wrong.filter(w => w !== ans).map(w => `$${int(w)}$`))
    return {
      topic: 'p-place', type: 'single', difficulty: 2, cols: 2,
      stem: l(`$${int(n)}$ sonini ${pl.uz}gacha yaxlitlang.`, `Округлите число $${int(n)}$ до ${pl.ru}.`, `Round $${int(n)}$ to the nearest ${pl.en.replace(/s$/, '')}.`),
      options, answer,
      solution: l(`Undan keyingi xonadagi raqamga qaraymiz: javob $${int(ans)}$.`, `Смотрим на цифру следующего разряда: ответ $${int(ans)}$.`, `Look at the next digit to the right: the answer is $${int(ans)}$.`)
    }
  }
}

const pages: PrepGen = {
  key: 'pages', topic: 'p-place',
  make(r) {
    const n = r.int(60, 320)
    const digits = (k: number) => Math.min(k, 9) + 2 * Math.max(0, Math.min(k, 99) - 9) + 3 * Math.max(0, k - 99)
    const ans = digits(n)
    const { options, answer } = choice(r, `$${ans}$`, [ans - 9, ans + 9, ans - 1, n * 2, n * 3].filter(v => v !== ans && v > 0).map(v => `$${v}$`))
    return {
      topic: 'p-place', type: 'single', difficulty: 4,
      stem: l(`Kitob sahifalari $1$ dan $${n}$ gacha raqamlangan. Hammasi bo‘lib nechta raqam yozilgan?`, `Страницы книги пронумерованы от $1$ до $${n}$. Сколько всего цифр напечатано?`, `The pages of a book are numbered from $1$ to $${n}$. How many digits are printed in all?`),
      options, answer,
      solution: l(
        `$1$–$9$: $9$ ta raqam; $10$–$${Math.min(n, 99)}$: $${2 * (Math.min(n, 99) - 9)}$ ta${n > 99 ? `; $100$–$${n}$: $${3 * (n - 99)}$ ta` : ''}. Jami $${ans}$.`,
        `$1$–$9$: $9$ цифр; $10$–$${Math.min(n, 99)}$: $${2 * (Math.min(n, 99) - 9)}$${n > 99 ? `; $100$–$${n}$: $${3 * (n - 99)}$` : ''}. Всего $${ans}$.`,
        `$1$–$9$: $9$ digits; $10$–$${Math.min(n, 99)}$: $${2 * (Math.min(n, 99) - 9)}$${n > 99 ? `; $100$–$${n}$: $${3 * (n - 99)}$` : ''}. Total $${ans}$.`
      )
    }
  }
}

const tree: PrepGen = {
  key: 'tree', topic: 'p-trees',
  make(r) {
    const x = r.int(10000000, 89999999)
    const k = r.int(10000000, 89999999)
    const s = x + k
    const digit = (p: number) => Math.floor(s / p) % 10
    const ROOTS = [
      { t: perLang(lg => ({ uz: 'X + K juft son', ru: 'X + K — чётное', en: 'X + K is even' })[lg]), v: s % 2 === 0, why: perLang(lg => ({ uz: `X + K = ${s}`, ru: `X + K = ${s}`, en: `X + K = ${s}` })[lg]) },
      { t: perLang(lg => ({ uz: 'X + K soni 3 ga bo‘linadi', ru: 'X + K делится на 3', en: 'X + K is divisible by 3' })[lg]), v: s % 3 === 0, why: same(`X + K = ${s}`) },
      { t: perLang(lg => ({ uz: 'X + K soni 5 ga bo‘linadi', ru: 'X + K делится на 5', en: 'X + K is divisible by 5' })[lg]), v: s % 5 === 0, why: same(`X + K = ${s}`) }
    ]
    const digitCond = (p: typeof PLACES[number], even: boolean) => ({
      t: perLang(lg => ({
        uz: `X + K ning ${p.uz}|xonasidagi raqam ${even ? 'juft' : 'toq'}`,
        ru: `цифра ${p.ru} X + K|${even ? 'чётная' : 'нечётная'}`,
        en: `the ${p.en} digit of|X + K is ${even ? 'even' : 'odd'}`
      })[lg]),
      v: (digit(p.p) % 2 === 0) === even
    })
    const root = r.pick(ROOTS)
    const [pa, pb] = r.shuffle(PLACES.slice(1, 5)).slice(0, 2) as [typeof PLACES[number], typeof PLACES[number]]
    const left = digitCond(pa, r.int(0, 1) === 1)
    const right = digitCond(pb, r.int(0, 1) === 1)
    // True goes right (R / T), false goes left.
    const leaf = root.v ? (right.v ? 'IV' : 'III') : (left.v ? 'II' : 'I')
    const yes = { uz: 'R', ru: 'И', en: 'T' }
    const no = { uz: 'Y', ru: 'Л', en: 'F' }
    const fig = perLang((lg) => {
      const W = 560
      return svg(W, 300, ARROW_DEFS
        + box(280, 34, 250, 44, [root.t[lg]], C.violet, C.violetLine)
        + line(230, 56, 140, 118, { arrow: true }) + text(170, 80, no[lg], { italic: true, size: 17 })
        + line(330, 56, 420, 118, { arrow: true }) + text(392, 80, yes[lg], { italic: true, size: 17 })
        + box(140, 152, 250, 62, left.t[lg].split('|'), C.green, C.greenLine, 14)
        + box(420, 152, 250, 62, right.t[lg].split('|'), C.coral, C.coralLine, 14)
        + line(100, 184, 70, 242, { arrow: true }) + text(70, 210, no[lg], { italic: true })
        + line(180, 184, 210, 242, { arrow: true }) + text(212, 210, yes[lg], { italic: true })
        + line(380, 184, 350, 242, { arrow: true }) + text(350, 210, no[lg], { italic: true })
        + line(460, 184, 490, 242, { arrow: true }) + text(492, 210, yes[lg], { italic: true })
        + text(66, 270, 'I', { size: 22, weight: 600 }) + text(214, 270, 'II', { size: 22, weight: 600 })
        + text(346, 270, 'III', { size: 22, weight: 600 }) + text(494, 270, 'IV', { size: 22, weight: 600 }), 'tree')
    })
    const { options, answer } = choice(r, leaf, ['I', 'II', 'III', 'IV'].filter(v => v !== leaf))
    return {
      topic: 'p-trees', type: 'single', difficulty: 3, cols: 2,
      stem: l(
        `$X = ${x}$ va $K = ${k}$ sonlari berilgan. Sxemada shart rost bo‘lsa $R$ yo‘nalish bo‘ylab, yolg‘on bo‘lsa $Y$ yo‘nalish bo‘ylab yuriladi. Yo‘l qaysi raqamda tugaydi?`,
        `Даны числа $X = ${x}$ и $K = ${k}$. Если условие в схеме истинно, идём по стрелке $И$, если ложно — по стрелке $Л$. Где закончится путь?`,
        `$X = ${x}$ and $K = ${k}$. Follow $T$ when a statement in the chart is true and $F$ when it is false. Where does the path end?`
      ),
      figure: fig, options, answer,
      solution: l(
        `$X + K = ${s}$. Birinchi shart ${root.v ? 'rost' : 'yolg‘on'}, keyingisi ${(root.v ? right.v : left.v) ? 'rost' : 'yolg‘on'}: ${leaf}.`,
        `$X + K = ${s}$. Первое условие ${root.v ? 'истинно' : 'ложно'}, следующее ${(root.v ? right.v : left.v) ? 'истинно' : 'ложно'}: ${leaf}.`,
        `$X + K = ${s}$. The first statement is ${root.v ? 'true' : 'false'}, the next is ${(root.v ? right.v : left.v) ? 'true' : 'false'}: ${leaf}.`
      )
    }
  }
}

// ── Fractions ─────────────────────────────────────────────────────────────────────────────────

const FRACS: [number, number][] = [[2, 3], [3, 4], [4, 5], [5, 6], [5, 8], [7, 10], [7, 12], [3, 5], [5, 7], [7, 9], [9, 10], [11, 12], [4, 7], [5, 9]]
const SPOTS: L[] = [l('Maktab', 'Школа', 'School'), l('Kutubxona', 'Библиотека', 'Library'), l('Bozor', 'Рынок', 'Market'), l('Bog‘', 'Парк', 'Park'), l('Stadion', 'Стадион', 'Stadium'), l('Muzey', 'Музей', 'Museum')]
const fracMap: PrepGen = {
  key: 'fracmap', topic: 'p-fractions',
  make(r) {
    let fr: [number, number][] = []
    do fr = r.shuffle(FRACS).slice(0, 4)
    while (new Set(fr.map(([a, b]) => a / b)).size < 4)
    const spots = r.shuffle(SPOTS).slice(0, 4)
    const far = r.int(0, 1) === 1
    const vals = fr.map(([a, b]) => a / b)
    const pick = vals.indexOf(far ? Math.max(...vals) : Math.min(...vals))
    const pos: [number, number][] = [[90, 50], [470, 50], [470, 250], [90, 250]]
    const fig = perLang(lg => svg(560, 300, rect(4, 4, 552, 292, { fill: '#f1f5f9', stroke: C.grid, r: 18 })
      + pos.map(([x, y], i) => {
        const [a, b] = fr[i]!
        const mx = (x + 280) / 2
        const my = (y + 150) / 2
        return line(280, 150, x, y, { stroke: C.blueLine, sw: 2.5 })
          + rect(mx - 22, my - 26, 44, 52, { fill: 'white', stroke: C.grid, r: 6, sw: 1 })
          + text(mx, my - 11, a, { size: 15, weight: 600 }) + line(mx - 12, my, mx + 12, my, { sw: 1.5, stroke: C.ink }) + text(mx, my + 12, b, { size: 15, weight: 600 })
          + circle(x, y, 9, { fill: C.coral, stroke: C.coralLine })
          + text(x, y + (y < 150 ? -22 : 24), spots[i]![lg], { size: 15, weight: 600 })
      }).join('')
      + circle(280, 150, 12, { fill: C.greenLine, stroke: 'white', sw: 3 }), 'map'))
    const { options, answer } = choice(r, spots[pick]!, spots.filter((_, i) => i !== pick))
    const list = fr.map(([a, b], i) => `${spots[i]!.uz}: $\\frac{${a}}{${b}}$`).join(', ')
    return {
      topic: 'p-fractions', type: 'single', difficulty: 3, cols: 1,
      stem: l(
        `Xaritada Laylo turgan joy (yashil nuqta) va undan to‘rtta joygacha bo‘lgan masofalar (km) ko‘rsatilgan. Laylo qaysi joydan eng ${far ? 'uzoqda' : 'yaqinda'} turibdi?`,
        `На карте отмечено, где стоит Лейла (зелёная точка), и расстояния до четырёх мест (км). До какого места Лейле ${far ? 'дальше' : 'ближе'} всего?`,
        `The map shows where Laylo stands (green dot) and her distances to four places, in km. Which place is ${far ? 'farthest from' : 'closest to'} her?`
      ),
      figure: fig, options, answer,
      solution: l(`Kasrlarni umumiy maxrajga keltirib taqqoslaymiz (${list}). Eng ${far ? 'kattasi' : 'kichigi'}: ${spots[pick]!.uz}.`, `Приводим дроби к общему знаменателю и сравниваем. ${far ? 'Наибольшая' : 'Наименьшая'}: ${spots[pick]!.ru}.`, `Bring the fractions to a common denominator and compare. The ${far ? 'largest' : 'smallest'} is ${spots[pick]!.en}.`)
    }
  }
}

const fracOf: PrepGen = {
  key: 'fracof', topic: 'p-fractions',
  make(r) {
    const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6]] as [number, number][])
    const total = b * r.int(Math.ceil(8 / b), Math.floor(24 / b))
    const ate = (total * a) / b
    const gave = r.int(1, Math.max(1, total - ate - 1))
    const ans = total - ate - gave
    const cols = 8
    const rows = Math.ceil(total / cols)
    const fig = svg(cols * 46 + 8, rows * 46 + 8, Array.from({ length: total }, (_, i) => image(PIC('apple'), 4 + (i % cols) * 46, 4 + Math.floor(i / cols) * 46, 42, 42)).join(''), 'apples')
    const { options, answer } = choice(r, `$${ans}$`, nearNums(r, ans).map(v => `$${v}$`).concat([`$${total - ate}$`, `$${ate}$`]))
    return {
      topic: 'p-fractions', type: 'single', difficulty: 2,
      stem: l(
        `Savatda rasmdagicha olma bor edi. Oila olmalarning $\\frac{${a}}{${b}}$ qismini yedi, keyin qo‘shniga $${gave}$ ta olma berdi. Savatda nechta olma qoldi?`,
        `В корзине было столько яблок, сколько на рисунке. Семья съела $\\frac{${a}}{${b}}$ всех яблок, потом отдала соседям $${gave}$. Сколько яблок осталось?`,
        `The basket held the apples in the picture. The family ate $\\frac{${a}}{${b}}$ of them and then gave $${gave}$ to the neighbours. How many apples are left?`
      ),
      figure: fig, options, answer,
      solution: l(`Rasmda $${total}$ ta olma. $\\frac{${a}}{${b}}$ qismi: $${ate}$. $${total} - ${ate} - ${gave} = ${ans}$.`, `На рисунке $${total}$ яблок. $\\frac{${a}}{${b}}$ от них: $${ate}$. $${total} - ${ate} - ${gave} = ${ans}$.`, `There are $${total}$ apples. $\\frac{${a}}{${b}}$ of them is $${ate}$. $${total} - ${ate} - ${gave} = ${ans}$.`)
    }
  }
}

function roman(n: number) {
  const table: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let out = ''
  for (const [v, s] of table) while (n >= v) {
    out += s
    n -= v
  }
  return out
}
const romanGen: PrepGen = {
  key: 'roman', topic: 'p-roman',
  make(r) {
    const keys = ['I', 'V', 'X', 'L', 'C']
    if (r.int(0, 1)) {
      const n = r.int(14, 149)
      return {
        topic: 'p-roman', type: 'blanks', difficulty: 2, keys,
        stem: l(`$${n}$ sonini rim raqamlarida yozing: {{1}}`, `Запишите число $${n}$ римскими цифрами: {{1}}`, `Write $${n}$ in Roman numerals: {{1}}`),
        answer: { kind: 'parts', value: { 1: { kind: 'text', value: roman(n) } } },
        solution: same(`$${n}$ = ${roman(n)}`)
      }
    }
    const a = r.int(11, 60)
    const b = r.int(4, 39)
    return {
      topic: 'p-roman', type: 'blanks', difficulty: 3, keys,
      stem: l(`Hisoblang va javobni rim raqamlarida yozing: ${roman(a)} + ${roman(b)} = {{1}}`, `Вычислите и запишите ответ римскими цифрами: ${roman(a)} + ${roman(b)} = {{1}}`, `Work it out and write the answer in Roman numerals: ${roman(a)} + ${roman(b)} = {{1}}`),
      answer: { kind: 'parts', value: { 1: { kind: 'text', value: roman(a + b) } } },
      solution: same(`${roman(a)} = $${a}$, ${roman(b)} = $${b}$; $${a} + ${b} = ${a + b}$ = ${roman(a + b)}`)
    }
  }
}

// ── Word problems ─────────────────────────────────────────────────────────────────────────────

const motion: PrepGen = {
  key: 'motion', topic: 'p-motion',
  make(r) {
    const v1 = r.pick([40, 45, 50, 55, 60, 65, 70, 75, 80])
    const v2 = r.pick([10, 12, 15, 18, 20, 25])
    const t = r.int(2, 5)
    const toward = r.int(0, 1) === 1
    const d = toward ? (v1 + v2) * t : (v1 - v2) * t
    const unit = { uz: 'km/soat', ru: 'км/ч', en: 'km/h' }
    const fig = perLang(lg => svg(580, 150, ARROW_DEFS
      + line(40, 100, 540, 100, { sw: 4, stroke: '#94a3b8' })
      + circle(40, 100, 8, { fill: C.blueLine, stroke: C.blueLine }) + text(40, 128, 'A', { size: 18, weight: 700 })
      + circle(540, 100, 8, { fill: C.coralLine, stroke: C.coralLine }) + text(540, 128, 'B', { size: 18, weight: 700 })
      + text(290, 128, `${d} km`, { size: 16, weight: 600 })
      + line(60, 70, 170, 70, { arrow: true, stroke: C.blueLine, sw: 3 }) + text(115, 48, `${v1} ${unit[lg]}`, { size: 15 })
      + (toward
        ? line(520, 70, 410, 70, { arrow: true, stroke: C.coralLine, sw: 3 }) + text(465, 48, `${v2} ${unit[lg]}`, { size: 15 })
        : line(470, 70, 570, 70, { arrow: true, stroke: C.coralLine, sw: 3 }) + text(515, 48, `${v2} ${unit[lg]}`, { size: 15 })), 'road'))
    const { options, answer } = choice(r, l(`${t} soat`, `${t} ч`, `${t} h`), [t + 1, t - 1, t + 2, t * 2].filter(v => v > 0 && v !== t).map(v => l(`${v} soat`, `${v} ч`, `${v} h`)))
    return {
      topic: 'p-motion', type: 'single', difficulty: 3, cols: 2,
      stem: toward
        ? l(`A va B shaharlar orasidagi masofa $${d}$ km. A dan mashina ($${v1}$ km/soat), B dan velosipedchi ($${v2}$ km/soat) bir vaqtda bir-biriga qarab yo‘lga chiqdi. Ular necha soatdan keyin uchrashadi?`, `Расстояние между A и B — $${d}$ км. Из A выехала машина ($${v1}$ км/ч), из B одновременно навстречу ей — велосипедист ($${v2}$ км/ч). Через сколько часов они встретятся?`, `A and B are $${d}$ km apart. A car leaves A at $${v1}$ km/h and a cyclist leaves B at $${v2}$ km/h at the same time, towards each other. After how many hours do they meet?`)
        : l(`A dan mashina ($${v1}$ km/soat), undan $${d}$ km oldinda B dan velosipedchi ($${v2}$ km/soat) bir vaqtda bir tomonga yo‘lga chiqdi. Mashina velosipedchiga necha soatda yetib oladi?`, `Из A выехала машина ($${v1}$ км/ч), а одновременно в ту же сторону из B, что на $${d}$ км впереди, — велосипедист ($${v2}$ км/ч). Через сколько часов машина догонит велосипедиста?`, `A car leaves A at $${v1}$ km/h. At the same time a cyclist leaves B, $${d}$ km ahead, at $${v2}$ km/h in the same direction. After how many hours does the car catch up?`),
      figure: fig, options, answer,
      solution: toward
        ? l(`Yaqinlashish tezligi $${v1} + ${v2} = ${v1 + v2}$ km/soat. $${d} : ${v1 + v2} = ${t}$ soat.`, `Скорость сближения $${v1} + ${v2} = ${v1 + v2}$ км/ч. $${d} : ${v1 + v2} = ${t}$ ч.`, `They close in at $${v1} + ${v2} = ${v1 + v2}$ km/h. $${d} \\div ${v1 + v2} = ${t}$ h.`)
        : l(`Yaqinlashish tezligi $${v1} - ${v2} = ${v1 - v2}$ km/soat. $${d} : ${v1 - v2} = ${t}$ soat.`, `Скорость сближения $${v1} - ${v2} = ${v1 - v2}$ км/ч. $${d} : ${v1 - v2} = ${t}$ ч.`, `The gap closes at $${v1} - ${v2} = ${v1 - v2}$ km/h. $${d} \\div ${v1 - v2} = ${t}$ h.`)
    }
  }
}

const som = (n: number): L => l(`${int(n)} so‘m`, `${int(n)} сум`, `${int(n)} soum`)
const money: PrepGen = {
  key: 'money', topic: 'p-money',
  make(r) {
    if (r.int(0, 1)) {
      const p = r.int(4, 18) * 1000
      const d = r.pick([10, 20, 25, 30, 40, 50])
      const ans = (p * (100 - d)) / 100
      const { options, answer } = choice(r, som(ans), [(p * d) / 100, p - d * 100, ans - 1000, ans + 500, ans + 1000, p, ans - 500].filter(v => v > 0 && v !== ans).map(som))
      return {
        topic: 'p-money', type: 'single', difficulty: 2, cols: 2,
        stem: l(`Kitob $${int(p)}$ so‘m turardi. Chegirmada narxi $${d}\\%$ ga arzonladi. Kitob endi qancha turadi?`, `Книга стоила $${int(p)}$ сум. На распродаже она подешевела на $${d}\\%$. Сколько она стоит теперь?`, `A book cost $${int(p)}$ soum. In a sale its price fell by $${d}\\%$. What does it cost now?`),
        options, answer,
        solution: l(`$${int(p)}$ ning $${d}\\%$ i: $${int((p * d) / 100)}$. $${int(p)} - ${int((p * d) / 100)} = ${int(ans)}$ so‘m.`, `$${d}\\%$ от $${int(p)}$: $${int((p * d) / 100)}$. $${int(p)} - ${int((p * d) / 100)} = ${int(ans)}$ сум.`, `$${d}\\%$ of $${int(p)}$ is $${int((p * d) / 100)}$. $${int(p)} - ${int((p * d) / 100)} = ${int(ans)}$ soum.`)
      }
    }
    const n = r.int(2, 5)
    const pn = r.int(3, 9) * 1000
    const k = r.int(2, 6)
    const pk = r.int(1, 4) * 500
    const pay = Math.ceil((n * pn + k * pk + 1) / 10000) * 10000 + (r.int(0, 1) ? 0 : 10000)
    const ans = pay - n * pn - k * pk
    const { options, answer } = choice(r, som(ans), [ans + 1000, ans - 500, ans + 500, n * pn + k * pk].filter(v => v > 0 && v !== ans).map(som))
    return {
      topic: 'p-money', type: 'single', difficulty: 3, cols: 2,
      stem: l(`Aziza $${n}$ ta daftar ($${int(pn)}$ so‘mdan) va $${k}$ ta ruchka ($${int(pk)}$ so‘mdan) sotib olib, kassaga $${int(pay)}$ so‘m berdi. Unga qancha qaytim berishadi?`, `Азиза купила $${n}$ тетрадей по $${int(pn)}$ сум и $${k}$ ручек по $${int(pk)}$ сум и дала кассиру $${int(pay)}$ сум. Сколько сдачи она получит?`, `Aziza bought $${n}$ notebooks at $${int(pn)}$ soum each and $${k}$ pens at $${int(pk)}$ soum each. She paid $${int(pay)}$ soum. How much change does she get?`),
      options, answer,
      solution: l(`$${n} \\cdot ${int(pn)} + ${k} \\cdot ${int(pk)} = ${int(n * pn + k * pk)}$; $${int(pay)} - ${int(n * pn + k * pk)} = ${int(ans)}$.`, `$${n} \\cdot ${int(pn)} + ${k} \\cdot ${int(pk)} = ${int(n * pn + k * pk)}$; $${int(pay)} - ${int(n * pn + k * pk)} = ${int(ans)}$.`, `$${n} \\cdot ${int(pn)} + ${k} \\cdot ${int(pk)} = ${int(n * pn + k * pk)}$; $${int(pay)} - ${int(n * pn + k * pk)} = ${int(ans)}$.`)
    }
  }
}

const sharing: PrepGen = {
  key: 'sharing', topic: 'p-sharing',
  make(r) {
    const k = r.int(3, 7)
    const q = r.int(2, 5)
    const rem = r.int(1, k - 1)
    const n = k * q + rem
    const cols = 9
    const fig = svg(cols * 40 + 8, Math.ceil(n / cols) * 40 + 8, Array.from({ length: n }, (_, i) => image(PIC('candy'), 4 + (i % cols) * 40, 4 + Math.floor(i / cols) * 40, 36, 36)).join(''), 'candies')
    return {
      topic: 'p-sharing', type: 'blanks', difficulty: 2,
      stem: l(`Rasmdagi konfetlar $${k}$ ta bolaga teng bo‘lib berildi. Har bir bolaga {{1}} tadan konfet tegdi va {{2}} ta konfet ortib qoldi.`, `Конфеты с рисунка поровну раздали $${k}$ детям. Каждому досталось по {{1}} конфеты, и {{2}} конфет осталось.`, `The sweets in the picture were shared equally among $${k}$ children. Each child got {{1}} sweets and {{2}} were left over.`),
      figure: fig,
      answer: { kind: 'parts', value: { 1: { kind: 'number', value: String(q) }, 2: { kind: 'number', value: String(rem) } } },
      solution: l(`Rasmda $${n}$ ta konfet. $${n} = ${k} \\cdot ${q} + ${rem}$.`, `На рисунке $${n}$ конфет. $${n} = ${k} \\cdot ${q} + ${rem}$.`, `There are $${n}$ sweets. $${n} = ${k} \\cdot ${q} + ${rem}$.`)
    }
  }
}

const age: PrepGen = {
  key: 'age', topic: 'p-age',
  make(r) {
    for (;;) {
      const s = r.int(4, 14)
      const k = r.int(2, 4)
      const x = r.int(2, 12)
      const f = k * (s + x) - x
      if (f - s < 20 || f > 52) continue
      const { options, answer } = choice(r, l(`${x} yildan keyin`, `через ${x} лет`, `in ${x} years`), [x + 1, x - 1, x + 2, x + 3, f - s].filter(v => v > 0 && v !== x).map(v => l(`${v} yildan keyin`, `через ${v} лет`, `in ${v} years`)))
      return {
        topic: 'p-age', type: 'single', difficulty: 3, cols: 2,
        stem: l(`Otasi $${f}$ yoshda, o‘g‘li $${s}$ yoshda. Necha yildan keyin otasi o‘g‘lidan $${k}$ marta katta bo‘ladi?`, `Отцу $${f}$ лет, сыну $${s}$. Через сколько лет отец будет в $${k}$ раза старше сына?`, `A father is $${f}$ and his son is $${s}$. In how many years will the father be $${k}$ times as old as his son?`),
        options, answer,
        solution: l(`$${f} + x = ${k}(${s} + x)$, bundan $x = ${x}$. Tekshiruv: $${f + x} = ${k} \\cdot ${s + x}$.`, `$${f} + x = ${k}(${s} + x)$, отсюда $x = ${x}$. Проверка: $${f + x} = ${k} \\cdot ${s + x}$.`, `$${f} + x = ${k}(${s} + x)$, so $x = ${x}$. Check: $${f + x} = ${k} \\cdot ${s + x}$.`)
      }
    }
  }
}

const average: PrepGen = {
  key: 'average', topic: 'p-charts',
  make(r) {
    for (;;) {
      const n = r.int(3, 5)
      const a = r.int(70, 86)
      const b = a + r.int(1, 4)
      const x = (n + 1) * b - n * a
      if (x > 100) continue
      const { options, answer } = choice(r, `$${x}$`, nearNums(r, x, [2, -2, 4, -4, 5, -5]).filter(v => v <= 100).map(v => `$${v}$`))
      return {
        topic: 'p-charts', type: 'single', difficulty: 3,
        stem: l(`Malikaning $${n}$ ta test natijasining o‘rtachasi $${a}$ ball. Keyingi testda nechta ball olsa, o‘rtacha $${b}$ ballga chiqadi?`, `Среднее Малики за $${n}$ теста — $${a}$ балла. Сколько баллов ей нужно в следующем тесте, чтобы среднее стало $${b}$?`, `Malika's average over $${n}$ tests is $${a}$. What must she score on the next test to raise her average to $${b}$?`),
        options, answer,
        solution: l(`Kerakli yig‘indi $${n + 1} \\cdot ${b} = ${(n + 1) * b}$, hozirgisi $${n} \\cdot ${a} = ${n * a}$. $${(n + 1) * b} - ${n * a} = ${x}$.`, `Нужная сумма $${n + 1} \\cdot ${b} = ${(n + 1) * b}$, сейчас $${n} \\cdot ${a} = ${n * a}$. $${(n + 1) * b} - ${n * a} = ${x}$.`, `She needs a total of $${n + 1} \\cdot ${b} = ${(n + 1) * b}$ and has $${n} \\cdot ${a} = ${n * a}$. $${(n + 1) * b} - ${n * a} = ${x}$.`)
      }
    }
  }
}

const buses: PrepGen = {
  key: 'buses', topic: 'p-divis',
  make(r) {
    for (;;) {
      const a = r.pick([6, 8, 9, 10, 12, 15])
      const b = r.pick([8, 9, 10, 12, 14, 15, 18, 20])
      const lcm = (a * b) / gcd(a, b)
      if (a === b || lcm > 120 || lcm === Math.max(a, b)) continue
      const h0 = r.int(6, 8)
      const t = (m: number) => `${h0 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
      const { options, answer } = choice(r, t(lcm), [a * b, a + b, lcm / 2, lcm + a, lcm + b, 2 * Math.max(a, b), lcm - Math.min(a, b)].filter(v => v !== lcm && v > 0 && Number.isInteger(v)).map(t))
      return {
        topic: 'p-divis', type: 'single', difficulty: 3, cols: 2,
        stem: l(`Bekatdan 1-avtobus har $${a}$ daqiqada, 2-avtobus har $${b}$ daqiqada jo‘naydi. Soat $${h0}{:}00$ da ikkalasi birga jo‘nadi. Ular keyingi safar soat nechada birga jo‘naydi?`, `С остановки автобус №1 уходит каждые $${a}$ минут, автобус №2 — каждые $${b}$ минут. В $${h0}{:}00$ они ушли вместе. Когда они в следующий раз уйдут вместе?`, `Bus 1 leaves the stop every $${a}$ minutes and bus 2 every $${b}$ minutes. They left together at $${h0}{:}00$. When do they next leave together?`),
        options, answer,
        solution: l(`EKUK$(${a}, ${b}) = ${lcm}$ daqiqa: ${t(lcm)}.`, `НОК$(${a}, ${b}) = ${lcm}$ минут: ${t(lcm)}.`, `LCM$(${a}, ${b}) = ${lcm}$ minutes: ${t(lcm)}.`)
      }
    }
  }
}

// ── Geometry ──────────────────────────────────────────────────────────────────────────────────

const lShape: PrepGen = {
  key: 'lshape', topic: 'p-area',
  make(r) {
    const W = r.int(8, 16)
    const H = r.int(6, 12)
    const w = r.int(2, W - 3)
    const h = r.int(2, H - 3)
    const area = W * H - w * h
    const per = 2 * (W + H)
    const askArea = r.int(0, 1) === 1
    const s = 300 / Math.max(W, H)
    const X = (v: number) => 60 + v * s
    const Y = (v: number) => 30 + v * s
    const pts: [number, number][] = [[X(0), Y(0)], [X(W - w), Y(0)], [X(W - w), Y(h)], [X(W), Y(h)], [X(W), Y(H)], [X(0), Y(H)]]
    const fig = svg(X(W) + 60, Y(H) + 46, poly(pts, { fill: C.blue, stroke: C.blueLine, sw: 2.5 })
      + text((X(0) + X(W)) / 2, Y(H) + 22, `${W} cm`, { size: 15, weight: 600 })
      + text(X(0) - 30, (Y(0) + Y(H)) / 2, `${H} cm`, { size: 15, weight: 600 })
      + text((X(0) + X(W - w)) / 2, Y(0) - 14, `${W - w} cm`, { size: 15, weight: 600 })
      + text(X(W) + 32, (Y(h) + Y(H)) / 2, `${H - h} cm`, { size: 15, weight: 600 }), 'shape')
    const ans = askArea ? area : per
    const unit = askArea ? ' cm^2' : ' cm'
    const wrong = askArea ? [W * H, area + w, area - h, W * H - w - h, per] : [per - 2 * w, per + 2 * h, W + H, area, per - 4]
    const { options, answer } = choice(r, `$${ans}\\text{${unit.replace('^2', '')}}${askArea ? '^2' : ''}$`, wrong.filter(v => v > 0 && v !== ans).map(v => `$${v}\\text{${unit.replace('^2', '')}}${askArea ? '^2' : ''}$`))
    return {
      topic: 'p-area', type: 'single', difficulty: 3, cols: 2,
      stem: askArea ? l('Rasmdagi shaklning yuzini toping.', 'Найдите площадь фигуры на рисунке.', 'Find the area of the shape.') : l('Rasmdagi shaklning perimetrini toping.', 'Найдите периметр фигуры на рисунке.', 'Find the perimeter of the shape.'),
      figure: fig, options, answer,
      solution: askArea
        ? l(`Katta to‘g‘ri to‘rtburchak $${W} \\cdot ${H} = ${W * H}$, kesilgan qismi $${w} \\cdot ${h} = ${w * h}$. $${W * H} - ${w * h} = ${area}$ cm².`, `Большой прямоугольник $${W} \\cdot ${H} = ${W * H}$, вырезано $${w} \\cdot ${h} = ${w * h}$. $${W * H} - ${w * h} = ${area}$ см².`, `The full rectangle is $${W} \\cdot ${H} = ${W * H}$; the cut-out is $${w} \\cdot ${h} = ${w * h}$. $${W * H} - ${w * h} = ${area}$ cm².`)
        : l(`Zinapoyali shaklning perimetri katta to‘g‘ri to‘rtburchaknikiga teng: $2(${W} + ${H}) = ${per}$ cm.`, `Периметр «ступенчатой» фигуры равен периметру большого прямоугольника: $2(${W} + ${H}) = ${per}$ см.`, `The stepped shape has the same perimeter as the full rectangle: $2(${W} + ${H}) = ${per}$ cm.`)
    }
  }
}

const gridShape: PrepGen = {
  key: 'grid', topic: 'p-area',
  make(r) {
    const COLS = 7
    const ROWS = 5
    const cells = new Set<string>(['3,2'])
    const target = r.int(6, 11)
    while (cells.size < target) {
      const [cx, cy] = r.pick([...cells]).split(',').map(Number) as [number, number]
      const [dx, dy] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][])
      const nx = cx + dx
      const ny = cy + dy
      if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) cells.add(`${nx},${ny}`)
    }
    let shared = 0
    for (const c of cells) {
      const [x, y] = c.split(',').map(Number) as [number, number]
      if (cells.has(`${x + 1},${y}`)) shared++
      if (cells.has(`${x},${y + 1}`)) shared++
    }
    const per = 4 * cells.size - 2 * shared
    const S = 44
    const body = Array.from({ length: COLS * ROWS }, (_, i) => rect(10 + (i % COLS) * S, 10 + Math.floor(i / COLS) * S, S, S, { stroke: C.grid, sw: 1, fill: cells.has(`${i % COLS},${Math.floor(i / COLS)}`) ? '#fcd34d' : 'white' })).join('')
    const { options, answer } = choice(r, `$${per}$ cm`, nearNums(r, per, [2, -2, 4, -4, 1]).map(v => `$${v}$ cm`).concat([`$${cells.size}$ cm`]))
    return {
      topic: 'p-area', type: 'single', difficulty: 2, cols: 2,
      stem: l('Har bir katakning tomoni $1$ cm. Bo‘yalgan shaklning perimetri nechaga teng?', 'Сторона каждой клетки $1$ см. Чему равен периметр закрашенной фигуры?', 'Each square has a side of $1$ cm. What is the perimeter of the shaded shape?'),
      figure: svg(COLS * S + 20, ROWS * S + 20, body, 'grid'),
      options, answer,
      solution: l(`$${cells.size}$ ta katak, $${shared}$ ta umumiy tomon: $4 \\cdot ${cells.size} - 2 \\cdot ${shared} = ${per}$ cm.`, `$${cells.size}$ клеток, $${shared}$ общих сторон: $4 \\cdot ${cells.size} - 2 \\cdot ${shared} = ${per}$ см.`, `$${cells.size}$ squares with $${shared}$ shared sides: $4 \\cdot ${cells.size} - 2 \\cdot ${shared} = ${per}$ cm.`)
    }
  }
}

const clock: PrepGen = {
  key: 'clock', topic: 'p-angles',
  make(r) {
    for (;;) {
      const h = r.int(1, 12)
      const m = r.pick([0, 10, 20, 30, 40, 50, 15, 45])
      let a = Math.abs(30 * h - 5.5 * m)
      if (a > 180) a = 360 - a
      if (!Number.isInteger(a) || a === 0 || a === 180) continue
      const cx = 120
      const cy = 120
      const R = 100
      const ticks = Array.from({ length: 12 }, (_, i) => {
        const t = (i * Math.PI) / 6
        return line(cx + Math.sin(t) * (R - 10), cy - Math.cos(t) * (R - 10), cx + Math.sin(t) * R, cy - Math.cos(t) * R, { sw: 3 })
          + text(cx + Math.sin(t) * (R - 26), cy - Math.cos(t) * (R - 26), i === 0 ? 12 : i, { size: 15, weight: 600 })
      }).join('')
      const ha = (((h % 12) + m / 60) * Math.PI) / 6
      const ma = (m * Math.PI) / 30
      const fig = svg(240, 240, circle(cx, cy, R, { fill: '#fffbeb', stroke: C.yellowLine, sw: 4 }) + ticks
        + line(cx, cy, cx + Math.sin(ha) * 52, cy - Math.cos(ha) * 52, { sw: 6, stroke: C.ink })
        + line(cx, cy, cx + Math.sin(ma) * 78, cy - Math.cos(ma) * 78, { sw: 4, stroke: C.blueLine })
        + circle(cx, cy, 6, { fill: C.ink, stroke: C.ink }), 'clock')
      const { options, answer } = choice(r, `$${a}^\\circ$`, [a + 30, a - 30, a + 15, a - 15, 360 - a, a + 5].filter(v => v > 0 && v < 360 && v !== a).map(v => `$${v}^\\circ$`))
      const time = `${h}:${String(m).padStart(2, '0')}`
      return {
        topic: 'p-angles', type: 'single', difficulty: 3, cols: 2,
        stem: l(`Soat ${time} ni ko‘rsatmoqda. Soat va minut millari orasidagi (kichik) burchakni toping.`, `Часы показывают ${time}. Найдите (меньший) угол между часовой и минутной стрелками.`, `The clock shows ${time}. Find the smaller angle between the hour and minute hands.`),
        figure: fig, options, answer,
        solution: l(`Minut mili: $${m} \\cdot 6^\\circ = ${m * 6}^\\circ$, soat mili: $${h % 12} \\cdot 30^\\circ + ${m} \\cdot 0{,}5^\\circ = ${(h % 12) * 30 + m / 2}^\\circ$. Farq: $${a}^\\circ$.`, `Минутная стрелка: $${m * 6}^\\circ$, часовая: $${(h % 12) * 30 + m / 2}^\\circ$. Разница: $${a}^\\circ$.`, `Minute hand: $${m * 6}^\\circ$; hour hand: $${(h % 12) * 30 + m / 2}^\\circ$. The difference is $${a}^\\circ$.`)
      }
    }
  }
}

const triangles: PrepGen = {
  key: 'triangles', topic: 'p-counting',
  make(r) {
    const n = r.int(1, 4)
    const cross = r.int(0, 1) === 1
    const seg = n + 1
    const ans = ((seg * (seg + 1)) / 2) * (cross ? 2 : 1)
    const A: [number, number] = [200, 20]
    const B: [number, number] = [20, 230]
    const Cc: [number, number] = [380, 230]
    let body = poly([A, B, Cc], { fill: C.yellow, stroke: C.yellowLine, sw: 2.5 })
    for (let i = 1; i <= n; i++) {
      const x = B[0] + ((Cc[0] - B[0]) * i) / seg
      body += line(A[0], A[1], x, 230, { stroke: C.yellowLine, sw: 2 })
    }
    if (cross) body += line(B[0] + (A[0] - B[0]) * 0.45, B[1] + (A[1] - B[1]) * 0.45, Cc[0] + (A[0] - Cc[0]) * 0.45, Cc[1] + (A[1] - Cc[1]) * 0.45, { stroke: C.yellowLine, sw: 2 })
    const { options, answer } = choice(r, `$${ans}$`, nearNums(r, ans, [1, -1, 2, -2, 3, -3]).map(v => `$${v}$`))
    return {
      topic: 'p-counting', type: 'single', difficulty: cross ? 4 : 3, cols: 2,
      stem: l('Rasmda nechta uchburchak bor?', 'Сколько треугольников на рисунке?', 'How many triangles are in the picture?'),
      figure: svg(400, 250, body, 'triangles'), options, answer,
      solution: cross
        ? l(`Asos $${seg}$ bo‘lakka bo‘lingan: har bir qatlamda $1 + 2 + … + ${seg} = ${ans / 2}$ ta uchburchak, ikki qatlam: $${ans}$.`, `Основание разбито на $${seg}$ частей: в каждом «слое» $1 + 2 + … + ${seg} = ${ans / 2}$ треугольников, слоёв два: $${ans}$.`, `The base is cut into $${seg}$ parts, giving $1 + 2 + … + ${seg} = ${ans / 2}$ triangles per layer, and there are two layers: $${ans}$.`)
        : l(`Asos $${seg}$ bo‘lakka bo‘lingan: $1 + 2 + … + ${seg} = ${ans}$.`, `Основание разбито на $${seg}$ частей: $1 + 2 + … + ${seg} = ${ans}$.`, `The base is cut into $${seg}$ parts: $1 + 2 + … + ${seg} = ${ans}$.`)
    }
  }
}

const cubes: PrepGen = {
  key: 'cubes', topic: 'p-cubes',
  make(r) {
    const h = Array.from({ length: 9 }, () => r.int(0, 3))
    if (h.every(v => v === 0)) h[4] = 2
    const sum = h.reduce((a, b) => a + b, 0)
    const fill = r.int(0, 1) === 1
    const ans = fill ? 27 - sum : sum
    const S = 64
    const body = h.map((v, i) => rect(10 + (i % 3) * S, 10 + Math.floor(i / 3) * S, S, S, { fill: v ? ['', '#dbeafe', '#93c5fd', '#60a5fa'][v] : 'white', stroke: C.blueLine }) + text(10 + (i % 3) * S + S / 2, 10 + Math.floor(i / 3) * S + S / 2, v, { size: 22, weight: 700 })).join('')
    const { options, answer } = choice(r, `$${ans}$`, nearNums(r, ans, [1, -1, 2, -2, 3, 9]).map(v => `$${v}$`))
    return {
      topic: 'p-cubes', type: 'single', difficulty: 2, cols: 2,
      stem: fill
        ? l('Kublardan qurilgan qurilmaning ustidan ko‘rinishi berilgan: har bir katakdagi son u yerdagi kublar ustuni balandligi. Uni $3 \\times 3 \\times 3$ o‘lchamli kubga to‘ldirish uchun yana nechta kub kerak?', 'Дан вид сверху на постройку из кубиков: число в клетке — высота столбика. Сколько кубиков нужно добавить, чтобы получился куб $3 \\times 3 \\times 3$?', 'This is a top view of a building made of cubes; each number is the height of that column. How many more cubes are needed to make a $3 \\times 3 \\times 3$ cube?')
        : l('Kublardan qurilgan qurilmaning ustidan ko‘rinishi berilgan: har bir katakdagi son u yerdagi kublar ustuni balandligi. Qurilmada nechta kub bor?', 'Дан вид сверху на постройку из кубиков: число в клетке — высота столбика. Сколько кубиков в постройке?', 'This is a top view of a building made of cubes; each number is the height of that column. How many cubes are there?'),
      figure: svg(3 * S + 20, 3 * S + 20, body, 'cubes'), options, answer,
      solution: fill
        ? l(`Qurilmada $${h.join(' + ')} = ${sum}$ ta kub. $27 - ${sum} = ${ans}$.`, `В постройке $${sum}$ кубиков. $27 - ${sum} = ${ans}$.`, `The building has $${sum}$ cubes. $27 - ${sum} = ${ans}$.`)
        : l(`$${h.join(' + ')} = ${sum}$.`, `$${h.join(' + ')} = ${sum}$.`, `$${h.join(' + ')} = ${sum}$.`)
    }
  }
}

// ── Data ──────────────────────────────────────────────────────────────────────────────────────

const DAYS: L[] = [l('Du', 'Пн', 'Mon'), l('Se', 'Вт', 'Tue'), l('Chor', 'Ср', 'Wed'), l('Pay', 'Чт', 'Thu'), l('Ju', 'Пт', 'Fri')]
const barChart: PrepGen = {
  key: 'bars', topic: 'p-charts',
  make(r) {
    let v: number[] = []
    do v = DAYS.map(() => r.int(2, 12))
    while (new Set(v).size < 4)
    const max = Math.max(...v)
    const min = Math.min(...v)
    const total = r.int(0, 1) === 1
    const ans = total ? v.reduce((a, b) => a + b, 0) : max - min
    const H = 220
    const unit = 16
    const fig = perLang(lg => svg(440, H + 40, Array.from({ length: 7 }, (_, i) => line(40, H - i * 2 * unit, 430, H - i * 2 * unit, { stroke: C.grid, sw: 1 }) + text(26, H - i * 2 * unit, i * 2, { size: 13, anchor: 'end' })).join('')
      + v.map((n, i) => rect(60 + i * 74, H - n * unit, 46, n * unit, { fill: ['#93c5fd', '#fcd34d', '#86efac', '#fca5a5', '#c4b5fd'][i]!, stroke: 'none', r: 4 }) + text(83 + i * 74, H + 18, DAYS[i]![lg], { size: 14, weight: 600 })).join(''), 'chart'))
    const { options, answer } = choice(r, `$${ans}$`, nearNums(r, ans, [1, -1, 2, -2, 3]).map(x => `$${x}$`))
    return {
      topic: 'p-charts', type: 'single', difficulty: 2, cols: 2,
      stem: total
        ? l('Diagrammada Sardor besh kunda o‘qigan kitob sahifalari (o‘ntalab) ko‘rsatilgan. Hammasi bo‘lib necha o‘nta sahifa o‘qigan?', 'На диаграмме — сколько десятков страниц Сардор прочитал за пять дней. Сколько всего десятков страниц он прочитал?', 'The chart shows how many tens of pages Sardor read on five days. How many tens of pages did he read in all?')
        : l('Diagrammada Sardor besh kunda o‘qigan kitob sahifalari (o‘ntalab) ko‘rsatilgan. Eng ko‘p o‘qigan kuni eng kam o‘qigan kunidan necha o‘nta ko‘p sahifa o‘qigan?', 'На диаграмме — сколько десятков страниц Сардор прочитал за пять дней. На сколько десятков страниц больше он прочитал в самый «читающий» день, чем в самый «ленивый»?', 'The chart shows how many tens of pages Sardor read on five days. How many more tens did he read on his best day than on his slowest?'),
      figure: fig, options, answer,
      solution: total ? same(`$${v.join(' + ')} = ${ans}$`) : same(`$${max} - ${min} = ${ans}$`)
    }
  }
}

const weights: PrepGen = {
  key: 'weights', topic: 'p-charts',
  make(r) {
    const lo = r.int(2800, 3300) / 100
    const hi = r.int(4100, 4700) / 100
    const v = (a: number, b: number) => Math.round(r.int(a * 100, b * 100)) / 100
    const valid = () => r.shuffle([v(lo + 0.5, hi - 0.5), v(lo + 0.5, hi - 0.5), v(hi + 0.3, hi + 6)])
    const belowLo = () => r.shuffle([v(lo - 4, lo - 0.3), v(lo + 0.5, hi - 0.5), v(hi + 0.3, hi + 6)])
    const noTop = () => r.shuffle([v(lo + 0.5, hi - 0.5), v(lo + 0.5, hi - 0.5), v(lo + 0.5, hi - 0.5)])
    const kinds = r.shuffle([valid, valid, r.pick([belowLo, noTop]), r.pick([belowLo, noTop])])
    const sets = kinds.map(k => ({ set: k(), bad: k !== valid }))
    const fmt = (s: number[], lg: Lang) => s.map(x => dec(x, lg)).join(lg === 'en' ? ', ' : '; ')
    const fig = perLang(lg => svg(420, 290,
      text(90, 18, { uz: 'Eng og‘ir', ru: 'Самый тяжёлый', en: 'Heaviest' }[lg], { size: 15, weight: 600 })
      + text(90, 40, `${dec(hi, lg)} kg`, { size: 15 })
      + image(PIC('boy'), 30, 52, 120, 230)
      + text(300, 18, { uz: 'Eng yengil', ru: 'Самая лёгкая', en: 'Lightest' }[lg], { size: 15, weight: 600 })
      + text(300, 40, `${dec(lo, lg)} kg`, { size: 15 })
      + image(PIC('girl'), 240, 52, 120, 230), 'students'))
    return {
      topic: 'p-charts', type: 'multi', difficulty: 4, cols: 1,
      stem: l(
        'Sinfga $3$ ta yangi o‘quvchi qo‘shildi. Shundan keyin sinfdagi eng yengil o‘quvchi o‘zgarmadi, eng og‘ir o‘quvchi esa o‘zgardi. Yangi o‘quvchilarning og‘irligi (kg) qaysi variantda bo‘lishi mumkin emas?',
        'В класс пришли $3$ новых ученика. После этого самый лёгкий ученик класса остался прежним, а самый тяжёлый сменился. Какими не могут быть веса (кг) новых учеников?',
        'Three new pupils joined the class. After that the lightest pupil in the class stayed the same, but the heaviest changed. Which sets of weights (kg) are impossible for the new pupils?'
      ),
      figure: fig,
      options: sets.map(s => perLang(lg => fmt(s.set, lg))),
      answer: { kind: 'choices', value: sets.map((s, i) => (s.bad ? LET[i]! : '')).filter(Boolean) },
      solution: l(
        `Hammasi ${dec(lo, 'uz')} kg dan og‘ir bo‘lishi va kamida bittasi ${dec(hi, 'uz')} kg dan og‘ir bo‘lishi kerak.`,
        `Все должны весить больше ${dec(lo, 'ru')} кг, и хотя бы один — больше ${dec(hi, 'ru')} кг.`,
        `All three must weigh more than ${dec(lo, 'en')} kg, and at least one more than ${dec(hi, 'en')} kg.`
      )
    }
  }
}

const WEEK: L[] = [l('dushanba', 'понедельник', 'Monday'), l('seshanba', 'вторник', 'Tuesday'), l('chorshanba', 'среда', 'Wednesday'), l('payshanba', 'четверг', 'Thursday'), l('juma', 'пятница', 'Friday'), l('shanba', 'суббота', 'Saturday'), l('yakshanba', 'воскресенье', 'Sunday')]
const MONTHS: L[] = [l('mart', 'марта', 'March'), l('aprel', 'апреля', 'April'), l('may', 'мая', 'May'), l('oktabr', 'октября', 'October')]
const calendar: PrepGen = {
  key: 'calendar', topic: 'p-time',
  make(r) {
    const w0 = r.int(0, 6)
    const d = r.int(12, 30)
    const mo = r.pick(MONTHS)
    const ans = (w0 + d - 1) % 7
    const { options, answer } = choice(r, WEEK[ans]!, r.shuffle(WEEK.filter((_, i) => i !== ans)), 5)
    return {
      topic: 'p-time', type: 'single', difficulty: 2, cols: 2,
      stem: l(`$1$-${mo.uz} ${WEEK[w0]!.uz} kuni edi. $${d}$-${mo.uz} haftaning qaysi kuni?`, `$1$ ${mo.ru} был ${WEEK[w0]!.ru}. Какой день недели $${d}$ ${mo.ru}?`, `$1$ ${mo.en} was a ${WEEK[w0]!.en}. What day of the week is ${mo.en} $${d}$?`),
      options, answer,
      solution: l(`$${d} - 1 = ${d - 1}$ kun o‘tadi, $${d - 1} = 7 \\cdot ${Math.floor((d - 1) / 7)} + ${(d - 1) % 7}$: ${WEEK[ans]!.uz}.`, `Проходит $${d - 1}$ дней, $${d - 1} = 7 \\cdot ${Math.floor((d - 1) / 7)} + ${(d - 1) % 7}$: ${WEEK[ans]!.ru}.`, `$${d - 1}$ days pass, $${d - 1} = 7 \\cdot ${Math.floor((d - 1) / 7)} + ${(d - 1) % 7}$: ${WEEK[ans]!.en}.`)
    }
  }
}

// ── Logic ─────────────────────────────────────────────────────────────────────────────────────

const sequence: PrepGen = {
  key: 'sequence', topic: 'p-patterns',
  make(r) {
    const kind = r.int(0, 4)
    let terms: number[]
    let rule: L
    if (kind === 0) {
      const a = r.int(2, 30)
      const d = r.int(3, 14)
      terms = Array.from({ length: 6 }, (_, i) => a + i * d)
      rule = l(`Har safar $${d}$ qo‘shiladi.`, `Каждый раз прибавляется $${d}$.`, `Add $${d}$ each time.`)
    } else if (kind === 1) {
      const a = r.int(20, 50)
      const p = r.int(5, 12)
      const q = r.int(2, p - 2)
      terms = [a]
      for (let i = 1; i < 6; i++) terms.push(terms[i - 1]! + (i % 2 ? p : -q))
      rule = l(`Navbat bilan $+${p}$ va $-${q}$.`, `По очереди $+${p}$ и $-${q}$.`, `Alternately $+${p}$ and $-${q}$.`)
    } else if (kind === 2) {
      const a = r.int(1, 5)
      terms = [a]
      for (let i = 1; i < 6; i++) terms.push(terms[i - 1]! * 2 + 1)
      rule = l('Har bir son oldingisining ikkilanganidan $1$ ta ko‘p.', 'Каждое число — удвоенное предыдущее плюс $1$.', 'Each number is double the one before, plus $1$.')
    } else if (kind === 3) {
      const c = r.int(0, 5)
      const s = r.int(1, 4)
      terms = Array.from({ length: 6 }, (_, i) => (s + i) ** 2 + c)
      rule = l(`Ketma-ket sonlar kvadratlari${c ? ` $+ ${c}$` : ''}.`, `Квадраты подряд идущих чисел${c ? ` $+ ${c}$` : ''}.`, `Squares of consecutive numbers${c ? ` $+ ${c}$` : ''}.`)
    } else {
      const a = r.int(1, 6)
      const b = r.int(1, 6)
      terms = [a, b]
      for (let i = 2; i < 6; i++) terms.push(terms[i - 1]! + terms[i - 2]!)
      rule = l('Har bir son oldingi ikkita son yig‘indisi.', 'Каждое число — сумма двух предыдущих.', 'Each number is the sum of the two before it.')
    }
    const ans = terms[5]!
    const shown = terms.slice(0, 5).map(t => `$${t}$`).join(', ')
    const { options, answer } = choice(r, `$${ans}$`, nearNums(r, ans, [1, -1, 2, -2, 3, 4, -4]).map(v => `$${v}$`))
    return {
      topic: 'p-patterns', type: 'single', difficulty: kind > 1 ? 3 : 2, cols: 2,
      stem: l(`Qonuniyatni toping va keyingi sonni yozing: ${shown}, …`, `Найдите закономерность и следующее число: ${shown}, …`, `Find the rule and the next number: ${shown}, …`),
      options, answer,
      solution: perLang(lg => `${rule[lg]} → $${ans}$`)
    }
  }
}

const dots: PrepGen = {
  key: 'dots', topic: 'p-patterns',
  make(r) {
    const PAT = [
      { f: (n: number) => 2 * n + 1, cells: (n: number) => [...Array.from({ length: n + 1 }, (_, i) => [0, i]), ...Array.from({ length: n }, (_, i) => [i + 1, n])] as [number, number][], rule: l('L harfi', 'буква L', 'an L shape') },
      { f: (n: number) => 4 * n, cells: (n: number) => { const s = n + 1; const out: [number, number][] = []; for (let x = 0; x < s; x++) for (let y = 0; y < s; y++) if (x === 0 || y === 0 || x === s - 1 || y === s - 1) out.push([x, y]); return out }, rule: l('kvadrat ramka', 'квадратная рамка', 'a square frame') },
      { f: (n: number) => 4 * n + 1, cells: (n: number) => [[n, n], ...Array.from({ length: n }, (_, i) => [[n, i], [n, 2 * n - i], [i, n], [2 * n - i, n]]).flat()] as [number, number][], rule: l('plyus belgisi', 'знак плюс', 'a plus sign') },
      { f: (n: number) => n * (n + 1), cells: (n: number) => { const out: [number, number][] = []; for (let x = 0; x < n + 1; x++) for (let y = 0; y < n; y++) out.push([x, y]); return out }, rule: l('to‘g‘ri to‘rtburchak', 'прямоугольник', 'a rectangle') }
    ]
    const p = r.pick(PAT)
    const k = r.int(8, 15)
    const ans = p.f(k)
    const S = 12
    let x0 = 10
    let body = ''
    for (let n = 1; n <= 3; n++) {
      const cells = p.cells(n)
      const w = Math.max(...cells.map(c => c[0])) + 1
      const h = Math.max(...cells.map(c => c[1])) + 1
      body += cells.map(([x, y]) => circle(x0 + x * S * 1.6 + S, 34 + y * S * 1.6 + S, S / 2 + 1, { fill: C.blueLine, stroke: C.blueLine, sw: 1 })).join('')
      body += text(x0 + (w * S * 1.6) / 2 + S / 2, 34 + h * S * 1.6 + 26, `${n}`, { size: 15, weight: 700 })
      x0 += w * S * 1.6 + 46
    }
    const { options, answer } = choice(r, `$${ans}$`, [p.f(k - 1), p.f(k + 1), ans + 1, ans - 2, k * 3].filter(v => v !== ans && v > 0).map(v => `$${v}$`))
    return {
      topic: 'p-patterns', type: 'single', difficulty: 3, cols: 2,
      stem: l(`Rasmda shakllarning dastlabki uchtasi berilgan. $${k}$-shaklda nechta nuqta bo‘ladi?`, `На рисунке — первые три фигуры. Сколько точек будет в $${k}$-й фигуре?`, `The picture shows the first three figures. How many dots are in figure $${k}$?`),
      figure: svg(x0, 150, body, 'pattern'), options, answer,
      solution: l(`Shakllar: $${p.f(1)}, ${p.f(2)}, ${p.f(3)}, …$ (${p.rule.uz}). $${k}$-shakl: $${ans}$.`, `Фигуры: $${p.f(1)}, ${p.f(2)}, ${p.f(3)}, …$ (${p.rule.ru}). $${k}$-я: $${ans}$.`, `Figures: $${p.f(1)}, ${p.f(2)}, ${p.f(3)}, …$ (${p.rule.en}). Figure $${k}$: $${ans}$.`)
    }
  }
}

function scale(x: number, left: string, weight: string) {
  return line(x + 100, 30, x + 100, 120, { sw: 4 }) + poly([[x + 80, 130], [x + 120, 130], [x + 100, 112]], { fill: C.line })
    + line(x + 10, 50, x + 190, 50, { sw: 4 })
    + line(x + 20, 50, x + 10, 90, { sw: 1.5 }) + line(x + 20, 50, x + 70, 90, { sw: 1.5 }) + line(x + 5, 90, x + 75, 90, { sw: 4 })
    + line(x + 180, 50, x + 130, 90, { sw: 1.5 }) + line(x + 180, 50, x + 190, 90, { sw: 1.5 }) + line(x + 125, 90, x + 195, 90, { sw: 4 })
    + left + rect(x + 140, 58, 44, 30, { fill: C.yellow, stroke: C.yellowLine, r: 4 }) + text(x + 162, 74, weight, { size: 15, weight: 700 })
}
const ball = (x: number) => circle(x, 76, 13, { fill: '#93c5fd', stroke: C.blueLine })
const cubeS = (x: number) => rect(x - 12, 63, 24, 26, { fill: '#fca5a5', stroke: C.coralLine, r: 3 })
const balance: PrepGen = {
  key: 'balance', topic: 'p-balance',
  make(r) {
    const c = r.int(2, 9)
    const s = r.int(2, 9)
    const s1 = c + s
    const s2 = 2 * c + s
    const askBall = r.int(0, 1) === 1
    const ans = askBall ? c : s
    const fig = svg(460, 140, scale(10, ball(28) + cubeS(56), `${s1}`) + scale(250, ball(258) + ball(282) + cubeS(306 - 6), `${s2}`), 'scales')
    const { options, answer } = choice(r, `$${ans}$ kg`, nearNums(r, ans, [1, -1, 2, -2, 3]).map(v => `$${v}$ kg`).concat([`$${s1}$ kg`]))
    return {
      topic: 'p-balance', type: 'single', difficulty: 3, cols: 2,
      stem: askBall
        ? l('Ikkala tarozi ham muvozanatda. Toshlar kilogrammda. Bitta shar necha kilogramm?', 'Обе чаши весов в равновесии. Гири — в килограммах. Сколько весит один шар?', 'Both scales balance. The weights are in kilograms. How heavy is one ball?')
        : l('Ikkala tarozi ham muvozanatda. Toshlar kilogrammda. Bitta kub necha kilogramm?', 'Обе чаши весов в равновесии. Гири — в килограммах. Сколько весит один кубик?', 'Both scales balance. The weights are in kilograms. How heavy is one cube?'),
      figure: fig, options, answer,
      solution: l(`Ikkinchi tarozida birinchisidan bitta shar ortiq: shar $${s2} - ${s1} = ${c}$ kg, kub $${s1} - ${c} = ${s}$ kg.`, `На второй чаше на один шар больше: шар $${s2} - ${s1} = ${c}$ кг, кубик $${s1} - ${c} = ${s}$ кг.`, `The second scale has one more ball: a ball is $${s2} - ${s1} = ${c}$ kg and a cube is $${s1} - ${c} = ${s}$ kg.`)
    }
  }
}

const LO_SHU = [2, 7, 6, 9, 5, 1, 4, 3, 8]
const magic: PrepGen = {
  key: 'magic', topic: 'p-magic',
  make(r) {
    const a = r.int(1, 12)
    const b = r.int(1, 3)
    let sq = LO_SHU.map(v => a + b * (v - 1))
    if (r.int(0, 1)) sq = [sq[2]!, sq[1]!, sq[0]!, sq[5]!, sq[4]!, sq[3]!, sq[8]!, sq[7]!, sq[6]!]
    if (r.int(0, 1)) sq = [sq[6]!, sq[7]!, sq[8]!, sq[3]!, sq[4]!, sq[5]!, sq[0]!, sq[1]!, sq[2]!]
    const sum = sq[0]! + sq[1]! + sq[2]!
    const ask = r.pick([0, 1, 2, 3, 5, 6, 7, 8])
    const row = Math.floor(ask / 3)
    const keep = new Set([0, 1, 2].map(c => row * 3 + c).filter(i => i !== ask))
    keep.add(4)
    while (keep.size < 5) keep.add(r.pick([0, 1, 2, 3, 5, 6, 7, 8].filter(i => i !== ask)))
    const S = 62
    const body = sq.map((v, i) => rect(10 + (i % 3) * S, 10 + Math.floor(i / 3) * S, S, S, { fill: i === ask ? C.yellow : 'white', stroke: C.violetLine }) + text(10 + (i % 3) * S + S / 2, 10 + Math.floor(i / 3) * S + S / 2, i === ask ? '?' : keep.has(i) ? v : '', { size: 22, weight: 700 })).join('')
    return {
      topic: 'p-magic', type: 'blanks', difficulty: 3,
      stem: l(`Sehrli kvadratda har bir qator, ustun va diagonaldagi sonlar yig‘indisi $${sum}$ ga teng. «?» o‘rnidagi son: {{1}}`, `В магическом квадрате сумма чисел в каждой строке, столбце и диагонали равна $${sum}$. Число на месте «?»: {{1}}`, `In this magic square every row, column and diagonal adds up to $${sum}$. The number in place of “?” is {{1}}`),
      figure: svg(3 * S + 20, 3 * S + 20, body, 'magic square'),
      answer: { kind: 'parts', value: { 1: { kind: 'number', value: String(sq[ask]) } } },
      solution: l(`«?» turgan qatorda: $${sum} - ${[0, 1, 2].map(c => row * 3 + c).filter(i => i !== ask).map(i => sq[i]).join(' - ')} = ${sq[ask]}$.`, `В строке с «?»: $${sum} - ${[0, 1, 2].map(c => row * 3 + c).filter(i => i !== ask).map(i => sq[i]).join(' - ')} = ${sq[ask]}$.`, `In the row with “?”: $${sum} - ${[0, 1, 2].map(c => row * 3 + c).filter(i => i !== ask).map(i => sq[i]).join(' - ')} = ${sq[ask]}$.`)
    }
  }
}

export const MATHS: PrepGen[] = [birds, divisors, placeValue, pages, tree, fracMap, fracOf, romanGen, motion, money, sharing, age, average, buses, lShape, gridShape, clock, triangles, cubes, barChart, weights, calendar, sequence, dots, balance, magic]

/** For tests: the options a generator made, as text in one language. */
export const optionsIn = (q: PrepQ, lang: Lang) => (q.options ?? []).map((o: Opt) => (typeof o === 'string' ? o : o[lang]))
