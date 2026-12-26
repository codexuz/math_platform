/** Word problems for grades 4–9: speed, work, ages, sums and differences, digits, savings. */
import { frac, gcd, int, l, numAsk, ru, same, wordAsk, type Maker } from './kit'

const KMH = l('km/soat', 'км/ч', 'km/h')
const HOURS = l('soat', 'ч', 'h')

export const speed: Maker = (r) => {
  const v = r.pick([4, 5, 12, 15, 40, 45, 50, 60, 65, 70, 80, 90])
  const t = r.int(2, 6)
  const s = v * t
  const kind = r.int(0, 2)
  if (kind === 0) return numAsk(r, { ans: s, unit: l('km', 'км', 'km'), wrong: [v + t, s + v, s - v], stem: l(`Tezligi $${v}$ km/soat bo‘lsa, $${t}$ soatda necha kilometr yo‘l bosiladi?`, `Сколько километров можно пройти за $${t}$ ч со скоростью $${v}$ км/ч?`, `How far do you get in $${t}$ hours at $${v}$ km/h?`), sol: same(`$s = v \\cdot t$: $${v} \\cdot ${t} = ${s}$`) })
  if (kind === 1) return numAsk(r, { ans: v, unit: KMH, wrong: [s - t, v + 5, v - 1, s * t], stem: l(`$${s}$ km yo‘l $${t}$ soatda bosib o‘tildi. Tezlikni toping.`, `Путь $${s}$ км пройден за $${t}$ ч. Найдите скорость.`, `$${s}$ km was covered in $${t}$ hours. Find the speed.`), sol: same(`$v = s : t$: $${s} : ${t} = ${v}$`) })
  return numAsk(r, { ans: t, unit: HOURS, wrong: [t + 1, t - 1, s - v], stem: l(`$${s}$ km yo‘lni $${v}$ km/soat tezlik bilan necha soatda bosib o‘tish mumkin?`, `За сколько часов можно пройти $${s}$ км со скоростью $${v}$ км/ч?`, `How many hours does it take to cover $${s}$ km at $${v}$ km/h?`), sol: same(`$t = s : v$: $${s} : ${v} = ${t}$`) })
}
export const apart: Maker = (r) => {
  const [a, b] = [r.int(8, 18) * 5, r.int(8, 18) * 5]
  const t = r.int(2, 5)
  const ans = (a + b) * t
  return numAsk(r, {
    ans, d: 3, unit: l('km', 'км', 'km'), wrong: [Math.abs(a - b) * t, a + b, a * t, b * t],
    stem: l(`Bir shahardan ikki mashina bir vaqtda qarama-qarshi tomonga $${a}$ km/soat va $${b}$ km/soat tezlik bilan yo‘lga chiqdi. $${t}$ soatdan keyin ular orasidagi masofa necha kilometr bo‘ladi?`, `Из города одновременно в противоположные стороны выехали две машины со скоростями $${a}$ км/ч и $${b}$ км/ч. Какое расстояние будет между ними через $${t}$ ч?`, `Two cars leave a town at the same time in opposite directions at $${a}$ km/h and $${b}$ km/h. How far apart are they after $${t}$ hours?`),
    sol: same(`$(${a} + ${b}) \\cdot ${t} = ${ans}$`)
  })
}
export const averageSpeed: Maker = (r) => {
  for (;;) {
    const [a, b] = r.shuffle([40, 45, 50, 60, 70, 75, 80, 90]).slice(0, 2) as [number, number]
    const [t, u] = [r.int(1, 4), r.int(1, 4)]
    const ans = (a * t + b * u) / (t + u)
    if (!Number.isInteger(ans) || t === u) continue
    return numAsk(r, {
      ans, d: 3, unit: KMH, wrong: [(a + b) / 2, a + b, Math.max(a, b)],
      stem: l(`Avtobus $${t}$ soat $${a}$ km/soat, keyin $${u}$ soat $${b}$ km/soat tezlik bilan yurdi. Butun yo‘ldagi o‘rtacha tezlikni toping.`, `Автобус ехал $${t}$ ч со скоростью $${a}$ км/ч, затем $${u}$ ч со скоростью $${b}$ км/ч. Найдите среднюю скорость на всём пути.`, `A bus travelled for $${t}$ h at $${a}$ km/h and then for $${u}$ h at $${b}$ km/h. Find its average speed for the whole trip.`),
      sol: l(`O‘rtacha tezlik — butun yo‘lni butun vaqtga bo‘lamiz: $(${a * t} + ${b * u}) : ${t + u} = ${ans}$.`, `Средняя скорость — весь путь разделить на всё время: $(${a * t} + ${b * u}) : ${t + u} = ${ans}$.`, `Average speed is the whole distance over the whole time: $(${a * t} + ${b * u}) : ${t + u} = ${ans}$.`)
    })
  }
}
export const river: Maker = (r) => {
  const c = r.int(1, 4)
  const v = r.int(8, 20)
  const t = r.int(2, 5)
  const kind = r.int(0, 2)
  const down = (v + c) * t
  if (kind === 0) {
    const ans = (v - c) * t
    return numAsk(r, {
      ans, d: 3, unit: l('km', 'км', 'km'), wrong: [down, v * t, ans + c], stem: l(`Kemaning turg‘un suvdagi tezligi $${v}$ km/soat, oqim tezligi $${c}$ km/soat. Kema oqimga qarshi $${t}$ soatda necha kilometr suzadi?`, `Скорость катера в стоячей воде $${v}$ км/ч, скорость течения $${c}$ км/ч. Сколько километров катер пройдёт против течения за $${t}$ ч?`, `A boat’s speed in still water is $${v}$ km/h and the current flows at $${c}$ km/h. How far does the boat go upstream in $${t}$ hours?`),
      sol: same(`$(${v} - ${c}) \\cdot ${t} = ${ans}$`)
    })
  }
  const [d, u] = [v + c, v - c]
  const own = kind === 1
  return numAsk(r, {
    ans: own ? v : c, d: 3, unit: KMH, wrong: own ? [d - u, d, u, d + u] : [d - u, v, c + 1, c + 2],
    stem: l(`Kema oqim bo‘ylab $${d}$ km/soat, oqimga qarshi $${u}$ km/soat tezlik bilan suzadi. ${own ? 'Kemaning turg‘un suvdagi tezligini' : 'Oqim tezligini'} toping.`, `Катер плывёт по течению со скоростью $${d}$ км/ч, против течения — $${u}$ км/ч. Найдите ${own ? 'собственную скорость катера' : 'скорость течения'}.`, `A boat goes at $${d}$ km/h downstream and $${u}$ km/h upstream. Find ${own ? 'its speed in still water' : 'the speed of the current'}.`),
    sol: same(own ? `$(${d} + ${u}) : 2 = ${v}$` : `$(${d} - ${u}) : 2 = ${c}$`)
  })
}
export const train: Maker = (r) => {
  const v = r.pick([10, 15, 20, 25, 30])
  const len = r.int(4, 16) * 25
  const t = r.int(12, 40)
  const bridge = v * t - len
  if (bridge < 60) return train(r)
  const ask = r.bool()
  return numAsk(r, {
    ans: ask ? t : bridge, d: 4, unit: ask ? l('soniya', 'с', 's') : l('m', 'м', 'm'), wrong: ask ? [Math.floor(bridge / v), Math.ceil(len / v), t + 5] : [v * t, v * t + len, bridge - len],
    stem: ask
      ? l(`Uzunligi $${len}$ m bo‘lgan poyezd $${v}$ m/s tezlik bilan yurmoqda. U $${bridge}$ m uzunlikdagi ko‘prikdan necha soniyada to‘liq o‘tadi?`, `Поезд длиной $${len}$ м едет со скоростью $${v}$ м/с. За сколько секунд он полностью проедет мост длиной $${bridge}$ м?`, `A train $${len}$ m long travels at $${v}$ m/s. How many seconds does it take to cross a $${bridge}$ m bridge completely?`)
      : l(`Uzunligi $${len}$ m bo‘lgan poyezd $${v}$ m/s tezlik bilan ko‘prikdan $${t}$ soniyada to‘liq o‘tdi. Ko‘prik uzunligini toping.`, `Поезд длиной $${len}$ м, двигаясь со скоростью $${v}$ м/с, полностью проехал мост за $${t}$ с. Найдите длину моста.`, `A train $${len}$ m long moving at $${v}$ m/s crossed a bridge completely in $${t}$ seconds. How long is the bridge?`),
    sol: ask
      ? l(`Poyezd ko‘prik va o‘z uzunligini bosib o‘tadi: $(${bridge} + ${len}) : ${v} = ${t}$.`, `Поезд проходит длину моста и свою длину: $(${bridge} + ${len}) : ${v} = ${t}$.`, `The train covers the bridge and its own length: $(${bridge} + ${len}) : ${v} = ${t}$.`)
      : l(`Bosib o‘tilgan yo‘l $${v} \\cdot ${t} = ${v * t}$ m. Undan poyezd uzunligini ayiramiz: $${v * t} - ${len} = ${bridge}$.`, `Пройденный путь $${v} \\cdot ${t} = ${v * t}$ м. Вычитаем длину поезда: $${v * t} - ${len} = ${bridge}$.`, `The distance covered is $${v} \\cdot ${t} = ${v * t}$ m. Take away the train’s length: $${v * t} - ${len} = ${bridge}$.`)
  })
}
export const work: Maker = (r) => {
  const [a, b, t] = r.pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [6, 30, 5], [8, 24, 6], [5, 20, 4], [9, 18, 6], [14, 35, 10], [15, 30, 10]] as [number, number, number][])
  const pair = r.bool()
  const g = (a * b) / gcd(a, b)
  return pair
    ? numAsk(r, {
        ans: t, d: 3, unit: HOURS, wrong: [(a + b) / 2, a + b, b - a, t + 1],
        stem: l(`Birinchi quvur hovuzni $${a}$ soatda, ikkinchisi $${b}$ soatda to‘ldiradi. Ikkalasi birga ochilsa, hovuz necha soatda to‘ladi?`, `Первая труба наполняет бассейн за $${a}$ ч, вторая — за $${b}$ ч. За сколько часов его наполнят обе трубы вместе?`, `One pipe fills a pool in $${a}$ hours and another in $${b}$ hours. How long do both pipes take together?`),
        sol: l(`Bir soatda: $${frac(1, a)} + ${frac(1, b)} = ${frac(g / a + g / b, g)} = ${frac(1, t)}$ qismi. Demak, $${t}$ soat.`, `За час: $${frac(1, a)} + ${frac(1, b)} = ${frac(g / a + g / b, g)} = ${frac(1, t)}$ бассейна. Значит, $${t}$ ч.`, `In one hour: $${frac(1, a)} + ${frac(1, b)} = ${frac(g / a + g / b, g)} = ${frac(1, t)}$ of the pool, so $${t}$ hours.`)
      })
    : numAsk(r, {
        ans: b, d: 4, unit: HOURS, wrong: [a - t, a + t, a, 2 * a].filter(v => v !== b),
        stem: l(`Usta va shogird ishni birga $${t}$ soatda tugatadi. Usta yolg‘iz o‘zi $${a}$ soatda tugata oladi. Shogird yolg‘iz necha soatda tugatadi?`, `Мастер и ученик вместе выполняют работу за $${t}$ ч. Мастер один сделал бы её за $${a}$ ч. За сколько часов её сделает один ученик?`, `A master and an apprentice finish a job together in $${t}$ hours. The master alone needs $${a}$ hours. How long does the apprentice need alone?`),
        sol: same(`$${frac(1, t)} - ${frac(1, a)} = ${frac(1, b)}$ → $${b}$`)
      })
}
export const sumDiff: Maker = (r) => {
  const small = r.int(8, 60)
  const d = r.int(3, 25)
  const big = small + d
  const s = small + big
  const askBig = r.bool()
  return numAsk(r, {
    ans: askBig ? big : small, d: 3, wrong: [askBig ? small : big, Math.floor(s / 2), s - d, askBig ? big + d : Math.max(1, small - d)],
    stem: l(`Ikki sonning yig‘indisi $${s}$, ayirmasi $${d}$. ${askBig ? 'Katta' : 'Kichik'} sonni toping.`, `Сумма двух чисел $${s}$, разность $${d}$. Найдите ${askBig ? 'большее' : 'меньшее'} число.`, `Two numbers add up to $${s}$ and differ by $${d}$. Find the ${askBig ? 'larger' : 'smaller'} one.`),
    sol: same(askBig ? `$(${s} + ${d}) : 2 = ${big}$` : `$(${s} - ${d}) : 2 = ${small}$`)
  })
}
export const timesMore: Maker = (r) => {
  const k = r.int(2, 6)
  const a = r.int(6, 35)
  const total = a * (k + 1)
  const askSmall = r.bool()
  return numAsk(r, {
    ans: askSmall ? a : a * k, d: 3, wrong: [Math.round(total / k), askSmall ? a * k : a, total - k],
    stem: l(`Ikki tokchada $${total}$ ta kitob bor. Birinchisida ikkinchisidagidan $${k}$ marta ko‘p. ${askSmall ? 'Ikkinchi' : 'Birinchi'} tokchada nechta kitob bor?`, `На двух полках $${total}$ ${ru(total, 'книга', 'книги', 'книг')}. На первой в $${k}$ ${ru(k, 'раз', 'раза', 'раз')} больше, чем на второй. Сколько книг на ${askSmall ? 'второй' : 'первой'} полке?`, `Two shelves hold $${total}$ books. The first has $${k}$ times as many as the second. How many books are on the ${askSmall ? 'second' : 'first'} shelf?`),
    sol: l(`Jami $${k} + 1 = ${k + 1}$ ulush, bitta ulush $${total} : ${k + 1} = ${a}$${askSmall ? '' : `, birinchisida $${a} \\cdot ${k} = ${a * k}$`}.`, `Всего $${k} + 1 = ${k + 1}$ ${ru(k + 1, 'часть', 'части', 'частей')}, одна часть $${total} : ${k + 1} = ${a}$${askSmall ? '' : `, на первой $${a} \\cdot ${k} = ${a * k}$`}.`, `There are $${k} + 1 = ${k + 1}$ equal parts and one part is $${total} : ${k + 1} = ${a}$${askSmall ? '' : `, so the first has $${a} \\cdot ${k} = ${a * k}$`}.`)
  })
}
export const headsLegs: Maker = (r) => {
  const [hens, sheep] = [r.int(4, 18), r.int(3, 15)]
  const heads = hens + sheep
  const legs = 2 * hens + 4 * sheep
  return numAsk(r, {
    ans: sheep, d: 4, wrong: [hens, Math.round(legs / 4), sheep + 1, sheep - 1],
    stem: l(`Hovlida tovuqlar va qo‘ylar bor: jami $${heads}$ ta bosh va $${legs}$ ta oyoq. Hovlida nechta qo‘y bor?`, `Во дворе куры и овцы: всего $${heads}$ ${ru(heads, 'голова', 'головы', 'голов')} и $${legs}$ ${ru(legs, 'нога', 'ноги', 'ног')}. Сколько во дворе овец?`, `A yard has hens and sheep: $${heads}$ heads and $${legs}$ legs in all. How many sheep are there?`),
    sol: l(`Hammasi tovuq bo‘lsa, $${heads} \\cdot 2 = ${2 * heads}$ ta oyoq bo‘lardi. Ortiqchasi $${legs} - ${2 * heads} = ${legs - 2 * heads}$, har bir qo‘yda $2$ tadan: $${legs - 2 * heads} : 2 = ${sheep}$.`, `Будь все курами, ног было бы $${heads} \\cdot 2 = ${2 * heads}$. Лишних $${legs} - ${2 * heads} = ${legs - 2 * heads}$, по $2$ на овцу: $${legs - 2 * heads} : 2 = ${sheep}$.`, `If all were hens there would be $${heads} \\cdot 2 = ${2 * heads}$ legs. The extra $${legs} - ${2 * heads} = ${legs - 2 * heads}$ legs come $2$ per sheep: $${legs - 2 * heads} : 2 = ${sheep}$.`)
  })
}
export const ageSum: Maker = (r) => {
  const son = r.int(6, 14)
  const k = r.int(3, 5)
  const dad = son * k
  if (dad < 26 || dad > 55) return ageSum(r)
  const y = r.int(3, 12)
  const s = son + dad + 2 * y
  return numAsk(r, {
    ans: son, d: 4, wrong: [Math.round(s / (k + 1)), son + y, son + 1, son - 1],
    stem: l(`Ota o‘g‘lidan $${k}$ marta katta. $${y}$ yildan keyin ularning yoshlari yig‘indisi $${s}$ bo‘ladi. O‘g‘li hozir necha yoshda?`, `Отец в $${k}$ ${ru(k, 'раз', 'раза', 'раз')} старше сына. Через $${y}$ ${ru(y, 'год', 'года', 'лет')} им вместе будет $${s}$ ${ru(s, 'год', 'года', 'лет')}. Сколько лет сыну сейчас?`, `A father is $${k}$ times as old as his son. In $${y}$ years their ages will add up to $${s}$. How old is the son now?`),
    sol: l(`Hozirgi yig‘indi $${s} - 2 \\cdot ${y} = ${s - 2 * y}$ — bu $${k + 1}$ ta teng ulush. $${s - 2 * y} : ${k + 1} = ${son}$.`, `Сейчас вместе $${s} - 2 \\cdot ${y} = ${s - 2 * y}$ — это $${k + 1}$ ${ru(k + 1, 'равная часть', 'равные части', 'равных частей')}. $${s - 2 * y} : ${k + 1} = ${son}$.`, `Now the sum is $${s} - 2 \\cdot ${y} = ${s - 2 * y}$, which is $${k + 1}$ equal parts. $${s - 2 * y} : ${k + 1} = ${son}$.`)
  })
}
export const bargain: Maker = (r) => {
  const [p, q] = [r.int(3, 9), r.int(2, 8)]
  const [a, b] = [r.int(2, 5), r.int(2, 5)]
  if (p === q || a === b) return bargain(r)
  const both = a * p + b * q
  return numAsk(r, {
    ans: p, d: 3, unit: l('ming so‘m', 'тыс. сум', 'thousand soum'), wrong: [q, Math.round(both / (a + b)), p + 1, p - 1],
    stem: l(`$${a}$ ta daftar va $${b}$ ta ruchka $${both}$ ming so‘m turadi. Bitta ruchka $${q}$ ming so‘m. Bitta daftar necha ming so‘m?`, `$${a}$ ${ru(a, 'тетрадь', 'тетради', 'тетрадей')} и $${b}$ ${ru(b, 'ручка', 'ручки', 'ручек')} стоят $${both}$ тыс. сум. Одна ручка стоит $${q}$ тыс. сум. Сколько тысяч сум стоит тетрадь?`, `$${a}$ notebooks and $${b}$ pens cost $${both}$ thousand soum. One pen costs $${q}$ thousand soum. What does one notebook cost?`),
    sol: l(`Ruchkalar: $${b} \\cdot ${q} = ${b * q}$. Daftarlar: $${both} - ${b * q} = ${a * p}$. Bittasi: $${a * p} : ${a} = ${p}$.`, `Ручки: $${b} \\cdot ${q} = ${b * q}$. Тетради: $${both} - ${b * q} = ${a * p}$. Одна: $${a * p} : ${a} = ${p}$.`, `Pens: $${b} \\cdot ${q} = ${b * q}$. Notebooks: $${both} - ${b * q} = ${a * p}$. One: $${a * p} : ${a} = ${p}$.`)
  })
}
export const savings: Maker = (r) => {
  const start = r.int(5, 40) * 10
  const each = r.int(3, 15) * 5
  const months = r.int(3, 11)
  const goal = start + each * months
  return numAsk(r, {
    ans: months, d: 3, unit: l('oy', 'мес.', 'months'), wrong: [Math.round(goal / each), months + 1, months - 1],
    stem: l(`Zaraning $${start}$ ming so‘m jamg‘armasi bor. U har oy $${each}$ ming so‘m qo‘shib boradi. Necha oydan keyin $${goal}$ ming so‘m yig‘iladi?`, `У Зары накоплено $${start}$ тыс. сум. Каждый месяц она откладывает ещё $${each}$ тыс. сум. Через сколько месяцев наберётся $${goal}$ тыс. сум?`, `Zara has saved $${start}$ thousand soum and adds $${each}$ thousand soum every month. After how many months will she have $${goal}$ thousand soum?`),
    sol: same(`$(${goal} - ${start}) : ${each} = ${months}$`)
  })
}
export const taxi: Maker = (r) => {
  const base = r.int(4, 9)
  const per = r.int(2, 4)
  const km = r.int(5, 18)
  const cost = base + per * km
  return numAsk(r, {
    ans: km, d: 3, unit: l('km', 'км', 'km'), wrong: [Math.round(cost / per), Math.round(cost / (base + per)), km + 1, km - 2],
    stem: l(`Taksida o‘tirish $${base}$ ming so‘m, har bir kilometr $${per}$ ming so‘m. Yo‘lovchi $${cost}$ ming so‘m to‘ladi. U necha kilometr yurgan?`, `Посадка в такси стоит $${base}$ тыс. сум, каждый километр — $${per}$ тыс. сум. Пассажир заплатил $${cost}$ тыс. сум. Сколько километров он проехал?`, `A taxi costs $${base}$ thousand soum to start and $${per}$ thousand soum per kilometre. A passenger paid $${cost}$ thousand soum. How many kilometres was the ride?`),
    sol: same(`$(${cost} - ${base}) : ${per} = ${km}$`)
  })
}
export const digitsPuzzle: Maker = (r) => {
  const [a, b] = [r.int(2, 9), r.int(1, 8)]
  if (a <= b) return digitsPuzzle(r)
  const n = 10 * a + b
  const ans = n
  return numAsk(r, {
    ans, d: 4, wrong: [10 * b + a, n + 9, n - 9, 9 * (a - b)],
    stem: l(`Ikki xonali son raqamlarining yig‘indisi $${a + b}$. Raqamlari o‘rni almashtirilsa, son $${9 * (a - b)}$ ga kamayadi. Shu sonni toping.`, `Сумма цифр двузначного числа $${a + b}$. Если поменять цифры местами, число уменьшится на $${9 * (a - b)}$. Найдите это число.`, `The digits of a two-digit number add up to $${a + b}$. Swapping them makes the number $${9 * (a - b)}$ smaller. Find the number.`),
    sol: l(`Raqamlar farqi $${9 * (a - b)} : 9 = ${a - b}$, yig‘indisi $${a + b}$: raqamlar $${a}$ va $${b}$. Tekshiramiz: $${n} - ${10 * b + a} = ${9 * (a - b)}$.`, `Разность цифр $${9 * (a - b)} : 9 = ${a - b}$, сумма $${a + b}$: цифры $${a}$ и $${b}$. Проверка: $${n} - ${10 * b + a} = ${9 * (a - b)}$.`, `The digits differ by $${9 * (a - b)} : 9 = ${a - b}$ and add up to $${a + b}$, so they are $${a}$ and $${b}$. Check: $${n} - ${10 * b + a} = ${9 * (a - b)}$.`)
  })
}
export const interest: Maker = (r) => {
  const base = r.pick([100, 200, 300, 400, 500, 600, 700, 800])
  const p = r.pick([10, 20])
  const y1 = base + (base * p) / 100
  const y2 = y1 + (y1 * p) / 100
  return numAsk(r, {
    ans: y2, d: 4, unit: l('ming so‘m', 'тыс. сум', 'thousand soum'), wrong: [base + (2 * base * p) / 100, y1, y2 + (base * p) / 100],
    stem: l(`Bankka $${int(base)}$ ming so‘m yillik $${p}\\%$ bilan qo‘yildi, foiz har yili jamg‘armaga qo‘shiladi. $2$ yildan keyin necha ming so‘m bo‘ladi?`, `В банк положили $${int(base)}$ тыс. сум под $${p}\\%$ годовых, проценты каждый год прибавляются к вкладу. Сколько тысяч сум будет через $2$ года?`, `$${int(base)}$ thousand soum is put in a bank at $${p}\\%$ a year, and the interest is added every year. How many thousand soum will there be after $2$ years?`),
    sol: l(`$1$-yil: $${int(base)} + ${int((base * p) / 100)} = ${int(y1)}$. $2$-yil foiz yangi summadan: $${int(y1)} + ${int((y1 * p) / 100)} = ${int(y2)}$.`, `$1$-й год: $${int(base)} + ${int((base * p) / 100)} = ${int(y1)}$. Во $2$-й год процент от новой суммы: $${int(y1)} + ${int((y1 * p) / 100)} = ${int(y2)}$.`, `Year $1$: $${int(base)} + ${int((base * p) / 100)} = ${int(y1)}$. In year $2$ the interest is on the new sum: $${int(y1)} + ${int((y1 * p) / 100)} = ${int(y2)}$.`)
  })
}
/** Which of two offers is cheaper. */
export const offers: Maker = (r) => {
  const p = r.int(4, 12)
  const [n, m] = r.pick([[3, 4], [2, 3], [4, 5], [5, 6]] as [number, number][])
  const off = r.pick([10, 15, 20, 25, 30, 40])
  // "pay for n, take m" against "off %", for m things.
  const [a, b] = [n * p * 100, m * p * (100 - off)]
  if (a === b) return offers(r)
  const A = l('1-do‘konda', 'В первом магазине', 'In the first shop')
  const B = l('2-do‘konda', 'Во втором магазине', 'In the second shop')
  const eq = l('Ikkalasida bir xil', 'Одинаково', 'The same in both')
  const no = l('Aniqlab bo‘lmaydi', 'Нельзя определить', 'It cannot be told')
  return wordAsk({
    d: 4, cols: 2, right: a < b ? A : B, wrong: [a < b ? B : A, eq, no],
    stem: l(`Bir xil sharbat ikki do‘konda bir narxda turadi. $1$-do‘kon: «$${n}$ tasiga to‘la, $${m}$ tasini ol». $2$-do‘kon: hammasiga $${off}\\%$ chegirma. $${m}$ ta sharbat qayerda arzonroq?`, `Одинаковый сок стоит в двух магазинах одинаково. Первый: «заплати за $${n}$, возьми $${m}$». Второй: скидка $${off}\\%$ на всё. Где дешевле купить $${m}$ ${ru(m, 'сок', 'сока', 'соков')}?`, `The same juice costs the same in two shops. Shop $1$: “pay for $${n}$, take $${m}$”. Shop $2$: $${off}\\%$ off everything. Where are $${m}$ juices cheaper?`),
    sol: l(`Bitta sharbat narxini $100$ deymiz. $1$-do‘kon: $${n} \\cdot 100 = ${n * 100}$. $2$-do‘kon: $${m} \\cdot ${100 - off} = ${m * (100 - off)}$.`, `Пусть сок стоит $100$. Первый магазин: $${n} \\cdot 100 = ${n * 100}$. Второй: $${m} \\cdot ${100 - off} = ${m * (100 - off)}$.`, `Say one juice costs $100$. Shop $1$: $${n} \\cdot 100 = ${n * 100}$. Shop $2$: $${m} \\cdot ${100 - off} = ${m * (100 - off)}$.`)
  })
}
