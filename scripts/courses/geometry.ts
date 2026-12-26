/** Geometry for grades 4–9: angles, triangles, circles, areas, solids, coordinates, similarity. Drawings are to scale where it helps. */
import { C, circle, line, path, poly, rect, square, svg, text } from './draw'
import { dec, l, numAsk, perLang, same, texAsk, type Maker } from './kit'

type P = [number, number]
const CM = l('sm', 'см', 'cm')
const CM2 = l('sm²', 'см²', 'cm²')
const CM3 = l('sm³', 'см³', 'cm³')
const at = (cx: number, cy: number, deg: number, d: number): P => [cx + Math.cos((deg * Math.PI) / 180) * d, cy - Math.sin((deg * Math.PI) / 180) * d]
/** An arc of an angle between two directions, with its label. */
const arc = (cx: number, cy: number, from: number, to: number, rad: number, label: string, color = C.coralLine) => {
  const [a, b] = [at(cx, cy, from, rad), at(cx, cy, to, rad)]
  const m = at(cx, cy, (from + to) / 2, rad + 20)
  return path(`M${a.map(v => v.toFixed(1)).join(' ')} A${rad} ${rad} 0 ${to - from > 180 ? 1 : 0} 0 ${b.map(v => v.toFixed(1)).join(' ')}`, { stroke: color, sw: 2.5 }) + text(m[0], m[1], label, { size: 15, weight: 700, fill: color })
}
const deg = (n: number) => `${n}^\\circ`
const degAsk = (r: Parameters<Maker>[0], q: { stem: ReturnType<typeof l>, ans: number, wrong: number[], sol: ReturnType<typeof l>, d?: number, figure?: string }) => {
  const a = numAsk(r, { ...q, unit: undefined, max: 359 })
  // Degrees stand as a sign on the options; typed answers are plain numbers.
  const sign = (o: typeof a.right) => perLang(lg => (typeof o === 'string' ? o : o[lg]).replace(/\$$/, '^\\circ$'))
  return { ...a, right: sign(a.right), wrong: a.wrong.map(sign), typed: { value: a.typed!.value, unit: same('°') } }
}

export const straightAngle: Maker = (r) => {
  const three = r.bool()
  const a = r.int(7, 26) * 5
  if (!three) {
    const ans = 180 - a
    return degAsk(r, {
      ans, wrong: [a, 90 - a, 360 - a, ans + 10], stem: l('Qo‘shni burchaklardan biri berilgan. $x$ ni toping.', 'Дан один из смежных углов. Найдите $x$.', 'One of two angles on a straight line is given. Find $x$.'),
      figure: svg(320, 170, line(20, 140, 300, 140, { sw: 3 }) + line(160, 140, ...at(160, 140, a, 120), { sw: 3 }) + arc(160, 140, 0, a, 34, `${a}°`) + arc(160, 140, a, 180, 24, 'x', C.blueLine), 'angles'),
      sol: l(`Qo‘shni burchaklar yig‘indisi $180^\\circ$: $180 - ${a} = ${ans}$.`, `Сумма смежных углов $180^\\circ$: $180 - ${a} = ${ans}$.`, `Angles on a straight line add up to $180^\\circ$: $180 - ${a} = ${ans}$.`)
    })
  }
  const p = r.int(6, 14) * 5
  const q = r.int(6, 14) * 5
  const ans = 180 - p - q
  return degAsk(r, {
    ans, wrong: [180 - p, 180 - q, p + q, 360 - p - q], stem: l('To‘g‘ri chiziqdagi uchta burchakdan ikkitasi berilgan. $x$ ni toping.', 'Даны два из трёх углов на прямой. Найдите $x$.', 'Two of three angles on a straight line are given. Find $x$.'),
    figure: svg(320, 170, line(20, 140, 300, 140, { sw: 3 }) + line(160, 140, ...at(160, 140, p, 120), { sw: 3 }) + line(160, 140, ...at(160, 140, p + ans, 120), { sw: 3 }) + arc(160, 140, 0, p, 40, `${p}°`) + arc(160, 140, p, p + ans, 30, 'x', C.blueLine) + arc(160, 140, p + ans, 180, 40, `${q}°`), 'angles'),
    sol: same(`$180 - ${p} - ${q} = ${ans}$`)
  })
}
export const triangleAngle: Maker = (r) => {
  const kind = r.int(0, 2)
  if (kind === 0) {
    const [a, b] = [r.int(7, 16) * 5, r.int(7, 15) * 5]
    const ans = 180 - a - b
    if (ans < 20) return triangleAngle(r)
    // Base from A to B; the third corner where the two sides meet.
    const base = 240
    const t = (base * Math.sin((b * Math.PI) / 180)) / Math.sin((ans * Math.PI) / 180)
    const top = at(0, 0, a, t)
    const k = Math.min(1, 170 / -top[1])
    const [ax, by] = [40, 200]
    const c: P = [ax + top[0] * k, by + top[1] * k]
    const bx = ax + base * k
    return degAsk(r, {
      ans, wrong: [180 - a, 180 - b, a + b, ans + 10], stem: l('Uchburchakning noma’lum burchagini toping.', 'Найдите неизвестный угол треугольника.', 'Find the missing angle of the triangle.'),
      figure: svg(Math.max(bx, c[0]) + 40, 236, poly([[ax, by], [bx, by], c], { fill: C.blue, stroke: C.blueLine, sw: 3 }) + text(ax - 8, by + 18, `${a}°`, { weight: 700 }) + text(bx + 8, by + 18, `${b}°`, { weight: 700 }) + text(c[0], c[1] - 14, 'x', { weight: 700, fill: C.coralLine }), 'triangle'),
      sol: l(`Uchburchak burchaklari yig‘indisi $180^\\circ$: $180 - ${a} - ${b} = ${ans}$.`, `Сумма углов треугольника $180^\\circ$: $180 - ${a} - ${b} = ${ans}$.`, `The angles of a triangle add up to $180^\\circ$: $180 - ${a} - ${b} = ${ans}$.`)
    })
  }
  if (kind === 1) {
    const top = r.int(2, 14) * 10
    const ans = (180 - top) / 2
    return degAsk(r, {
      ans, wrong: [top, 180 - top, (180 + top) / 2, ans + 5], stem: l(`Teng yonli uchburchakning uchidagi burchagi $${deg(top)}$. Asosidagi burchagini toping.`, `Угол при вершине равнобедренного треугольника равен $${deg(top)}$. Найдите угол при основании.`, `The angle at the top of an isosceles triangle is $${deg(top)}$. Find an angle at its base.`),
      sol: l(`Asosdagi burchaklar teng: $(180 - ${top}) : 2 = ${ans}$.`, `Углы при основании равны: $(180 - ${top}) : 2 = ${ans}$.`, `The base angles are equal: $(180 - ${top}) : 2 = ${ans}$.`)
    })
  }
  const [a, b] = [r.int(5, 16) * 5, r.int(5, 16) * 5]
  return degAsk(r, {
    ans: a + b, d: 3, wrong: [180 - a - b, 180 - a, a + b + 10], stem: l(`Uchburchakning ikki ichki burchagi $${deg(a)}$ va $${deg(b)}$. Uchinchi uchidagi tashqi burchakni toping.`, `Два внутренних угла треугольника $${deg(a)}$ и $${deg(b)}$. Найдите внешний угол при третьей вершине.`, `Two angles of a triangle are $${deg(a)}$ and $${deg(b)}$. Find the exterior angle at the third corner.`),
    sol: l(`Tashqi burchak unga qo‘shni bo‘lmagan ikki ichki burchak yig‘indisiga teng: $${a} + ${b} = ${a + b}$.`, `Внешний угол равен сумме двух не смежных с ним внутренних: $${a} + ${b} = ${a + b}$.`, `An exterior angle equals the sum of the two opposite interior angles: $${a} + ${b} = ${a + b}$.`)
  })
}
export const parallel: Maker = (r) => {
  const a = r.pick([40, 50, 55, 60, 65, 70, 110, 115, 120, 125, 130])
  const sameSide = r.bool()
  const ans = sameSide ? 180 - a : a
  // Two parallel lines cut by one: the given angle above-right on the lower line.
  const [x1, y1, y2] = [130, 170, 70]
  const x2 = x1 + (y1 - y2) / Math.tan((a * Math.PI) / 180)
  const [s, e] = [at(x1, y1, a + 180, 45), at(x2, y2, a, 45)]
  return degAsk(r, {
    ans, d: 3, wrong: [180 - ans, 90 - Math.abs(90 - a), ans + 10, ans - 10], stem: l('$a \\parallel b$. $x$ burchakni toping.', '$a \\parallel b$. Найдите угол $x$.', '$a \\parallel b$. Find the angle $x$.'),
    figure: svg(300, 230, line(20, y1, 280, y1, { sw: 3 }) + line(20, y2, 280, y2, { sw: 3 }) + line(s[0], s[1], e[0], e[1], { sw: 3, stroke: C.violetLine }) + text(270, y1 + 16, 'b', { italic: true }) + text(270, y2 + 16, 'a', { italic: true })
    + arc(x1, y1, 0, a, 24, `${a}°`) + (sameSide ? arc(x2, y2, a - 180, 0, 22, 'x', C.blueLine) : arc(x2, y2, 0, a, 22, 'x', C.blueLine)), 'parallel lines'),
    sol: sameSide
      ? l(`Ichki bir tomonli burchaklar yig‘indisi $180^\\circ$: $180 - ${a} = ${ans}$.`, `Сумма внутренних односторонних углов $180^\\circ$: $180 - ${a} = ${ans}$.`, `Angles inside the parallel lines on the same side add up to $180^\\circ$: $180 - ${a} = ${ans}$.`)
      : l(`Mos burchaklar teng: $x = ${deg(a)}$.`, `Соответственные углы равны: $x = ${deg(a)}$.`, `Corresponding angles are equal: $x = ${deg(a)}$.`)
  })
}
export const polygonAngles: Maker = (r) => {
  const n = r.pick([5, 6, 8, 9, 10, 12])
  const s = (n - 2) * 180
  return r.bool()
    ? degAsk(r, { ans: s / n, d: 3, wrong: [360 / n, 180 - s / n + 10, s / n + 10, s / n - 10], stem: l(`Muntazam $${n}$ burchakli ko‘pburchakning bitta ichki burchagini toping.`, `Найдите внутренний угол правильного $${n}$-угольника.`, `Find one interior angle of a regular polygon with $${n}$ sides.`), sol: same(`$(${n} - 2) \\cdot 180 : ${n} = ${s / n}$`) })
    : numAsk(r, { ans: n, d: 3, wrong: [n + 1, n - 1, n + 2], stem: l(`Qavariq ko‘pburchak ichki burchaklarining yig‘indisi $${deg(s)}$. Uning nechta tomoni bor?`, `Сумма внутренних углов выпуклого многоугольника $${deg(s)}$. Сколько у него сторон?`, `The interior angles of a convex polygon add up to $${deg(s)}$. How many sides does it have?`), sol: same(`$${s} : 180 + 2 = ${n}$`) })
}

export const squareFrom: Maker = (r) => {
  const a = r.int(4, 15)
  return r.bool()
    ? numAsk(r, { ans: a * a, unit: CM2, wrong: [4 * a, 2 * a, 16 * a, a * a + a], stem: l(`Kvadratning perimetri $${4 * a}$ sm. Uning yuzini toping.`, `Периметр квадрата $${4 * a}$ см. Найдите его площадь.`, `A square has a perimeter of $${4 * a}$ cm. Find its area.`), sol: l(`Tomoni $${4 * a} : 4 = ${a}$ sm, yuzi $${a} \\cdot ${a} = ${a * a}$ sm².`, `Сторона $${4 * a} : 4 = ${a}$ см, площадь $${a} \\cdot ${a} = ${a * a}$ см².`, `The side is $${4 * a} : 4 = ${a}$ cm and the area $${a} \\cdot ${a} = ${a * a}$ cm².`) })
    : numAsk(r, { ans: 4 * a, unit: CM, wrong: [a * a, 2 * a, a, 4 * a + 4], stem: l(`Kvadratning yuzi $${a * a}$ sm². Uning perimetrini toping.`, `Площадь квадрата $${a * a}$ см². Найдите его периметр.`, `A square has an area of $${a * a}$ cm². Find its perimeter.`), sol: l(`$${a * a} = ${a} \\cdot ${a}$, tomoni $${a}$ sm. Perimetri $4 \\cdot ${a} = ${4 * a}$ sm.`, `$${a * a} = ${a} \\cdot ${a}$, сторона $${a}$ см. Периметр $4 \\cdot ${a} = ${4 * a}$ см.`, `$${a * a} = ${a} \\cdot ${a}$, so the side is $${a}$ cm and the perimeter $4 \\cdot ${a} = ${4 * a}$ cm.`) })
}
export const countRects: Maker = (r) => {
  const [w, h] = r.pick([[2, 2], [3, 2], [4, 1], [5, 1], [3, 3], [4, 2]] as [number, number][])
  const ans = ((w * (w + 1)) / 2) * ((h * (h + 1)) / 2)
  const S = 56
  return numAsk(r, {
    ans, d: 4, wrong: [w * h, w * h + 1, ans - 1, ans - 2, ans + 2], stem: l('Rasmda jami nechta to‘g‘ri to‘rtburchak bor (kvadratlar ham hisobga olinadi)?', 'Сколько всего прямоугольников на рисунке (квадраты тоже считаются)?', 'How many rectangles are in the picture altogether (squares count too)?'),
    figure: svg(w * S + 20, h * S + 20, Array.from({ length: w * h }, (_, i) => rect(10 + (i % w) * S, 10 + Math.floor(i / w) * S, S, S, { fill: C.violet, stroke: C.violetLine })).join(''), 'grid'),
    sol: l(`Eni bo‘yicha $${(w * (w + 1)) / 2}$ ta, bo‘yi bo‘yicha $${(h * (h + 1)) / 2}$ ta kesma tanlash mumkin: $${(w * (w + 1)) / 2} \\cdot ${(h * (h + 1)) / 2} = ${ans}$.`, `По ширине можно выбрать $${(w * (w + 1)) / 2}$, по высоте $${(h * (h + 1)) / 2}$ отрезков: $${(w * (w + 1)) / 2} \\cdot ${(h * (h + 1)) / 2} = ${ans}$.`, `There are $${(w * (w + 1)) / 2}$ ways to choose the width and $${(h * (h + 1)) / 2}$ to choose the height: $${(w * (w + 1)) / 2} \\cdot ${(h * (h + 1)) / 2} = ${ans}$.`)
  })
}
const boxFig = (a: number, b: number, c: number, unit: string) => {
  const k = 120 / Math.max(a, b, c)
  const [w, d, h] = [Math.max(a * k, 36), Math.max(b * k, 30) * 0.6, Math.max(c * k, 36)]
  const [x, y] = [50, 24 + d]
  return svg(x + w + d + 70, y + h + 40, poly([[x, y], [x + d, y - d], [x + d + w, y - d], [x + w, y]], { fill: '#bfdbfe', stroke: C.blueLine }) + poly([[x + w, y], [x + w + d, y - d], [x + w + d, y - d + h], [x + w, y + h]], { fill: '#93c5fd', stroke: C.blueLine }) + rect(x, y, w, h, { fill: C.blue, stroke: C.blueLine })
    + text(x + w / 2, y + h + 20, `${a} ${unit}`, { weight: 600 }) + text(x + w + d / 2 + 26, y + h - d / 2 + 10, `${b} ${unit}`, { weight: 600 }) + text(x - 8, y + h / 2, `${c} ${unit}`, { weight: 600, anchor: 'end', size: 14 }), 'box')
}
export const boxVolume: Maker = (r) => {
  const [a, b, c] = [r.int(3, 10), r.int(2, 8), r.int(2, 9)]
  const v = a * b * c
  const s = 2 * (a * b + b * c + a * c)
  const vol = r.bool()
  return numAsk(r, {
    ans: vol ? v : s, d: 3, unit: vol ? CM3 : CM2, wrong: vol ? [s, a + b + c, a * b + c] : [v, s / 2, 4 * (a + b + c)],
    stem: vol ? l('To‘g‘ri burchakli parallelepipedning hajmini toping.', 'Найдите объём прямоугольного параллелепипеда.', 'Find the volume of the box.') : l('To‘g‘ri burchakli parallelepipedning to‘la sirti yuzini toping.', 'Найдите площадь полной поверхности прямоугольного параллелепипеда.', 'Find the total surface area of the box.'),
    figure: perLang(lg => boxFig(a, b, c, CM[lg])),
    sol: same(vol ? `$V = ${a} \\cdot ${b} \\cdot ${c} = ${v}$` : `$S = 2 \\cdot (${a * b} + ${b * c} + ${a * c}) = ${s}$`)
  })
}
export const cubeCuts: Maker = (r) => {
  const n = r.int(3, 6)
  const kind = r.int(0, 3)
  const parts = [{ v: 8, uz: 'uchta', ru: 'три', en: 'three' }, { v: 12 * (n - 2), uz: 'ikkita', ru: 'две', en: 'two' }, { v: 6 * (n - 2) ** 2, uz: 'bitta', ru: 'одна', en: 'one' }, { v: (n - 2) ** 3, uz: '', ru: '', en: '' }]
  const p = parts[kind]!
  return numAsk(r, {
    ans: p.v, d: 4, wrong: parts.filter(q => q !== p).map(q => q.v).concat([n ** 3, 6 * n * n]),
    stem: kind === 3
      ? l(`Sirti bo‘yalgan $${n} \\times ${n} \\times ${n}$ kub $1 \\times 1 \\times 1$ kubchalarga kesildi. Nechta kubchaning hech bir yog‘i bo‘yalmagan?`, `Окрашенный снаружи куб $${n} \\times ${n} \\times ${n}$ распилили на кубики $1 \\times 1 \\times 1$. У скольких кубиков нет ни одной окрашенной грани?`, `A painted $${n} \\times ${n} \\times ${n}$ cube is cut into $1 \\times 1 \\times 1$ cubes. How many small cubes have no painted face?`)
      : l(`Sirti bo‘yalgan $${n} \\times ${n} \\times ${n}$ kub $1 \\times 1 \\times 1$ kubchalarga kesildi. Nechta kubchaning roppa-rosa ${p.uz} yog‘i bo‘yalgan?`, `Окрашенный снаружи куб $${n} \\times ${n} \\times ${n}$ распилили на кубики $1 \\times 1 \\times 1$. У скольких кубиков окрашен${kind === 2 ? 'а' : 'ы'} ровно ${p.ru} ${kind === 2 ? 'грань' : 'грани'}?`, `A painted $${n} \\times ${n} \\times ${n}$ cube is cut into $1 \\times 1 \\times 1$ cubes. How many small cubes have exactly ${p.en} painted face${kind === 2 ? '' : 's'}?`),
    sol: kind === 0
      ? l('Bular burchakdagi kubchalar: $8$ ta.', 'Это угловые кубики: их $8$.', 'These are the corner cubes: there are $8$.')
      : kind === 1
        ? l(`Bular qirralardagi kubchalar: $12 \\cdot (${n} - 2) = ${p.v}$.`, `Это кубики на рёбрах: $12 \\cdot (${n} - 2) = ${p.v}$.`, `These lie along the edges: $12 \\cdot (${n} - 2) = ${p.v}$.`)
        : kind === 2
          ? l(`Bular yoqlarning ichidagi kubchalar: $6 \\cdot ${n - 2} \\cdot ${n - 2} = ${p.v}$.`, `Это кубики внутри граней: $6 \\cdot ${n - 2} \\cdot ${n - 2} = ${p.v}$.`, `These lie inside the faces: $6 \\cdot ${n - 2} \\cdot ${n - 2} = ${p.v}$.`)
          : l(`Bular ichki kub: $${n - 2} \\cdot ${n - 2} \\cdot ${n - 2} = ${p.v}$.`, `Это внутренний куб: $${n - 2} \\cdot ${n - 2} \\cdot ${n - 2} = ${p.v}$.`, `They form the inner cube: $${n - 2} \\cdot ${n - 2} \\cdot ${n - 2} = ${p.v}$.`)
  })
}
export const circleSize: Maker = (r) => {
  const R = r.int(2, 12)
  const areaOf = r.bool()
  const right = areaOf ? `${R * R}\\pi` : `${2 * R}\\pi`
  const byD = r.bool()
  return texAsk({
    d: 3, right, wrong: [areaOf ? `${2 * R}\\pi` : `${R * R}\\pi`, `${R}\\pi`, areaOf ? `${4 * R * R}\\pi` : `${4 * R}\\pi`, `${R * R + R}\\pi`, `${R + 1}\\pi`].filter(v => v !== right),
    stem: areaOf ? l(`${byD ? `Diametri $${2 * R}$` : `Radiusi $${R}$`} sm bo‘lgan doira yuzini (sm²) toping.`, `Найдите площадь круга (в см²) ${byD ? `диаметром $${2 * R}$` : `радиусом $${R}$`} см.`, `Find the area, in cm², of a circle with ${byD ? `diameter $${2 * R}$` : `radius $${R}$`} cm.`) : l(`${byD ? `Diametri $${2 * R}$` : `Radiusi $${R}$`} sm bo‘lgan aylana uzunligini (sm) toping.`, `Найдите длину окружности (в см) ${byD ? `диаметром $${2 * R}$` : `радиусом $${R}$`} см.`, `Find the circumference, in cm, of a circle with ${byD ? `diameter $${2 * R}$` : `radius $${R}$`} cm.`),
    figure: svg(200, 200, circle(100, 100, 82, { fill: C.yellow, stroke: C.yellowLine, sw: 3 }) + (byD ? line(18, 100, 182, 100, { stroke: C.coralLine, sw: 2.5 }) + text(100, 84, 2 * R, { weight: 700 }) : line(100, 100, 182, 100, { stroke: C.coralLine, sw: 2.5 }) + text(141, 84, R, { weight: 700 })) + circle(100, 100, 3.5, { fill: C.ink, stroke: C.ink }), 'circle'),
    sol: same(areaOf ? `$S = \\pi r^2 = ${R}^2\\pi = ${right}$` : `$C = 2\\pi r = 2 \\cdot ${R}\\pi = ${right}$`)
  })
}
export const shaded: Maker = (r) => {
  const R = r.int(2, 8)
  const inside = r.bool()
  const side = 2 * R
  const right = inside ? `${side * side} - ${R * R}\\pi` : `${R * R}\\pi - ${2 * R * R}`
  return texAsk({
    d: 4, right, wrong: inside ? [`${side * side} - ${2 * R}\\pi`, `${R * R}\\pi`, `${side * side} - ${side * side}\\pi`, `${R * R} - ${R * R}\\pi`] : [`${R * R}\\pi - ${side * side}`, `${2 * R}\\pi - ${2 * R * R}`, `${R * R}\\pi - ${R * R}`, `${2 * R * R}`],
    stem: inside ? l(`Tomoni $${side}$ sm bo‘lgan kvadratga doira ichki chizilgan. Bo‘yalgan qism yuzini (sm²) toping.`, `В квадрат со стороной $${side}$ см вписан круг. Найдите площадь закрашенной части (в см²).`, `A circle fits exactly inside a square with side $${side}$ cm. Find the shaded area in cm².`) : l(`Radiusi $${R}$ sm bo‘lgan doiraga kvadrat ichki chizilgan. Bo‘yalgan qism yuzini (sm²) toping.`, `В круг радиусом $${R}$ см вписан квадрат. Найдите площадь закрашенной части (в см²).`, `A square is drawn inside a circle of radius $${R}$ cm with its corners on the circle. Find the shaded area in cm².`),
    figure: inside ? svg(200, 200, rect(16, 16, 168, 168, { fill: '#fcd34d', stroke: C.yellowLine, sw: 3 }) + circle(100, 100, 84, { fill: 'white', stroke: C.yellowLine, sw: 3 }), 'shaded') : svg(200, 200, circle(100, 100, 84, { fill: '#fcd34d', stroke: C.yellowLine, sw: 3 }) + poly([[100, 16], [184, 100], [100, 184], [16, 100]], { fill: 'white', stroke: C.yellowLine, sw: 3 }), 'shaded'),
    sol: inside
      ? l(`Kvadrat $${side}^2 = ${side * side}$, doira $${R}^2\\pi = ${R * R}\\pi$. Ayirma: $${right}$.`, `Квадрат $${side}^2 = ${side * side}$, круг $${R}^2\\pi = ${R * R}\\pi$. Разность: $${right}$.`, `The square is $${side}^2 = ${side * side}$ and the circle $${R}^2\\pi = ${R * R}\\pi$. The difference is $${right}$.`)
      : l(`Doira $${R * R}\\pi$. Kvadrat diagonali $${side}$, yuzi $\\frac{${side}^2}{2} = ${2 * R * R}$. Ayirma: $${right}$.`, `Круг $${R * R}\\pi$. Диагональ квадрата $${side}$, площадь $\\frac{${side}^2}{2} = ${2 * R * R}$. Разность: $${right}$.`, `The circle is $${R * R}\\pi$. The square’s diagonal is $${side}$, so its area is $\\frac{${side}^2}{2} = ${2 * R * R}$. The difference is $${right}$.`)
  })
}
export const mapScale: Maker = (r) => {
  const k = r.pick([1, 2, 5, 10, 20])
  const cm = r.int(3, 14)
  const ans = cm * k
  const digits = `${k}00000`.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,')
  return numAsk(r, {
    ans, d: 3, unit: l('km', 'км', 'km'), wrong: [ans * 10, cm + k, ans / 10, ans * 100].filter(Number.isInteger),
    stem: l(`Xaritaning masshtabi $1 : ${digits}$. Xaritada ikki shahar orasi $${cm}$ sm. Haqiqatda ular orasi necha kilometr?`, `Масштаб карты $1 : ${digits}$. На карте между городами $${cm}$ см. Сколько километров между ними на самом деле?`, `A map has the scale $1 : ${digits}$. Two towns are $${cm}$ cm apart on it. How many kilometres apart are they really?`),
    sol: l(`$1$ sm haqiqatda $${digits}$ sm $= ${k}$ km. $${cm} \\cdot ${k} = ${ans}$.`, `$1$ см — это $${digits}$ см $= ${k}$ км. $${cm} \\cdot ${k} = ${ans}$.`, `$1$ cm stands for $${digits}$ cm $= ${k}$ km. $${cm} \\cdot ${k} = ${ans}$.`)
  })
}

export const pythagoras: Maker = (r) => {
  const [x, y, z] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as [number, number, number][])
  const k = z < 6 ? r.int(1, 6) : z < 14 ? r.int(1, 3) : 1
  const [a, b, c] = [x * k, y * k, z * k]
  const hyp = r.bool()
  const s = 180 / b
  const w = 180
  const h = Math.max(a * s, 50)
  const [A, B, D]: [P, P, P] = [[40, 30 + h], [40 + w, 30 + h], [40, 30]]
  return numAsk(r, {
    ans: hyp ? c : b, d: 3, wrong: hyp ? [a + b, c + 1, c - 1, b + 1] : [c - a, c + a, b + 1, b - 1], stem: l('To‘g‘ri burchakli uchburchakda $x$ tomonni toping.', 'Найдите сторону $x$ прямоугольного треугольника.', 'Find the side $x$ of the right-angled triangle.'),
    figure: svg(280, h + 70, poly([A, B, D], { fill: C.green, stroke: C.greenLine, sw: 3 }) + square(A, B, D, 14) + text(22, 30 + h / 2, a, { weight: 700 }) + text(40 + w / 2, h + 50, hyp ? b : 'x', { weight: 700, fill: hyp ? C.ink : C.coralLine }) + text(40 + w / 2 + 16, 30 + h / 2 - 14, hyp ? 'x' : c, { weight: 700, fill: hyp ? C.coralLine : C.ink }), 'triangle'),
    sol: same(hyp ? `$x^2 = ${a}^2 + ${b}^2 = ${c * c}$, $x = ${c}$` : `$x^2 = ${c}^2 - ${a}^2 = ${b * b}$, $x = ${b}$`)
  })
}
export const triangleArea: Maker = (r) => {
  const kind = r.int(0, 2)
  if (kind === 2) {
    const [a, b, h] = [r.int(3, 9), r.int(10, 18), r.int(2, 6) * 2]
    const ans = ((a + b) * h) / 2
    return numAsk(r, {
      ans, d: 3, unit: CM2, wrong: [(a + b) * h, a * b, (b * h) / 2, a + b + h], stem: l(`Trapetsiyaning asoslari $${a}$ sm va $${b}$ sm, balandligi $${h}$ sm. Yuzini toping.`, `Основания трапеции $${a}$ см и $${b}$ см, высота $${h}$ см. Найдите площадь.`, `A trapezium has parallel sides $${a}$ cm and $${b}$ cm and height $${h}$ cm. Find its area.`),
      sol: same(`$S = \\frac{${a} + ${b}}{2} \\cdot ${h} = ${ans}$`)
    })
  }
  const [a, h] = [r.int(4, 16), r.int(2, 8) * 2]
  const s = (a * h) / 2
  const back = kind === 1
  const px = 60 + r.int(3, 14) * 10
  return numAsk(r, {
    ans: back ? h : s, d: back ? 3 : 2, unit: back ? CM : CM2, wrong: back ? [Math.round(s / a), s - a, h + 2, h - 1] : [a * h, a + h, s + a], stem: back ? l(`Uchburchakning yuzi $${s}$ sm², asosi $${a}$ sm. Shu asosga tushirilgan balandlikni toping.`, `Площадь треугольника $${s}$ см², основание $${a}$ см. Найдите высоту, проведённую к этому основанию.`, `A triangle has area $${s}$ cm² and base $${a}$ cm. Find the height to that base.`) : l('Uchburchakning yuzini toping.', 'Найдите площадь треугольника.', 'Find the area of the triangle.'),
    figure: back ? undefined : perLang(lg => svg(280, 200, poly([[40, 160], [240, 160], [px, 30]], { fill: C.coral, stroke: C.coralLine, sw: 3 }) + line(px, 30, px, 160, { dash: '6 5' }) + square([px, 160], [240, 160], [px, 30]) + text(140, 182, `${a} ${CM[lg]}`, { weight: 600 }) + text(px + 8, 112, `${h} ${CM[lg]}`, { weight: 600, anchor: 'start' }), 'triangle')),
    sol: same(back ? `$h = 2 \\cdot ${s} : ${a} = ${h}$` : `$S = \\frac{${a} \\cdot ${h}}{2} = ${s}$`)
  })
}
export const similar: Maker = (r) => {
  const [a, b] = [r.int(3, 9), r.int(3, 9)]
  const k = r.pick([2, 3, 4, 1.5, 2.5])
  if (a === b || !Number.isInteger(a * k) || !Number.isInteger(b * k)) return similar(r)
  if (r.int(0, 2) === 0 && Number.isInteger(k)) {
    const s = r.int(3, 12)
    return numAsk(r, {
      ans: s * k * k, d: 4, unit: CM2, wrong: [s * k, s + k, s * k * 2], stem: l(`Ikki o‘xshash uchburchakning mos tomonlari nisbati $1 : ${k}$. Kichigining yuzi $${s}$ sm². Kattasining yuzini toping.`, `Соответственные стороны двух подобных треугольников относятся как $1 : ${k}$. Площадь меньшего $${s}$ см². Найдите площадь большего.`, `The sides of two similar triangles are in the ratio $1 : ${k}$. The smaller has area $${s}$ cm². Find the area of the larger.`),
      sol: l(`Yuzlar nisbati tomonlar nisbatining kvadratiga teng: $${s} \\cdot ${k}^2 = ${s * k * k}$.`, `Площади относятся как квадраты сторон: $${s} \\cdot ${k}^2 = ${s * k * k}$.`, `Areas scale with the square of the sides: $${s} \\cdot ${k}^2 = ${s * k * k}$.`)
    })
  }
  const tri = (x: number, z: number, p: string, q: string, red: boolean) => poly([[x, 150], [x + z, 150], [x, 150 - z * 0.75]], { fill: C.violet, stroke: C.violetLine, sw: 3 }) + text(x + z / 2, 170, p, { weight: 700 }) + text(x - 14, 150 - z * 0.36, q, { weight: 700, fill: red ? C.coralLine : C.ink })
  return numAsk(r, {
    ans: b * k, d: 3, wrong: [b + a * k - a, b * k + 1, a * k, b * k - 1], stem: l('Uchburchaklar o‘xshash. $x$ ni toping.', 'Треугольники подобны. Найдите $x$.', 'The triangles are similar. Find $x$.'),
    figure: svg(330, 186, tri(34, 86, String(a), String(b), false) + tri(172, 140, String(a * k), 'x', true), 'similar triangles'),
    sol: perLang(lg => `$${a * k} : ${a} = ${dec(k, lg)}$, $x = ${b} \\cdot ${dec(k, lg)} = ${b * k}$`)
  })
}
export const inscribed: Maker = (r) => {
  const a = r.int(4, 16) * 5
  const kind = r.int(0, 2)
  const [cx, cy, R] = [120, 120, 96]
  const pt = (d: number) => at(cx, cy, d, R)
  const dot = (p: P, s: string, dx: number, dy: number) => circle(p[0], p[1], 3.5, { fill: C.ink, stroke: C.ink }) + text(p[0] + dx, p[1] + dy, s, { size: 15, weight: 700 })
  if (kind === 2) {
    const p = pt(180 - 2 * a > 0 ? 180 - 2 * a : 60)
    const left = pt(180)
    const right = pt(0)
    // The angle at the left end of the diameter is half the arc from p to the right end.
    const b = Math.round((Math.atan2(cy - p[1], p[0] - left[0]) * 180) / Math.PI)
    return degAsk(r, {
      ans: 90 - b, d: 3, wrong: [180 - b, b, 90, 180 - 2 * b], stem: l(`$AB$ — aylana diametri, $\\angle CAB = ${deg(b)}$. $\\angle CBA$ ni toping.`, `$AB$ — диаметр окружности, $\\angle CAB = ${deg(b)}$. Найдите $\\angle CBA$.`, `$AB$ is a diameter of the circle and $\\angle CAB = ${deg(b)}$. Find $\\angle CBA$.`),
      figure: svg(240, 240, circle(cx, cy, R, { stroke: C.blueLine, sw: 3 }) + poly([left, right, p], { fill: C.blue, stroke: C.ink, sw: 2.5 }) + dot(left, 'A', -14, 0) + dot(right, 'B', 14, 0) + dot(p, 'C', p[0] > cx ? 12 : -12, -12), 'circle'),
      sol: l(`Diametrga tiralgan burchak $90^\\circ$: $\\angle C = 90^\\circ$. $90 - ${b} = ${90 - b}$.`, `Угол, опирающийся на диаметр, прямой: $\\angle C = 90^\\circ$. $90 - ${b} = ${90 - b}$.`, `An angle standing on a diameter is $90^\\circ$, so $\\angle C = 90^\\circ$. $90 - ${b} = ${90 - b}$.`)
    })
  }
  const [A, B, D] = [pt(270 - a), pt(270 + a), pt(90 + r.int(-3, 3) * 8)]
  const centre = kind === 0
  return degAsk(r, {
    ans: centre ? a : 2 * a, d: 3, wrong: centre ? [2 * a, 180 - 2 * a, 90 - a, a + 10] : [a, 180 - a, a / 2, 2 * a + 10].filter(Number.isInteger),
    stem: centre ? l(`$O$ — aylana markazi, $\\angle AOB = ${deg(2 * a)}$. $\\angle ACB$ ni toping.`, `$O$ — центр окружности, $\\angle AOB = ${deg(2 * a)}$. Найдите $\\angle ACB$.`, `$O$ is the centre of the circle and $\\angle AOB = ${deg(2 * a)}$. Find $\\angle ACB$.`) : l(`$O$ — aylana markazi, $\\angle ACB = ${deg(a)}$. $\\angle AOB$ ni toping.`, `$O$ — центр окружности, $\\angle ACB = ${deg(a)}$. Найдите $\\angle AOB$.`, `$O$ is the centre of the circle and $\\angle ACB = ${deg(a)}$. Find $\\angle AOB$.`),
    figure: svg(240, 250, circle(cx, cy, R, { stroke: C.blueLine, sw: 3 }) + poly([A, D, B], { closed: false, sw: 2.5, stroke: C.ink }) + poly([A, [cx, cy], B], { closed: false, sw: 2.5, stroke: C.coralLine }) + dot(A, 'A', A[0] < cx ? -13 : 13, 10) + dot(B, 'B', 13, 10) + dot(D, 'C', 0, -14) + dot([cx, cy], 'O', 0, -13), 'circle'),
    sol: l(`Ichki chizilgan burchak markaziy burchakning yarmiga teng: $${2 * a} : 2 = ${a}$.`, `Вписанный угол равен половине центрального: $${2 * a} : 2 = ${a}$.`, `An angle on the circle is half the angle at the centre: $${2 * a} : 2 = ${a}$.`)
  })
}
export const coordinates: Maker = (r) => {
  const [x, y] = [r.int(-6, 6), r.int(-6, 6)]
  if (r.bool()) {
    const [dx, dy, d] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]] as [number, number, number][])
    const [u, v] = [x + dx, y - dy]
    return numAsk(r, {
      ans: d, d: 3, wrong: [dx + dy, d + 1, d - 1, d * d], stem: l(`$A(${x};\\ ${y})$ va $B(${u};\\ ${v})$ nuqtalar orasidagi masofani toping.`, `Найдите расстояние между точками $A(${x};\\ ${y})$ и $B(${u};\\ ${v})$.`, `Find the distance between $A(${x};\\ ${y})$ and $B(${u};\\ ${v})$.`),
      sol: same(`$AB = \\sqrt{${dx}^2 + ${dy}^2} = \\sqrt{${d * d}} = ${d}$`)
    })
  }
  const [mx, my] = [r.int(-5, 6), r.int(-5, 6)]
  const [u, v] = [2 * mx - x, 2 * my - y]
  const p = (a: number, b: number) => `(${a};\\ ${b})`
  if (mx === x && my === y) return coordinates(r)
  return texAsk({
    d: 3, right: p(mx, my), wrong: [p(x + u, y + v), p(u - x, v - y), p(my, mx), p(mx + 1, my), p(mx, my - 1)].filter(q => q !== p(mx, my)), stem: l(`$A${p(x, y)}$ va $B${p(u, v)}$. $AB$ kesma o‘rtasining koordinatalarini toping.`, `$A${p(x, y)}$ и $B${p(u, v)}$. Найдите координаты середины отрезка $AB$.`, `$A${p(x, y)}$ and $B${p(u, v)}$. Find the midpoint of $AB$.`),
    sol: same(`$\\left(\\frac{${x} + ${u < 0 ? `(${u})` : u}}{2};\\ \\frac{${y} + ${v < 0 ? `(${v})` : v}}{2}\\right) = ${p(mx, my)}$`)
  })
}
