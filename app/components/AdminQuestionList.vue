<script setup lang="ts">
/**
 * A topic's exercises or test questions, in order: search the bank by text or number and add, or paste
 * a list of numbers ("12, 15, 18"). Unpublished questions are shown but skipped for students.
 */
import { watchDebounced } from '@vueuse/core'

const ids = defineModel<number[]>({ required: true })
const props = defineProps<{ questions: Record<number, QuestionBrief>, /** Appended to each question's edit link, e.g. `?lesson=3&slot=test`. */ linkQuery?: string }>()
const emit = defineEmits<{ found: [rows: QuestionBrief[]] }>()
const { fail } = useAdminToast()

const q = ref('')
const results = ref<QuestionBrief[]>([])
const searching = ref(false)
watchDebounced(q, async (v) => {
  const text = v.trim()
  // A list of numbers is added as it is; anything else is a search.
  if (!text || (/^[\d\s,#]+$/.test(text) && /[\s,]/.test(text))) {
    results.value = []
    return
  }
  searching.value = true
  try {
    const r = await $fetch<{ items: QuestionBrief[] }>('/api/admin/questions', { query: { q: text, pageSize: 8 } })
    results.value = r.items
    emit('found', r.items)
  } catch (e) {
    fail(e)
  } finally {
    searching.value = false
  }
}, { debounce: 300 })

const pasted = computed(() => {
  const text = q.value.trim()
  if (!/^[\d\s,#]+$/.test(text) || !/[\s,]/.test(text)) return []
  return [...new Set(text.split(/[\s,#]+/).map(Number).filter(n => Number.isInteger(n) && n > 0))]
})
async function addPasted() {
  const fresh = pasted.value.filter(n => !ids.value.includes(n))
  if (!fresh.length) return
  try {
    const r = await $fetch<{ items: QuestionBrief[] }>('/api/admin/questions', { query: { ids: fresh.join(','), pageSize: 100 } })
    emit('found', r.items)
    const known = new Set(r.items.map(x => x.id))
    const missing = fresh.filter(n => !known.has(n))
    ids.value = [...ids.value, ...fresh.filter(n => known.has(n))].slice(0, LESSON_PROBLEMS_MAX)
    if (missing.length) fail({ data: { statusMessage: `No question ${missing.map(n => `#${n}`).join(', ')}` } })
    q.value = ''
  } catch (e) {
    fail(e)
  }
}
function add(row: QuestionBrief) {
  if (!ids.value.includes(row.id) && ids.value.length < LESSON_PROBLEMS_MAX) ids.value = [...ids.value, row.id]
}
function move(i: number, d: number) {
  const list = [...ids.value]
  const j = i + d
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  ids.value = list
}
/** A stem on one line; pictures left out. */
const oneLine = (s: string | null | undefined) => (s ?? '…').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\s+/g, ' ')
</script>

<template>
  <div class="space-y-3">
    <ol
      v-if="ids.length"
      class="divide-y divide-default rounded-lg border border-default"
    >
      <li
        v-for="(id, i) in ids"
        :key="id"
        class="flex items-center gap-2 px-2 py-1.5 text-sm"
      >
        <span class="w-5 text-end text-xs text-muted tabular">{{ i + 1 }}</span>
        <NuxtLink
          :to="`/admin/questions/${id}${props.linkQuery ?? ''}`"
          class="shrink-0 font-mono text-xs text-primary hover:underline"
        >#{{ id }}</NuxtLink>
        <MathText
          :text="oneLine(questions[id]?.stem)"
          inline
          class="min-w-0 flex-1 truncate text-default"
        />
        <UBadge
          v-if="questions[id] && questions[id]?.status !== 'published'"
          :label="questions[id]?.status"
          color="warning"
          variant="subtle"
          size="sm"
        />
        <UButton
          icon="i-lucide-chevron-up"
          size="xs"
          color="neutral"
          variant="ghost"
          :disabled="i === 0"
          aria-label="Move up"
          @click="move(i, -1)"
        />
        <UButton
          icon="i-lucide-chevron-down"
          size="xs"
          color="neutral"
          variant="ghost"
          :disabled="i === ids.length - 1"
          aria-label="Move down"
          @click="move(i, 1)"
        />
        <UButton
          icon="i-lucide-x"
          size="xs"
          color="neutral"
          variant="ghost"
          aria-label="Remove"
          @click="ids = ids.filter(x => x !== id)"
        />
      </li>
    </ol>
    <div class="flex gap-2">
      <UInput
        v-model="q"
        icon="i-lucide-search"
        size="sm"
        :loading="searching"
        placeholder="Search the bank by text or #number, or paste numbers: 12, 15, 18"
        class="flex-1"
        data-testid="question-search"
        @keydown.enter.prevent="pasted.length ? addPasted() : results[0] && add(results[0])"
      />
      <UButton
        v-if="pasted.length"
        :label="`Add ${pasted.length}`"
        size="sm"
        data-testid="question-add-pasted"
        @click="addPasted"
      />
    </div>
    <div
      v-if="results.length"
      class="divide-y divide-default rounded-lg border border-default bg-elevated/40"
    >
      <button
        v-for="r in results"
        :key="r.id"
        type="button"
        class="flex w-full items-center gap-2 px-3 py-1.5 text-start text-sm hover:bg-elevated disabled:opacity-50"
        :disabled="ids.includes(r.id)"
        :data-testid="`question-result-${r.id}`"
        @click="add(r)"
      >
        <span class="font-mono text-xs text-muted">#{{ r.id }}</span>
        <MathText
          :text="oneLine(r.stem)"
          inline
          class="min-w-0 flex-1 truncate"
        />
        <UBadge
          v-if="r.status !== 'published'"
          :label="r.status"
          color="warning"
          variant="subtle"
          size="sm"
        />
        <UIcon
          :name="ids.includes(r.id) ? 'i-lucide-check' : 'i-lucide-plus'"
          class="size-4 text-primary"
        />
      </button>
    </div>
    <p class="text-xs text-muted">
      {{ ids.length }} / {{ LESSON_PROBLEMS_MAX }} questions, shown to students in this order.
    </p>
  </div>
</template>
