<script setup lang="ts">
/**
 * A progress bar drawn on canvas: the fill glides to its value with moving stripes, a shine and
 * sparks at its edge while it grows, and a short glow when it fills up (`full` fires once each
 * time it crosses the end). `tone` picks the colours: gold for XP, blue for progress, green.
 */
const props = withDefaults(defineProps<{ value: number, max: number, tone?: 'xp' | 'primary' | 'success', height?: number, label?: string }>(), { tone: 'primary', height: 12, label: undefined })
const emit = defineEmits<{ full: [] }>()
const el = ref<HTMLCanvasElement | null>(null)

const TONES = {
  xp: ['#ffd84d', '#f5b400', '#c98f00'],
  primary: ['#5cb0ff', '#1e90ff', '#0b6fd6'],
  success: ['#71efa4', '#0bc270', '#00884d']
} as const

let shown = 0
let shine = 0
let frame = 0
let last = 0
let glow = 0
let w = 0
let h = 0
const sparks: { x: number, y: number, vx: number, vy: number, life: number }[] = []
const target = () => Math.max(0, Math.min(1, props.max ? props.value / props.max : 0))
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function rounded(c: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, r: number) {
  const rr = Math.min(r, width / 2, height / 2)
  c.beginPath()
  c.roundRect(x, y, width, height, rr)
}
function paint(now: number) {
  frame = 0
  const cv = el.value
  const c = cv?.getContext('2d')
  if (!cv || !c || !w) return
  const dt = Math.min(48, last ? now - last : 16) / 1000
  last = now
  const goal = target()
  const before = shown
  shown += (goal - shown) * (1 - Math.exp(-dt * 5))
  if (Math.abs(goal - shown) < 0.001) shown = goal
  const growing = shown - before > 0.0004
  if (before < 1 && shown >= 0.999 && goal >= 1) {
    glow = 1
    emit('full')
  }
  glow = Math.max(0, glow - dt * 1.4)
  shine = (shine + dt * 40) % 24

  const dark = document.documentElement.classList.contains('dark')
  const [light, base, deep] = TONES[props.tone]
  c.clearRect(0, 0, w, h)
  const r = h / 2
  rounded(c, 0, 0, w, h, r)
  c.fillStyle = dark ? 'rgba(255,255,255,.12)' : '#e8edf3'
  c.fill()

  const fw = shown > 0 ? Math.max(h, w * shown) : 0
  if (fw > 0) {
    c.save()
    rounded(c, 0, 0, fw, h, r)
    c.clip()
    const grad = c.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, light)
    grad.addColorStop(0.6, base)
    grad.addColorStop(1, deep)
    c.fillStyle = grad
    c.fillRect(0, 0, fw, h)
    // Moving diagonal stripes.
    c.globalAlpha = 0.16
    c.fillStyle = '#ffffff'
    for (let x = -24 + shine; x < fw + h; x += 24) {
      c.beginPath()
      c.moveTo(x, h)
      c.lineTo(x + 10, h)
      c.lineTo(x + 10 + h, 0)
      c.lineTo(x + h, 0)
      c.fill()
    }
    // The shine along the top.
    c.globalAlpha = 0.45
    rounded(c, r * 0.6, h * 0.16, Math.max(0, fw - r * 1.2), h * 0.26, h * 0.13)
    c.fill()
    c.restore()
    if (glow > 0) {
      c.save()
      c.globalAlpha = glow * 0.6
      rounded(c, 0, 0, fw, h, r)
      c.fillStyle = '#ffffff'
      c.fill()
      c.restore()
    }
  }
  if (growing && fw > 0 && !reduced()) {
    for (let i = 0; i < 2; i++) sparks.push({ x: fw - 2, y: h / 2, vx: Math.random() * 40 + 10, vy: (Math.random() - 0.5) * 60, life: 0 })
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]!
    s.life += dt
    if (s.life > 0.45) { sparks.splice(i, 1); continue }
    s.x += s.vx * dt
    s.y += s.vy * dt
    c.globalAlpha = 1 - s.life / 0.45
    c.fillStyle = '#ffffff'
    c.beginPath()
    c.arc(s.x, s.y, 1.6, 0, Math.PI * 2)
    c.fill()
  }
  c.globalAlpha = 1
  cv.dataset.fill = String(shown)
  if (shown !== goal || sparks.length || glow > 0) frame = requestAnimationFrame(paint)
  else last = 0
}
function kick() {
  if (!frame) frame = requestAnimationFrame(paint)
}
let ro: ResizeObserver | null = null
onMounted(() => {
  shown = target()
  ro = new ResizeObserver(() => {
    const cv = el.value
    if (!cv) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    w = cv.clientWidth
    h = cv.clientHeight
    cv.width = w * dpr
    cv.height = h * dpr
    cv.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
    kick()
  })
  ro.observe(el.value!)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  if (frame) cancelAnimationFrame(frame)
})
watch(() => [props.value, props.max], () => {
  if (reduced()) shown = target()
  kick()
})
</script>

<template>
  <canvas
    ref="el"
    class="block w-full"
    :style="{ height: `${height}px` }"
    role="progressbar"
    :aria-valuenow="Math.round(value)"
    :aria-valuemin="0"
    :aria-valuemax="max"
    :aria-label="label"
  />
</template>
