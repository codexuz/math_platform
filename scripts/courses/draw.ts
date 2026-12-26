/**
 * Small SVG builders for the drawings. Only plain shapes and text, no linked pictures, markers or
 * page styles, so the website and the phone app draw them alike.
 */
export const C = {
  ink: '#1f2937', line: '#475569', grid: '#cbd5e1',
  blue: '#dbeafe', blueLine: '#1e90ff',
  yellow: '#fef3c7', yellowLine: '#f59e0b',
  green: '#dcfce7', greenLine: '#16a34a',
  coral: '#fee2e2', coralLine: '#ef4444',
  violet: '#ede9fe', violetLine: '#7c3aed'
}
const esc = (s: string | number) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const n = (v: number) => Math.round(v * 10) / 10

export function svg(w: number, h: number, body: string, label = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}" role="img" aria-label="${esc(label)}" class="q-figure" style="max-width:${n(w)}px" font-family="sans-serif">${body}</svg>`
}
/** Text centred on (x, y). */
export function text(x: number, y: number, s: string | number, o: { size?: number, anchor?: 'start' | 'middle' | 'end', weight?: number, fill?: string, italic?: boolean } = {}) {
  const size = o.size ?? 16
  return `<text x="${n(x)}" y="${n(y + size * 0.35)}" font-size="${size}" text-anchor="${o.anchor ?? 'middle'}" font-weight="${o.weight ?? 500}" fill="${o.fill ?? C.ink}"${o.italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`
}
export function rect(x: number, y: number, w: number, h: number, o: { fill?: string, stroke?: string, r?: number, sw?: number } = {}) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.r ?? 0}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}"/>`
}
export function poly(points: [number, number][], o: { fill?: string, stroke?: string, sw?: number, closed?: boolean } = {}) {
  const pts = points.map(p => p.map(n).join(',')).join(' ')
  return `<${o.closed === false ? 'polyline' : 'polygon'} points="${pts}" fill="${o.closed === false ? 'none' : o.fill ?? 'none'}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round"/>`
}
export function line(x1: number, y1: number, x2: number, y2: number, o: { stroke?: string, sw?: number, dash?: string, arrow?: boolean } = {}) {
  const stroke = o.stroke ?? C.line
  const sw = o.sw ?? 2
  let head = ''
  if (o.arrow) {
    const a = Math.atan2(y2 - y1, x2 - x1)
    const k = 7 + sw * 2
    const at = (t: number): [number, number] => [x2 - Math.cos(a + t) * k, y2 - Math.sin(a + t) * k]
    head = poly([[x2, y2], at(0.42), at(-0.42)], { fill: stroke, stroke, sw: 1 })
  }
  return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>${head}`
}
export function circle(cx: number, cy: number, r: number, o: { fill?: string, stroke?: string, sw?: number } = {}) {
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}"/>`
}
export function path(d: string, o: { fill?: string, stroke?: string, sw?: number } = {}) {
  return `<path d="${d}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round" stroke-linecap="round"/>`
}
/** A slice of a pie, angles in turns from the top. */
export function slice(cx: number, cy: number, r: number, from: number, to: number, o: { fill?: string, stroke?: string, sw?: number } = {}) {
  const p = (t: number) => `${n(cx + Math.sin(t * 2 * Math.PI) * r)} ${n(cy - Math.cos(t * 2 * Math.PI) * r)}`
  return path(`M${cx} ${cy} L${p(from)} A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${p(to)} Z`, o)
}
export const apple = (x: number, y: number, s = 1) => circle(x, y + 2 * s, 14 * s, { fill: '#f87171', stroke: '#b91c1c', sw: 1.5 })
  + path(`M${n(x)} ${n(y - 11 * s)} L${n(x + 3 * s)} ${n(y - 18 * s)}`, { stroke: '#78350f', sw: 2 }) + path(`M${n(x + 3 * s)} ${n(y - 14 * s)} Q${n(x + 11 * s)} ${n(y - 20 * s)} ${n(x + 13 * s)} ${n(y - 12 * s)} Q${n(x + 7 * s)} ${n(y - 9 * s)} ${n(x + 3 * s)} ${n(y - 14 * s)} Z`, { fill: '#4ade80', stroke: C.greenLine, sw: 1 })
export const candy = (x: number, y: number) => poly([[x - 9, y], [x - 17, y - 7], [x - 17, y + 7]], { fill: '#f9a8d4', stroke: '#be185d', sw: 1.2 }) + poly([[x + 9, y], [x + 17, y - 7], [x + 17, y + 7]], { fill: '#f9a8d4', stroke: '#be185d', sw: 1.2 }) + circle(x, y, 10, { fill: '#ec4899', stroke: '#be185d', sw: 1.2 })
export const bird = (x: number, y: number) => path(`M${n(x - 20)} ${n(y + 4)} L${n(x - 32)} ${n(y - 2)} L${n(x - 30)} ${n(y + 10)} Z`, { fill: '#60a5fa', stroke: '#1d4ed8', sw: 1.2 })
  + `<ellipse cx="${n(x - 4)}" cy="${n(y + 4)}" rx="19" ry="13" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.2"/>` + circle(x + 13, y - 8, 10, { fill: '#93c5fd', stroke: '#1d4ed8', sw: 1.2 })
  + poly([[x + 22, y - 10], [x + 30, y - 6], [x + 22, y - 4]], { fill: '#fbbf24', stroke: '#b45309', sw: 1 }) + circle(x + 15, y - 10, 1.8, { fill: C.ink, stroke: C.ink, sw: 1 })
/** Lines of text in a rounded box. */
export function box(cx: number, cy: number, w: number, h: number, lines: string[], fill: string, stroke: string, size = 15) {
  const top = cy - ((lines.length - 1) * (size + 4)) / 2
  return rect(cx - w / 2, cy - h / 2, w, h, { fill, stroke, r: 8 }) + lines.map((s, i) => text(cx, top + i * (size + 4), s, { size })).join('')
}
/** A right angle's small square at p, towards a and b. */
export function square(p: [number, number], a: [number, number], b: [number, number], s = 12) {
  const u = (q: [number, number]): [number, number] => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d * s, (q[1] - p[1]) / d * s] }
  const [u1, u2] = [u(a), u(b)]
  return poly([[p[0] + u1[0], p[1] + u1[1]], [p[0] + u1[0] + u2[0], p[1] + u1[1] + u2[1]], [p[0] + u2[0], p[1] + u2[1]]], { closed: false, sw: 1.5 })
}
