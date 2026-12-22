<script setup lang="ts">
/** Mistakes learners reported, a row for each question, closed together once it was looked at. */
const props = defineProps<{ course?: number, lesson?: number }>()
const emit = defineEmits<{ changed: [] }>()
interface Row { id: number, stem: string, at: string, reports: { id: number, name: string, reason: ReportReason, note: string | null, at: string }[], places: { lessonId: number, lesson: string, courseId: number, course: string }[] }
const { ok, fail } = useAdminToast()
const status = ref<'open' | 'fixed' | 'dismissed'>('open')
const { data, refresh, status: loading } = useFetch<{ open: number, questions: Row[] }>('/api/admin/reports', { query: { status, course: computed(() => props.course), lesson: computed(() => props.lesson) }, lazy: true, server: false })
const busy = ref(0)
async function close(q: Row, outcome: 'fixed' | 'dismissed' | 'open') {
  busy.value = q.id
  try {
    await $fetch(`/api/admin/questions/${q.id}/close-reports`, { method: 'POST', body: { outcome } })
    ok(outcome === 'open' ? 'Open again' : outcome === 'fixed' ? 'Closed as fixed' : 'Closed: not a mistake')
    await refresh()
    emit('changed')
  } catch (e) {
    fail(e)
  } finally {
    busy.value = 0
  }
}
const editUrl = (q: Row) => (q.places[0] ? `/admin/lessons/${q.places[0].lessonId}?question=${q.id}` : `/admin/questions/${q.id}`)
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3">
      <UTabs
        v-model="status"
        :items="[{ label: 'Open', value: 'open' }, { label: 'Fixed', value: 'fixed' }, { label: 'Not a mistake', value: 'dismissed' }]"
        :content="false"
        size="sm"
        class="w-fit"
      />
      <UButton
        v-if="lesson"
        :to="{ query: { tab: 'reports' } }"
        label="Only one lesson"
        trailing-icon="i-lucide-x"
        color="primary"
        variant="soft"
        size="sm"
        aria-label="Show reports of every lesson"
      />
    </div>
    <div
      v-if="!data"
      class="space-y-3"
    >
      <USkeleton
        v-for="n in 3"
        :key="n"
        class="h-24 rounded-xl"
      />
      <p
        v-if="loading === 'error'"
        class="text-error"
      >
        The reports could not be loaded. Reload the page.
      </p>
    </div>
    <ul
      v-else-if="data.questions.length"
      class="divide-y divide-default rounded-2xl border border-default bg-default"
      data-testid="reports"
    >
      <li
        v-for="q in data.questions"
        :key="q.id"
        class="space-y-2.5 px-4 py-4 sm:px-5"
        :data-testid="`report-${q.id}`"
      >
        <NuxtLink
          :to="editUrl(q)"
          class="block font-medium text-highlighted hover:text-primary"
        ><MathText
          :text="oneLine(q.stem)"
          inline
          class="line-clamp-2"
        /></NuxtLink>
        <p
          v-if="q.places.length"
          class="text-sm text-muted"
        >
          {{ q.places.map(p => `${p.lesson} (${p.course})`).join(', ') }}
        </p>
        <ul class="space-y-1 text-sm text-toned">
          <li
            v-for="r in q.reports"
            :key="r.id"
          >
            <span class="font-medium text-highlighted">{{ REPORT_LABEL[r.reason] }}</span><template v-if="r.note">
              “{{ r.note }}”
            </template>
            <span class="text-muted">{{ r.name }}, {{ shortTime(r.at) }}</span>
          </li>
        </ul>
        <div class="flex flex-wrap gap-2 pt-1">
          <template v-if="status === 'open'">
            <UButton
              :to="editUrl(q)"
              label="Open the question"
              icon="i-lucide-pencil"
              color="neutral"
              variant="outline"
              size="sm"
            />
            <UButton
              label="Fixed"
              icon="i-lucide-check"
              color="neutral"
              variant="outline"
              size="sm"
              :loading="busy === q.id"
              data-testid="report-fixed"
              @click="close(q, 'fixed')"
            />
            <UButton
              label="Not a mistake"
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="busy === q.id"
              data-testid="report-dismissed"
              @click="close(q, 'dismissed')"
            />
          </template>
          <UButton
            v-else
            label="Open again"
            icon="i-lucide-undo-2"
            color="neutral"
            variant="ghost"
            size="sm"
            :loading="busy === q.id"
            @click="close(q, 'open')"
          />
        </div>
      </li>
    </ul>
    <UEmpty
      v-else
      icon="i-lucide-flag"
      :title="status === 'open' ? 'No open reports' : 'Nothing here'"
      description="Learners can report a mistake in any question. It shows here with where it is asked."
      variant="naked"
      class="py-12"
    />
  </div>
</template>
