/**
 * Sample questions for the Milliy sertifikat bank, made from templates with random numbers so
 * the platform has real content from day one. Each generator returns one task in three languages
 * with its answer, three wrong-but-tempting answers and a worked solution. Teachers replace and
 * extend these in the admin's question editor.
 */
export type L = { uz: string, ru: string, en: string }
export interface Task {
  stem: L
  /** The value the checker compares against: a number, a fraction p/q or an expression. */
  value: string
  kind: 'number' | 'expression'
  /** How the answer is shown (LaTeX inside $…$). */
  shown: string
  /** Three wrong options, shown the same way. */
  wrong: string[]
  solution: L
}
export interface Generator {
  topic: string
  difficulty: number
  make: (r: Rng) => Task
}

export type Rng = { int: (a: number, b: number) => number, pick: <T>(xs: T[]) => T, shuffle: <T>(xs: T[]) => T[] }

export function rng(seed: number): Rng {
  let s = seed >>> 0
  const next = () => {
    s = (s + 0x6D2B79F5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1))
  return {
    int,
    pick: xs => xs[int(0, xs.length - 1)]!,
    shuffle: (xs) => {
      const a = [...xs]
      for (let i = a.length - 1; i > 0; i--) {
        const j = int(0, i);
        [a[i], a[j]] = [a[j]!, a[i]!]
      }
      return a
    }
  }
}

const l = (uz: string, ru: string, en: string): L => ({ uz, ru, en })
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const m = (s: string | number) => `$${s}$`

/** A reduced fraction: its value string and LaTeX. */
function frac(p: number, q: number) {
  if (q < 0) {
    p = -p
    q = -q
  }
  const g = gcd(p, q) || 1
  const a = p / g
  const b = q / g
  return b === 1 ? { value: String(a), tex: String(a) } : { value: `${a}/${b}`, tex: `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}` }
}

/** Three distinct wrong numbers near the right one. */
function near(ans: number, r: Rng, spread: number[] = [1, 2, -1, -2, 10, -10, 3]): string[] {
  const out = new Set<number>()
  for (const d of r.shuffle(spread)) {
    const v = ans + d
    if (v !== ans) out.add(v)
    if (out.size === 3) break
  }
  let k = 4
  while (out.size < 3) out.add(ans + k++)
  return [...out].map(v => m(v))
}

const fmt = (n: number) => String(n).replace('.', ',')

export const GENERATORS: Generator[] = [
  // ——— Arithmetic ———
  {
    topic: 'fractions',
    difficulty: 1,
    make: (r) => {
      const b = r.pick([3, 4, 5, 6, 8]), d = r.pick([2, 3, 4, 6, 9].filter(x => x !== b))
      const a = r.int(1, b - 1), c = r.int(1, d - 1)
      const ans = frac(a * d + c * b, b * d)
      const w1 = frac(a + c, b + d), w2 = frac(a * c, b * d), w3 = frac(a * d + c * b + d, b * d)
      const e = `\\frac{${a}}{${b}} + \\frac{${c}}{${d}}`
      return {
        stem: l(`Hisoblang: $${e}$`, `Вычислите: $${e}$`, `Work out $${e}$.`),
        value: ans.value, kind: 'number', shown: m(ans.tex),
        wrong: [w1, w2, w3].map(x => m(x.tex)),
        solution: l(
          `Umumiy maxraj $${b * d}$: $\\frac{${a * d}}{${b * d}} + \\frac{${c * b}}{${b * d}} = ${ans.tex}$.`,
          `Общий знаменатель $${b * d}$: $\\frac{${a * d}}{${b * d}} + \\frac{${c * b}}{${b * d}} = ${ans.tex}$.`,
          `Common denominator $${b * d}$: $\\frac{${a * d}}{${b * d}} + \\frac{${c * b}}{${b * d}} = ${ans.tex}$.`)
      }
    }
  },
  {
    topic: 'percents',
    difficulty: 1,
    make: (r) => {
      const p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), n = r.int(2, 30) * 20
      const ans = (p * n) / 100
      return {
        stem: l(`$${n}$ ning $${p}\\%$ ini toping.`, `Найдите $${p}\\%$ от числа $${n}$.`, `Find $${p}\\%$ of $${n}$.`),
        value: String(ans), kind: 'number', shown: m(fmt(ans)),
        wrong: [m(fmt(ans * 2)), m(fmt(n - ans)), m(fmt(ans + p))].filter((x, i, a) => a.indexOf(x) === i && x !== m(fmt(ans))).concat(near(ans, r)).slice(0, 3),
        solution: l(`$${n} \\cdot \\frac{${p}}{100} = ${fmt(ans)}$.`, `$${n} \\cdot \\frac{${p}}{100} = ${fmt(ans)}$.`, `$${n} \\cdot \\frac{${p}}{100} = ${fmt(ans)}$.`)
      }
    }
  },
  {
    topic: 'percents',
    difficulty: 2,
    make: (r) => {
      const p = r.pick([10, 20, 25, 30, 50]), price = r.int(2, 20) * 10000
      const ans = price * (1 + p / 100)
      return {
        stem: l(
          `Mahsulot narxi $${price}$ so‘m edi. Narx $${p}\\%$ ga oshirildi. Yangi narx necha so‘m?`,
          `Товар стоил $${price}$ сумов. Цену повысили на $${p}\\%$. Сколько сумов стоит товар теперь?`,
          `An item cost $${price}$ som. The price went up by $${p}\\%$. What is the new price in som?`),
        value: String(ans), kind: 'number', shown: m(ans),
        wrong: [m(price * p / 100), m(price + p), m(price * (1 - p / 100))],
        solution: l(`$${price} \\cdot ${1 + p / 100} = ${ans}$.`.replace(/(\d)\.(\d)/g, '$1{,}$2'), `$${price} \\cdot ${1 + p / 100} = ${ans}$.`.replace(/(\d)\.(\d)/g, '$1{,}$2'), `$${price} \\cdot ${1 + p / 100} = ${ans}$.`)
      }
    }
  },
  {
    topic: 'ratio',
    difficulty: 2,
    make: (r) => {
      const a = r.int(1, 5), b = r.int(a + 1, 9), k = r.int(3, 15)
      const n = (a + b) * k
      return {
        stem: l(
          `$${n}$ sonini $${a}:${b}$ nisbatda ikki qismga bo‘ling. Katta qismini toping.`,
          `Разделите число $${n}$ на две части в отношении $${a}:${b}$. Найдите большую часть.`,
          `Split $${n}$ into two parts in the ratio $${a}:${b}$. Find the larger part.`),
        value: String(b * k), kind: 'number', shown: m(b * k),
        wrong: [m(a * k), m(n - a), m(b * k + k)],
        solution: l(`Bir ulush: $${n} : ${a + b} = ${k}$. Katta qism: $${b} \\cdot ${k} = ${b * k}$.`, `Одна часть: $${n} : ${a + b} = ${k}$. Большая часть: $${b} \\cdot ${k} = ${b * k}$.`, `One share: $${n} \\div ${a + b} = ${k}$. Larger part: $${b} \\cdot ${k} = ${b * k}$.`)
      }
    }
  },
  {
    topic: 'powers',
    difficulty: 2,
    make: (r) => {
      const a = r.pick([2, 3]), p = r.int(3, 7), q = r.int(2, 6), s = r.int(p + q - 4, p + q - 1)
      const k = p + q - s
      const ans = a ** k
      const e = `\\frac{${a}^{${p}} \\cdot ${a}^{${q}}}{${a}^{${s}}}`
      return {
        stem: l(`Hisoblang: $${e}$`, `Вычислите: $${e}$`, `Work out $${e}$.`),
        value: String(ans), kind: 'number', shown: m(ans),
        wrong: [m(a ** (k + 1)), m(a * k), m(a ** (p * q - s) > 10000 ? ans + a : a ** Math.max(0, k - 1))],
        solution: l(`Darajalar: $${p} + ${q} - ${s} = ${k}$, demak $${a}^{${k}} = ${ans}$.`, `Показатели: $${p} + ${q} - ${s} = ${k}$, значит $${a}^{${k}} = ${ans}$.`, `Exponents: $${p} + ${q} - ${s} = ${k}$, so $${a}^{${k}} = ${ans}$.`)
      }
    }
  },
  {
    topic: 'powers',
    difficulty: 3,
    make: (r) => {
      const a = r.pick([2, 3, 5, 6, 7]), b = r.pick([2, 3, 5].filter(x => x !== a)), c = r.int(2, 5)
      const e = `\\sqrt{${a * a * b}} + ${c}\\sqrt{${b}}`
      return {
        stem: l(`Soddalashtiring: $${e}$`, `Упростите: $${e}$`, `Simplify $${e}$.`),
        value: `${a + c}*sqrt(${b})`, kind: 'number', shown: m(`${a + c}\\sqrt{${b}}`),
        wrong: [m(`${a * c}\\sqrt{${b}}`), m(`${a + c}\\sqrt{${2 * b}}`), m(`\\sqrt{${a * a * b + c * c * b + b}}`)],
        solution: l(`$\\sqrt{${a * a * b}} = ${a}\\sqrt{${b}}$, demak $${a}\\sqrt{${b}} + ${c}\\sqrt{${b}} = ${a + c}\\sqrt{${b}}$.`, `$\\sqrt{${a * a * b}} = ${a}\\sqrt{${b}}$, значит $${a}\\sqrt{${b}} + ${c}\\sqrt{${b}} = ${a + c}\\sqrt{${b}}$.`, `$\\sqrt{${a * a * b}} = ${a}\\sqrt{${b}}$, so $${a}\\sqrt{${b}} + ${c}\\sqrt{${b}} = ${a + c}\\sqrt{${b}}$.`)
      }
    }
  },

  // ——— Algebra ———
  {
    topic: 'linear-equations',
    difficulty: 1,
    make: (r) => {
      const x = r.int(-6, 9), a = r.int(2, 7), c = r.int(1, a - 1), b = r.int(-10, 10)
      const d = (a - c) * x + b
      const e = `${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${c === 1 ? '' : c}x ${d < 0 ? '-' : '+'} ${Math.abs(d)}`
      return {
        stem: l(`Tenglamani yeching: $${e}$`, `Решите уравнение: $${e}$`, `Solve $${e}$.`),
        value: String(x), kind: 'number', shown: m(x),
        wrong: near(x, r, [1, -1, 2, -2, 3]),
        solution: l(`$${a - c}x = ${d - b}$, demak $x = ${x}$.`, `$${a - c}x = ${d - b}$, значит $x = ${x}$.`, `$${a - c}x = ${d - b}$, so $x = ${x}$.`)
      }
    }
  },
  {
    topic: 'quadratic',
    difficulty: 2,
    make: (r) => {
      const p = r.int(-7, 7), q = r.int(-7, 7)
      const [x1, x2] = p === q ? [p, q + 1] : [Math.min(p, q), Math.max(p, q)]
      const s = x1 + x2, pr = x1 * x2
      const e = `x^2 ${s > 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}x ${pr < 0 ? '-' : '+'} ${Math.abs(pr)} = 0`.replace(/ \+ 0x| - 0x/, '').replace(/ \+ 0 = 0/, ' = 0')
      return {
        stem: l(`Tenglamaning katta ildizini toping: $${e}$`, `Найдите больший корень уравнения: $${e}$`, `Find the larger root of $${e}$.`),
        value: String(x2), kind: 'number', shown: m(x2),
        wrong: [m(x1), m(-x2), m(s)].filter((v, i, a) => a.indexOf(v) === i && v !== m(x2)).concat(near(x2, r, [1, -1, 2])).slice(0, 3),
        solution: l(`Viyet teoremasi: $x_1 + x_2 = ${s}$, $x_1 x_2 = ${pr}$. Ildizlar $${x1}$ va $${x2}$; kattasi $${x2}$.`, `По теореме Виета: $x_1 + x_2 = ${s}$, $x_1 x_2 = ${pr}$. Корни $${x1}$ и $${x2}$; больший $${x2}$.`, `By Vieta: $x_1 + x_2 = ${s}$, $x_1 x_2 = ${pr}$. The roots are $${x1}$ and $${x2}$; the larger is $${x2}$.`)
      }
    }
  },
  {
    topic: 'systems',
    difficulty: 2,
    make: (r) => {
      const x = r.int(1, 12), y = r.int(-5, 10)
      const e = `\\begin{cases} x + y = ${x + y} \\\\ x - y = ${x - y} \\end{cases}`
      return {
        stem: l(`Sistemadan $x \\cdot y$ ni toping: $${e}$`, `Найдите $x \\cdot y$ из системы: $${e}$`, `Find $x \\cdot y$ from the system $${e}$.`),
        value: String(x * y), kind: 'number', shown: m(x * y),
        wrong: [m(x + y), m(x * y + x), m(-(x * y) || x + 2)].filter((v, i, a) => a.indexOf(v) === i && v !== m(x * y)).concat(near(x * y, r)).slice(0, 3),
        solution: l(`Qo‘shamiz: $2x = ${2 * x}$, $x = ${x}$; $y = ${y}$. $x \\cdot y = ${x * y}$.`, `Сложим: $2x = ${2 * x}$, $x = ${x}$; $y = ${y}$. $x \\cdot y = ${x * y}$.`, `Add them: $2x = ${2 * x}$, $x = ${x}$; $y = ${y}$. $x \\cdot y = ${x * y}$.`)
      }
    }
  },
  {
    topic: 'inequalities',
    difficulty: 2,
    make: (r) => {
      const a = r.int(2, 6), t = r.int(-5, 8), b = r.int(-9, 9)
      const c = a * t + b
      const e = `${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} > ${c}`
      return {
        stem: l(`Tengsizlikning eng kichik butun yechimini toping: $${e}$`, `Найдите наименьшее целое решение неравенства: $${e}$`, `Find the smallest whole-number solution of $${e}$.`),
        value: String(t + 1), kind: 'number', shown: m(t + 1),
        wrong: [m(t), m(t + 2), m(t - 1)],
        solution: l(`$${a}x > ${c - b}$, $x > ${t}$. Eng kichik butun son: $${t + 1}$.`, `$${a}x > ${c - b}$, $x > ${t}$. Наименьшее целое: $${t + 1}$.`, `$${a}x > ${c - b}$, $x > ${t}$. The smallest whole number is $${t + 1}$.`)
      }
    }
  },
  {
    topic: 'expressions',
    difficulty: 2,
    make: (r) => {
      const a = r.int(1, 6), b = r.int(-6, 6) || 2
      const s = a + b, p = a * b
      const sign = (n: number) => (n < 0 ? '-' : '+')
      const poly = (S: number, P: number) => `x^2 ${S === 0 ? '' : `${sign(S)} ${Math.abs(S) === 1 ? '' : Math.abs(S)}x `}${P === 0 ? '' : `${sign(P)} ${Math.abs(P)}`}`.trim()
      const e = `(x + ${a})(x ${sign(b)} ${Math.abs(b)})`
      return {
        stem: l(`Qavslarni oching: $${e}$`, `Раскройте скобки: $${e}$`, `Expand $${e}$.`),
        value: `x^2+(${s})*x+(${p})`, kind: 'expression', shown: m(poly(s, p)),
        wrong: [m(poly(s, -p)), m(poly(p, s)), m(`x^2 ${sign(p)} ${Math.abs(p)}`)],
        solution: l(`$x^2 + ${a}x ${sign(b)} ${Math.abs(b)}x ${sign(p)} ${Math.abs(p)} = ${poly(s, p)}$.`, `$x^2 + ${a}x ${sign(b)} ${Math.abs(b)}x ${sign(p)} ${Math.abs(p)} = ${poly(s, p)}$.`, `$x^2 + ${a}x ${sign(b)} ${Math.abs(b)}x ${sign(p)} ${Math.abs(p)} = ${poly(s, p)}$.`)
      }
    }
  },
  {
    topic: 'progressions',
    difficulty: 2,
    make: (r) => {
      const a1 = r.int(-5, 12), d = r.pick([-3, -2, 2, 3, 4, 5]), n = r.int(8, 20)
      const an = a1 + (n - 1) * d
      return {
        stem: l(
          `Arifmetik progressiyada $a_1 = ${a1}$, $d = ${d}$. $a_{${n}}$ ni toping.`,
          `В арифметической прогрессии $a_1 = ${a1}$, $d = ${d}$. Найдите $a_{${n}}$.`,
          `In an arithmetic sequence $a_1 = ${a1}$ and $d = ${d}$. Find $a_{${n}}$.`),
        value: String(an), kind: 'number', shown: m(an),
        wrong: [m(a1 + n * d), m(a1 + (n - 2) * d), m(n * d)].filter((v, i, a) => a.indexOf(v) === i && v !== m(an)).concat(near(an, r)).slice(0, 3),
        solution: l(`$a_n = a_1 + (n-1)d = ${a1} + ${n - 1} \\cdot (${d}) = ${an}$.`, `$a_n = a_1 + (n-1)d = ${a1} + ${n - 1} \\cdot (${d}) = ${an}$.`, `$a_n = a_1 + (n-1)d = ${a1} + ${n - 1} \\cdot (${d}) = ${an}$.`)
      }
    }
  },
  {
    topic: 'progressions',
    difficulty: 3,
    make: (r) => {
      const b1 = r.pick([1, 2, 3, 5]), q = r.pick([2, 3, -2]), n = r.int(4, 6)
      const bn = b1 * q ** (n - 1)
      return {
        stem: l(
          `Geometrik progressiyada $b_1 = ${b1}$, $q = ${q}$. $b_{${n}}$ ni toping.`,
          `В геометрической прогрессии $b_1 = ${b1}$, $q = ${q}$. Найдите $b_{${n}}$.`,
          `In a geometric sequence $b_1 = ${b1}$ and $q = ${q}$. Find $b_{${n}}$.`),
        value: String(bn), kind: 'number', shown: m(bn),
        wrong: [m(b1 * q ** n), m(b1 + (n - 1) * q), m(-bn)].filter((v, i, a) => a.indexOf(v) === i && v !== m(bn)).concat(near(bn, r)).slice(0, 3),
        solution: l(`$b_n = b_1 q^{n-1} = ${b1} \\cdot (${q})^{${n - 1}} = ${bn}$.`, `$b_n = b_1 q^{n-1} = ${b1} \\cdot (${q})^{${n - 1}} = ${bn}$.`, `$b_n = b_1 q^{n-1} = ${b1} \\cdot (${q})^{${n - 1}} = ${bn}$.`)
      }
    }
  },

  // ——— Functions ———
  {
    topic: 'linear-functions',
    difficulty: 2,
    make: (r) => {
      const k = r.pick([-3, -2, -1, 1, 2, 3, 4]), b = r.int(-5, 5), x1 = r.int(-3, 1), x2 = r.int(2, 5)
      const y1 = k * x1 + b, y2 = k * x2 + b
      return {
        stem: l(
          `To‘g‘ri chiziq $A(${x1}; ${y1})$ va $B(${x2}; ${y2})$ nuqtalardan o‘tadi. Uning burchak koeffitsiyentini toping.`,
          `Прямая проходит через точки $A(${x1}; ${y1})$ и $B(${x2}; ${y2})$. Найдите её угловой коэффициент.`,
          `A line passes through $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$. Find its gradient.`),
        value: String(k), kind: 'number', shown: m(k),
        wrong: [m(-k), m(b), m(k + (k > 0 ? 1 : -1))].filter((v, i, a) => a.indexOf(v) === i && v !== m(k)).concat(near(k, r, [2, -2, 3])).slice(0, 3),
        solution: l(`$k = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = \\frac{${y2 - y1}}{${x2 - x1}} = ${k}$.`, `$k = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = \\frac{${y2 - y1}}{${x2 - x1}} = ${k}$.`, `$k = \\frac{${y2} - (${y1})}{${x2} - (${x1})} = \\frac{${y2 - y1}}{${x2 - x1}} = ${k}$.`)
      }
    }
  },
  {
    topic: 'logarithms',
    difficulty: 3,
    make: (r) => {
      const a = r.pick([2, 3, 5]), p = r.int(2, a === 2 ? 6 : 4), b = r.pick([2, 3, 10].filter(x => x !== a)), q = r.int(1, b === 10 ? 3 : 4)
      const e = `\\log_{${a}} ${a ** p} + \\log_{${b}} ${b ** q}`
      return {
        stem: l(`Hisoblang: $${e}$`, `Вычислите: $${e}$`, `Work out $${e}$.`),
        value: String(p + q), kind: 'number', shown: m(p + q),
        wrong: [m(p * q), m(p + q + 1), m(Math.abs(p - q) || p + q + 2)].filter((v, i, arr) => arr.indexOf(v) === i && v !== m(p + q)).concat(near(p + q, r)).slice(0, 3),
        solution: l(`$\\log_{${a}} ${a ** p} = ${p}$, $\\log_{${b}} ${b ** q} = ${q}$; yig‘indisi $${p + q}$.`, `$\\log_{${a}} ${a ** p} = ${p}$, $\\log_{${b}} ${b ** q} = ${q}$; сумма $${p + q}$.`, `$\\log_{${a}} ${a ** p} = ${p}$ and $\\log_{${b}} ${b ** q} = ${q}$; the sum is $${p + q}$.`)
      }
    }
  },
  {
    topic: 'logarithms',
    difficulty: 3,
    make: (r) => {
      const a = r.pick([2, 3, 5]), q = r.int(2, a === 2 ? 7 : 4), p = r.int(-3, 3)
      const e = `${a}^{x ${p < 0 ? '-' : '+'} ${Math.abs(p)}} = ${a ** q}`
      return {
        stem: l(`Tenglamani yeching: $${e}$`, `Решите уравнение: $${e}$`, `Solve $${e}$.`),
        value: String(q - p), kind: 'number', shown: m(q - p),
        wrong: [m(q + p), m(q), m(a ** q - p)].filter((v, i, arr) => arr.indexOf(v) === i && v !== m(q - p)).concat(near(q - p, r)).slice(0, 3),
        solution: l(`$${a ** q} = ${a}^{${q}}$, demak $x ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${q}$, $x = ${q - p}$.`, `$${a ** q} = ${a}^{${q}}$, значит $x ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${q}$, $x = ${q - p}$.`, `$${a ** q} = ${a}^{${q}}$, so $x ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${q}$ and $x = ${q - p}$.`)
      }
    }
  },
  {
    topic: 'trigonometry',
    difficulty: 3,
    make: (r) => {
      const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as [number, number, number][])
      const ans = frac(b, c)
      return {
        stem: l(
          `$\\alpha$ o‘tkir burchak va $\\sin\\alpha = \\frac{${a}}{${c}}$. $\\cos\\alpha$ ni toping.`,
          `$\\alpha$ — острый угол и $\\sin\\alpha = \\frac{${a}}{${c}}$. Найдите $\\cos\\alpha$.`,
          `$\\alpha$ is acute and $\\sin\\alpha = \\frac{${a}}{${c}}$. Find $\\cos\\alpha$.`),
        value: ans.value, kind: 'number', shown: m(ans.tex),
        wrong: [m(`\\frac{${a}}{${b}}`), m(`\\frac{${c}}{${b}}`), m(`-\\frac{${b}}{${c}}`)],
        solution: l(`$\\cos\\alpha = \\sqrt{1 - \\frac{${a * a}}{${c * c}}} = \\frac{${b}}{${c}}$ (o‘tkir burchakda musbat).`, `$\\cos\\alpha = \\sqrt{1 - \\frac{${a * a}}{${c * c}}} = \\frac{${b}}{${c}}$ (у острого угла положителен).`, `$\\cos\\alpha = \\sqrt{1 - \\frac{${a * a}}{${c * c}}} = \\frac{${b}}{${c}}$ (positive for an acute angle).`)
      }
    }
  },
  {
    topic: 'trigonometry',
    difficulty: 2,
    make: (r) => {
      const k = r.int(2, 6), n = r.int(2, 6)
      const e = `${k}\\sin 30^\\circ + ${n}\\cos 60^\\circ`
      const ans = frac(k + n, 2)
      return {
        stem: l(`Hisoblang: $${e}$`, `Вычислите: $${e}$`, `Work out $${e}$.`),
        value: ans.value, kind: 'number', shown: m(ans.tex),
        wrong: [m(k + n), m(frac(k + n, 4).tex), m(frac(k + n + 1, 2).tex)],
        solution: l(`$\\sin 30^\\circ = \\cos 60^\\circ = \\frac12$, demak $\\frac{${k} + ${n}}{2} = ${ans.tex}$.`, `$\\sin 30^\\circ = \\cos 60^\\circ = \\frac12$, значит $\\frac{${k} + ${n}}{2} = ${ans.tex}$.`, `$\\sin 30^\\circ = \\cos 60^\\circ = \\frac12$, so $\\frac{${k} + ${n}}{2} = ${ans.tex}$.`)
      }
    }
  },

  // ——— Geometry ———
  {
    topic: 'triangles',
    difficulty: 1,
    make: (r) => {
      const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as [number, number, number][])
      return {
        stem: l(
          `To‘g‘ri burchakli uchburchakning katetlari $${a}$ va $${b}$. Gipotenuzani toping.`,
          `Катеты прямоугольного треугольника равны $${a}$ и $${b}$. Найдите гипотенузу.`,
          `A right triangle has legs $${a}$ and $${b}$. Find the hypotenuse.`),
        value: String(c), kind: 'number', shown: m(c),
        wrong: [m(a + b), m(c + 1), m(`\\sqrt{${a + b}}`)],
        solution: l(`$c = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${c * c}} = ${c}$.`, `$c = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${c * c}} = ${c}$.`, `$c = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${c * c}} = ${c}$.`)
      }
    }
  },
  {
    topic: 'triangles',
    difficulty: 2,
    make: (r) => {
      const a = r.int(20, 80), b = r.int(20, 150 - a)
      const c = 180 - a - b
      return {
        stem: l(
          `Uchburchakning ikki burchagi $${a}^\\circ$ va $${b}^\\circ$. Uchinchi burchagini toping (gradusda).`,
          `Два угла треугольника равны $${a}^\\circ$ и $${b}^\\circ$. Найдите третий угол (в градусах).`,
          `Two angles of a triangle are $${a}^\\circ$ and $${b}^\\circ$. Find the third angle in degrees.`),
        value: String(c), kind: 'number', shown: m(`${c}^\\circ`),
        wrong: [m(`${360 - a - b}^\\circ`), m(`${c + 10}^\\circ`), m(`${a + b}^\\circ`)],
        solution: l(`$180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$.`, `$180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$.`, `$180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$.`)
      }
    }
  },
  {
    topic: 'circles',
    difficulty: 2,
    make: (r) => {
      const rad = r.int(2, 12)
      return {
        stem: l(
          `Doiraning radiusi $${rad}$. Uning yuzi $S = k\\pi$. $k$ ni toping.`,
          `Радиус круга равен $${rad}$. Его площадь $S = k\\pi$. Найдите $k$.`,
          `A circle has radius $${rad}$. Its area is $S = k\\pi$. Find $k$.`),
        value: String(rad * rad), kind: 'number', shown: m(rad * rad),
        wrong: [m(2 * rad), m(rad * rad * 2), m(rad * rad + rad)],
        solution: l(`$S = \\pi r^2 = ${rad * rad}\\pi$, demak $k = ${rad * rad}$.`, `$S = \\pi r^2 = ${rad * rad}\\pi$, значит $k = ${rad * rad}$.`, `$S = \\pi r^2 = ${rad * rad}\\pi$, so $k = ${rad * rad}$.`)
      }
    }
  },
  {
    topic: 'areas',
    difficulty: 2,
    make: (r) => {
      const a = r.int(3, 12), b = r.int(a + 2, 20), h = r.int(2, 10) * 2
      const s = ((a + b) * h) / 2
      return {
        stem: l(
          `Trapetsiyaning asoslari $${a}$ va $${b}$, balandligi $${h}$. Yuzini toping.`,
          `Основания трапеции равны $${a}$ и $${b}$, высота $${h}$. Найдите площадь.`,
          `A trapezium has parallel sides $${a}$ and $${b}$ and height $${h}$. Find its area.`),
        value: String(s), kind: 'number', shown: m(s),
        wrong: [m((a + b) * h), m(a * b), m(s + h)].filter((v, i, arr) => arr.indexOf(v) === i && v !== m(s)).concat(near(s, r)).slice(0, 3),
        solution: l(`$S = \\frac{${a} + ${b}}{2} \\cdot ${h} = ${s}$.`, `$S = \\frac{${a} + ${b}}{2} \\cdot ${h} = ${s}$.`, `$S = \\frac{${a} + ${b}}{2} \\cdot ${h} = ${s}$.`)
      }
    }
  },
  {
    topic: 'solids',
    difficulty: 2,
    make: (r) => {
      const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9)
      return {
        stem: l(
          `To‘g‘ri burchakli parallelepipedning o‘lchamlari $${a}$, $${b}$ va $${c}$. Hajmini toping.`,
          `Измерения прямоугольного параллелепипеда равны $${a}$, $${b}$ и $${c}$. Найдите объём.`,
          `A cuboid measures $${a}$ by $${b}$ by $${c}$. Find its volume.`),
        value: String(a * b * c), kind: 'number', shown: m(a * b * c),
        wrong: [m(2 * (a * b + b * c + a * c)), m(a + b + c), m(a * b * c + a * b)],
        solution: l(`$V = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}$.`, `$V = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}$.`, `$V = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}$.`)
      }
    }
  },

  // ——— Probability and statistics ———
  {
    topic: 'probability',
    difficulty: 2,
    make: (r) => {
      const red = r.int(2, 9), blue = r.int(2, 9)
      const ans = frac(red, red + blue)
      return {
        stem: l(
          `Qutida $${red}$ ta qizil va $${blue}$ ta ko‘k shar bor. Tavakkaliga olingan shar qizil bo‘lish ehtimolini toping.`,
          `В коробке $${red}$ красных и $${blue}$ синих шаров. Найдите вероятность того, что наугад взятый шар красный.`,
          `A box holds $${red}$ red and $${blue}$ blue balls. Find the probability that a ball taken at random is red.`),
        value: ans.value, kind: 'number', shown: m(ans.tex),
        wrong: [m(frac(blue, red + blue).tex), m(frac(red, blue).tex), m(frac(1, red + blue).tex)].filter((v, i, arr) => arr.indexOf(v) === i && v !== m(ans.tex)).concat([m(frac(red + 1, red + blue + 1).tex), m(frac(red, red + blue + 2).tex)]).slice(0, 3),
        solution: l(`$P = \\frac{${red}}{${red} + ${blue}} = ${ans.tex}$.`, `$P = \\frac{${red}}{${red} + ${blue}} = ${ans.tex}$.`, `$P = \\frac{${red}}{${red} + ${blue}} = ${ans.tex}$.`)
      }
    }
  },
  {
    topic: 'statistics',
    difficulty: 1,
    make: (r) => {
      const mean = r.int(5, 20)
      const devs = r.shuffle([-4, -1, 0, 2, 3])
      const xs = devs.map(d => mean + d)
      return {
        stem: l(
          `Sonlarning o‘rta arifmetigini toping: $${xs.join(';\\ ')}$`,
          `Найдите среднее арифметическое чисел: $${xs.join(';\\ ')}$`,
          `Find the mean of $${xs.join(',\\ ')}$.`),
        value: String(mean), kind: 'number', shown: m(mean),
        wrong: [m(mean + 1), m(xs.slice().sort((a, b) => a - b)[2] === mean ? mean + 2 : xs.slice().sort((a, b) => a - b)[2]!), m(mean * 5)],
        solution: l(`Yig‘indi $${mean * 5}$, sonlar $5$ ta: $${mean * 5} : 5 = ${mean}$.`, `Сумма $${mean * 5}$, чисел $5$: $${mean * 5} : 5 = ${mean}$.`, `The sum is $${mean * 5}$ over $5$ numbers: $${mean * 5} \\div 5 = ${mean}$.`)
      }
    }
  }
]

/** The topic tree: strands and their topics. Slugs match the generators. */
export const TOPIC_TREE: { slug: string, name: L, topics: { slug: string, name: L, grades: [number, number] }[] }[] = [
  {
    slug: 'arithmetic', name: l('Arifmetika', 'Арифметика', 'Arithmetic'),
    topics: [
      { slug: 'fractions', name: l('Kasrlar', 'Дроби', 'Fractions'), grades: [5, 7] },
      { slug: 'percents', name: l('Foizlar', 'Проценты', 'Percentages'), grades: [5, 9] },
      { slug: 'ratio', name: l('Nisbat va proporsiya', 'Отношения и пропорции', 'Ratio and proportion'), grades: [6, 8] },
      { slug: 'powers', name: l('Daraja va ildiz', 'Степени и корни', 'Powers and roots'), grades: [7, 9] }
    ]
  },
  {
    slug: 'algebra', name: l('Algebra', 'Алгебра', 'Algebra'),
    topics: [
      { slug: 'linear-equations', name: l('Chiziqli tenglamalar', 'Линейные уравнения', 'Linear equations'), grades: [6, 8] },
      { slug: 'expressions', name: l('Algebraik ifodalar', 'Алгебраические выражения', 'Algebraic expressions'), grades: [7, 9] },
      { slug: 'quadratic', name: l('Kvadrat tenglamalar', 'Квадратные уравнения', 'Quadratic equations'), grades: [8, 9] },
      { slug: 'systems', name: l('Tenglamalar sistemasi', 'Системы уравнений', 'Simultaneous equations'), grades: [7, 9] },
      { slug: 'inequalities', name: l('Tengsizliklar', 'Неравенства', 'Inequalities'), grades: [8, 9] },
      { slug: 'progressions', name: l('Progressiyalar', 'Прогрессии', 'Sequences'), grades: [9, 9] }
    ]
  },
  {
    slug: 'functions', name: l('Funksiyalar', 'Функции', 'Functions'),
    topics: [
      { slug: 'linear-functions', name: l('Chiziqli funksiya', 'Линейная функция', 'Linear functions'), grades: [7, 9] },
      { slug: 'logarithms', name: l('Ko‘rsatkichli va logarifmik', 'Показательные и логарифмы', 'Exponentials and logarithms'), grades: [10, 11] },
      { slug: 'trigonometry', name: l('Trigonometriya', 'Тригонометрия', 'Trigonometry'), grades: [9, 11] }
    ]
  },
  {
    slug: 'geometry', name: l('Geometriya', 'Геометрия', 'Geometry'),
    topics: [
      { slug: 'triangles', name: l('Uchburchaklar', 'Треугольники', 'Triangles'), grades: [7, 9] },
      { slug: 'circles', name: l('Aylana va doira', 'Окружность и круг', 'Circles'), grades: [6, 9] },
      { slug: 'areas', name: l('Yuzlar', 'Площади', 'Areas'), grades: [5, 9] },
      { slug: 'solids', name: l('Fazoviy jismlar', 'Пространственные тела', 'Solids'), grades: [10, 11] }
    ]
  },
  {
    slug: 'data', name: l('Ehtimollik va statistika', 'Вероятность и статистика', 'Probability and statistics'),
    topics: [
      { slug: 'probability', name: l('Ehtimollik', 'Вероятность', 'Probability'), grades: [9, 11] },
      { slug: 'statistics', name: l('Statistika', 'Статистика', 'Statistics'), grades: [6, 9] }
    ]
  }
]
