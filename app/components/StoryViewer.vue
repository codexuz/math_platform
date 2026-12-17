<script setup lang="ts">
/**
 * Stories full screen, as on Instagram: a bar per slide fills while it plays, then the next slide
 * and the next story follow. Tap the right of the screen for the next slide and the left for the
 * one before; hold to pause; swipe down (or Esc) to close. Arrow keys and Space work too.
 */
const props = defineProps<{ stories: StoryView[], start: number }>()
const emit = defineEmits<{ close: [], seen: [slideId: number] }>()
const { t } = useI18n()

const si = ref(props.start)
const ii = ref(0)
const progress = ref(0)
const paused = ref(false)
const held = ref(false)
const loaded = ref(false)
const story = computed(() => props.stories[si.value])
const slide = computed(() => story.value?.slides[ii.value])

watch(slide, (s) => {
  progress.value = 0
  loaded.value = false
  if (s) emit('seen', s.id)
  // Fetch the next picture early, so the next slide shows at once.
  const nextSlide = story.value?.slides[ii.value + 1] ?? props.stories[si.value + 1]?.slides[0]
  if (nextSlide && import.meta.client) new Image().src = nextSlide.imageUrl
}, { immediate: true })

function next() {
  if (!story.value) return emit('close')
  if (ii.value < story.value.slides.length - 1) ii.value++
  else if (si.value < props.stories.length - 1) {
    si.value++
    ii.value = 0
  } else emit('close')
}
function prev() {
  if (ii.value > 0) ii.value--
  else if (si.value > 0) {
    si.value--
    ii.value = 0
  } else progress.value = 0
}
function jumpStory(d: number) {
  const n = si.value + d
  if (n < 0) return
  if (n >= props.stories.length) return emit('close')
  si.value = n
  ii.value = 0
}

// The clock: the bar fills over the slide's seconds, once its picture is in.
let raf = 0
let last = 0
function tick(now: number) {
  const dt = last ? now - last : 0
  last = now
  if (!paused.value && !held.value && loaded.value && slide.value) {
    progress.value += dt / (slide.value.durationSec * 1000)
    if (progress.value >= 1) next()
  }
  raf = requestAnimationFrame(tick)
}

// Tap, hold and swipe.
let down: { x: number, y: number, at: number } | null = null
let holdTimer: ReturnType<typeof setTimeout> | undefined
const drag = ref(0)
const frame = ref<HTMLElement>()
function onDown(e: PointerEvent) {
  down = { x: e.clientX, y: e.clientY, at: Date.now() }
  holdTimer = setTimeout(() => { held.value = true }, 180)
}
function onMove(e: PointerEvent) {
  if (down) drag.value = Math.max(0, e.clientY - down.y)
}
function onUp(e: PointerEvent) {
  clearTimeout(holdTimer)
  const d = down
  down = null
  const wasHeld = held.value
  held.value = false
  const dy = drag.value
  drag.value = 0
  if (!d) return
  if (dy > 90) return emit('close')
  if (wasHeld || Math.abs(e.clientX - d.x) > 30) return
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

const closeBtn = ref<{ $el: HTMLElement }>()
let restoreFocus: HTMLElement | null = null
onMounted(() => {
  raf = requestAnimationFrame(tick)
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onVisibility)
  document.documentElement.style.overflow = 'hidden'
  restoreFocus = document.activeElement as HTMLElement | null
  nextTick(() => closeBtn.value?.$el?.focus())
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(holdTimer)
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('visibilitychange', onVisibility)
  document.documentElement.style.overflow = ''
  restoreFocus?.focus?.()
})
const fill = (i: number) => i < ii.value ? 1 : i === ii.value ? Math.min(1, progress.value) : 0
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 select-none"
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
        @click="jumpStory(-1)"
      />
      <div
        v-if="story && slide"
        ref="frame"
        class="relative h-full w-full touch-none overflow-hidden bg-black transition-[transform,opacity] duration-200 sm:aspect-[9/16] sm:h-[min(92vh,840px)] sm:w-auto sm:rounded-2xl"
        :style="drag ? { transform: `translateY(${drag}px) scale(${1 - Math.min(drag, 300) / 1500})`, opacity: 1 - Math.min(drag, 300) / 600, transition: 'none' } : undefined"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onCancel"
        @pointerleave="onCancel"
        @contextmenu.prevent
      >
        <Transition
          mode="out-in"
          enter-from-class="opacity-0"
          enter-active-class="transition-opacity duration-150"
        >
          <StorySlide
            :key="slide.id"
            :slide="slide"
            @loaded="loaded = true"
          />
        </Transition>

        <!-- Bars, the story's name and the buttons. -->
        <div class="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/55 to-transparent px-3 pb-8 pt-[calc(0.6rem+env(safe-area-inset-top))]">
          <div class="flex gap-1">
            <div
              v-for="(s, i) in story.slides"
              :key="s.id"
              class="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35"
            >
              <div
                class="h-full rounded-full bg-white"
                :style="{ width: `${fill(i) * 100}%` }"
              />
            </div>
          </div>
          <div class="mt-3 flex items-center gap-2.5">
            <img
              :src="story.coverUrl"
              alt=""
              class="size-8 rounded-full object-cover ring-1 ring-white/40"
            >
            <span class="min-w-0 flex-1 truncate text-sm font-semibold text-white">{{ story.title }}</span>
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
              ref="closeBtn"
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
        @click="jumpStory(1)"
      />
    </div>
  </Teleport>
</template>
