/** Tasks on numbers for grades 4–9: digits, divisibility, remainders, fractions, decimals, ratio and percent, powers and roots. */
import { choice, dec, fr, frac, gcd, int, l, lcm, LET, numAsk, perLang, ru, same, texAsk, type L, type Maker, type Question } from './kit'

const calc = (f: string | L): L => perLang(lg => `${{ uz: 'Hisoblang:', ru: 'Вычислите:', en: 'Work out:' }[lg]} $${typeof f === 'string' ? f : f[lg]}$`)
/** 0.1 + 0.2 as 0.3. */
const fix = (n: number, d = 6) => Number(n.toFixed(d))

// ── Digits and quick counting ─────────────────────────────────────────────────────────────────

export const digitCards: Maker = (r) => {
  const ds = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4)
  const up = [...ds].sort((a, b) => a - b)
  const big = Number([...up].reverse().join(''))
  if (up[0] === 0) [up[0], up[1]] = [up[1]!, 0]
  const small = Number(up.join(''))
  const ans = big - small
  const wide = r.bool()
  return wide
    ? numAsk(r, {
        ans, d: 3, wrong: [big + small, ans + 9, ans - 9, ans + 90],
        stem: l(`$${ds.join(',\\ ')}$ raqamlarini bir martadan ishlatib, eng katta va eng kichik to‘rt xonali sonlar tuzildi. Ularning ayirmasini toping.`, `Из цифр $${ds.join(',\\ ')}$, взятых по одному разу, составили наибольшее и наименьшее четырёхзначные числа. Найдите их разность.`, `Using each of the digits $${ds.join(',\\ ')}$ once, the largest and the smallest four-digit numbers are made. Find their difference.`),
        sol: l(`Eng kattasi $${int(big)}$, eng kichigi $${int(small)}$ (son $0$ dan boshlanmaydi). $${int(big)} - ${int(small)} = ${int(ans)}$.`, `Наибольшее $${int(big)}$, наименьшее $${int(small)}$ (число не начинается с $0$). $${int(big)} - ${int(small)} = ${int(ans)}$.`, `The largest is $${int(big)}$ and the smallest $${int(small)}$ (a number cannot start with $0$). $${int(big)} - ${int(small)} = ${int(ans)}$.`)
      })
    : numAsk(r, {
        ans: small, d: 2, wrong: [big, Number([...ds].sort((a, b) => a - b).reverse().join('')), small + 9, small + 90, small + 900],
        stem: l(`$${ds.join(',\\ ')}$ raqamlarini bir martadan ishlatib tuzilgan eng kichik to‘rt xonali sonni toping.`, `Найдите наименьшее четырёхзначное число из цифр $${ds.join(',\\ ')}$, если каждая используется один раз.`, `Find the smallest four-digit number that uses each of the digits $${ds.join(',\\ ')}$ once.`),
        sol: l(`Raqamlarni o‘sish tartibida yozamiz, $0$ birinchi turmaydi: $${int(small)}$.`, `Записываем цифры по возрастанию, $0$ не может стоять первым: $${int(small)}$.`, `Write the digits in increasing order, but $0$ cannot come first: $${int(small)}$.`)
      })
}

export const handy: Maker = (r) => {
  const kind = r.int(0, 3)
  if (kind === 0) {
    const a = r.int(12, 87)
    const p = r.pick([9, 11, 99, 101])
    const base = p < 50 ? 10 : 100
    const ans = a * p
    const s = p > base ? '+' : '-'
    return numAsk(r, { ans, wrong: [a * base, p > base ? a * base + 1 : a * base - 1, ans + a, ans - a], stem: calc(`${a} \\cdot ${p}`), sol: same(`$${a} \\cdot ${p} = ${a} \\cdot ${base} ${s} ${a} = ${int(ans)}$`) })
  }
  if (kind === 1) {
    const [x, y] = r.pick([[25, 4], [125, 8], [5, 20], [50, 2]] as [number, number][])
    const a = r.int(13, 97)
    const ans = a * x * y
    return numAsk(r, { ans, wrong: [ans / 10, ans * 10, a * (x + y)], stem: calc(`${x} \\cdot ${a} \\cdot ${y}`), sol: l(`Ko‘paytuvchilarni guruhlaymiz: $${x} \\cdot ${y} = ${int(x * y)}$, $${int(x * y)} \\cdot ${a} = ${int(ans)}$.`, `Группируем множители: $${x} \\cdot ${y} = ${int(x * y)}$, $${int(x * y)} \\cdot ${a} = ${int(ans)}$.`, `Group the factors: $${x} \\cdot ${y} = ${int(x * y)}$, then $${int(x * y)} \\cdot ${a} = ${int(ans)}$.`) })
  }
  if (kind === 2) {
    const k = r.int(12, 79)
    const a = r.int(11, 89)
    const b = 100 - a
    const ans = k * 100
    return numAsk(r, { ans, wrong: [k * 10, ans + k, ans - 100], stem: calc(`${k} \\cdot ${a} + ${k} \\cdot ${b}`), sol: l(`Umumiy ko‘paytuvchini qavsdan chiqaramiz: $${k} \\cdot (${a} + ${b}) = ${k} \\cdot 100 = ${int(ans)}$.`, `Выносим общий множитель: $${k} \\cdot (${a} + ${b}) = ${k} \\cdot 100 = ${int(ans)}$.`, `Take out the common factor: $${k} \\cdot (${a} + ${b}) = ${k} \\cdot 100 = ${int(ans)}$.`) })
  }
  const n = r.pick([10, 20, 30, 40, 50])
  const ans = (n * (n + 1)) / 2
  return numAsk(r, { ans, d: 3, wrong: [n * n, n * (n + 1), ans - n, ans + n], stem: calc(`1 + 2 + 3 + \\ldots + ${n}`), sol: l(`Juftlaymiz: $1 + ${n} = ${n + 1}$, bunday juftlar $${n / 2}$ ta. $${n / 2} \\cdot ${n + 1} = ${int(ans)}$.`, `Складываем парами: $1 + ${n} = ${n + 1}$, таких пар $${n / 2}$. $${n / 2} \\cdot ${n + 1} = ${int(ans)}$.`, `Pair them up: $1 + ${n} = ${n + 1}$, and there are $${n / 2}$ pairs. $${n / 2} \\cdot ${n + 1} = ${int(ans)}$.`) })
}

export const longExpr: Maker = (r) => {
  const a = r.int(12, 45)
  const b = r.int(3, 9)
  const c = r.int(3, 9)
  const q = r.int(4, 12)
  const ans = a * b - c * q + c
  return numAsk(r, {
    ans, d: 3, wrong: [a * b - c * q - c, a * b - (q + c), a * b + c * q + c],
    stem: calc(`${a} \\cdot ${b} - ${c * c * q} : ${c} + ${c}`),
    sol: l(`Avval ko‘paytirish va bo‘lish: $${a} \\cdot ${b} = ${a * b}$, $${c * c * q} : ${c} = ${c * q}$. Keyin chapdan o‘ngga: $${a * b} - ${c * q} + ${c} = ${ans}$.`, `Сначала умножение и деление: $${a} \\cdot ${b} = ${a * b}$, $${c * c * q} : ${c} = ${c * q}$. Затем слева направо: $${a * b} - ${c * q} + ${c} = ${ans}$.`, `Multiply and divide first: $${a} \\cdot ${b} = ${a * b}$, $${c * c * q} : ${c} = ${c * q}$. Then left to right: $${a * b} - ${c * q} + ${c} = ${ans}$.`)
  })
}

// ── Remainders and divisibility ───────────────────────────────────────────────────────────────

export const remainder: Maker = (r) => {
  const k = r.int(4, 12)
  const q = r.int(11, 60)
  const m = r.int(1, k - 1)
  const n = k * q + m
  if (r.bool()) {
    return numAsk(r, {
      ans: m, wrong: [k - m, m + 1, m - 1, k], stem: l(`$${n}$ ni $${k}$ ga bo‘lgandagi qoldiqni toping.`, `Найдите остаток от деления $${n}$ на $${k}$.`, `Find the remainder when $${n}$ is divided by $${k}$.`),
      sol: same(`$${n} = ${k} \\cdot ${q} + ${m}$`)
    })
  }
  return numAsk(r, {
    ans: n, wrong: [k * q, k * q - m, k * (q + 1), (k + m) * q],
    stem: l(`Sonni $${k}$ ga bo‘lganda bo‘linma $${q}$, qoldiq $${m}$ chiqdi. Bu qaysi son?`, `Число разделили на $${k}$, получили частное $${q}$ и остаток $${m}$. Какое это число?`, `A number was divided by $${k}$: the quotient is $${q}$ and the remainder is $${m}$. What is the number?`),
    sol: same(`$${k} \\cdot ${q} + ${m} = ${n}$`)
  })
}
export const fullBoxes: Maker = (r) => {
  const k = r.int(6, 24)
  const q = r.int(4, 14)
  const m = r.int(1, k - 1)
  const n = k * q + m
  const bus = r.bool()
  const ans = bus ? q + 1 : q
  return numAsk(r, {
    ans, d: 3, wrong: [bus ? q : q + 1, q + 2, q - 1, m],
    stem: bus
      ? l(`$${n}$ o‘quvchi muzeyga boradi. Bitta mikroavtobusga $${k}$ o‘quvchi sig‘adi. Eng kamida nechta mikroavtobus kerak?`, `$${n}$ ${ru(n, 'ученик едет', 'ученика едут', 'учеников едут')} в музей. В один микроавтобус помещается $${k}$. Сколько микроавтобусов нужно самое меньшее?`, `$${n}$ pupils are going to a museum. One minibus takes $${k}$ pupils. What is the smallest number of minibuses needed?`)
      : l(`Do‘konda $${n}$ ta daftar bor. Ularni $${k}$ tadan bog‘lamlarga bog‘lashdi. Nechta to‘liq bog‘lam chiqdi?`, `В магазине $${n}$ ${ru(n, 'тетрадь', 'тетради', 'тетрадей')}. Их связали в пачки по $${k}$. Сколько получилось полных пачек?`, `A shop has $${n}$ notebooks and packs them in bundles of $${k}$. How many full bundles are there?`),
    sol: bus
      ? l(`$${n} = ${k} \\cdot ${q} + ${m}$. Qolgan $${m}$ o‘quvchiga ham mashina kerak: $${q} + 1 = ${ans}$.`, `$${n} = ${k} \\cdot ${q} + ${m}$. Для оставшихся $${m}$ тоже нужна машина: $${q} + 1 = ${ans}$.`, `$${n} = ${k} \\cdot ${q} + ${m}$. The last $${m}$ need a minibus too: $${q} + 1 = ${ans}$.`)
      : l(`$${n} = ${k} \\cdot ${q} + ${m}$: to‘liq bog‘lam $${q}$ ta, $${m}$ ta daftar ortib qoladi.`, `$${n} = ${k} \\cdot ${q} + ${m}$: полных пачек $${q}$, остаток $${m}$.`, `$${n} = ${k} \\cdot ${q} + ${m}$: $${q}$ full bundles and $${m}$ left over.`)
  })
}
export const missingDigit: Maker = (r) => {
  const k = r.pick([9, 3, 4, 6])
  const ds = Array.from({ length: 4 }, () => r.int(1, 9))
  const at = k === 9 || k === 3 ? r.int(1, 3) : 3
  const show = ds.map((d, i) => (i === at ? '*' : d)).join('')
  const fits = Array.from({ length: 10 }, (_, d) => d).filter(d => Number(show.replace('*', String(d))) % k === 0)
  const big = r.bool()
  const ans = big ? Math.max(...fits) : Math.min(...fits)
  const others = Array.from({ length: 10 }, (_, d) => d).filter(d => d !== ans)
  const { options, answer } = choice(r, `$${ans}$`, [...fits.filter(d => d !== ans), ...r.shuffle(others)].map(d => `$${d}$`))
  return {
    type: 'single', difficulty: 3, cols: 2, options, answer,
    stem: l(`$\\overline{${show}}$ soni $${k}$ ga bo‘linishi uchun $*$ o‘rniga qo‘yiladigan eng ${big ? 'katta' : 'kichik'} raqamni toping.`, `Какую ${big ? 'наибольшую' : 'наименьшую'} цифру можно поставить вместо $*$, чтобы число $\\overline{${show}}$ делилось на $${k}$?`, `What is the ${big ? 'largest' : 'smallest'} digit that can replace $*$ so that $\\overline{${show}}$ is divisible by $${k}$?`),
    solution: k === 9 || k === 3
      ? l(`Raqamlar yig‘indisi $${k}$ ga bo‘linishi kerak. Mos raqamlar: ${fits.join(', ')}. Javob: $${ans}$.`, `Сумма цифр должна делиться на $${k}$. Подходят: ${fits.join(', ')}. Ответ: $${ans}$.`, `The digit sum must be divisible by $${k}$. Digits that fit: ${fits.join(', ')}. Answer: $${ans}$.`)
      : l(`${k === 4 ? 'Oxirgi ikki raqamdan tuzilgan son $4$ ga bo‘linishi kerak' : 'Son juft va raqamlari yig‘indisi $3$ ga bo‘linishi kerak'}. Mos raqamlar: ${fits.join(', ')}. Javob: $${ans}$.`, `${k === 4 ? 'Число из двух последних цифр должно делиться на $4$' : 'Число должно быть чётным, а сумма цифр — делиться на $3$'}. Подходят: ${fits.join(', ')}. Ответ: $${ans}$.`, `${k === 4 ? 'The last two digits must form a number divisible by $4$' : 'The number must be even and its digit sum divisible by $3$'}. Digits that fit: ${fits.join(', ')}. Answer: $${ans}$.`)
  }
}

const divisorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter(d => n % d === 0)
export const countDivisors: Maker = (r) => {
  const n = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60])
  const ds = divisorsOf(n)
  return numAsk(r, {
    ans: ds.length, wrong: [ds.length - 1, ds.length - 2, ds.length + 1],
    stem: l(`$${n}$ sonining nechta natural bo‘luvchisi bor?`, `Сколько натуральных делителей у числа $${n}$?`, `How many positive divisors does $${n}$ have?`),
    sol: l(`Bo‘luvchilari: ${ds.join(', ')}. Jami $${ds.length}$ ta.`, `Делители: ${ds.join(', ')}. Всего $${ds.length}$.`, `The divisors are ${ds.join(', ')}: $${ds.length}$ in all.`)
  })
}
const isPrime = (n: number) => n > 1 && divisorsOf(n).length === 2
export const primes: Maker = (r): Question => {
  const p = r.shuffle(Array.from({ length: 80 }, (_, i) => i + 11).filter(isPrime)).slice(0, r.int(2, 3))
  const traps = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91]
  const list = r.shuffle([...p, ...r.shuffle(traps).slice(0, 6 - p.length)])
  return {
    type: 'multi', difficulty: 3, cols: 2, options: list.map(n => `$${n}$`),
    answer: { kind: 'choices', value: list.flatMap((n, i) => (isPrime(n) ? [LET[i]!] : [])) },
    stem: l('Barcha tub sonlarni belgilang.', 'Отметьте все простые числа.', 'Tick all the prime numbers.'),
    solution: perLang(lg => `${{ uz: 'Tub sonlar', ru: 'Простые', en: 'Primes' }[lg]}: ${list.filter(isPrime).join(', ')}. ${list.filter(n => !isPrime(n)).map((n) => { const d = divisorsOf(n)[1]!; return `$${n} = ${d} \\cdot ${n / d}$` }).join(', ')}.`)
  }
}
export const gcdLcm: Maker = (r) => {
  const g = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18])
  const [x, y] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [4, 7]] as [number, number][])
  const [a, b] = [g * x, g * y]
  const most = r.bool()
  const m = lcm(a, b)
  const ans = most ? g : m
  return numAsk(r, {
    ans, wrong: most ? [m, g / 2, 2 * g, b - a === g ? g + 1 : b - a] : [g, a * b, m / 2, 2 * m],
    stem: most ? l(`EKUB$(${a};\\ ${b})$ ni toping.`, `Найдите НОД$(${a};\\ ${b})$.`, `Find the greatest common divisor of $${a}$ and $${b}$.`) : l(`EKUK$(${a};\\ ${b})$ ni toping.`, `Найдите НОК$(${a};\\ ${b})$.`, `Find the least common multiple of $${a}$ and $${b}$.`),
    sol: most
      ? l(`$${a} = ${g} \\cdot ${x}$, $${b} = ${g} \\cdot ${y}$; $${x}$ va $${y}$ o‘zaro tub. EKUB $= ${g}$.`, `$${a} = ${g} \\cdot ${x}$, $${b} = ${g} \\cdot ${y}$; $${x}$ и $${y}$ взаимно просты. НОД $= ${g}$.`, `$${a} = ${g} \\cdot ${x}$, $${b} = ${g} \\cdot ${y}$, and $${x}$ and $${y}$ share no factor. The answer is $${g}$.`)
      : l(`$${a} = ${g} \\cdot ${x}$, $${b} = ${g} \\cdot ${y}$. EKUK: $${g} \\cdot ${x} \\cdot ${y} = ${m}$.`, `$${a} = ${g} \\cdot ${x}$, $${b} = ${g} \\cdot ${y}$. НОК: $${g} \\cdot ${x} \\cdot ${y} = ${m}$.`, `$${a} = ${g} \\cdot ${x}$, $${b} = ${g} \\cdot ${y}$. The least common multiple is $${g} \\cdot ${x} \\cdot ${y} = ${m}$.`)
  })
}
export const gifts: Maker = (r) => {
  const g = r.pick([6, 8, 9, 12, 14, 15, 18])
  const [x, y] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 7], [4, 7]] as [number, number][])
  const [a, b] = [g * x, g * y]
  return numAsk(r, {
    ans: g, d: 3, wrong: [lcm(a, b), g / 2, b - a, x + y, 2 * g],
    stem: l(`$${a}$ ta olma va $${b}$ ta konfetdan hech narsa ortib qolmaydigan qilib eng ko‘pi bilan nechta bir xil sovg‘a tayyorlash mumkin?`, `Какое наибольшее число одинаковых подарков можно составить из $${a}$ яблок и $${b}$ конфет, чтобы ничего не осталось?`, `What is the greatest number of identical gift bags that can be made from $${a}$ apples and $${b}$ sweets with nothing left over?`),
    sol: l(`EKUB$(${a};\\ ${b}) = ${g}$. Har bir sovg‘ada $${x}$ ta olma va $${y}$ ta konfet bo‘ladi.`, `НОД$(${a};\\ ${b}) = ${g}$. В каждом подарке $${x}$ ${ru(x, 'яблоко', 'яблока', 'яблок')} и $${y}$ ${ru(y, 'конфета', 'конфеты', 'конфет')}.`, `The greatest common divisor of $${a}$ and $${b}$ is $${g}$. Each bag has $${x}$ apples and $${y}$ sweets.`)
  })
}
export const lastDigit: Maker = (r) => {
  const a = r.pick([2, 3, 7, 8])
  const n = r.int(15, 99)
  const cyc = [1, 2, 3, 4].map(k => a ** k % 10)
  const ans = cyc[(n - 1) % 4]!
  const m = n % 4
  return numAsk(r, {
    ans, d: 4, max: 9, wrong: cyc.filter(v => v !== ans),
    stem: l(`$${a}^{${n}}$ sonining oxirgi raqamini toping.`, `Найдите последнюю цифру числа $${a}^{${n}}$.`, `Find the last digit of $${a}^{${n}}$.`),
    sol: l(`Oxirgi raqamlar har $4$ qadamda takrorlanadi: ${cyc.join(', ')}. $${n} = 4 \\cdot ${Math.floor(n / 4)} + ${m}$, demak ${m ? `$${m}$-raqam` : 'to‘rtinchi raqam'}: $${ans}$.`, `Последние цифры повторяются через $4$: ${cyc.join(', ')}. $${n} = 4 \\cdot ${Math.floor(n / 4)} + ${m}$, берём ${m ? `$${m}$-ю` : 'четвёртую'}: $${ans}$.`, `The last digits repeat every $4$ steps: ${cyc.join(', ')}. $${n} = 4 \\cdot ${Math.floor(n / 4)} + ${m}$, so take number $${m || 4}$ in the cycle: $${ans}$.`)
  })
}
export const factorPowers: Maker = (r) => {
  const [a, b] = [r.int(1, 4), r.int(1, 3)]
  const p = r.pick([5, 7])
  const n = 2 ** a * 3 ** b * p
  const ans = (a + 1) * (b + 1) * 2
  const e = (k: number) => (k === 1 ? '' : `^${k}`)
  return numAsk(r, {
    ans, d: 4, wrong: [a * b, ans / 2, ans - 2, a + b + 1],
    stem: l(`$${int(n)} = 2${e(a)} \\cdot 3${e(b)} \\cdot ${p}$ sonining nechta natural bo‘luvchisi bor?`, `Сколько натуральных делителей у числа $${int(n)} = 2${e(a)} \\cdot 3${e(b)} \\cdot ${p}$?`, `How many positive divisors does $${int(n)} = 2${e(a)} \\cdot 3${e(b)} \\cdot ${p}$ have?`),
    sol: l(`Har bir darajaga $1$ qo‘shib ko‘paytiramiz: $(${a} + 1)(${b} + 1)(1 + 1) = ${ans}$.`, `К каждому показателю прибавляем $1$ и перемножаем: $(${a} + 1)(${b} + 1)(1 + 1) = ${ans}$.`, `Add $1$ to every power and multiply: $(${a} + 1)(${b} + 1)(1 + 1) = ${ans}$.`)
  })
}

// ── Fractions and decimals ────────────────────────────────────────────────────────────────────

export const wholeFromPart: Maker = (r) => {
  const b = r.pick([3, 4, 5, 6, 7, 8])
  let a: number
  do a = r.int(1, b - 1); while (gcd(a, b) > 1)
  const u = r.int(4, 25)
  const part = a * u
  const ans = b * u
  return numAsk(r, {
    ans, d: 3, wrong: [part * b, u, ans - part, part + b],
    stem: l(`Kitobning $${frac(a, b)}$ qismi $${part}$ sahifa. Kitob necha sahifali?`, `$${frac(a, b)}$ книги — это $${part}$ ${ru(part, 'страница', 'страницы', 'страниц')}. Сколько страниц в книге?`, `$${frac(a, b)}$ of a book is $${part}$ pages. How many pages does the book have?`),
    sol: l(`${a === 1 ? '' : `Bitta ulush: $${part} : ${a} = ${u}$. `}Butun: $${u} \\cdot ${b} = ${ans}$.`, `${a === 1 ? '' : `Одна доля: $${part} : ${a} = ${u}$. `}Целое: $${u} \\cdot ${b} = ${ans}$.`, `${a === 1 ? '' : `One share: $${part} : ${a} = ${u}$. `}The whole: $${u} \\cdot ${b} = ${ans}$.`)
  })
}
/** The value of a/b as a learner may type it: 7/12. */
const typed = (a: number, b: number) => { const g = gcd(a, b); return b / g === 1 ? String(a / g) : `${a / g}/${b / g}` }
export const addUnlike: Maker = (r) => {
  for (;;) {
    const [b, d] = [r.int(2, 10), r.int(2, 12)]
    if (b === d || lcm(b, d) > 36) continue
    const [a, c] = [r.int(1, b - 1), r.int(1, d - 1)]
    if (gcd(a, b) > 1 || gcd(c, d) > 1) continue
    const minus = r.bool()
    const m = lcm(b, d)
    const [x, y] = [(a * m) / b, (c * m) / d]
    const n = minus ? x - y : x + y
    if (n <= 0) continue
    const op = minus ? '-' : '+'
    const right = fr(n, m, true)
    return texAsk({
      d: 3, right, typed: typed(n, m),
      wrong: [fr(Math.abs(minus ? a - c : a + c) || 1, minus ? Math.abs(b - d) : b + d, true), fr(n + 1, m, true), fr(minus ? a + c : Math.abs(a - c) || 1, m, true), fr(n + 2, m, true), fr(n + 3, m, true), fr(n + 5, m, true)].filter(f => f !== right),
      stem: calc(`${frac(a, b)} ${op} ${frac(c, d)}`),
      sol: l(`Umumiy maxraj $${m}$: $${frac(x, m)} ${op} ${frac(y, m)} = ${frac(n, m)}${fr(n, m, true) === frac(n, m) ? '' : ` = ${right}`}$.`, `Общий знаменатель $${m}$: $${frac(x, m)} ${op} ${frac(y, m)} = ${frac(n, m)}${fr(n, m, true) === frac(n, m) ? '' : ` = ${right}`}$.`, `The common denominator is $${m}$: $${frac(x, m)} ${op} ${frac(y, m)} = ${frac(n, m)}${fr(n, m, true) === frac(n, m) ? '' : ` = ${right}`}$.`)
    })
  }
}
export const mulDivFractions: Maker = (r) => {
  for (;;) {
    const [b, d] = [r.int(3, 12), r.int(3, 12)]
    const [a, c] = [r.int(1, b - 1), r.int(1, d - 1)]
    if (gcd(a, b) > 1 || gcd(c, d) > 1) continue
    const by = r.bool()
    const [n, m] = by ? [a * d, b * c] : [a * c, b * d]
    const right = fr(n, m, true)
    const upside = by ? fr(a * c, b * d, true) : fr(a * d, b * c, true)
    if (right === upside) continue
    return texAsk({
      d: 3, right, typed: typed(n, m), wrong: [upside, fr(m, n, true), fr(a + c, b + d, true), fr(n + 1, m, true), fr(n + 2, m, true)].filter(f => f !== right),
      stem: calc(`${frac(a, b)} ${by ? ':' : '\\cdot'} ${frac(c, d)}`),
      sol: by
        ? l(`Ikkinchi kasrni ag‘darib ko‘paytiramiz: $${frac(a, b)} \\cdot ${frac(d, c)} = ${frac(n, m)}${right === frac(n, m) ? '' : ` = ${right}`}$.`, `Умножаем на перевёрнутую вторую дробь: $${frac(a, b)} \\cdot ${frac(d, c)} = ${frac(n, m)}${right === frac(n, m) ? '' : ` = ${right}`}$.`, `Multiply by the second fraction turned over: $${frac(a, b)} \\cdot ${frac(d, c)} = ${frac(n, m)}${right === frac(n, m) ? '' : ` = ${right}`}$.`)
        : l(`Suratni suratga, maxrajni maxrajga: $${frac(`${a} \\cdot ${c}`, `${b} \\cdot ${d}`)} = ${frac(n, m)}${right === frac(n, m) ? '' : ` = ${right}`}$.`, `Числитель на числитель, знаменатель на знаменатель: $${frac(`${a} \\cdot ${c}`, `${b} \\cdot ${d}`)} = ${frac(n, m)}${right === frac(n, m) ? '' : ` = ${right}`}$.`, `Top times top, bottom times bottom: $${frac(`${a} \\cdot ${c}`, `${b} \\cdot ${d}`)} = ${frac(n, m)}${right === frac(n, m) ? '' : ` = ${right}`}$.`)
    })
  }
}
export const tank: Maker = (r) => {
  const [a, b] = r.pick([[1, 3], [1, 4], [2, 5], [1, 6], [3, 8], [1, 5]] as [number, number][])
  const [c, d] = r.pick([[1, 2], [1, 3], [1, 4], [2, 5]] as [number, number][])
  const m = lcm(b, d)
  const n = m - (a * m) / b - (c * m) / d
  const u = r.int(3, 12)
  const total = m * u
  const ans = n * u
  return numAsk(r, {
    ans, d: 3, wrong: [total - ans, (total * a) / b, (total * c) / d, total],
    stem: l(`Sayohatchi $${total}$ km yo‘lning $${frac(a, b)}$ qismini birinchi kuni, $${frac(c, d)}$ qismini ikkinchi kuni bosib o‘tdi. Necha kilometr yo‘l qoldi?`, `Турист прошёл в первый день $${frac(a, b)}$ пути, а во второй $${frac(c, d)}$. Весь путь $${total}$ км. Сколько километров осталось?`, `A route is $${total}$ km long. A traveller covered $${frac(a, b)}$ of it on day one and $${frac(c, d)}$ of it on day two. How many kilometres are left?`),
    sol: l(`$${total} : ${b} \\cdot ${a} = ${(total * a) / b}$ va $${total} : ${d} \\cdot ${c} = ${(total * c) / d}$. Qoldi: $${total} - ${(total * a) / b} - ${(total * c) / d} = ${ans}$.`, `$${total} : ${b} \\cdot ${a} = ${(total * a) / b}$ и $${total} : ${d} \\cdot ${c} = ${(total * c) / d}$. Осталось: $${total} - ${(total * a) / b} - ${(total * c) / d} = ${ans}$.`, `$${total} : ${b} \\cdot ${a} = ${(total * a) / b}$ and $${total} : ${d} \\cdot ${c} = ${(total * c) / d}$. Left: $${total} - ${(total * a) / b} - ${(total * c) / d} = ${ans}$.`)
  })
}
export const decAdd: Maker = (r) => {
  const a = r.int(105, 990) / 100
  const b = r.int(11, 99) / 10
  const minus = r.bool() && a > b
  const ans = fix(minus ? a - b : a + b, 2)
  const f = (lg: 'uz' | 'ru' | 'en') => `${dec(a, lg)} ${minus ? '-' : '+'} ${dec(b, lg)}`
  return numAsk(r, {
    ans, wrong: [fix(minus ? a - b / 10 : a + b / 10, 3), fix(ans + 1, 2), fix(ans + 0.1, 2), fix(ans - 0.1, 2)],
    stem: calc(perLang(f)),
    sol: perLang(lg => `${{ uz: 'Vergulni vergul ostiga yozamiz', ru: 'Записываем запятую под запятой', en: 'Line up the decimal points' }[lg]}: $${f(lg)} = ${dec(ans, lg)}$.`)
  })
}
export const decMul: Maker = (r) => {
  const a = r.int(11, 98) / 10
  const b = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1.2, 1.5, 2.5])
  const by = r.bool()
  const p = fix(a * b, 3)
  const ans = by ? a : p
  const f = (lg: 'uz' | 'ru' | 'en') => (by ? `${dec(p, lg)} : ${dec(b, lg)}` : `${dec(a, lg)} \\cdot ${dec(b, lg)}`)
  return numAsk(r, {
    ans, d: 3, wrong: [fix(ans * 10, 3), fix(ans / 10, 3), fix(ans * 100, 3)].filter(v => String(v).length < 7), stem: calc(perLang(f)),
    sol: by
      ? perLang(lg => `${{ uz: 'Ikkala sonni $10$ ga ko‘paytiramiz', ru: 'Умножаем оба числа на $10$', en: 'Multiply both numbers by $10$' }[lg]}: $${dec(fix(p * 10), lg)} : ${dec(fix(b * 10), lg)} = ${dec(ans, lg)}$.`)
      : perLang(lg => `$${fix(a * 10)} \\cdot ${fix(b * 10)} = ${fix(a * b * 100)}$, ${{ uz: 'vergulni ikki xona chapga suramiz', ru: 'сдвигаем запятую на два знака влево', en: 'move the point two places left' }[lg]}: $${dec(p, lg)}$.`)
  })
}
export const decOrder: Maker = (r): Question => {
  const w = r.int(0, 9)
  const xs = r.shuffle([w + 0.5, w + 0.45, w + 0.405, w + 0.54, w + 0.054, w + 0.6, w + 0.06]).slice(0, 4).sort((a, b) => a - b)
  return {
    type: 'order', difficulty: 3, answer: { kind: 'order', value: LET.slice(0, 4) }, items: xs.map(x => perLang(lg => `$${dec(x, lg)}$`)),
    stem: l('O‘nli kasrlarni kichigidan kattasiga qarab joylashtiring.', 'Расставьте десятичные дроби от меньшей к большей.', 'Put the decimals in order, smallest first.'),
    solution: perLang(lg => `${{ uz: 'Kasr qismini xonama-xona solishtiramiz', ru: 'Сравниваем дробные части по разрядам', en: 'Compare place by place' }[lg]}: $${xs.map(x => dec(x, lg)).join(' < ')}$.`)
  }
}

// ── Ratio, proportion, percent ────────────────────────────────────────────────────────────────

export const ratioSplit: Maker = (r) => {
  const [a, b] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 7], [2, 7], [1, 4], [5, 3]] as [number, number][])
  const u = r.int(4, 24)
  const total = (a + b) * u
  const big = r.bool()
  const part = big ? Math.max(a, b) : Math.min(a, b)
  const ans = part * u
  return numAsk(r, {
    ans, d: 3, wrong: [total - ans, u, Math.round(total / part), ans + u],
    stem: l(`$${total}$ ta marka ikki do‘st orasida $${a} : ${b}$ nisbatda bo‘lindi. ${big ? 'Ko‘proq' : 'Kamroq'} olgan do‘st nechta marka oldi?`, `$${total}$ ${ru(total, 'марку', 'марки', 'марок')} разделили между двумя друзьями в отношении $${a} : ${b}$. Сколько марок досталось тому, кто получил ${big ? 'больше' : 'меньше'}?`, `$${total}$ stamps are shared between two friends in the ratio $${a} : ${b}$. How many does the friend with ${big ? 'more' : 'fewer'} get?`),
    sol: l(`Jami $${a} + ${b} = ${a + b}$ ulush, bitta ulush $${total} : ${a + b} = ${u}$. $${part} \\cdot ${u} = ${ans}$.`, `Всего $${a} + ${b} = ${a + b}$ ${ru(a + b, 'часть', 'части', 'частей')}, одна часть $${total} : ${a + b} = ${u}$. $${part} \\cdot ${u} = ${ans}$.`, `There are $${a} + ${b} = ${a + b}$ parts and one part is $${total} : ${a + b} = ${u}$. $${part} \\cdot ${u} = ${ans}$.`)
  })
}
export const proportion: Maker = (r) => {
  if (r.bool()) {
    const n = r.int(3, 8)
    const each = r.int(3, 15)
    const m = r.int(9, 16)
    const ans = each * m
    return numAsk(r, {
      ans, wrong: [n * each + m, n * each + (m - n), each * (m - n), ans + each],
      stem: l(`$${n}$ ta kitob $${n * each}$ ming so‘m turadi. Xuddi shunday $${m}$ ta kitob necha ming so‘m turadi?`, `$${n}$ ${ru(n, 'книга стоит', 'книги стоят', 'книг стоят')} $${n * each}$ тыс. сум. Сколько тысяч сум стоят $${m}$ таких книг?`, `$${n}$ books cost $${n * each}$ thousand soum. How many thousand soum do $${m}$ such books cost?`),
      sol: l(`Bitta kitob $${n * each} : ${n} = ${each}$, $${m}$ tasi $${each} \\cdot ${m} = ${ans}$.`, `Одна книга $${n * each} : ${n} = ${each}$, $${m}$ ${ru(m, 'книга', 'книги', 'книг')}: $${each} \\cdot ${m} = ${ans}$.`, `One book costs $${n * each} : ${n} = ${each}$, so $${m}$ cost $${each} \\cdot ${m} = ${ans}$.`)
    })
  }
  const [w, d, w2] = r.pick([[6, 8, 4], [6, 10, 5], [8, 9, 6], [9, 8, 12], [4, 15, 10], [12, 5, 10], [10, 6, 4], [3, 20, 12], [8, 15, 10], [15, 4, 6]] as [number, number, number][])
  const ans = (w * d) / w2
  return numAsk(r, {
    ans, d: 3, unit: l('kun', 'дн.', 'days'), wrong: [Math.round((d * w2) / w), d + w - w2, d - 1, ans + 2],
    stem: l(`$${w}$ ishchi ishni $${d}$ kunda tugatadi. Shu ishni $${w2}$ ishchi necha kunda tugatadi?`, `$${w}$ ${ru(w, 'рабочий выполняет', 'рабочих выполняют', 'рабочих выполняют')} работу за $${d}$ ${ru(d, 'день', 'дня', 'дней')}. За сколько дней её выполнят $${w2}$ ${ru(w2, 'рабочий', 'рабочих', 'рабочих')}?`, `$${w}$ workers finish a job in $${d}$ days. How many days would $${w2}$ workers need?`),
    sol: l(`Jami $${w} \\cdot ${d} = ${w * d}$ ishchi kuni. $${w * d} : ${w2} = ${ans}$.`, `Всего $${w} \\cdot ${d} = ${w * d}$ человеко-дней. $${w * d} : ${w2} = ${ans}$.`, `The job is $${w} \\cdot ${d} = ${w * d}$ worker-days. $${w * d} : ${w2} = ${ans}$.`)
  })
}
export const percentOf: Maker = (r) => {
  const p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80])
  const n = r.int(2, 30) * 20
  const part = (n * p) / 100
  if (r.bool()) {
    return numAsk(r, {
      ans: part, wrong: [n - part, part * 10, n - p, part / 2], stem: l(`$${n}$ ning $${p}\\%$ ini toping.`, `Найдите $${p}\\%$ от $${n}$.`, `Find $${p}\\%$ of $${n}$.`),
      sol: same(`$${n} : 100 \\cdot ${p} = ${part}$`)
    })
  }
  return numAsk(r, {
    ans: n, d: 3, wrong: [n * 2, part * p, part + p, (part * p) / 100], stem: l(`Biror sonning $${p}\\%$ i $${part}$ ga teng. Shu sonni toping.`, `$${p}\\%$ некоторого числа равны $${part}$. Найдите это число.`, `$${p}\\%$ of a number is $${part}$. Find the number.`),
    sol: same(`$${part} : ${p} \\cdot 100 = ${n}$`)
  })
}
export const percentChange: Maker = (r) => {
  const old = r.pick([40, 50, 60, 80, 120, 150, 160, 200, 240, 250])
  const p = r.pick([5, 10, 15, 20, 25, 30, 40, 50].filter(v => (old * v) % 100 === 0))
  const up = r.bool()
  const now = old + ((up ? 1 : -1) * old * p) / 100
  return numAsk(r, {
    ans: p, d: 3, unit: '%', wrong: [(Math.abs(now - old)), Math.round((Math.abs(now - old) * 100) / now), 100 - p, p + 5], spread: [5, -5, 10, 15, 20],
    stem: up ? l(`Chipta narxi $${old}$ ming so‘mdan $${now}$ ming so‘mga oshdi. Narx necha foizga oshgan?`, `Цена билета выросла с $${old}$ до $${now}$ тыс. сум. На сколько процентов выросла цена?`, `A ticket went up from $${old}$ to $${now}$ thousand soum. By what percent did the price rise?`) : l(`Ko‘ylak narxi $${old}$ ming so‘mdan $${now}$ ming so‘mga tushdi. Narx necha foizga arzonlashgan?`, `Цена рубашки снизилась с $${old}$ до $${now}$ тыс. сум. На сколько процентов она подешевела?`, `A shirt fell from $${old}$ to $${now}$ thousand soum. By what percent did the price fall?`),
    sol: l(`Farq $${Math.abs(now - old)}$. Eski narxga nisbatan: $${Math.abs(now - old)} : ${old} \\cdot 100 = ${p}$, ya’ni $${p}\\%$.`, `Разница $${Math.abs(now - old)}$. Относительно старой цены: $${Math.abs(now - old)} : ${old} \\cdot 100 = ${p}$, то есть $${p}\\%$.`, `The difference is $${Math.abs(now - old)}$. Compared with the old price: $${Math.abs(now - old)} : ${old} \\cdot 100 = ${p}$, so $${p}\\%$.`)
  })
}
export const percentTwice: Maker = (r) => {
  const base = r.pick([200, 400, 500, 800, 1000])
  const [p, q] = r.pick([[10, 10], [20, 10], [20, 20], [25, 20], [50, 20], [10, 20], [30, 10], [40, 25]] as [number, number][])
  const a = base + (base * p) / 100
  const b = a - (a * q) / 100
  return numAsk(r, {
    ans: b, d: 3, wrong: [base + (base * (p - q)) / 100, a, base - (base * q) / 100, base], unit: l('ming so‘m', 'тыс. сум', 'thousand soum'),
    stem: l(`Telefon $${int(base)}$ ming so‘m turardi. Narxi avval $${p}\\%$ ga oshdi, keyin $${q}\\%$ ga arzonladi. U hozir necha ming so‘m turadi?`, `Телефон стоил $${int(base)}$ тыс. сум. Сначала цена выросла на $${p}\\%$, потом снизилась на $${q}\\%$. Сколько он стоит теперь?`, `A phone cost $${int(base)}$ thousand soum. The price first rose by $${p}\\%$ and then fell by $${q}\\%$. What does it cost now?`),
    sol: l(`Oshgandan keyin $${int(base)} + ${int((base * p) / 100)} = ${int(a)}$. Arzonlash yangi narxdan olinadi: $${int(a)} - ${int((a * q) / 100)} = ${int(b)}$.`, `После повышения $${int(base)} + ${int((base * p) / 100)} = ${int(a)}$. Скидка считается от новой цены: $${int(a)} - ${int((a * q) / 100)} = ${int(b)}$.`, `After the rise: $${int(base)} + ${int((base * p) / 100)} = ${int(a)}$. The cut is taken from the new price: $${int(a)} - ${int((a * q) / 100)} = ${int(b)}$.`)
  })
}
export const mixture = (mixing: boolean): Maker => (r) => {
  const unit = l('%', '%', '%')
  if (!mixing) {
    for (;;) {
      const m = r.pick([200, 300, 400, 500])
      const p = r.pick([10, 12, 15, 20, 30])
      const add = r.pick([50, 100, 200, 300, 400])
      const salt = (m * p) / 100
      const ans = (salt * 100) / (m + add)
      if (!Number.isInteger(ans)) continue
      return numAsk(r, {
        ans, d: 3, unit, wrong: [p, Math.round((salt * 100) / add), p - 1, Math.round(p / 2)],
        stem: l(`$${m}$ g $${p}\\%$ li tuzli eritmaga $${add}$ g suv qo‘shildi. Yangi eritma necha foizli bo‘ldi?`, `К $${m}$ г $${p}\\%$-го раствора соли добавили $${add}$ г воды. Какой стала концентрация (в процентах)?`, `$${add}$ g of water is added to $${m}$ g of a $${p}\\%$ salt solution. What is the new concentration, in percent?`),
        sol: l(`Tuz: $${m} : 100 \\cdot ${p} = ${salt}$ g. Yangi massa: $${m} + ${add} = ${m + add}$ g. $${salt} : ${m + add} \\cdot 100 = ${ans}$.`, `Соли: $${m} : 100 \\cdot ${p} = ${salt}$ г. Новая масса: $${m} + ${add} = ${m + add}$ г. $${salt} : ${m + add} \\cdot 100 = ${ans}$.`, `Salt: $${m} : 100 \\cdot ${p} = ${salt}$ g. New mass: $${m} + ${add} = ${m + add}$ g. $${salt} : ${m + add} \\cdot 100 = ${ans}$.`)
      })
    }
  }
  for (;;) {
    const [m, n] = [r.int(1, 6) * 100, r.int(1, 6) * 100]
    const [p, q] = [r.int(2, 8) * 5, r.int(6, 16) * 5]
    if (p >= q) continue
    const [s, t] = [(m * p) / 100, (n * q) / 100]
    const ans = ((s + t) * 100) / (m + n)
    if (!Number.isInteger(ans) || ans === (p + q) / 2) continue
    return numAsk(r, {
      ans, d: 4, unit, wrong: [Math.round((p + q) / 2), p + q, q - p, ans + 5],
      stem: l(`$${m}$ g $${p}\\%$ li va $${n}$ g $${q}\\%$ li tuz eritmalari aralashtirildi. Hosil bo‘lgan eritma necha foizli?`, `Смешали $${m}$ г $${p}\\%$-го и $${n}$ г $${q}\\%$-го растворов соли. Какова концентрация смеси (в процентах)?`, `$${m}$ g of a $${p}\\%$ salt solution is mixed with $${n}$ g of a $${q}\\%$ solution. What is the concentration of the mixture, in percent?`),
      sol: l(`Tuz: $${s} + ${t} = ${s + t}$ g, eritma: $${m} + ${n} = ${m + n}$ g. $${s + t} : ${m + n} \\cdot 100 = ${ans}$.`, `Соли: $${s} + ${t} = ${s + t}$ г, раствора: $${m} + ${n} = ${m + n}$ г. $${s + t} : ${m + n} \\cdot 100 = ${ans}$.`, `Salt: $${s} + ${t} = ${s + t}$ g, solution: $${m} + ${n} = ${m + n}$ g. $${s + t} : ${m + n} \\cdot 100 = ${ans}$.`)
    })
  }
}

// ── Negative numbers, powers, roots ───────────────────────────────────────────────────────────

const br = (n: number) => (n < 0 ? `(${n})` : String(n))
export const signed: Maker = (r) => {
  const nz = (a: number) => { let v: number; do v = r.int(-a, a); while (!v); return v }
  const kind = r.int(0, 3)
  if (kind === 0) {
    const [a, b] = [-r.int(3, 40), nz(40)]
    return numAsk(r, { ans: a + b, negative: true, wrong: [-(a + b), a - b, b - a], stem: calc(`${a} + ${br(b)}`), sol: same(`$${a} + ${br(b)} = ${a + b}$`) })
  }
  if (kind === 1) {
    const [a, b] = [r.int(-30, 20) || 5, -r.int(3, 35)]
    return numAsk(r, { ans: a - b, negative: true, wrong: [a + b, b - a, -(a + b)], stem: calc(`${a} - (${b})`), sol: l(`Manfiy sonni ayirish — qo‘shish demak: $${a} + ${-b} = ${a - b}$.`, `Вычесть отрицательное — значит прибавить: $${a} + ${-b} = ${a - b}$.`, `Subtracting a negative means adding: $${a} + ${-b} = ${a - b}$.`) })
  }
  if (kind === 2) {
    const [a, b] = [-r.int(3, 15), nz(12)]
    return numAsk(r, { ans: a * b, negative: true, wrong: [-a * b, a + b, a - b], stem: calc(`${a} \\cdot ${br(b)}`), sol: b < 0 ? l(`Ikki manfiy son ko‘paytmasi musbat: $${a} \\cdot (${b}) = ${a * b}$.`, `Произведение двух отрицательных чисел положительно: $${a} \\cdot (${b}) = ${a * b}$.`, `Two negatives multiply to a positive: $${a} \\cdot (${b}) = ${a * b}$.`) : l(`Ishoralar har xil, ko‘paytma manfiy: $${a} \\cdot ${b} = ${a * b}$.`, `Знаки разные, произведение отрицательно: $${a} \\cdot ${b} = ${a * b}$.`, `The signs differ, so the product is negative: $${a} \\cdot ${b} = ${a * b}$.`) })
  }
  const [a, b, c] = [-r.int(2, 9), r.int(2, 9), -r.int(2, 9)]
  const ans = a * b - c
  return numAsk(r, { ans, d: 3, negative: true, wrong: [a * b + c, -a * b - c, a * (b - c)], stem: calc(`${a} \\cdot ${b} - (${c})`), sol: same(`$${a} \\cdot ${b} = ${a * b}$, $${a * b} + ${-c} = ${ans}$`) })
}
export const powers: Maker = (r) => {
  const a = r.pick([2, 3, 5, 7])
  const kind = r.int(0, 2)
  if (kind === 0) {
    const [m, n] = [r.int(4, 12), r.int(3, 9)]
    const k = m + n - r.int(1, a === 2 ? 5 : a === 3 ? 4 : 2)
    const e = m + n - k
    const ans = a ** e
    return numAsk(r, { ans, d: 3, wrong: [a * e, a ** (e + 1), a ** Math.max(0, e - 1), e], stem: calc(`\\frac{${a}^{${m}} \\cdot ${a}^{${n}}}{${a}^{${k}}}`), sol: same(`$${a}^{${m} + ${n} - ${k}} = ${a}^{${e}} = ${ans}$`) })
  }
  if (kind === 1) {
    const [m, n] = [r.int(2, 6), r.int(2, 6)]
    return texAsk({ right: `${a}^{${m * n}}`, wrong: [`${a}^{${m + n}}`, `${a * n}^{${m}}`, `${a}^{${m * n + 1}}`, `${a}^{${m ** n}}`, `${a}^{${m * n - 1}}`].filter(v => v !== `${a}^{${m * n}}`), stem: l(`Soddalashtiring: $(${a}^{${m}})^{${n}}$`, `Упростите: $(${a}^{${m}})^{${n}}$`, `Simplify: $(${a}^{${m}})^{${n}}$`), sol: l(`Darajani darajaga oshirganda ko‘rsatkichlar ko‘paytiriladi: $${m} \\cdot ${n} = ${m * n}$.`, `При возведении степени в степень показатели перемножаются: $${m} \\cdot ${n} = ${m * n}$.`, `A power of a power: multiply the exponents, $${m} \\cdot ${n} = ${m * n}$.`) })
  }
  const n = r.int(1, a === 2 ? 5 : 2)
  return texAsk({ d: 3, right: frac(1, a ** n), typed: `1/${a ** n}`, wrong: [`-${a ** n}`, `-${frac(1, a ** n)}`, String(a ** n), frac(1, a * n + 1), frac(n, a)].filter(v => v !== frac(1, a ** n)), stem: calc(`${a}^{-${n}}`), sol: same(`$${a}^{-${n}} = \\frac{1}{${a}^{${n}}} = ${frac(1, a ** n)}$`) })
}
export const roots: Maker = (r) => {
  const kind = r.int(0, 2)
  if (kind === 0) {
    const [k, m] = [r.int(2, 9), r.pick([2, 3, 5, 6, 7])]
    const right = `${k}\\sqrt{${m}}`
    return texAsk({ d: 3, right, wrong: [`${m}\\sqrt{${k}}`, `${k * k}\\sqrt{${m}}`, `${k + 1}\\sqrt{${m}}`, `${k}\\sqrt{${m + 1}}`].filter(v => v !== right), stem: l(`Soddalashtiring: $\\sqrt{${k * k * m}}$`, `Упростите: $\\sqrt{${k * k * m}}$`, `Simplify: $\\sqrt{${k * k * m}}$`), sol: same(`$\\sqrt{${k * k * m}} = \\sqrt{${k * k} \\cdot ${m}} = ${right}$`) })
  }
  if (kind === 1) {
    const [a, b] = r.pick([[2, 8], [2, 18], [3, 12], [3, 27], [5, 20], [2, 50], [5, 45], [2, 32], [3, 48], [6, 24]] as [number, number][])
    const ans = Math.sqrt(a * b)
    return numAsk(r, { ans, wrong: [a * b, a + b, Math.round(Math.sqrt(a + b))], stem: calc(`\\sqrt{${a}} \\cdot \\sqrt{${b}}`), sol: same(`$\\sqrt{${a} \\cdot ${b}} = \\sqrt{${a * b}} = ${ans}$`) })
  }
  const n = r.int(11, 150)
  const f = Math.floor(Math.sqrt(n))
  if (f * f === n) return roots(r)
  return numAsk(r, { ans: f, d: 3, wrong: [f - 1, f + 1, f + 2, Math.round(n / 2)], stem: l(`$\\sqrt{${n}}$ dan kichik eng katta butun sonni toping.`, `Найдите наибольшее целое число, меньшее $\\sqrt{${n}}$.`, `Find the largest whole number less than $\\sqrt{${n}}$.`), sol: same(`$${f}^2 = ${f * f} < ${n} < ${(f + 1) ** 2} = ${f + 1}^2$`) })
}
export const standardForm: Maker = (r) => {
  const a = r.int(11, 99) / 10
  if (Number.isInteger(a)) return standardForm(r)
  const n = r.int(3, 6)
  const small = r.bool()
  const right = (k: number) => perLang(lg => `$${dec(a, lg)} \\cdot 10^{${k}}$`)
  const k = small ? -n : n
  const value = small ? (lg: 'uz' | 'ru' | 'en') => dec(a / 10 ** n, lg, n + 1) : () => int(Math.round(a * 10 ** n))
  return {
    d: 3, cols: 2, right: right(k), wrong: [right(k + 1), right(k - 1), right(-k)],
    stem: perLang(lg => `${{ uz: 'Sonni standart shaklda yozing', ru: 'Запишите число в стандартном виде', en: 'Write the number in standard form' }[lg]}: $${value(lg)}$`),
    sol: perLang(lg => `${small ? { uz: `Vergul $${n}$ xona o‘ngga suriladi, ko‘rsatkich manfiy`, ru: `Запятая сдвигается на $${n}$ ${ru(n, 'знак', 'знака', 'знаков')} вправо, показатель отрицательный`, en: `The point moves $${n}$ places to the right, so the power is negative` }[lg] : { uz: `Vergul $${n}$ xona chapga suriladi`, ru: `Запятая сдвигается на $${n}$ ${ru(n, 'знак', 'знака', 'знаков')} влево`, en: `The point moves $${n}$ places to the left` }[lg]}: ${right(k)[lg]}.`)
  }
}
