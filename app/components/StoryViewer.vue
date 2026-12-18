<script setup lang="ts">
/**
 * Stories full screen, as on Instagram. A bar per slide fills while it plays, then the next slide
 * and the next story follow. Tap the right of the screen for the next slide and the left for the
 * one before; hold to pause; swipe down (or Esc) to close. Arrow keys and Space work too.
 *
 * Moving between stories turns a 3D cube: each story is a face, and the next one waits on the right
 * face. Swipe sideways to turn it by hand (it follows the finger and settles on release), or let
 * the last slide end, tap past it, or use the side buttons. Faces shade as they turn away. With
 * reduced motion the story changes at once.
 */
const props = defineProps<{ stories: StoryView[], start: number }>()
const emit = defineEmits<{ close: [], seen: [slideId: number] }>()
const { t } = useI18n()

const si = ref(props.start)
const ii = ref(0)
const progress = ref(0)
const paused = ref(false)
const held = ref(false)
// Pictures already in, by address: a face that turns to the front keeps its loaded picture.
const loadedUrls = reactive(new Set<string>())
const story = computed(() => props.stories[si.value])
const slide = computed(() => story.value?.slides[ii.value])
const loaded = computed(() => !!slide.value && loadedUrls.has(slide.value.imageUrl))

function preload(url?: string) {
  if (url && import.meta.client) new Image().src = url
}
watch(slide, (s) => {
  progress.value = 0
  if (s) emit('seen', s.id)
  // Fetch the next pictures early: the next slide, and the first slides of the stories either
  // side, which the cube shows as it turns.
  preload(story.value?.slides[ii.value + 1]?.imageUrl)
  preload(props.stories[si.value + 1]?.slides[0]?.imageUrl)
  preload(props.stories[si.value - 1]?.slides[0]?.imageUrl)
}, { immediate: true })

// The cube. `angle` is its turn in degrees: -90 shows the next story, 90 the one before.
const TURN_MS = 460
const angle = ref(0)
const animating = ref(false)
const turnMs = ref(TURN_MS)
const width = ref(0)
let pending = 0
let finishTimer: ReturnType<typeof setTimeout> | undefined
let reduced = false
const turning = computed(() => animating.value || angle.value !== 0)

const faces = computed(() => [-1, 0, 1].flatMap((pos) => {
  const s = props.stories[si.value + pos]
  if (!s || (pos !== 0 && !turning.value)) return []
  return [{ story: s, pos, slideIndex: pos === 0 ? ii.value : 0 }]
}))
const half = computed(() => width.value / 2)
const cubeStyle = computed(() => ({
  transform: `translateZ(${-half.value}px) rotateY(${angle.value}deg)`,
  transition: animating.value ? `transform ${turnMs.value}ms cubic-bezier(0.22, 0.61, 0.36, 1)` : 'none'
}))
const faceStyle = (pos: number) => ({ transform: `rotateY(${pos * 90}deg) translateZ(${half.value}px)` })
// Darker the further a face has turned from the front, as light falls off a real cube.
const shade = (pos: number) => Math.min(1, Math.abs(angle.value + pos * 90) / 90) * 0.6

/** Turn to the story `d` away (1 next, -1 before), from wherever the cube is now. */
function turn(d: number) {
  if (animating.value) return
  const n = si.value + d
  if (n >= props.stories.length) return emit('close')
  if (n < 0) return settle(0)
  if (reduced || !width.value) {
    si.value = n
    ii.value = 0
    angle.value = 0
    return
  }
  settle(d)
}
/** Animate the cube to face `d` (0 back to the front), then make that story the current one. */
function settle(d: number) {
  const target = -90 * d
  const left = Math.abs(target - angle.value)
  if (!left) return finish()
  pending = d
  turnMs.value = Math.max(200, Math.round(TURN_MS * left / 90))
  animating.value = true
  angle.value = target
  clearTimeout(finishTimer)
  finishTimer = setTimeout(finish, turnMs.value + 80)
}
function finish() {
  clearTimeout(finishTimer)
  if (pending) {
    si.value += pending
    ii.value = 0
  }
  pending = 0
  animating.value = false
  angle.value = 0
}
function onCubeEnd(e: TransitionEvent) {
  if (e.target === e.currentTarget && e.propertyName === 'transform' && animating.value) finish()
}

function next() {
  if (!story.value) return emit('close')
  if (ii.value < story.value.slides.length - 1) ii.value++
  else turn(1)
}
function prev() {
  if (ii.value > 0) ii.value--
  else if (si.value > 0) turn(-1)
  else progress.value = 0
}

// The clock: the bar fills over the slide's seconds, once its picture is in.
let raf = 0
let last = 0
function tick(now: number) {
  const dt = last ? now - last : 0
  last = now
  if (!paused.value && !held.value && !turning.value && !axis && loaded.value && slide.value) {
    progress.value += dt / (slide.value.durationSec * 1000)
    if (progress.value >= 1) next()
  }
  raf = requestAnimationFrame(tick)
}

// Tap, hold, swipe sideways (turn the cube) and swipe down (close).
let down: { x: number, y: number, lastX: number, lastT: number, vx: number } | null = null
let axis: 'x' | 'y' | null = null
let holdTimer: ReturnType<typeof setTimeout> | undefined
const drag = ref(0)
const frame = ref<HTMLElement>()
function onDown(e: PointerEvent) {
  if (animating.value || (e.pointerType === 'mouse' && e.button !== 0)) return
  down = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastT: e.timeStamp, vx: 0 }
  axis = null
  holdTimer = setTimeout(() => { held.value = true }, 180)
  frame.value?.setPointerCapture?.(e.pointerId)
}
function onMove(e: PointerEvent) {
  if (!down) return
  const dx = e.clientX - down.x
  const dy = e.clientY - down.y
  if (!axis) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
    axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    clearTimeout(holdTimer)
  }
  if (axis === 'y') {
    drag.value = Math.max(0, dy)
    return
  }
  const dt = e.timeStamp - down.lastT
  if (dt > 0) down.vx = (e.clientX - down.lastX) / dt
  down.lastX = e.clientX
  down.lastT = e.timeStamp
  const w = width.value || window.innerWidth
  let a = dx / w * 90
  // No story that way: the cube gives a little, then resists.
  const toward = a < 0 ? 1 : -1
  if (!props.stories[si.value + toward]) a = Math.sign(a) * Math.min(24, Math.abs(a) * 0.35)
  angle.value = Math.max(-90, Math.min(90, a))
}
function onUp(e: PointerEvent) {
  clearTimeout(holdTimer)
  const d = down
  const was = axis
  down = null
  axis = null
  const wasHeld = held.value
  held.value = false
  if (!d) return
  if (was === 'x') {
    const dir = angle.value < 0 ? 1 : -1
    const flick = Math.abs(d.vx) > 0.45 && Math.sign(-d.vx) === dir
    const has = !!props.stories[si.value + dir]
    if (has && (Math.abs(angle.value) > 28 || flick)) return settle(dir)
    // Past the last story: swiping on closes, as on Instagram.
    if (!has && dir === 1 && (e.clientX - d.x) < -(width.value || window.innerWidth) * 0.22) return emit('close')
    return settle(0)
  }
  if (was === 'y') {
    const dy = drag.value
    drag.value = 0
    if (dy > 90) emit('close')
    return
  }
  if (wasHeld) return
  const box = frame.value?.getBoundingClientRect()
  const x = box ? e.clientX - box.left : e.clientX
  const w = box?.width ?? window.innerWidth
  if (x < w / 3) prev()
  else next()
}
function onCancel() {
  clearTimeout(holdTimer)
  down = null
  held.value = false
  drag.value = 0
  if (axis === 'x' && !animating.value) settle(0)
  axis = null
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
  else if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === ' ') paused.value = !paused.value
  else return
  e.preventDefault()
}
function onVisibility() {
  if (document.hidden) paused.value = true
}

let restoreFocus: HTMLElement | null = null
let resize: ResizeObserver | undefined
onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  raf = requestAnimationFrame(tick)
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onVisibility)
  document.documentElement.style.overflow = 'hidden'
  restoreFocus = document.activeElement as HTMLElement | null
  if (frame.value) {
    width.value = frame.value.clientWidth
    resize = new ResizeObserver(() => { width.value = frame.value?.clientWidth ?? 0 })
    resize.observe(frame.value)
  }
  nextTick(() => frame.value?.querySelector<HTMLElement>('[data-testid="story-close"]')?.focus())
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(holdTimer)
  clearTimeout(finishTimer)
  resize?.disconnect()
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('visibilitychange', onVisibility)
  document.documentElement.style.overflow = ''
  restoreFocus?.focus?.()
})
const fill = (pos: number, i: number) => pos !== 0 ? 0 : i < ii.value ? 1 : i === ii.value ? Math.min(1, progress.value) : 0
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/95 select-none"
      role="dialog"
      aria-modal="true"
      :aria-label="story?.title"
      data-testid="story-viewer"
    >
      <UButton
        icon="i-lucide-chevron-left"
        color="neutral"
        variant="soft"
        size="xl"
        class="absolute start-[calc(50%-min(46vh,420px)*0.5625-4.5rem)] hidden rounded-full sm:flex"
        :aria-label="t('stories.prev')"
        :disabled="si === 0"
        @click="turn(-1)"
      />
      <!-- The stage: it holds the camera (perspective) and moves as one when swiped down. -->
      <div
        v-if="story && slide"
        ref="frame"
        class="relative h-full w-full touch-none transition-[transform,opacity] duration-200 [perspective:1100px] sm:aspect-[9/16] sm:h-[min(92vh,840px)] sm:w-auto"
        :style="drag ? { transform: `translateY(${drag}px) scale(${1 - Math.min(drag, 300) / 1500})`, opacity: 1 - Math.min(drag, 300) / 600, transition: 'none' } : undefined"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onCancel"
        @contextmenu.prevent
      >
        <div
          class="absolute inset-0 [transform-style:preserve-3d] will-change-transform"
          :style="cubeStyle"
          data-testid="story-cube"
          @transitionend="onCubeEnd"
        >
          <div
            v-for="f in faces"
            :key="f.story.id"
            class="absolute inset-0 overflow-hidden bg-black [backface-visibility:hidden] sm:rounded-2xl"
            :style="faceStyle(f.pos)"
            :inert="f.pos !== 0"
            :aria-hidden="f.pos !== 0 || undefined"
            :data-face="f.pos"
          >
            <Transition
              enter-from-class="opacity-0"
              enter-active-class="transition-opacity duration-150"
            >
              <StorySlide
                :key="f.story.slides[f.slideIndex]!.id"
                :slide="f.story.slides[f.slideIndex]!"
                @loaded="loadedUrls.add(f.story.slides[f.slideIndex]!.imageUrl)"
              />
            </Transition>

            <!-- Bars, the story's name and the buttons. -->
            <div class="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/55 to-transparent px-3 pb-8 pt-[calc(0.6rem+env(safe-area-inset-top))]">
              <div class="flex gap-1">
                <div
                  v-for="(s, i) in f.story.slides"
                  :key="s.id"
                  class="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35"
                >
                  <div
                    class="h-full rounded-full bg-white"
                    :style="{ width: `${fill(f.pos, i) * 100}%` }"
                  />
                </div>
              </div>
              <div class="mt-3 flex items-center gap-2.5">
                <img
                  :src="f.story.coverUrl"
                  alt=""
                  class="size-8 rounded-full object-cover ring-1 ring-white/40"
                >
                <span class="min-w-0 flex-1 truncate text-sm font-semibold text-white">{{ f.story.title }}</span>
                <button
                  type="button"
                  class="pointer-events-auto grid size-9 place-items-center rounded-full text-white hover:bg-white/15"
                  :aria-label="paused ? t('stories.play') : t('stories.pause')"
                  data-testid="story-pause"
                  @pointerdown.stop
                  @pointerup.stop
                  @click="paused = !paused"
                >
                  <UIcon
                    :name="paused ? 'i-lucide-play' : 'i-lucide-pause'"
                    class="size-5"
                  />
                </button>
                <UButton
                  icon="i-lucide-x"
                  color="neutral"
                  variant="link"
                  size="lg"
                  class="pointer-events-auto text-white hover:bg-white/15 hover:text-white"
                  :aria-label="t('stories.close')"
                  data-testid="story-close"
                  @pointerdown.stop
                  @pointerup.stop
                  @click="emit('close')"
                />
              </div>
            </div>

            <!-- Shade: the face darkens as it turns away. -->
            <div
              v-if="turning"
              class="pointer-events-none absolute inset-0 bg-black"
              :style="{ opacity: shade(f.pos) }"
            />
          </div>
        </div>
        <span
          class="sr-only"
          aria-live="polite"
        >{{ story.title }}: {{ ii + 1 }} / {{ story.slides.length }}. {{ slide.caption }}</span>
      </div>
      <UButton
        icon="i-lucide-chevron-right"
        color="neutral"
        variant="soft"
        size="xl"
        class="absolute end-[calc(50%-min(46vh,420px)*0.5625-4.5rem)] hidden rounded-full sm:flex"
        :aria-label="t('stories.next')"
        @click="turn(1)"
      />
    </div>
  </Teleport>
</template>
