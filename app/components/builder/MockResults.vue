<script setup lang="ts">
/** How learners did in a mock test: each one's best try, and the questions missed most. */
const props = defineProps<{ mockId: number }>()
const emit = defineEmits<{ open: [questionId: number] }>()
interface Results {
  learners: number
  percent: number | null
  rows: { userId: number, name: string, grade: number | null, tries: number, best: number, last: string, seconds: number }[]
  missed: { id: number, stem: string, answers: number, wrong: number }[]
}
const { data, status } = useFetch<Results>(() => `/api/admin/mocks/${props.mockId}/results`, { lazy: true, server: false })
const tone = (p: number) => (p >= 80 ? 'text-success' : p >= 50 ? 'text-orange-700 dark:text-orange-300' : 'text-error')
</script>

<template>
  <div
    v-if="!data"
    class="space-y-3"
  >
    <USkeleton
      v-for="n in 4"
      :key="n"
      class="h-14 rounded-xl"
    />
    <p
      v-if="status === 'error'"
      class="text-error"
    >
      The results could not be loaded. Reload the page.
    </p>
  </div>
  <UEmpty
    v-else-if="!data.learners"
    icon="i-lucide-chart-column"
    title="Nobody has finished this test yet"
    description="Results appear as soon as learners do."
    variant="naked"
    class="py-12"
  />
  <div
    v-else
    class="space-y-6"
    data-testid="mock-results"
  >
    <dl class="flex flex-wrap gap-x-10 gap-y-3">
      <div>
        <dt class="text-sm text-muted">
          Learners
        </dt>
        <dd class="text-2xl font-bold text-highlighted tabular">
          {{ data.learners }}
        </dd>
      </div>
      <div>
        <dt class="text-sm text-muted">
          Average of the best tries
        </dt>
        <dd class="text-2xl font-bold text-highlighted tabular">
          {{ data.percent }}%
        </dd>
      </div>
    </dl>
    <ul class="divide-y divide-default rounded-2xl border border-default bg-default">
      <li
        v-for="r in data.rows"
        :key="r.userId"
        class="flex min-h-14 items-center gap-3 px-4 py-2"
      >
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-medium text-highlighted">{{ r.name }}</span>
          <span class="block truncate text-xs text-muted">{{ [...(r.grade ? [`Grade ${r.grade}`] : []), plural(r.tries, 'try', 'tries'), `${Math.max(1, Math.round(r.seconds / 60))} min`, shortTime(r.last)].join(', ') }}</span>
        </span>
        <span
          class="text-base font-bold tabular"
          :class="tone(r.best)"
        >{{ Math.round(r.best) }}%</span>
      </li>
    </ul>
    <section
      v-if="data.missed.length"
      class="space-y-3"
    >
      <h2 class="text-lg font-bold text-highlighted">
        Missed most
      </h2>
      <ul class="divide-y divide-default rounded-2xl border border-default bg-default">
        <li
          v-for="q in data.missed"
          :key="q.id"
        >
          <button
            type="button"
            class="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-start text-sm hover:bg-elevated/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            @click="emit('open', q.id)"
          >
            <MathText
              :text="oneLine(q.stem)"
              inline
              class="min-w-0 flex-1 truncate font-medium text-highlighted"
            />
            <span class="shrink-0 text-xs text-muted">{{ q.wrong }} of {{ q.answers }} missed it</span>
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>
