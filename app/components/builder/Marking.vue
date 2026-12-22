<script setup lang="ts">
/** Written work learners sent: what waits to be checked, oldest first, and what was checked. */
import MarkingWindow from '~/components/builder/MarkingWindow.vue'

const props = defineProps<{ course?: number }>()
const emit = defineEmits<{ changed: [] }>()
interface Row { id: number, name: string, grade: number | null, at: string, late: boolean, percent: number | null, exercise: string, lesson: string, lessonId: number, course: string }
const status = ref<'waiting' | 'marked'>('waiting')
const { data, refresh, status: loading } = useFetch<{ waiting: number, rows: Row[] }>('/api/admin/marking', { query: { status, course: computed(() => props.course) }, lazy: true, server: false })
const window = useOverlay().create(MarkingWindow)
/** After one is checked the next one opens, until none waits. */
async function open(id: number) {
  const then = await window.open({ id }).result
  if (!then) return
  const next = then === 'next' && status.value === 'waiting' ? data.value?.rows.find(r => r.id !== id)?.id : undefined
  await refresh()
  emit('changed')
  if (next) await open(next)
}
</script>

<template>
  <div class="space-y-4">
    <UTabs
      v-model="status"
      :items="[{ label: 'To check', value: 'waiting' }, { label: 'Checked', value: 'marked' }]"
      :content="false"
      size="sm"
      class="w-fit"
    />
    <div
      v-if="!data"
      class="space-y-3"
    >
      <USkeleton
        v-for="n in 3"
        :key="n"
        class="h-16 rounded-xl"
      />
      <p
        v-if="loading === 'error'"
        class="text-error"
      >
        The list could not be loaded. Reload the page.
      </p>
    </div>
    <ul
      v-else-if="data.rows.length"
      class="divide-y divide-default overflow-hidden rounded-2xl border border-default bg-default"
      data-testid="marking"
    >
      <li
        v-for="r in data.rows"
        :key="r.id"
      >
        <button
          type="button"
          class="flex w-full items-center gap-4 px-4 py-3 text-start text-sm hover:bg-elevated/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          :data-testid="`marking-${r.id}`"
          @click="open(r.id)"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate font-medium text-highlighted">{{ r.name }}<span
              v-if="r.grade"
              class="ms-2 font-normal text-muted"
            >grade {{ r.grade }}</span></span>
            <span class="block truncate text-muted">{{ r.exercise }}, {{ r.lesson }} ({{ r.course }})</span>
          </span>
          <UBadge
            v-if="r.late"
            label="Late"
            color="warning"
            variant="subtle"
          />
          <span
            v-if="status === 'marked' && r.percent !== null"
            class="font-semibold text-highlighted tabular"
          >{{ r.percent }}%</span>
          <span class="shrink-0 text-muted max-sm:hidden">{{ shortTime(r.at) }}</span>
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4.5 shrink-0 text-muted"
          />
        </button>
      </li>
    </ul>
    <UEmpty
      v-else
      icon="i-lucide-clipboard-check"
      :title="status === 'waiting' ? 'Nothing waits to be checked' : 'Nothing checked yet'"
      description="Answers learners write in their own words come here."
      variant="naked"
      class="py-12"
    />
  </div>
</template>
