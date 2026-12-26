<script setup lang="ts">
/**
 * The row of story circles on the home page. A coloured ring means something new; the ring turns
 * grey once every slide is seen, and those stories move to the end. Tapping opens the viewer.
 */
const emit = defineEmits<{ /** Whether there is a row at all. */ shown: [boolean] }>()
const { locale } = useI18n()
const { data } = await useFetch<{ stories: StoryView[], seen: number[] }>('/api/stories', { query: { lang: locale }, key: 'stories' })
const KEY = 'stories-seen'
const seen = ref(new Set<number>())
onMounted(() => {
  const local = JSON.parse(localStorage.getItem(KEY) || '[]') as number[]
  seen.value = new Set([...(data.value?.seen ?? []), ...local])
})
watch(() => data.value?.seen, (s) => { if (s) seen.value = new Set([...seen.value, ...s]) })

// The order is fixed when the row first shows, so circles do not jump while watching.
const order = ref<number[]>([])
const stories = computed(() => {
  const list = data.value?.stories ?? []
  if (!order.value.length) return seenLast(list, seen.value)
  return order.value.map(id => list.find(s => s.id === id)).filter((s): s is StoryView => !!s)
})
watch(() => stories.value.length > 0, on => emit('shown', on), { immediate: true })
const isDone = (s: StoryView) => s.slides.every(sl => seen.value.has(sl.id))

const open = ref<number | null>(null)
function show(i: number) {
  order.value = stories.value.map(s => s.id)
  open.value = i
}
function markSeen(id: number) {
  if (seen.value.has(id)) return
  seen.value = new Set([...seen.value, id])
  localStorage.setItem(KEY, JSON.stringify([...seen.value].slice(-500)))
  $fetch('/api/stories/seen', { method: 'POST', body: { slideId: id } }).catch(() => {})
}
function close() {
  open.value = null
  order.value = []
}
</script>

<template>
  <div
    v-if="stories.length"
    class="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    data-testid="stories"
  >
    <ul class="flex gap-3 sm:gap-4">
      <li
        v-for="(s, i) in stories"
        :key="s.id"
        class="w-[4.25rem] shrink-0"
      >
        <button
          type="button"
          class="group flex w-full flex-col items-center gap-1.5 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
          :aria-label="s.title"
          :data-testid="`story-${s.id}`"
          :data-seen="isDone(s) ? '1' : '0'"
          @click="show(i)"
        >
          <span
            class="grid size-16 place-items-center rounded-full p-[3px] transition-transform group-active:scale-95"
            :class="isDone(s) ? 'bg-accented' : 'story-ring'"
          >
            <span class="grid size-full place-items-center rounded-full bg-default p-[2px]">
              <img
                :src="s.coverUrl"
                alt=""
                class="size-full rounded-full object-cover"
                loading="lazy"
              >
            </span>
          </span>
          <span
            class="w-full truncate text-center text-xs font-semibold"
            :class="isDone(s) ? 'text-muted' : 'text-highlighted'"
          >{{ s.title }}</span>
        </button>
      </li>
    </ul>
    <StoryViewer
      v-if="open !== null"
      :stories="stories"
      :start="open"
      @seen="markSeen"
      @close="close"
    />
  </div>
</template>

<style scoped>
.story-ring {
  background: conic-gradient(from 210deg, #7c3aed, #a855f7, #ec4899, #f97316, #facc15, #ec4899, #7c3aed);
}
</style>
