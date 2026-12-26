/** Logic, data, counting and chance for grades 4–9. */
import { C, circle, rect, svg, text } from './draw'
import { choice, dec, fr, frac, gcd, l, LET, numAsk, perLang, ru, same, sum, texAsk, wordAsk, type L, type Maker, type Question } from './kit'

const NAMES = [l('Anvar', 'Анвар', 'Anvar'), l('Bobur', 'Бобур', 'Bobur'), l('Diyor', 'Диёр', 'Diyor'), l('Jasur', 'Жасур', 'Jasur'), l('Sardor', 'Сардор', 'Sardor'), l('Temur', 'Темур', 'Temur')]

// ── Order, queues, truth ──────────────────────────────────────────────────────────────────────

export const queue: Maker = (r) => {
  const [a, b] = [r.int(4, 18), r.int(4, 18)]
  const ans = a + b - 1
  if (r.bool()) {
    return numAsk(r, {
      ans, d: 3, wrong: [a + b, a + b + 1, ans - 1], stem: l(`Navbatda Lola boshidan $${a}$-, oxiridan $${b}$-bo‘lib turibdi. Navbatda nechta odam bor?`, `В очереди Лола стоит $${a}$-й с начала и $${b}$-й с конца. Сколько человек в очереди?`, `In a queue Lola is number $${a}$ from the front and number $${b}$ from the back. How many people are in the queue?`),
      sol: l(`Lola ikki marta sanaldi: $${a} + ${b} - 1 = ${ans}$.`, `Лолу посчитали дважды: $${a} + ${b} - 1 = ${ans}$.`, `Lola was counted twice: $${a} + ${b} - 1 = ${ans}$.`)
    })
  }
  const n = r.int(6, 25)
  const gap = r.int(2, 6)
  return numAsk(r, {
    ans: (n - 1) * gap, d: 3, unit: l('m', 'м', 'm'), wrong: [n * gap, (n + 1) * gap, (n - 2) * gap], stem: l(`Yo‘l bo‘ylab bir to‘g‘ri chiziqda $${n}$ ta daraxt ekilgan, qo‘shni daraxtlar orasi $${gap}$ m. Birinchi va oxirgi daraxt orasi necha metr?`, `Вдоль дороги в один ряд посажено $${n}$ ${ru(n, 'дерево', 'дерева', 'деревьев')}, между соседними $${gap}$ м. Сколько метров между первым и последним?`, `$${n}$ trees stand in a straight row with $${gap}$ m between neighbours. How far is the first tree from the last?`),
    sol: l(`Oraliqlar daraxtlardan bitta kam: $(${n} - 1) \\cdot ${gap} = ${(n - 1) * gap}$.`, `Промежутков на один меньше, чем деревьев: $(${n} - 1) \\cdot ${gap} = ${(n - 1) * gap}$.`, `There is one gap fewer than trees: $(${n} - 1) \\cdot ${gap} = ${(n - 1) * gap}$.`)
  })
}
/** Four people in a line of height or speed; the clues leave one order. */
export const ranking: Maker = (r) => {
  const p = r.shuffle(NAMES).slice(0, 4) as [L, L, L, L]
  const [a, b, c, d] = p
  const tall = r.bool()
  const more = (x: L, y: L) => tall ? l(`${x.uz} ${y.uz}dan baland`, `${x.ru} выше, чем ${y.ru}`, `${x.en} is taller than ${y.en}`) : l(`${x.uz} ${y.uz}dan oldin keldi`, `${x.ru} пришёл раньше, чем ${y.ru}`, `${x.en} finished before ${y.en}`)
  const clues = r.shuffle([more(a, b), more(b, c), more(c, d)])
  const which = r.int(0, 3)
  const ask = tall
    ? [l('Eng baland kim?', 'Кто самый высокий?', 'Who is the tallest?'), l('Bo‘yi bo‘yicha ikkinchi kim?', 'Кто второй по росту?', 'Who is the second tallest?'), l('Bo‘yi bo‘yicha uchinchi kim?', 'Кто третий по росту?', 'Who is the third tallest?'), l('Eng past kim?', 'Кто самый низкий?', 'Who is the shortest?')]
    : [l('Kim birinchi keldi?', 'Кто пришёл первым?', 'Who came first?'), l('Kim ikkinchi keldi?', 'Кто пришёл вторым?', 'Who came second?'), l('Kim uchinchi keldi?', 'Кто пришёл третьим?', 'Who came third?'), l('Kim oxirgi keldi?', 'Кто пришёл последним?', 'Who came last?')]
  return wordAsk({
    cols: 2, d: 2, right: p[which]!, wrong: r.shuffle(p.filter((_, i) => i !== which)),
    stem: perLang(lg => `${clues.map(x => x[lg]).join('. ')}. ${ask[which]![lg]}`),
    sol: perLang(lg => `${{ uz: 'Tartib', ru: 'Порядок', en: 'The order' }[lg]}: ${p.map(x => x[lg]).join(', ')}.`)
  })
}
/** Three children, one broke the window, exactly one statement is true. */
export const truth: Maker = (r) => {
  const p = r.shuffle(NAMES).slice(0, 3) as [L, L, L]
  // Each says: "it was i" or "it was not i"; keep a set with exactly one possible culprit.
  for (;;) {
    const says = p.map(() => ({ who: r.int(0, 2), not: r.bool() }))
    const trueFor = (c: number) => says.filter(s => (s.who === c) !== s.not).length
    const need = r.pick([1, 2])
    const fits = [0, 1, 2].filter(c => trueFor(c) === need)
    if (fits.length !== 1 || says.some((s, i) => s.who === i && !s.not) || says.every(s => s.not === says[0]!.not && s.who === says[0]!.who)) continue
    const c = fits[0]!
    const line = (s: typeof says[number], i: number) => perLang((lg) => {
      const n = p[s.who]![lg]
      if (s.who === i) return `${p[i]![lg]}: ${{ uz: '«Men sindirmadim»', ru: '«Это не я»', en: '“It was not me”' }[lg]}`
      return `${p[i]![lg]}: ${s.not ? { uz: `«${n} sindirmadi»`, ru: `«Это не ${n}»`, en: `“It was not ${n}”` }[lg] : { uz: `«${n} sindirdi»`, ru: `«Это ${n}»`, en: `“It was ${n}”` }[lg]}`
    })
    const same2 = new Set(says.map((s, i) => line(s, i).uz.split(':')[1])).size
    if (same2 < 3) continue
    return wordAsk({
      d: 4, cols: 2, right: p[c]!, wrong: [...p.filter((_, i) => i !== c), l('Aniqlab bo‘lmaydi', 'Нельзя определить', 'It cannot be told')],
      stem: perLang(lg => `${{ uz: `Uch do‘stdan biri vazani sindirdi. Ular shunday dedi:`, ru: 'Один из трёх друзей разбил вазу. Они сказали:', en: 'One of three friends broke a vase. They said:' }[lg]}\n${says.map((s, i) => line(s, i)[lg]).join('\n')}\n${need === 1 ? { uz: 'Ulardan faqat bittasi rost gapirgan. Vazani kim sindirgan?', ru: 'Правду сказал только один. Кто разбил вазу?', en: 'Only one of them told the truth. Who broke the vase?' }[lg] : { uz: 'Ulardan roppa-rosa ikkitasi rost gapirgan. Vazani kim sindirgan?', ru: 'Правду сказали ровно двое. Кто разбил вазу?', en: 'Exactly two of them told the truth. Who broke the vase?' }[lg]}`),
      sol: perLang(lg => `${{ uz: 'Har bir holatda rost gaplar sonini sanaymiz', ru: 'Считаем верные высказывания для каждого случая', en: 'Count the true statements in each case' }[lg]}: ${p.map((n, i) => `${n[lg]} — $${trueFor(i)}$`).join(', ')}. ${{ uz: 'Shart faqat bitta holatda bajariladi', ru: 'Условие выполняется только в одном случае', en: 'Only one case fits' }[lg]}: ${p[c]![lg]}.`)
    })
  }
}
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const CODE = ['MATH', 'SCHOOL', 'BOOK', 'LEMON', 'TIGER', 'RIVER', 'ORANGE', 'PLANET', 'SUN', 'CAMEL', 'STAR', 'WINTER', 'GARDEN', 'PENCIL', 'ROBOT', 'MELON']
export const cipher: Maker = (r) => {
  const [show, word] = r.shuffle(CODE).slice(0, 2) as [string, string]
  const k = r.int(1, 4)
  const move = (w: string, n: number) => [...w].map(c => AB[(AB.indexOf(c) + n + 26) % 26]!).join('')
  const right = move(word, k)
  const swap = right.slice(0, -2) + right.at(-1) + right.at(-2)
  return wordAsk({
    d: 3, cols: 2, right, wrong: [move(word, k + 1), move(word, -k), swap === right ? move(word, k + 2) : swap, move(word, k + 3)],
    stem: l(`Shifrda har bir harf lotin alifbosida bir xil songa suriladi. **${show}** so‘zi **${move(show, k)}** deb yozilgan. **${word}** so‘zi qanday yoziladi?`, `В шифре каждая буква сдвигается по латинскому алфавиту на одно и то же число. Слово **${show}** записали как **${move(show, k)}**. Как запишут слово **${word}**?`, `In a code every letter moves the same number of places along the alphabet. **${show}** is written **${move(show, k)}**. How is **${word}** written?`),
    sol: l(`Har bir harf $${k}$ ta o‘ringa oldinga suriladi: ${word} → ${right}.`, `Каждая буква сдвигается на $${k}$ вперёд: ${word} → ${right}.`, `Every letter moves $${k}$ forward: ${word} → ${right}.`)
  })
}
/** A made-up operation. */
export const newRule: Maker = (r) => {
  const rules: { t: string, f: (a: number, b: number) => number }[] = [
    { t: 'a \\cdot b + a', f: (a, b) => a * b + a }, { t: 'a \\cdot b - b', f: (a, b) => a * b - b }, { t: '2a + 3b', f: (a, b) => 2 * a + 3 * b }, { t: 'a^2 - b', f: (a, b) => a * a - b }, { t: '(a + b) \\cdot 2', f: (a, b) => (a + b) * 2 }
  ]
  const u = r.pick(rules)
  const [a, b, c] = [r.int(3, 8), r.int(2, 6), r.int(2, 5)]
  const two = r.bool()
  const first = u.f(a, b)
  const ans = two ? u.f(first, c) : first
  return numAsk(r, {
    ans, d: two ? 4 : 3, wrong: two ? [first, u.f(a, u.f(b, c)), first + c] : [u.f(b, a), a * b, a + b],
    stem: l(`Yangi amal kiritildi: $a \\ast b = ${u.t}$. $${two ? `(${a} \\ast ${b}) \\ast ${c}` : `${a} \\ast ${b}`}$ ni hisoblang.`, `Введено новое действие: $a \\ast b = ${u.t}$. Вычислите $${two ? `(${a} \\ast ${b}) \\ast ${c}` : `${a} \\ast ${b}`}$.`, `A new operation is defined as $a \\ast b = ${u.t}$. Work out $${two ? `(${a} \\ast ${b}) \\ast ${c}` : `${a} \\ast ${b}`}$.`),
    sol: same(two ? `$${a} \\ast ${b} = ${first}$, $${first} \\ast ${c} = ${ans}$` : `$${u.t.replace(/2a/, `2 \\cdot ${a}`).replace(/3b/, `3 \\cdot ${b}`).replace(/a/g, String(a)).replace(/(?<![a-z])b/g, String(b))} = ${ans}$`)
  })
}

// ── Data ──────────────────────────────────────────────────────────────────────────────────────

export const middle: Maker = (r) => {
  const n = r.pick([5, 7])
  for (;;) {
    const xs = Array.from({ length: n }, () => r.int(2, 20))
    const s = [...xs].sort((a, b) => a - b)
    const mean = sum(xs) / n
    const med = s[(n - 1) / 2]!
    const counts = new Map<number, number>()
    for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1)
    const top = Math.max(...counts.values())
    const modes = [...counts].filter(([, c]) => c === top)
    if (!Number.isInteger(mean) || modes.length > 1 || top < 2) continue
    const range = s[n - 1]! - s[0]!
    const mode = modes[0]![0]
    const kind = r.int(0, 3)
    const list = `$${xs.join(';\\ ')}$`
    const ans = [mean, med, mode, range][kind]!
    const what = [l('o‘rta arifmetigini', 'среднее арифметическое', 'mean'), l('medianasini', 'медиану', 'median'), l('modasini', 'моду', 'mode'), l('eng katta va eng kichik sonlari farqini', 'размах (разность наибольшего и наименьшего)', 'range')][kind]!
    return numAsk(r, {
      ans, wrong: [mean, med, mode, range, xs[(n - 1) / 2]!], stem: l(`Sonlar qatori: ${list}. Uning ${what.uz} toping.`, `Ряд чисел: ${list}. Найдите его ${what.ru}.`, `Here are some numbers: ${list}. Find their ${what.en}.`),
      sol: [same(`$(${xs.join(' + ')}) : ${n} = ${mean}$`), l(`Tartiblaymiz: ${s.join(', ')}. O‘rtadagisi: $${med}$.`, `Упорядочим: ${s.join(', ')}. В середине: $${med}$.`, `In order: ${s.join(', ')}. The middle one is $${med}$.`), l(`Eng ko‘p uchragan son: $${mode}$.`, `Чаще всего встречается $${mode}$.`, `The number that appears most often is $${mode}$.`), same(`$${s[n - 1]} - ${s[0]} = ${range}$`)][kind]!
    })
  }
}
export const pieData: Maker = (r) => {
  const k = r.pick([2, 3, 4, 5, 6])
  const total = 20 * k
  const p = r.shuffle([[40, 30, 20, 10], [35, 30, 20, 15], [45, 25, 20, 10], [50, 25, 15, 10]][r.int(0, 3)]!)
  const names = [l('Futbol', 'Футбол', 'Football'), l('Shaxmat', 'Шахматы', 'Chess'), l('Suzish', 'Плавание', 'Swimming'), l('Tennis', 'Теннис', 'Tennis')]
  const fills = ['#93c5fd', '#fcd34d', '#86efac', '#c4b5fd']
  const i = r.int(0, 3)
  const ans = (total * p[i]!) / 100
  const fig = perLang((lg) => {
    let from = 0
    let body = ''
    p.forEach((v, j) => {
      const [a, b] = [from, from + v / 100]
      const at = (t: number, d: number): [number, number] => [110 + Math.sin(t * 2 * Math.PI) * d, 110 - Math.cos(t * 2 * Math.PI) * d]
      const [x, y] = [at(a, 96), at(b, 96)]
      body += `<path d="M110 110 L${x.map(q => q.toFixed(1)).join(' ')} A96 96 0 ${v > 50 ? 1 : 0} 1 ${y.map(q => q.toFixed(1)).join(' ')} Z" fill="${fills[j]}" stroke="white" stroke-width="2"/>`
      const m = at((a + b) / 2, 62)
      body += text(m[0], m[1], `${v}%`, { size: 14, weight: 700 })
      body += rect(232, 34 + j * 40, 18, 18, { fill: fills[j], stroke: 'none', r: 4 }) + text(260, 43 + j * 40, names[j]![lg], { size: 14, anchor: 'start' })
      from = b
    })
    return svg(350, 220, body, 'pie chart')
  })
  return numAsk(r, {
    ans, d: 3, wrong: [p[i]!, total - ans, ans + k, (total * p[(i + 1) % 4]!) / 100], figure: fig,
    stem: l(`$${total}$ o‘quvchidan sevimli sport turi so‘raldi. Diagrammaga ko‘ra «${names[i]!.uz}»ni nechta o‘quvchi tanlagan?`, `$${total}$ ${ru(total, 'ученика', 'учеников', 'учеников')} спросили о любимом спорте. Сколько учеников выбрали «${names[i]!.ru}»?`, `$${total}$ pupils named their favourite sport. How many chose ${names[i]!.en.toLowerCase()}?`),
    sol: same(`$${total} : 100 \\cdot ${p[i]} = ${ans}$`)
  })
}
export const venn: Maker = (r) => {
  const [a, b, both, none] = [r.int(4, 14), r.int(4, 14), r.int(2, 8), r.int(0, 6)]
  const total = a + b + both + none
  const [A, B] = [a + both, b + both]
  const kind = r.int(0, 1)
  const stems = [
    { ans: both, uz: 'Nechta o‘quvchi ikkala to‘garakka ham qatnashadi?', ru: 'Сколько учеников ходят в оба кружка?', en: 'How many pupils go to both clubs?', wrong: [A + B - total + 1, Math.abs(A - B), total - A, none + 1], sol: `$${A} + ${B} - ${total - none} = ${both}$` },
    { ans: a, uz: 'Nechta o‘quvchi faqat shaxmat to‘garagiga qatnashadi?', ru: 'Сколько учеников ходят только на шахматы?', en: 'How many pupils go only to chess?', wrong: [A, both, b, total - B], sol: `$${total} - ${none} - ${B} = ${a}$` }
  ][kind]!
  return numAsk(r, {
    ans: stems.ans, d: 4, wrong: stems.wrong,
    stem: l(`Sinfda $${total}$ o‘quvchi bor. $${A}$ tasi shaxmat, $${B}$ tasi rasm to‘garagiga qatnashadi, $${none}$ tasi hech biriga bormaydi. ${stems.uz}`, `В классе $${total}$ ${ru(total, 'ученик', 'ученика', 'учеников')}. На шахматы ходят $${A}$, на рисование $${B}$, никуда не ходят $${none}$. ${stems.ru}`, `A class has $${total}$ pupils. $${A}$ go to chess, $${B}$ go to art, and $${none}$ go to neither. ${stems.en}`),
    figure: perLang(lg => svg(320, 180, circle(120, 100, 70, { fill: '#93c5fd66', stroke: C.blueLine }) + circle(200, 100, 70, { fill: '#fcd34d66', stroke: C.yellowLine }) + text(88, 18, { uz: 'Shaxmat', ru: 'Шахматы', en: 'Chess' }[lg], { size: 14, weight: 600 }) + text(234, 18, { uz: 'Rasm', ru: 'Рисование', en: 'Art' }[lg], { size: 14, weight: 600 }) + text(kind === 0 ? 160 : 90, 100, '?', { size: 20, weight: 700 }), 'sets')),
    sol: same(stems.sol)
  })
}

// ── Counting and chance ───────────────────────────────────────────────────────────────────────

export const outfits: Maker = (r) => {
  const [a, b, c] = [r.int(3, 7), r.int(2, 6), r.int(2, 4)]
  const three = r.bool()
  const ans = a * b * (three ? c : 1)
  return numAsk(r, {
    ans, wrong: [a + b + (three ? c : 0), a * b + (three ? c : 1), ans - a], stem: three
      ? l(`Oshxonada $${a}$ xil birinchi taom, $${b}$ xil ikkinchi taom va $${c}$ xil ichimlik bor. Har biridan bittadan olib, necha xil tushlik tanlash mumkin?`, `В столовой $${a}$ ${ru(a, 'первое блюдо', 'первых блюда', 'первых блюд')}, $${b}$ ${ru(b, 'второе', 'вторых', 'вторых')} и $${c}$ ${ru(c, 'напиток', 'напитка', 'напитков')}. Сколькими способами можно выбрать обед: по одному каждого вида?`, `A canteen has $${a}$ soups, $${b}$ main dishes and $${c}$ drinks. How many different lunches with one of each are there?`)
      : l(`Dilnozaning $${a}$ ta ko‘ylagi va $${b}$ ta yubkasi bor. U necha xil usulda kiyinishi mumkin?`, `У Дилнозы $${a}$ ${ru(a, 'блузка', 'блузки', 'блузок')} и $${b}$ ${ru(b, 'юбка', 'юбки', 'юбок')}. Сколько разных нарядов она может составить?`, `Dilnoza has $${a}$ blouses and $${b}$ skirts. How many different outfits can she make?`),
    sol: same(three ? `$${a} \\cdot ${b} \\cdot ${c} = ${ans}$` : `$${a} \\cdot ${b} = ${ans}$`)
  })
}
export const arrange: Maker = (r) => {
  const kind = r.int(0, 2)
  if (kind === 0) {
    const n = r.int(4, 14)
    const ans = (n * (n - 1)) / 2
    return numAsk(r, { ans, d: 3, wrong: [n * (n - 1), n * 2, n * n, ans + n], stem: l(`$${n}$ do‘st uchrashib, har biri har biri bilan bir martadan qo‘l berib ko‘rishdi. Jami necha marta qo‘l berildi?`, `Встретились $${n}$ ${ru(n, 'друг', 'друга', 'друзей')}, и каждый пожал руку каждому по одному разу. Сколько было рукопожатий?`, `$${n}$ friends met and everyone shook hands with everyone else once. How many handshakes were there?`), sol: same(`$\\frac{${n} \\cdot ${n - 1}}{2} = ${ans}$`) })
  }
  if (kind === 1) {
    const n = r.int(3, 5)
    const ans = [0, 1, 2, 6, 24, 120][n]!
    return numAsk(r, { ans, d: 3, wrong: [n * n, n * 2, n * (n - 1), n + 1], stem: l(`$${n}$ ta turli kitobni tokchaga necha xil tartibda terish mumkin?`, `Сколькими способами можно расставить на полке $${n}$ ${ru(n, 'разную книгу', 'разные книги', 'разных книг')}?`, `In how many orders can $${n}$ different books stand on a shelf?`), sol: same(`$${Array.from({ length: n }, (_, i) => n - i).join(' \\cdot ')} = ${ans}$`) })
  }
  const zero = r.bool()
  const n = r.int(4, 5)
  const ds = [...(zero ? [0] : []), ...r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, zero ? n - 1 : n)].sort()
  const first = zero ? n - 1 : n
  const ans = first * (n - 1)
  return numAsk(r, {
    ans, d: 4, wrong: [n * n, n * (n - 1), (n - 1) * (n - 2), n * 2], stem: l(`$${ds.join(',\\ ')}$ raqamlaridan raqamlari takrorlanmaydigan nechta ikki xonali son tuzish mumkin?`, `Сколько двузначных чисел с разными цифрами можно составить из цифр $${ds.join(',\\ ')}$?`, `How many two-digit numbers with different digits can be made from $${ds.join(',\\ ')}$?`),
    sol: zero ? l(`O‘nlar xonasida $0$ turolmaydi: $${first}$ ta tanlov, birlar xonasida $${n - 1}$ ta. $${first} \\cdot ${n - 1} = ${ans}$.`, `$0$ не может стоять в разряде десятков: $${first}$ ${ru(first, 'вариант', 'варианта', 'вариантов')}, для единиц $${n - 1}$. $${first} \\cdot ${n - 1} = ${ans}$.`, `$0$ cannot be the tens digit, so there are $${first}$ choices, then $${n - 1}$ for the ones. $${first} \\cdot ${n - 1} = ${ans}$.`) : same(`$${first} \\cdot ${n - 1} = ${ans}$`)
  })
}
export const chance: Maker = (r) => {
  const kind = r.int(0, 2)
  if (kind === 0) {
    const [a, b, c] = [r.int(2, 8), r.int(2, 8), r.int(1, 6)]
    const t = a + b + c
    const not = r.bool()
    const n = not ? t - a : a
    const right = fr(n, t)
    return texAsk({
      d: 3, right, typed: `${n / gcd(n, t)}/${t / gcd(n, t)}`, wrong: [fr(a, b + c), fr(t - n, t), fr(1, t), frac(1, 3), fr(n + 1, t), fr(n, t + 1)].filter(f => f !== right),
      stem: l(`Qutida $${a}$ ta qizil, $${b}$ ta ko‘k va $${c}$ ta yashil shar bor. Tavakkal olingan sharning qizil ${not ? 'bo‘lmaslik' : 'bo‘lish'} ehtimolini toping.`, `В коробке $${a}$ ${ru(a, 'красный', 'красных', 'красных')}, $${b}$ ${ru(b, 'синий', 'синих', 'синих')} и $${c}$ ${ru(c, 'зелёный шар', 'зелёных шара', 'зелёных шаров')}. Найдите вероятность, что наугад взятый шар ${not ? 'не красный' : 'красный'}.`, `A box has $${a}$ red, $${b}$ blue and $${c}$ green balls. Find the probability that a ball taken at random is ${not ? 'not red' : 'red'}.`),
      sol: l(`Jami $${t}$ ta shar, mos keladigani $${n}$ ta: $${frac(n, t)}${right === frac(n, t) ? '' : ` = ${right}`}$.`, `Всего $${t}$ ${ru(t, 'шар', 'шара', 'шаров')}, подходит $${n}$: $${frac(n, t)}${right === frac(n, t) ? '' : ` = ${right}`}$.`, `There are $${t}$ balls and $${n}$ of them fit: $${frac(n, t)}${right === frac(n, t) ? '' : ` = ${right}`}$.`)
    })
  }
  if (kind === 1) {
    const s = r.int(3, 11)
    const n = Array.from({ length: 6 }, (_, i) => i + 1).filter(a => s - a >= 1 && s - a <= 6).length
    const right = fr(n, 36)
    return texAsk({
      d: 4, right, typed: `${n / gcd(n, 36)}/${36 / gcd(n, 36)}`, wrong: [fr(1, 6), fr(s, 36), fr(1, 11), fr(n + 1, 36), fr(n, 12), fr(n + 2, 36)].filter(f => f !== right), stem: l(`Ikkita o‘yin kubigi tashlandi. Tushgan ochkolar yig‘indisi $${s}$ bo‘lish ehtimolini toping.`, `Бросили два игральных кубика. Найдите вероятность, что сумма очков равна $${s}$.`, `Two dice are rolled. Find the probability that the total is $${s}$.`),
      sol: l(`Jami $6 \\cdot 6 = 36$ ta holat, mos keladigani $${n}$ ta: $${frac(n, 36)}${right === frac(n, 36) ? '' : ` = ${right}`}$.`, `Всего $6 \\cdot 6 = 36$ исходов, подходит $${n}$: $${frac(n, 36)}${right === frac(n, 36) ? '' : ` = ${right}`}$.`, `There are $6 \\cdot 6 = 36$ outcomes and $${n}$ fit: $${frac(n, 36)}${right === frac(n, 36) ? '' : ` = ${right}`}$.`)
    })
  }
  const N = r.pick([20, 24, 30, 36, 40])
  const k = r.pick([3, 4, 5, 6, 7, 8])
  const n = Math.floor(N / k)
  const right = fr(n, N)
  return texAsk({
    d: 3, right, typed: `${n / gcd(n, N)}/${N / gcd(n, N)}`, wrong: [fr(k, N), fr(1, k + 1), fr(n + 1, N), fr(1, N), fr(n + 2, N)].filter(f => f !== right), stem: l(`$1$ dan $${N}$ gacha raqamlangan kartalardan bittasi tavakkal olindi. Undagi son $${k}$ ga bo‘linish ehtimolini toping.`, `Из карточек с номерами от $1$ до $${N}$ наугад взяли одну. Найдите вероятность, что число делится на $${k}$.`, `One card is taken at random from cards numbered $1$ to $${N}$. Find the probability that its number is divisible by $${k}$.`),
    sol: l(`$${k}$ ga bo‘linadigan sonlar $${n}$ ta: $${frac(n, N)}${right === frac(n, N) ? '' : ` = ${right}`}$.`, `Чисел, кратных $${k}$: $${n}$. $${frac(n, N)}${right === frac(n, N) ? '' : ` = ${right}`}$.`, `$${n}$ of the numbers are multiples of $${k}$: $${frac(n, N)}${right === frac(n, N) ? '' : ` = ${right}`}$.`)
  })
}
/** The fewest to take to be sure. */
export const pigeonhole: Maker = (r) => {
  const cs = [r.int(3, 9), r.int(3, 9), r.int(3, 9)] as [number, number, number]
  const pair = r.bool()
  const other = cs[1] + cs[2]
  const ans = pair ? 4 : other + 1
  return numAsk(r, {
    ans, d: 4, wrong: pair ? [2, 3, Math.max(...cs) + 1] : [cs[0], cs[0] + 1, other, sum(cs)],
    stem: pair
      ? l(`Qorong‘i xonadagi qutida $${cs[0]}$ ta oq, $${cs[1]}$ ta qora va $${cs[2]}$ ta kulrang paypoq bor. Bir xil rangli ikkita paypoq albatta chiqishi uchun eng kamida nechta paypoq olish kerak?`, `В тёмной комнате в коробке $${cs[0]}$ белых, $${cs[1]}$ чёрных и $${cs[2]}$ серых носков. Сколько носков нужно взять самое меньшее, чтобы среди них точно было два одного цвета?`, `In a dark room a box holds $${cs[0]}$ white, $${cs[1]}$ black and $${cs[2]}$ grey socks. What is the fewest you must take to be sure of two of the same colour?`)
      : l(`Xaltada $${cs[0]}$ ta qizil, $${cs[1]}$ ta sariq va $${cs[2]}$ ta yashil olma bor. Qaramasdan olinganda, orasida albatta qizil olma bo‘lishi uchun eng kamida nechta olma olish kerak?`, `В мешке $${cs[0]}$ красных, $${cs[1]}$ жёлтых и $${cs[2]}$ зелёных яблок. Сколько яблок нужно взять не глядя самое меньшее, чтобы среди них точно было красное?`, `A bag has $${cs[0]}$ red, $${cs[1]}$ yellow and $${cs[2]}$ green apples. Without looking, what is the fewest you must take to be sure of a red one?`),
    sol: pair
      ? l('Eng yomon holatda uchta paypoq uch xil rangda chiqadi. To‘rtinchisi albatta juft bo‘ladi: $3 + 1 = 4$.', 'В худшем случае три носка окажутся трёх разных цветов. Четвёртый точно даст пару: $3 + 1 = 4$.', 'At worst the first three socks are all different. The fourth must match one of them: $3 + 1 = 4$.')
      : l(`Eng yomon holatda avval barcha qizil bo‘lmaganlar chiqadi: $${cs[1]} + ${cs[2]} = ${other}$. Keyingisi qizil: $${other} + 1 = ${ans}$.`, `В худшем случае сначала выйдут все некрасные: $${cs[1]} + ${cs[2]} = ${other}$. Следующее точно красное: $${other} + 1 = ${ans}$.`, `At worst all the others come out first: $${cs[1]} + ${cs[2]} = ${other}$. The next one must be red: $${other} + 1 = ${ans}$.`)
  })
}
/** True or not: a claim about numbers that must hold always. */
export const always: Maker = (r): Question => {
  const claims: { s: L, v: boolean, why: L }[] = [
    { s: l('Ikki toq son yig‘indisi har doim juft.', 'Сумма двух нечётных чисел всегда чётная.', 'The sum of two odd numbers is always even.'), v: true, why: l('Har bir toq sonda bittadan «ortiqcha» birlik bor, ikkita birlik juft hosil qiladi.', 'В каждом нечётном числе одна «лишняя» единица, вместе они дают пару.', 'Each odd number has one left over, and the two left over make a pair.') },
    { s: l('Barcha tub sonlar toq.', 'Все простые числа нечётные.', 'All prime numbers are odd.'), v: false, why: l('$2$ — tub va juft son.', '$2$ — простое и чётное.', '$2$ is prime and even.') },
    { s: l('$6$ ga bo‘linadigan har qanday son $3$ ga ham bo‘linadi.', 'Любое число, которое делится на $6$, делится и на $3$.', 'Every number divisible by $6$ is divisible by $3$.'), v: true, why: l('$6 = 2 \\cdot 3$, shuning uchun $3$ ham bo‘luvchi.', '$6 = 2 \\cdot 3$, поэтому $3$ тоже делитель.', '$6 = 2 \\cdot 3$, so $3$ divides it too.') },
    { s: l('$3$ ga bo‘linadigan har qanday son $6$ ga ham bo‘linadi.', 'Любое число, которое делится на $3$, делится и на $6$.', 'Every number divisible by $3$ is divisible by $6$.'), v: false, why: l('Masalan, $9$ soni $3$ ga bo‘linadi, $6$ ga bo‘linmaydi.', 'Например, $9$ делится на $3$, но не на $6$.', 'For example, $9$ is divisible by $3$ but not by $6$.') },
    { s: l('Ketma-ket uchta natural son ko‘paytmasi har doim $6$ ga bo‘linadi.', 'Произведение трёх последовательных натуральных чисел всегда делится на $6$.', 'The product of three consecutive whole numbers is always divisible by $6$.'), v: true, why: l('Ular orasida albatta juft son va $3$ ga karrali son bor.', 'Среди них обязательно есть чётное и кратное $3$.', 'One of them is a multiple of $3$ and at least one is even.') },
    { s: l('Har qanday kvadrat — romb.', 'Любой квадрат — ромб.', 'Every square is a rhombus.'), v: true, why: l('Kvadratning hamma tomonlari teng, romb uchun shuning o‘zi yetarli.', 'У квадрата все стороны равны, для ромба этого достаточно.', 'All sides of a square are equal, and that is what makes a rhombus.') },
    { s: l('Har qanday to‘g‘ri to‘rtburchak — kvadrat.', 'Любой прямоугольник — квадрат.', 'Every rectangle is a square.'), v: false, why: l('To‘g‘ri to‘rtburchakning eni va bo‘yi har xil bo‘lishi mumkin.', 'У прямоугольника длина и ширина могут быть разными.', 'The length and width of a rectangle can differ.') },
    { s: l('Musbat sonni $1$ dan kichik musbat songa ko‘paytirsak, natija shu sondan kichik bo‘ladi.', 'Если умножить положительное число на положительное число меньше $1$, результат будет меньше исходного.', 'Multiplying a positive number by a positive number less than $1$ makes it smaller.'), v: true, why: l('Masalan, $8 \\cdot \\frac{1}{2} = 4$: sonning faqat bir qismi olinadi.', 'Например, $8 \\cdot \\frac{1}{2} = 4$: берётся только часть числа.', 'For example, $8 \\cdot \\frac{1}{2} = 4$: only a part of the number is taken.') },
    { s: l('Perimetri teng bo‘lgan to‘g‘ri to‘rtburchaklarning yuzlari ham teng.', 'У прямоугольников с равными периметрами равны и площади.', 'Rectangles with equal perimeters have equal areas.'), v: false, why: l('$1 \\times 5$ va $3 \\times 3$: perimetrlari $12$, yuzlari $5$ va $9$.', '$1 \\times 5$ и $3 \\times 3$: периметры $12$, площади $5$ и $9$.', '$1 \\times 5$ and $3 \\times 3$ both have perimeter $12$, but areas $5$ and $9$.') },
    { s: l('Uchburchakda ikkita o‘tmas burchak bo‘lishi mumkin.', 'В треугольнике может быть два тупых угла.', 'A triangle can have two obtuse angles.'), v: false, why: l('Ikki o‘tmas burchak yig‘indisi $180^\\circ$ dan katta.', 'Сумма двух тупых углов больше $180^\\circ$.', 'Two obtuse angles already add up to more than $180^\\circ$.') },
    { s: l('Raqamlari yig‘indisi $9$ ga bo‘linadigan son $9$ ga bo‘linadi.', 'Число, сумма цифр которого делится на $9$, делится на $9$.', 'A number whose digit sum is divisible by $9$ is divisible by $9$.'), v: true, why: l('Bu $9$ ga bo‘linish belgisi.', 'Это признак делимости на $9$.', 'This is the divisibility rule for $9$.') },
    { s: l('Narx $20\\%$ ga oshib, keyin $20\\%$ ga tushsa, avvalgi narxga qaytadi.', 'Если цена выросла на $20\\%$, а потом снизилась на $20\\%$, она вернётся к прежней.', 'If a price rises by $20\\%$ and then falls by $20\\%$, it returns to what it was.'), v: false, why: l('$100 \\to 120 \\to 96$: ikkinchi foiz kattaroq sondan olinadi.', '$100 \\to 120 \\to 96$: второй процент берётся от большего числа.', '$100 \\to 120 \\to 96$: the second percent is taken from a larger number.') }
  ]
  const c = r.pick(claims)
  return { type: 'true_false', difficulty: 3, answer: { kind: 'choice', value: c.v ? 'T' : 'F' }, stem: c.s, solution: c.why }
}
/** Shapes that repeat: which stands at place n. */
export const repeating: Maker = (r) => {
  const all = [l('uchburchak', 'треугольник', 'triangle'), l('kvadrat', 'квадрат', 'square'), l('doira', 'круг', 'circle'), l('beshburchak', 'пятиугольник', 'pentagon')]
  const k = r.int(3, 4)
  const p = r.shuffle([0, 1, 2, 3]).slice(0, k)
  const n = r.int(25, 99)
  const ans = p[(n - 1) % k]!
  const draw = (s: number, x: number) => {
    const poly = (m: number, t = 0) => `<polygon points="${Array.from({ length: m }, (_, i) => `${(x + Math.sin(t + (i * 2 * Math.PI) / m) * 17).toFixed(1)},${(30 - Math.cos(t + (i * 2 * Math.PI) / m) * 17).toFixed(1)}`).join(' ')}" fill="${['#fca5a5', '#93c5fd', '#fcd34d', '#86efac'][s]}" stroke="${C.line}" stroke-width="2"/>`
    return s === 0 ? poly(3) : s === 1 ? poly(4, Math.PI / 4) : s === 2 ? circle(x, 30, 16, { fill: '#fcd34d' }) : poly(5)
  }
  const m = n % k
  return wordAsk({
    d: 3, cols: 2, right: all[ans]!, wrong: all.filter((_, i) => i !== ans), figure: svg(9 * 44 + 40, 60, Array.from({ length: 9 }, (_, i) => draw(p[i % k]!, 26 + i * 44)).join('') + text(9 * 44 + 22, 30, '…', { size: 22 }), 'pattern'),
    stem: l(`Shakllar shu tartibda takrorlanadi. $${n}$-o‘rinda qaysi shakl turadi?`, `Фигуры повторяются в этом порядке. Какая фигура стоит на $${n}$-м месте?`, `The shapes repeat in this order. Which shape is number $${n}$?`),
    sol: l(`Takrorlanish uzunligi $${k}$: $${n} = ${k} \\cdot ${Math.floor(n / k)} + ${m}$, demak ${m ? `$${m}$-shakl` : 'guruhning oxirgi shakli'}: ${all[ans]!.uz}.`, `Повтор через $${k}$: $${n} = ${k} \\cdot ${Math.floor(n / k)} + ${m}$, значит, ${m ? `фигура $${m}$ в группе` : 'последняя в группе'}: ${all[ans]!.ru}.`, `The pattern has $${k}$ shapes: $${n} = ${k} \\cdot ${Math.floor(n / k)} + ${m}$, so it is ${m ? `shape $${m}$ of the group` : 'the last of the group'}: ${all[ans]!.en}.`)
  })
}
/** Pour water: two jugs. */
export const jugs: Maker = (r) => {
  const [a, b] = r.pick([[3, 5], [4, 7], [5, 7], [3, 7], [4, 9]] as [number, number][])
  const t = r.pick([b - a, 2 * a - b, a + b].filter(v => v > 0))
  const { options, answer } = choice(r, l(`${a} l va ${b} l`, `${a} л и ${b} л`, `${a} l and ${b} l`), [l(`${2 * a + 2} l va ${2 * a + 4} l`, `${2 * a + 2} л и ${2 * a + 4} л`, `${2 * a + 2} l and ${2 * a + 4} l`), l('6 l va 9 l', '6 л и 9 л', '6 l and 9 l'), l('10 l va 15 l', '10 л и 15 л', '10 l and 15 l'), l('12 l va 18 l', '12 л и 18 л', '12 l and 18 l')])
  if (t % 2 === 0 || t % 3 === 0 || t % 5 === 0) return jugs(r)
  return {
    type: 'single', difficulty: 4, cols: 2, options, answer,
    stem: l(`Qaysi ikki idish yordamida aniq $${t}$ litr suv o‘lchab olish mumkin?`, `С помощью каких двух сосудов можно отмерить ровно $${t}$ ${ru(t, 'литр', 'литра', 'литров')} воды?`, `Which two jugs can measure exactly $${t}$ litre${t === 1 ? '' : 's'} of water?`),
    solution: l(`Idishlar sig‘imining umumiy bo‘luvchisi bo‘lsa, faqat unga karrali litr chiqadi. $${a}$ va $${b}$ o‘zaro tub, shuning uchun $${t}$ litr chiqadi.`, `Если у объёмов есть общий делитель, получаются только кратные ему литры. $${a}$ и $${b}$ взаимно просты, поэтому $${t}$ л получить можно.`, `If the sizes share a factor, only multiples of it can be measured. $${a}$ and $${b}$ share none, so $${t}$ can be made.`)
  }
}
export const meanJoin: Maker = (r) => {
  for (;;) {
    const [n, m] = [r.int(4, 15), r.int(4, 15)]
    const [a, b] = [r.int(60, 95), r.int(60, 95)]
    const ans = (n * a + m * b) / (n + m)
    if (a === b || n === m || !Number.isInteger(ans * 10)) continue
    return numAsk(r, {
      ans, d: 4, wrong: [(a + b) / 2, a, b].filter(v => Number.isInteger(ans) ? Number.isInteger(v) : true), stem: l(`$${n}$ o‘g‘il bolaning o‘rtacha bali $${a}$, $${m}$ qiz bolaning o‘rtacha bali $${b}$. Butun sinfning o‘rtacha balini toping.`, `Средний балл $${n}$ мальчиков $${a}$, средний балл $${m}$ девочек $${b}$. Найдите средний балл всего класса.`, `The average mark of $${n}$ boys is $${a}$ and of $${m}$ girls is $${b}$. Find the average of the whole class.`),
      sol: perLang(lg => `$(${n} \\cdot ${a} + ${m} \\cdot ${b}) : ${n + m} = ${n * a + m * b} : ${n + m} = ${dec(ans, lg)}$`)
    })
  }
}
/** Statements about a drawing of numbers; used where several things are true at once. */
export const allTrue: Maker = (r): Question => {
  const n = r.int(12, 99)
  const sq = Math.sqrt(n)
  const c: { t: L, v: boolean }[] = [
    { t: l('Bu son juft', 'Это число чётное', 'The number is even'), v: n % 2 === 0 }, { t: l('Bu son $3$ ga bo‘linadi', 'Это число делится на $3$', 'The number is divisible by $3$'), v: n % 3 === 0 },
    { t: l('Bu son $5$ ga bo‘linadi', 'Это число делится на $5$', 'The number is divisible by $5$'), v: n % 5 === 0 }, { t: l('Raqamlari yig‘indisi $10$ dan katta', 'Сумма цифр больше $10$', 'Its digits add up to more than $10$'), v: Math.floor(n / 10) + (n % 10) > 10 },
    { t: l('Bu son to‘liq kvadrat', 'Это полный квадрат', 'It is a square number'), v: Number.isInteger(sq) }, { t: l('Bu son $50$ dan kichik', 'Это число меньше $50$', 'It is less than $50$'), v: n < 50 }
  ]
  const hits = c.flatMap((x, i) => (x.v ? [LET[i]!] : []))
  if (hits.length < 2 || hits.length > 4) return allTrue(r) as Question
  return {
    type: 'multi', difficulty: 3, cols: 1, options: c.map(x => x.t), answer: { kind: 'choices', value: hits }, stem: l(`$${n}$ soni haqidagi barcha to‘g‘ri gaplarni belgilang.`, `Отметьте все верные утверждения о числе $${n}$.`, `Tick everything that is true about $${n}$.`),
    solution: perLang(lg => `${{ uz: 'To‘g‘ri gaplar', ru: 'Верные утверждения', en: 'True statements' }[lg]}: ${c.filter(x => x.v).map(x => x.t[lg]).join('; ')}.`)
  }
}
