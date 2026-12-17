/**
 * Reward effects drawn on one full-screen canvas: XP sparks and coins that fly from where they
 * were earned into the bar or badge that counts them, a burst where they land, rising "+10 XP"
 * labels, and confetti. Targets mark themselves with data-xp-target or data-coin-target; while
 * tokens are in the air, `inflight` holds what has not landed yet, so counters can wait for it.
 * Everything is skipped when the device asks for reduced motion.
 */
type Kind = 'xp' | 'coin'
type Point = { x: number, y: number }
type From = Element | Point | null | undefined

interface Token { kind: Kind, from: Point, ctrl: Point, to: Element, start: number, dur: number, share: number, trail: Point[], landed: boolean }
interface Spark { x: number, y: number, vx: number, vy: number, life: number, max: number, color: string, r: number }
interface Label { x: number, y: number, text: string, color: string, start: number, dur: number, size: number }

const inflight = reactive<Record<Kind, number>>({ xp: 0, coin: 0 })
let canvas: HTMLCanvasElement | null = null
let g: CanvasRenderingContext2D | null = null
let frame = 0
let coinImg: HTMLImageElement | null = null
const tokens: Token[] = []
const sparks: Spark[] = []
const labels: Label[] = []

const GOLD = ['#ffd84d', '#f5b400', '#ffe9a3', '#ffffff']
const reduced = () => !import.meta.client || window.matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function pointOf(from: From): Point {
  if (!from) return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  if ('x' in from && !(from instanceof Element)) return from
  const r = (from as Element).getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
function centre(el: Element): Point {
  const r = el.getBoundingClientRect()
  // The XP bar is wide: aim at where its fill ends, not its middle.
  const fill = Number((el as HTMLElement).dataset.fill ?? NaN)
  return { x: Number.isFinite(fill) ? r.left + r.width * Math.min(1, Math.max(0.05, fill)) : r.left + r.width / 2, y: r.top + r.height / 2 }
}
/** The visible element that counts this kind of reward. */
function targetFor(kind: Kind): Element | null {
  const all = document.querySelectorAll(kind === 'xp' ? '[data-xp-target]' : '[data-coin-target]')
  for (const el of all) {
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) return el
  }
  return null
}

function ensureCanvas() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '90' })
  document.body.appendChild(canvas)
  g = canvas.getContext('2d')
  coinImg = new Image()
  coinImg.src = '/img/game/coin.webp'
  const size = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas!.width = window.innerWidth * dpr
    canvas!.height = window.innerHeight * dpr
    g!.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  size()
  window.addEventListener('resize', size)
}
function run() {
  if (!frame) frame = requestAnimationFrame(draw)
}

function burst(p: Point, colors: string[], n = 10, speed = 3) {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5
    const v = speed * (0.5 + Math.random())
    sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 0, max: 380 + Math.random() * 250, color: colors[i % colors.length]!, r: 1.5 + Math.random() * 2.5 })
  }
}

function bolt(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const s = r / 10
  c.beginPath()
  c.moveTo(x + 1.5 * s, y - 7 * s)
  c.lineTo(x - 4.5 * s, y + 1 * s)
  c.lineTo(x - 0.5 * s, y + 1 * s)
  c.lineTo(x - 1.5 * s, y + 7 * s)
  c.lineTo(x + 4.5 * s, y - 1 * s)
  c.lineTo(x + 0.5 * s, y - 1 * s)
  c.closePath()
  c.fill()
}
function drawToken(c: CanvasRenderingContext2D, k: Kind, p: Point, r: number) {
  if (k === 'coin' && coinImg?.complete) {
    c.drawImage(coinImg, p.x - r, p.y - r, r * 2, r * 2)
    return
  }
  const grad = c.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r)
  grad.addColorStop(0, '#fff3b0')
  grad.addColorStop(0.55, '#ffc531')
  grad.addColorStop(1, '#e09a00')
  c.fillStyle = grad
  c.beginPath()
  c.arc(p.x, p.y, r, 0, Math.PI * 2)
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = '#ffffff'
  c.stroke()
  c.fillStyle = '#ffffff'
  bolt(c, p.x, p.y, r)
}

let last = 0
function draw(now: number) {
  frame = 0
  if (!g || !canvas) return
  const dt = Math.min(48, last ? now - last : 16)
  last = now
  g.clearRect(0, 0, canvas.width, canvas.height)

  for (const tk of tokens) {
    const t = Math.min(1, Math.max(0, (now - tk.start) / tk.dur))
    if (t <= 0) continue
    const end = centre(tk.to)
    const e = ease(t)
    const u = 1 - e
    const p = { x: u * u * tk.from.x + 2 * u * e * tk.ctrl.x + e * e * end.x, y: u * u * tk.from.y + 2 * u * e * tk.ctrl.y + e * e * end.y }
    tk.trail.push(p)
    if (tk.trail.length > 9) tk.trail.shift()
    tk.trail.forEach((q, i) => {
      g!.globalAlpha = (i / tk.trail.length) * 0.45
      g!.fillStyle = tk.kind === 'xp' ? '#ffd84d' : '#ffcf40'
      g!.beginPath()
      g!.arc(q.x, q.y, 3 + i * 0.9, 0, Math.PI * 2)
      g!.fill()
    })
    g.globalAlpha = 1
    const r = 13 * (t < 0.15 ? 0.6 + (t / 0.15) * 0.6 : t > 0.85 ? 1.2 - ((t - 0.85) / 0.15) * 0.5 : 1.2)
    drawToken(g, tk.kind, p, r)
    if (t >= 1 && !tk.landed) {
      tk.landed = true
      inflight[tk.kind] = Math.max(0, inflight[tk.kind] - tk.share)
      burst(end, GOLD, 8, 2.6)
      tk.to.dispatchEvent(new CustomEvent('fx:land', { bubbles: true, detail: { kind: tk.kind, share: tk.share } }))
      useSfx().play('tick')
    }
  }
  for (let i = tokens.length - 1; i >= 0; i--) if (tokens[i]!.landed) tokens.splice(i, 1)

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]!
    s.life += dt
    if (s.life >= s.max) { sparks.splice(i, 1); continue }
    s.x += s.vx * (dt / 16)
    s.y += s.vy * (dt / 16)
    s.vy += 0.12 * (dt / 16)
    g.globalAlpha = 1 - s.life / s.max
    g.fillStyle = s.color
    g.beginPath()
    g.arc(s.x, s.y, s.r, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 1

  for (let i = labels.length - 1; i >= 0; i--) {
    const l = labels[i]!
    const t = (now - l.start) / l.dur
    if (t >= 1) { labels.splice(i, 1); continue }
    if (t < 0) continue
    const pop = t < 0.15 ? 0.6 + (t / 0.15) * 0.5 : t < 0.25 ? 1.1 - ((t - 0.15) / 0.1) * 0.1 : 1
    g.save()
    g.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1
    g.translate(l.x, l.y - 46 * ease(Math.min(1, t * 1.2)))
    g.scale(pop, pop)
    g.font = `900 ${l.size}px ui-rounded, system-ui, sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineWidth = 5
    g.strokeStyle = '#ffffff'
    g.strokeText(l.text, 0, 0)
    g.fillStyle = l.color
    g.fillText(l.text, 0, 0)
    g.restore()
  }

  if (tokens.length || sparks.length || labels.length) run()
  else last = 0
}

export function useRewardFx() {
  /** Count `amount` as on its way before the flight starts (so a counter that mounts now waits). */
  function reserve(kind: Kind, amount: number) {
    if (import.meta.client && amount > 0 && !reduced()) inflight[kind] += amount
  }
  /** Send `amount` from an element (or point) to the counter for this kind. */
  function fly(kind: Kind, from: From, amount: number, opts: { reserved?: boolean, label?: boolean } = {}) {
    if (!import.meta.client || amount <= 0) return
    const to = targetFor(kind)
    if (reduced() || !to) {
      if (opts.reserved) inflight[kind] = Math.max(0, inflight[kind] - amount)
      to?.dispatchEvent(new CustomEvent('fx:land', { bubbles: true, detail: { kind, share: amount } }))
      return
    }
    ensureCanvas()
    if (!opts.reserved) inflight[kind] += amount
    const start = pointOf(from)
    const n = Math.max(3, Math.min(12, Math.ceil(amount / (kind === 'xp' ? 4 : 5))))
    const now = performance.now()
    let left = amount
    for (let i = 0; i < n; i++) {
      const share = i === n - 1 ? left : Math.floor(amount / n)
      left -= share
      const jitter = { x: start.x + (Math.random() - 0.5) * 40, y: start.y + (Math.random() - 0.5) * 24 }
      const end = centre(to)
      const ctrl = { x: (jitter.x + end.x) / 2 + (Math.random() - 0.5) * 260, y: Math.min(jitter.y, end.y) - 80 - Math.random() * 140 }
      tokens.push({ kind, from: jitter, ctrl, to, start: now + i * 70, dur: 720 + Math.random() * 260, share, trail: [], landed: false })
    }
    if (opts.label !== false) labels.push({ x: start.x, y: start.y - 10, text: kind === 'xp' ? `+${amount} XP` : `+${amount}`, color: '#f5a000', start: now, dur: 1000, size: 26 })
    burst(start, GOLD, 12, 3.2)
    run()
  }
  /** A rising word or number, such as "Combo ×3". */
  function float(at: From, text: string, color = '#1e90ff', size = 28) {
    if (reduced()) return
    ensureCanvas()
    const p = pointOf(at)
    labels.push({ x: p.x, y: p.y, text, color, start: performance.now(), dur: 1100, size })
    run()
  }
  /** Confetti (canvas-confetti), from an element or across the screen. */
  async function confetti(from?: From) {
    if (reduced()) return
    if (!from) return celebrate()
    const p = pointOf(from)
    const { default: shoot } = await import('canvas-confetti')
    const origin = { x: p.x / window.innerWidth, y: p.y / window.innerHeight }
    const colors = ['#1e90ff', '#ffc531', '#22b357', '#ff7a1a', '#ffffff']
    shoot({ particleCount: 70, spread: 80, startVelocity: 32, angle: 270, origin, colors, gravity: 0.9, ticks: 160, disableForReducedMotion: true })
    setTimeout(() => shoot({ particleCount: 40, spread: 120, startVelocity: 22, origin, colors, scalar: 0.8 }), 140)
  }
  return {
    inflight: readonly(inflight),
    reserve,
    flyXp: (from: From, amount: number, opts?: { reserved?: boolean, label?: boolean }) => fly('xp', from, amount, opts),
    flyCoins: (from: From, amount: number, opts?: { reserved?: boolean, label?: boolean }) => fly('coin', from, amount, opts),
    float,
    confetti
  }
}
