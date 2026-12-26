/** Tasks on expressions, equations, inequalities, functions and progressions for grades 6–9. */
import { C, circle, line, path, svg, text } from './draw'
import { choice, gcd, l, numAsk, perLang, same, texAsk, type Maker, type Question } from './kit'

/** "+ 5", "- 5"; nothing for 0. */
const plus = (n: number, x = '') => (n === 0 ? '' : ` ${n < 0 ? '-' : '+'} ${x && Math.abs(n) === 1 ? '' : Math.abs(n)}${x}`)
const co = (n: number, x: string) => (n === 1 ? x : n === -1 ? `-${x}` : `${n}${x}`)
const nz = (r: { int: (a: number, b: number) => number }, a: number, b: number) => { let v: number; do v = r.int(a, b); while (!v); return v }

export const evalExpr: Maker = (r) => {
  const [a, b, x] = [r.int(2, 9), r.int(2, 20), r.int(2, 9)]
  const sq = r.bool()
  const ans = sq ? a * x * x - b : a * x + b
  return numAsk(r, {
    ans, negative: true, wrong: sq ? [(a * x) ** 2 - b, a * x * 2 - b, a * x * x + b] : [a + x + b, a * (x + b), Number(`${a}${x}`) + b],
    stem: sq ? l(`$x = ${x}$ bo‘lsa, $${a}x^2 - ${b}$ ifodaning qiymatini toping.`, `Найдите значение выражения $${a}x^2 - ${b}$ при $x = ${x}$.`, `Find the value of $${a}x^2 - ${b}$ when $x = ${x}$.`) : l(`$x = ${x}$ bo‘lsa, $${a}x + ${b}$ ifodaning qiymatini toping.`, `Найдите значение выражения $${a}x + ${b}$ при $x = ${x}$.`, `Find the value of $${a}x + ${b}$ when $x = ${x}$.`),
    sol: sq ? same(`$${a} \\cdot ${x * x} - ${b} = ${ans}$`) : same(`$${a} \\cdot ${x} + ${b} = ${ans}$`)
  })
}
export const oneStep: Maker = (r) => {
  const x = r.int(4, 60)
  const a = r.int(3, 60)
  const k = r.int(2, 9)
  const T = (f: string) => l(`Tenglamani yeching: $${f}$`, `Решите уравнение: $${f}$`, `Solve: $${f}$`)
  const kind = r.int(0, 3)
  if (kind === 0) return numAsk(r, { ans: x, wrong: [x + 2 * a, x + 1, x - 1], stem: T(`x + ${a} = ${x + a}`), sol: same(`$x = ${x + a} - ${a} = ${x}$`) })
  if (kind === 1) return numAsk(r, { ans: x + a, wrong: [x, Math.abs(x - a), x + a + 1], stem: T(`x - ${a} = ${x}`), sol: same(`$x = ${x} + ${a} = ${x + a}$`) })
  if (kind === 2) return numAsk(r, { ans: x, wrong: [k * x - k, x + k, x - 1], stem: T(`${k} \\cdot x = ${k * x}`), sol: same(`$x = ${k * x} : ${k} = ${x}$`) })
  return numAsk(r, { ans: a, wrong: [x + a + x, x, a + 1], stem: T(`${x + a} - x = ${x}`), sol: same(`$x = ${x + a} - ${x} = ${a}$`) })
}
export const linear: Maker = (r) => {
  const x = nz(r, -8, 12)
  const a = r.int(3, 9)
  const b = nz(r, -15, 20)
  if (r.bool()) {
    const c = r.int(1, a - 1)
    const d = a * x + b - c * x
    return numAsk(r, {
      ans: x, d: 3, negative: true, wrong: [-x, x + 1, x - 1, x + 2], stem: l(`Tenglamani yeching: $${a}x${plus(b)} = ${co(c, 'x')}${plus(d)}$`, `Решите уравнение: $${a}x${plus(b)} = ${co(c, 'x')}${plus(d)}$`, `Solve: $${a}x${plus(b)} = ${co(c, 'x')}${plus(d)}$`),
      sol: same(`$${co(a - c, 'x')} = ${d - b}$, $x = ${x}$`)
    })
  }
  const c = a * (x + b)
  return numAsk(r, {
    ans: x, d: 3, negative: true, wrong: [-x, x + 2 * b, c - b, x + 1], stem: l(`Tenglamani yeching: $${a}(x${plus(b)}) = ${c}$`, `Решите уравнение: $${a}(x${plus(b)}) = ${c}$`, `Solve: $${a}(x${plus(b)}) = ${c}$`),
    sol: same(`$x${plus(b)} = ${c / a}$, $x = ${x}$`)
  })
}
export const thinkOf: Maker = (r) => {
  const x = r.int(3, 25)
  const k = r.int(2, 6)
  const b = r.int(3, 20)
  const less = r.bool() && k * x > b
  const v = less ? k * x - b : k * x + b
  return numAsk(r, {
    ans: x, d: 3, wrong: [less ? Math.round((v - b) / k) : Math.round((v + b) / k), x + 1, x - 1, v - b],
    stem: less ? l(`Men bir son o‘yladim, uni $${k}$ ga ko‘paytirib, $${b}$ ni ayirdim va $${v}$ chiqdi. Qaysi sonni o‘ylagan edim?`, `Я задумал число, умножил его на $${k}$, вычел $${b}$ и получил $${v}$. Какое число я задумал?`, `I thought of a number, multiplied it by $${k}$, subtracted $${b}$ and got $${v}$. What was my number?`) : l(`Men bir son o‘yladim, uni $${k}$ ga ko‘paytirib, $${b}$ ni qo‘shdim va $${v}$ chiqdi. Qaysi sonni o‘ylagan edim?`, `Я задумал число, умножил его на $${k}$, прибавил $${b}$ и получил $${v}$. Какое число я задумал?`, `I thought of a number, multiplied it by $${k}$, added $${b}$ and got $${v}$. What was my number?`),
    sol: less ? l(`Orqaga qaytamiz: $(${v} + ${b}) : ${k} = ${x}$.`, `Идём обратно: $(${v} + ${b}) : ${k} = ${x}$.`, `Work backwards: $(${v} + ${b}) : ${k} = ${x}$.`) : l(`Orqaga qaytamiz: $(${v} - ${b}) : ${k} = ${x}$.`, `Идём обратно: $(${v} - ${b}) : ${k} = ${x}$.`, `Work backwards: $(${v} - ${b}) : ${k} = ${x}$.`)
  })
}
export const inequality: Maker = (r) => {
  const a = r.int(2, 7)
  const x = r.int(3, 14)
  const extra = r.int(1, a)
  const b = r.int(2, 15)
  // a·x + b < c: the largest whole x.
  const c = a * x + b + extra
  return numAsk(r, {
    ans: x, d: 3, wrong: [x + 1, x - 1, x + 2, c - b], stem: l(`$${a}x + ${b} < ${c}$ tengsizlikning eng katta butun yechimini toping.`, `Найдите наибольшее целое решение неравенства $${a}x + ${b} < ${c}$.`, `Find the largest whole number that satisfies $${a}x + ${b} < ${c}$.`),
    sol: extra === a
      ? l(`$${a}x < ${c - b}$, $x < ${x + 1}$. Eng katta butun yechim $${x}$.`, `$${a}x < ${c - b}$, $x < ${x + 1}$. Наибольшее целое решение $${x}$.`, `$${a}x < ${c - b}$, $x < ${x + 1}$. The largest whole solution is $${x}$.`)
      : l(`$${a}x < ${c - b}$. $${a} \\cdot ${x} < ${c - b}$, lekin $${a} \\cdot ${x + 1} > ${c - b}$. Javob: $${x}$.`, `$${a}x < ${c - b}$. $${a} \\cdot ${x} < ${c - b}$, но $${a} \\cdot ${x + 1} > ${c - b}$. Ответ: $${x}$.`, `$${a}x < ${c - b}$. $${a} \\cdot ${x} < ${c - b}$ but $${a} \\cdot ${x + 1} > ${c - b}$. Answer: $${x}$.`)
  })
}
export const countWhole: Maker = (r) => {
  const a = r.int(-9, 0)
  const b = r.int(2, 10)
  const [le, re] = [r.bool(), r.bool()]
  const ans = b - a - 1 + (le ? 1 : 0) + (re ? 1 : 0)
  const f = `${a} ${le ? '\\le' : '<'} x ${re ? '\\le' : '<'} ${b}`
  const x1 = le ? a : a + 1
  const x2 = re ? b : b - 1
  return numAsk(r, {
    ans, d: 3, wrong: [ans + 1, ans - 1, b - a, b - a + 2], stem: l(`$${f}$ qo‘sh tengsizlikni nechta butun son qanoatlantiradi?`, `Сколько целых чисел удовлетворяют неравенству $${f}$?`, `How many whole numbers satisfy $${f}$?`),
    sol: l(`$${x1}$ dan $${x2}$ gacha: $${x2} - ${x1 < 0 ? `(${x1})` : x1} + 1 = ${ans}$ ta.`, `От $${x1}$ до $${x2}$: $${x2} - ${x1 < 0 ? `(${x1})` : x1} + 1 = ${ans}$.`, `From $${x1}$ to $${x2}$: $${x2} - ${x1 < 0 ? `(${x1})` : x1} + 1 = ${ans}$.`)
  })
}
export const simplify: Maker = (r) => {
  const [a, b, c, d] = [r.int(2, 7), nz(r, -9, 9), r.int(2, 6), nz(r, -9, 9)]
  const f = (p: number, q: number) => (p === 0 ? String(q) : `${co(p, 'x')}${plus(q)}`)
  const [p, q] = [a - c, a * b - c * d]
  const right = f(p, q)
  return texAsk({
    d: 3, right, wrong: [f(p, a * b + c * d), f(p, b - d), f(a + c, q), f(p + 1, q), f(p, q + 1)].filter(v => v !== right),
    stem: l(`Soddalashtiring: $${a}(x${plus(b)}) - ${c}(x${plus(d)})$`, `Упростите: $${a}(x${plus(b)}) - ${c}(x${plus(d)})$`, `Simplify: $${a}(x${plus(b)}) - ${c}(x${plus(d)})$`),
    sol: same(`$${a}x${plus(a * b)} - ${c}x${plus(-c * d)} = ${right}$`)
  })
}
export const expand: Maker = (r) => {
  const q = (p: number, s: number, t: number) => `${co(p, 'x^2')}${plus(s, 'x')}${plus(t)}`
  if (r.bool()) {
    const [a, b] = [r.int(1, 5), nz(r, -9, 9)]
    const right = q(a * a, 2 * a * b, b * b)
    return texAsk({
      d: 3, right, wrong: [q(a * a, 0, b * b), q(a * a, a * b, b * b), q(a * a, 2 * a * b, -b * b), q(a, 2 * a * b, b * b), q(a * a, -2 * a * b, b * b)].filter(v => v !== right), cols: 2,
      stem: l(`Qavsni oching: $(${co(a, 'x')}${plus(b)})^2$`, `Раскройте скобки: $(${co(a, 'x')}${plus(b)})^2$`, `Expand: $(${co(a, 'x')}${plus(b)})^2$`),
      sol: b > 0 ? l(`$(a + b)^2 = a^2 + 2ab + b^2$: $${right}$.`, `$(a + b)^2 = a^2 + 2ab + b^2$: $${right}$.`, `$(a + b)^2 = a^2 + 2ab + b^2$: $${right}$.`) : same(`$(a - b)^2 = a^2 - 2ab + b^2$: $${right}$.`)
    })
  }
  const [a, b] = [nz(r, -9, 9), nz(r, -9, 9)]
  const right = q(1, a + b, a * b)
  return texAsk({
    d: 3, right, wrong: [q(1, a + b, a + b), q(1, a * b, a + b), q(1, -(a + b), a * b), q(1, a + b, -a * b), q(1, a + b + 1, a * b)].filter(v => v !== right),
    stem: l(`Qavslarni oching: $(x${plus(a)})(x${plus(b)})$`, `Раскройте скобки: $(x${plus(a)})(x${plus(b)})$`, `Expand: $(x${plus(a)})(x${plus(b)})$`),
    sol: same(`$x^2${plus(b, 'x')}${plus(a, 'x')}${plus(a * b)} = ${right}$`)
  })
}
export const squaresTrick: Maker = (r) => {
  const a = r.int(21, 99)
  const d = r.int(1, 9)
  const b = a - d
  const ans = a * a - b * b
  return numAsk(r, {
    ans, d: 3, wrong: [d * d, a + b, 2 * a * d, ans + d], stem: l(`Hisoblang: $${a}^2 - ${b}^2$`, `Вычислите: $${a}^2 - ${b}^2$`, `Work out: $${a}^2 - ${b}^2$`),
    sol: same(`$(${a} - ${b})(${a} + ${b}) = ${d} \\cdot ${a + b} = ${ans}$`)
  })
}
const quad = (p: number, q: number) => `x^2${plus(-(p + q), 'x')}${plus(p * q)}`
export const quadratic: Maker = (r) => {
  const p = nz(r, -9, 9)
  let q: number
  do q = nz(r, -9, 9); while (q === p || q === -p)
  const [lo, hi] = [Math.min(p, q), Math.max(p, q)]
  const pair = (a: number, b: number) => `${Math.min(a, b)};\\ ${Math.max(a, b)}`
  const D = (p + q) ** 2 - 4 * p * q
  return texAsk({
    d: 3, right: pair(p, q), wrong: [pair(-p, -q), pair(-p, q), pair(p, -q), pair(p, q + 1)],
    stem: l(`$${quad(p, q)} = 0$ tenglamaning ildizlarini toping.`, `Найдите корни уравнения $${quad(p, q)} = 0$.`, `Find the roots of $${quad(p, q)} = 0$.`),
    sol: l(`$D = ${D} = ${hi - lo}^2$, $x = \\frac{${p + q} \\pm ${hi - lo}}{2}$: $${lo}$ va $${hi}$.`, `$D = ${D} = ${hi - lo}^2$, $x = \\frac{${p + q} \\pm ${hi - lo}}{2}$: $${lo}$ и $${hi}$.`, `$D = ${D} = ${hi - lo}^2$, $x = \\frac{${p + q} \\pm ${hi - lo}}{2}$: $${lo}$ and $${hi}$.`)
  })
}
export const vieta: Maker = (r) => {
  const [p, q] = [nz(r, -8, 9), nz(r, -8, 9)]
  if (p + q === 0) return vieta(r)
  const kind = r.int(0, 2)
  const ans = kind === 0 ? p + q : kind === 1 ? p * q : p * p + q * q
  return numAsk(r, {
    ans, d: kind === 2 ? 4 : 3, negative: true, wrong: kind === 0 ? [-ans, p * q] : kind === 1 ? [-ans, p + q] : [(p + q) ** 2, (p + q) ** 2 + 2 * p * q, 2 * p * q],
    stem: kind === 0 ? l(`$${quad(p, q)} = 0$ tenglama ildizlari yig‘indisini toping.`, `Найдите сумму корней уравнения $${quad(p, q)} = 0$.`, `Find the sum of the roots of $${quad(p, q)} = 0$.`) : kind === 1 ? l(`$${quad(p, q)} = 0$ tenglama ildizlari ko‘paytmasini toping.`, `Найдите произведение корней уравнения $${quad(p, q)} = 0$.`, `Find the product of the roots of $${quad(p, q)} = 0$.`) : l(`$x_1$ va $x_2$ — $${quad(p, q)} = 0$ tenglamaning ildizlari. $x_1^2 + x_2^2$ ni toping.`, `$x_1$ и $x_2$ — корни уравнения $${quad(p, q)} = 0$. Найдите $x_1^2 + x_2^2$.`, `$x_1$ and $x_2$ are the roots of $${quad(p, q)} = 0$. Find $x_1^2 + x_2^2$.`),
    sol: kind === 2
      ? l(`Viyet teoremasi: $x_1 + x_2 = ${p + q}$, $x_1 x_2 = ${p * q}$. $(x_1 + x_2)^2 - 2x_1 x_2 = ${(p + q) ** 2}${plus(-2 * p * q)} = ${ans}$.`, `Теорема Виета: $x_1 + x_2 = ${p + q}$, $x_1 x_2 = ${p * q}$. $(x_1 + x_2)^2 - 2x_1 x_2 = ${(p + q) ** 2}${plus(-2 * p * q)} = ${ans}$.`, `By Vieta: $x_1 + x_2 = ${p + q}$, $x_1 x_2 = ${p * q}$. $(x_1 + x_2)^2 - 2x_1 x_2 = ${(p + q) ** 2}${plus(-2 * p * q)} = ${ans}$.`)
      : l(`Viyet teoremasi: $x^2 + px + q = 0$ uchun $x_1 + x_2 = -p$, $x_1 x_2 = q$. Javob: $${ans}$.`, `Теорема Виета: для $x^2 + px + q = 0$ верно $x_1 + x_2 = -p$, $x_1 x_2 = q$. Ответ: $${ans}$.`, `Vieta: for $x^2 + px + q = 0$, $x_1 + x_2 = -p$ and $x_1 x_2 = q$. Answer: $${ans}$.`)
  })
}
export const system: Maker = (r) => {
  const [x, y] = [nz(r, -5, 9), nz(r, -5, 9)]
  const [a, b, c, d] = [r.int(1, 4), r.int(1, 4), r.int(1, 4), -r.int(1, 4)]
  const [m, n] = [a * x + b * y, c * x + d * y]
  const f = `\\begin{cases} ${co(a, 'x')}${plus(b, 'y')} = ${m} \\\\ ${co(c, 'x')}${plus(d, 'y')} = ${n} \\end{cases}`
  const pair = (p: number, q: number) => `(${p};\\ ${q})`
  if (x === y || x === -y) return system(r)
  // Multiplied by k1 and k2, the terms with y cancel out when the equations are added.
  const g = gcd(b, -d)
  const [k1, k2] = [-d / g, b / g]
  const last = `$${a * k1 + c * k2}x = ${m * k1 + n * k2}$, $x = ${x}$. $${co(b, 'y')} = ${m} - ${a} \\cdot ${x < 0 ? `(${x})` : x} = ${b * y}$, $y = ${y}$.`
  return texAsk({
    d: 3, right: pair(x, y), wrong: [pair(y, x), pair(-x, y), pair(x, -y), pair(x + 1, y - 1)], stem: l(`Tenglamalar sistemasini yeching: $${f}$`, `Решите систему уравнений: $${f}$`, `Solve the system: $${f}$`),
    sol: k1 === 1 && k2 === 1
      ? l(`Tenglamalarni qo‘shamiz: ${last}`, `Складываем уравнения: ${last}`, `Add the equations: ${last}`)
      : l(`Birinchi tenglamani $${k1}$ ga, ikkinchisini $${k2}$ ga ko‘paytirib, qo‘shamiz: ${last}`, `Первое уравнение умножаем на $${k1}$, второе на $${k2}$ и складываем: ${last}`, `Multiply the first equation by $${k1}$ and the second by $${k2}$, then add: ${last}`)
  })
}
/** Axes from −5 to 5 with a curve on them. */
const plane = (body: (X: (v: number) => number, Y: (v: number) => number) => string) => {
  const S = 24
  const X = (v: number) => 140 + v * S
  const Y = (v: number) => 140 - v * S
  const grid = Array.from({ length: 11 }, (_, i) => line(X(i - 5), Y(-5), X(i - 5), Y(5), { stroke: C.grid, sw: 1 }) + line(X(-5), Y(i - 5), X(5), Y(i - 5), { stroke: C.grid, sw: 1 })).join('')
  return svg(280, 280, grid + line(X(-5.4), Y(0), X(5.5), Y(0), { arrow: true, stroke: C.ink }) + line(X(0), Y(-5.4), X(0), Y(5.5), { arrow: true, stroke: C.ink })
    + text(X(1), Y(0) + 13, 1, { size: 12 }) + text(X(0) - 9, Y(1), 1, { size: 12 }) + text(X(5.4), Y(0) - 13, 'x', { size: 14, italic: true }) + text(X(0) + 14, Y(5.3), 'y', { size: 14, italic: true }) + body(X, Y), 'graph')
}
export const lineGraph: Maker = (r) => {
  const k = r.pick([-2, -1, 1, 2])
  const b = r.int(-3, 3)
  const f = (a: number, c: number) => `y = ${co(a, 'x')}${plus(c)}`
  // Where the line leaves the grid.
  const xs = [-5, 5].map(x => (Math.abs(k * x + b) <= 5 ? x : ((k * x + b > 0 ? 5 : -5) - b) / k))
  const right = f(k, b)
  return texAsk({
    d: 3, right, wrong: [f(-k, b), f(k, b === 0 ? 2 : -b), f(k === 1 ? 2 : k === -1 ? -2 : k / 2, b), f(-k, -b || 1), f(k, b + 1)].filter(v => v !== right),
    figure: plane((X, Y) => line(X(xs[0]!), Y(k * xs[0]! + b), X(xs[1]!), Y(k * xs[1]! + b), { stroke: C.violetLine, sw: 3.5 }) + circle(X(0), Y(b), 4.5, { fill: C.violetLine, stroke: 'white', sw: 1.5 })),
    stem: l('Rasmda qaysi funksiyaning grafigi berilgan?', 'График какой функции изображён на рисунке?', 'Which function is shown on the graph?'),
    sol: l(`To‘g‘ri chiziq $Oy$ o‘qini $${b}$ da kesadi, $x$ bir birlikka oshganda $y$ $${k}$ ga o‘zgaradi: $${right}$.`, `Прямая пересекает ось $Oy$ в точке $${b}$, при увеличении $x$ на $1$ значение $y$ меняется на $${k}$: $${right}$.`, `The line crosses the $y$-axis at $${b}$, and $y$ changes by $${k}$ when $x$ grows by $1$: $${right}$.`)
  })
}
export const lineThrough: Maker = (r) => {
  const k = nz(r, -4, 5)
  const b = r.int(-6, 6)
  const x1 = r.int(-3, 2)
  const x2 = x1 + r.int(1, 4)
  const [y1, y2] = [k * x1 + b, k * x2 + b]
  return numAsk(r, {
    ans: k, d: 3, negative: true, wrong: [-k, y2 - y1, b], stem: l(`$y = kx + b$ to‘g‘ri chiziq $(${x1};\\ ${y1})$ va $(${x2};\\ ${y2})$ nuqtalardan o‘tadi. $k$ ni toping.`, `Прямая $y = kx + b$ проходит через точки $(${x1};\\ ${y1})$ и $(${x2};\\ ${y2})$. Найдите $k$.`, `The line $y = kx + b$ goes through $(${x1};\\ ${y1})$ and $(${x2};\\ ${y2})$. Find $k$.`),
    sol: same(`$k = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{${y2 - y1}}{${x2 - x1}} = ${k}$`)
  })
}
export const parabola: Maker = (r) => {
  const h = r.int(-3, 3)
  const v = r.int(-4, 1)
  const [b, c] = [-2 * h, h * h + v]
  const f = `x^2${plus(b, 'x')}${plus(c)}`
  const low = r.bool()
  const w = Math.min(2.2, Math.sqrt(5 - v))
  const pts = Array.from({ length: 25 }, (_, i) => h - w + (i * 2 * w) / 24)
  return numAsk(r, {
    ans: low ? v : h, d: 3, negative: true, wrong: low ? [c, h, -v] : [-h, b, v],
    figure: plane((X, Y) => path(pts.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y((x - h) ** 2 + v).toFixed(1)}`).join(' '), { stroke: C.violetLine, sw: 3.5 })),
    stem: low ? l(`$y = ${f}$ funksiyaning eng kichik qiymatini toping.`, `Найдите наименьшее значение функции $y = ${f}$.`, `Find the smallest value of $y = ${f}$.`) : l(`$y = ${f}$ parabola uchining abssissasini ($x$ koordinatasini) toping.`, `Найдите абсциссу вершины параболы $y = ${f}$.`, `Find the $x$-coordinate of the vertex of $y = ${f}$.`),
    sol: low
      ? l(`Parabola uchi $x = ${h}$ da, u yerda $y = ${v}$ — eng kichik qiymat.`, `Вершина параболы при $x = ${h}$, там $y = ${v}$ — наименьшее значение.`, `The vertex is at $x = ${h}$, where $y = ${v}$, the smallest value.`)
      : same(`$x_0 = -\\frac{b}{2a} = ${h}$`)
  })
}
export const arithmetic: Maker = (r) => {
  const a = r.int(-5, 20)
  const d = nz(r, -6, 9)
  const n = r.pick([8, 10, 12, 15, 20])
  const an = a + (n - 1) * d
  const start = `${a};\\ ${a + d};\\ ${a + 2 * d};\\ \\ldots`
  if (r.bool()) {
    return numAsk(r, {
      ans: an, d: 3, negative: true, wrong: [a + n * d, an - d, n * d], stem: l(`Arifmetik progressiya: $${start}$ Uning $${n}$-hadini toping.`, `Арифметическая прогрессия: $${start}$ Найдите её $${n}$-й член.`, `An arithmetic progression begins $${start}$ Find term number $${n}$.`),
      sol: same(`$a_{${n}} = ${a} + ${n - 1} \\cdot ${d < 0 ? `(${d})` : d} = ${an}$`)
    })
  }
  const s = (n * (a + an)) / 2
  return numAsk(r, {
    ans: s, d: 4, negative: true, wrong: [n * (a + an), s + an, s - a, an], stem: l(`Arifmetik progressiya: $${start}$ Dastlabki $${n}$ ta hadi yig‘indisini toping.`, `Арифметическая прогрессия: $${start}$ Найдите сумму первых $${n}$ членов.`, `An arithmetic progression begins $${start}$ Find the sum of its first $${n}$ terms.`),
    sol: same(`$a_{${n}} = ${an}$, $S_{${n}} = \\frac{${a} + ${an < 0 ? `(${an})` : an}}{2} \\cdot ${n} = ${s}$`)
  })
}
export const geometric: Maker = (r) => {
  const b = r.int(1, 6)
  const q = r.pick([2, 3, -2])
  const n = q === 3 ? r.int(4, 5) : r.int(4, 7)
  const ans = b * q ** (n - 1)
  const start = [0, 1, 2].map(i => b * q ** i).join(';\\ ')
  return numAsk(r, {
    ans, d: 3, negative: true, wrong: [b * q ** n, b * q ** (n - 2), -ans, b + (n - 1) * q], stem: l(`Geometrik progressiya: $${start};\\ \\ldots$ Uning $${n}$-hadini toping.`, `Геометрическая прогрессия: $${start};\\ \\ldots$ Найдите её $${n}$-й член.`, `A geometric progression begins $${start};\\ \\ldots$ Find term number $${n}$.`),
    sol: same(`$b_{${n}} = ${b} \\cdot ${q < 0 ? `(${q})` : q}^{${n - 1}} = ${ans}$`)
  })
}
/** Which of the points lies on the graph. */
export const pointOn: Maker = (r): Question => {
  const [k, b] = [nz(r, -4, 5), nz(r, -7, 7)]
  const x = r.int(1, 6)
  const p = (u: number, v: number) => `$(${u};\\ ${v})$`
  const y = k * x + b
  const wrong = [p(x, y + 1), p(x, k * x - b), p(-x, y), p(x + 1, y), p(0, -b)].filter((_, i) => i !== 2 || k * -x + b !== y)
  const { options, answer } = choice(r, p(x, y), wrong)
  return {
    type: 'single', difficulty: 2, cols: 2, options, answer, stem: l(`Qaysi nuqta $y = ${co(k, 'x')}${plus(b)}$ funksiya grafigida yotadi?`, `Какая точка лежит на графике функции $y = ${co(k, 'x')}${plus(b)}$?`, `Which point lies on the graph of $y = ${co(k, 'x')}${plus(b)}$?`),
    solution: perLang(lg => `${{ uz: 'Koordinatalarni qo‘yib tekshiramiz', ru: 'Подставляем координаты', en: 'Substitute the coordinates' }[lg]}: $${k} \\cdot ${x}${plus(b)} = ${y}$.`)
  }
}
