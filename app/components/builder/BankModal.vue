<script setup lang="ts">
/** Adding questions that are written already: find them by their text, tick them, add. */
import { watchDebounced } from '@vueuse/core'

const props = defineProps<{ have: number[], room: number, add: (ids: number[]) => Promise<boolean> }>()
const emit = defineEmits<{ close: [] }>()
const attempt = useTry()
interface Row { id: number, stem: string | null, type: QuestionType, topic?: string }
const q = ref('')
const rows = ref<Row[]>([])
const total = ref(0)
const loading = ref(true)
let turn = 0
async function find() {
  const mine = ++turn
  loading.value = true
  const r = await attempt(() => $fetch<{ items: Row[], total: number }>('/api/admin/questions', { query: { q: q.value.trim() || undefined, pageSize: 30 } }))
  if (mine !== turn) return
  loading.value = false
  rows.value = r?.items ?? []
  total.value = r?.total ?? 0
}
onMounted(find)
watchDebounced(q, find, { debounce: 300 })
const picked = ref<number[]>([])
const flip = (id: number) => { picked.value = picked.value.includes(id) ? picked.value.filter(x => x !== id) : [...picked.value, id] }
const busy = ref(false)
async function done() {
  busy.value = true
  const kept = await props.add(picked.value)
  busy.value = false
  if (kept) emit('close')
}
</script>

<template>
  <UModal
    title="Questions from the bank"
    description="Every question written so far, in any course. An added question is shared: a change to it shows everywhere."
    :close="{ onClick: () => emit('close') }"
    :ui="{ content: 'sm:max-w-2xl', footer: 'justify-end' }"
  >
    <template #body>
      <UInput
        v-model="q"
        icon="i-lucide-search"
        :loading="loading"
        placeholder="Words from the question, or its number"
        aria-label="Search questions"
        autofocus
        class="w-full"
        data-testid="bank-search"
      />
      <ul class="mt-3 divide-y divide-default rounded-xl border border-default">
        <li
          v-for="r in rows"
          :key="r.id"
        >
          <label
            class="flex min-h-12 items-center gap-3 px-3 py-2 text-sm"
            :class="have.includes(r.id) ? 'opacity-60' : 'cursor-pointer hover:bg-elevated/50'"
          >
            <UCheckbox
              :model-value="have.includes(r.id) || picked.includes(r.id)"
              :disabled="have.includes(r.id) || (!picked.includes(r.id) && picked.length >= room)"
              :aria-label="`Add question ${r.id}`"
              :data-testid="`bank-${r.id}`"
              @update:model-value="flip(r.id)"
            />
            <MathText
              :text="oneLine(r.stem)"
              inline
              class="min-w-0 flex-1 truncate text-highlighted"
            />
            <span class="shrink-0 text-xs text-muted">{{ have.includes(r.id) ? 'Added already' : TYPE_LABELS[r.type] }}</span>
          </label>
        </li>
        <li
          v-if="!rows.length"
          class="px-4 py-6 text-center text-sm text-muted"
        >
          {{ loading ? 'Loading…' : 'No question matches.' }}
        </li>
      </ul>
      <p
        v-if="total > rows.length"
        class="mt-2 text-sm text-muted"
      >
        Showing {{ rows.length }} of {{ total }}. Search to find the others.
      </p>
    </template>
    <template #footer>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close')"
      />
      <UButton
        :label="picked.length ? `Add ${plural(picked.length, 'question')}` : 'Add'"
        :disabled="!picked.length"
        :loading="busy"
        data-testid="bank-add"
        @click="done"
      />
    </template>
  </UModal>
</template>
