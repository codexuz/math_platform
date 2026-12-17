/**
 * Small SVG builders for the question figures. Figures are drawn from the same numbers as the
 * question, so a picture can never disagree with its answer. Colours follow the app's pastel
 * set; text uses the page font. Pictures made with kie (public/img/prep/pic-*.webp) are placed
 * with <image> where a real object reads better than a shape.
 */
export const C = {
  ink: '#1f2937',
  line: '#475569',
  grid: '#cbd5e1',
  blue: '#dbeafe',
  blueLine: '#1e90ff',
  yellow: '#fef3c7',
  yellowLine: '#f59e0b',
  green: '#dcfce7',
  greenLine: '#16a34a',
  coral: '#fee2e2',
  coralLine: '#ef4444',
  violet: '#ede9fe',
  violetLine: '#7c3aed'
}

const esc = (s: string | number) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The outer <svg>: responsive, accessible (role img with a short label), no fixed size. */
export function svg(w: number, h: number, body: string, label = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" class="q-figure" style="max-width:${w}px" font-family="inherit">${body}</svg>`
}

export function text(x: number, y: number, s: string | number, o: { size?: number, anchor?: 'start' | 'middle' | 'end', weight?: number, fill?: string, italic?: boolean } = {}) {
  return `<text x="${x}" y="${y}" font-size="${o.size ?? 16}" text-anchor="${o.anchor ?? 'middle'}" dominant-baseline="middle" font-weight="${o.weight ?? 500}" fill="${o.fill ?? C.ink}"${o.italic ? ' font-style="italic"' : ''}>${esc(s)}</text>`
}

export function rect(x: number, y: number, w: number, h: number, o: { fill?: string, stroke?: string, r?: number, sw?: number } = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 0}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}"/>`
}

export function line(x1: number, y1: number, x2: number, y2: number, o: { stroke?: string, sw?: number, dash?: string, arrow?: boolean } = {}) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.arrow ? ' marker-end="url(#arrow)"' : ''}/>`
}

export function circle(cx: number, cy: number, r: number, o: { fill?: string, stroke?: string, sw?: number } = {}) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}"/>`
}

export function poly(points: [number, number][], o: { fill?: string, stroke?: string, sw?: number, closed?: boolean } = {}) {
  const pts = points.map(p => p.join(',')).join(' ')
  return o.closed === false
    ? `<polyline points="${pts}" fill="none" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round"/>`
    : `<polygon points="${pts}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round"/>`
}

export function image(href: string, x: number, y: number, w: number, h: number) {
  return `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`
}

/** An arrow head for lines drawn with `arrow: true`. */
export const ARROW_DEFS = `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${C.line}"/></marker></defs>`

/** A label in a rounded box (decision trees, signs). */
export function box(cx: number, cy: number, w: number, h: number, lines: string[], fill: string, stroke: string, size = 15) {
  const top = cy - ((lines.length - 1) * (size + 4)) / 2
  return rect(cx - w / 2, cy - h / 2, w, h, { fill, stroke, r: 8 })
    + lines.map((l, i) => text(cx, top + i * (size + 4), l, { size })).join('')
}
