<script setup lang="ts">
/**
 * One column of a wheel: what stands in the middle is chosen. It turns by scrolling, by dragging with a
 * mouse, by a click on a row, with the arrow keys or by typing the number. The first row is the
 * column's name, and while it stands in the middle nothing is chosen.
 */
const props = defineProps<{ name: string, items: { value: number, label: string }[], testid: string }>()
const model = defineModel<number | null>({ required: true })

const ROW = 44
const rows = computed(() => [{ value: null as number | null, label: props.name }, ...props.items])
const index = computed(() => Math.max(0, rows.value.findIndex(r => r.value === model.value)))
const el = useTemplateRef('el')
/** Where the wheel stands now, in rows; between two of them while it turns. */
const pos = ref(index.value)
/** Where it is going. */
let goal = index.value
let timer: ReturnType<typeof setTimeout> | undefined

function goTo(i: number, smooth = true) {
  goal = Math.min(Math.max(i, 0), rows.value.length - 1)
  const still = !smooth || matchMedia('(prefers-reduced-motion: reduce)').matches
  el.value?.scrollTo({ top: goal * ROW, behavior: still ? 'instant' : 'smooth' })
}
onMounted(() => goTo(index.value, false))
onBeforeUnmount(() => clearTimeout(timer))
// Set from outside, as a 31 that becomes 29 in February.
watch(index, (i) => {
  if (i !== goal) goTo(i)
}, { flush: 'post' })

function onScroll() {
  pos.value = el.value!.scrollTop / ROW
  clearTimeout(timer)
  timer = setTimeout(settle, 100)
}
/** Only a wheel that stands still has chosen: rows that merely pass by are not answers. */
function settle() {
  if (!el.value || drag) return
  el.value.style.scrollSnapType = ''
  goal = Math.min(Math.round(el.value.scrollTop / ROW), rows.value.length - 1)
  model.value = rows.value[goal]!.value
}

// ---------- Dragging with a mouse; a finger scrolls by itself ----------
let drag: { y: number, top: number, moved: boolean } | null = null
function down(e: PointerEvent) {
  if (e.pointerType === 'mouse' && e.button === 0) drag = { y: e.clientY, top: el.value!.scrollTop, moved: false }
}
function move(e: PointerEvent) {
  if (!drag) return
  if (!drag.moved && Math.abs(e.clientY - drag.y) > 4) {
    drag.moved = true
    el.value!.setPointerCapture(e.pointerId)
    el.value!.style.scrollSnapType = 'none'
  }
  if (drag.moved) el.value!.scrollTop = drag.top - (e.clientY - drag.y)
}
function up() {
  const moved = drag?.moved
  drag = null
  if (!moved) return
  goTo(Math.round(el.value!.scrollTop / ROW))
  clearTimeout(timer)
  timer = setTimeout(settle, 100)
}

// ---------- Keys ----------
const STEP: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5, Home: -999, End: 999 }
let typed = ''
let typedAt = 0
function onKey(e: KeyboardEvent) {
  if (STEP[e.key]) {
    e.preventDefault()
    goTo(goal + STEP[e.key]!)
  } else if (/^\d$/.test(e.key)) {
    typed = (e.timeStamp - typedAt < 1000 ? typed : '') + e.key
    typedAt = e.timeStamp
    const i = rows.value.findIndex(r => r.value === Number(typed))
    if (i > 0) goTo(i)
  }
}

/** Rows turn away from the middle, as on a drum. */
function look(i: number) {
  const d = i - pos.value
  const far = Math.min(Math.abs(d), 3)
  return { height: `${ROW}px`, opacity: 1 - far * 0.3, transform: `perspective(400px) rotateX(${Math.max(-3, Math.min(3, -d)) * 20}deg) scale(${1 - far * 0.05})` }
}
</script>

<template>
  <div
    ref="el"
    class="relative h-55 min-w-0 cursor-grab snap-y snap-mandatory select-none overflow-y-auto overscroll-contain rounded-xl outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
    role="spinbutton"
    tabindex="0"
    :aria-label="name"
    :aria-valuenow="model ?? undefined"
    :aria-valuetext="model === null ? '–' : rows[index]!.label"
    :data-testid="testid"
    @scroll.passive="onScroll"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="up"
    @keydown="onKey"
  >
    <div class="py-22">
      <div
        v-for="(r, i) in rows"
        :key="r.value ?? 'name'"
        class="flex snap-center items-center justify-center whitespace-nowrap text-xl"
        :class="r.value === null ? 'font-semibold text-muted' : Math.round(pos) === i ? 'font-extrabold text-primary' : 'font-semibold text-highlighted'"
        :style="look(i)"
        :data-testid="r.value === null ? undefined : `${testid}-${r.value}`"
        @click="goTo(i)"
      >
        {{ r.label }}
      </div>
    </div>
  </div>
</template>
