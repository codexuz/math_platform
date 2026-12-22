<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Jobs · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

type Status = 'queued' | 'active' | 'done' | 'failed'
interface Job {
  id: number
  type: string
  status: Status
  progress: number
  result: Record<string, unknown> | null
  error: string | null
  attempts: number
  createdAt: string
  startedAt: string | null
  finishedAt: string | null
  summary: Record<string, unknown>
}
const filter = ref<'all' | Status>('all')
const { data, refresh } = await useFetch<{ driver: 'redis' | 'memory', counts: Partial<Record<Status, number>>, items: Job[] }>('/api/admin/jobs', {
  query: computed(() => ({ status: filter.value === 'all' ? undefined : filter.value }))
})

// Refresh while anything is waiting or running.
const busy = computed(() => !!(data.value?.counts.queued || data.value?.counts.active))
let timer: ReturnType<typeof setInterval> | undefined
watch(busy, (b) => {
  clearInterval(timer)
  if (b && import.meta.client) timer = setInterval(() => refresh(), 1500)
}, { immediate: true })
onBeforeUnmount(() => clearInterval(timer))

const TYPE_NAMES: Record<string, string> = { 'media.process': 'Process upload', 'ai.course': 'Write lessons with AI', 'speech.record': 'Record words', 'ai.mark': 'Mark written answers', 'ai.translate': 'Translate a course' }
const statusColor = { queued: 'neutral', active: 'info', done: 'success', failed: 'error' } as const
const filterTabs = computed(() => [
  { label: 'All', value: 'all' },
  ...(['active', 'queued', 'failed', 'done'] as const).map(s => ({ label: `${s[0]!.toUpperCase()}${s.slice(1)} · ${data.value?.counts[s] ?? 0}`, value: s }))
])
function took(j: Job) {
  if (!j.startedAt) return ''
  const ms = new Date(j.finishedAt ?? Date.now()).getTime() - new Date(j.startedAt).getTime()
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`
}
function describe(j: Job) {
  const r = j.result ?? {}
  const d = j.summary ?? {}
  if (j.type === 'ai.translate') return j.status === 'done' ? `${r.translated ?? 0} texts translated` : `Course #${d.courseId}`
  if (j.type === 'ai.course') return j.status === 'done' ? `${(r.done as unknown[])?.length ?? 0} written, ${(r.failed as unknown[])?.length ?? 0} failed` : `${d.steps} steps`
  if (j.type === 'media.process') return r.width ? `${r.width}×${r.height}` : r.durationSec ? `${r.durationSec} s` : `media #${d.mediaId}`
  return ''
}
const open = ref<Job | null>(null)

async function retry(j: Job) {
  try {
    await $fetch(`/api/admin/jobs/${j.id}/retry`, { method: 'POST' })
    ok('Queued again')
    await refresh()
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <UDashboardPanel id="admin-jobs">
    <template #header>
      <AdminNavbar title="Jobs">
        <template #right>
          <UBadge
            v-if="data"
            :label="data.driver === 'redis' ? 'Redis queue' : 'In-process queue'"
            :icon="data.driver === 'redis' ? 'i-lucide-database-zap' : 'i-lucide-cpu'"
            color="neutral"
            variant="subtle"
          />
        </template>
      </AdminNavbar>
      <UDashboardToolbar>
        <UTabs
          v-model="filter"
          :items="filterTabs"
          :content="false"
          size="xs"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <UCard :ui="{ body: 'p-0 sm:p-0' }">
        <div class="divide-y divide-default">
          <button
            v-for="j in data?.items ?? []"
            :key="j.id"
            type="button"
            class="flex w-full items-center gap-4 px-4 py-3 text-start hover:bg-elevated/50 sm:px-6"
            :data-testid="`job-${j.id}`"
            @click="open = j"
          >
            <span class="w-10 text-sm text-muted tabular">#{{ j.id }}</span>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-highlighted">
                {{ TYPE_NAMES[j.type] ?? j.type }}
              </p>
              <p class="truncate text-xs text-muted">
                {{ describe(j) }}<template v-if="j.error">
                  · <span class="text-error">{{ j.error }}</span>
                </template>
              </p>
            </div>
            <UProgress
              v-if="j.status === 'active' || j.status === 'queued'"
              :model-value="j.status === 'queued' ? null : j.progress"
              size="sm"
              class="hidden w-40 sm:block"
            />
            <span class="hidden w-16 text-end text-xs text-muted tabular sm:block">{{ took(j) }}</span>
            <UBadge
              :label="j.status"
              :color="statusColor[j.status]"
              variant="soft"
              class="w-16 justify-center"
            />
            <UButton
              v-if="j.status === 'failed'"
              icon="i-lucide-rotate-ccw"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="Retry"
              @click.stop="retry(j)"
            />
          </button>
        </div>
        <UEmpty
          v-if="!data?.items.length"
          icon="i-lucide-list-todo"
          title="No jobs"
          description="Uploads, AI writing and recordings run here in the background."
          variant="naked"
          class="py-10"
        />
      </UCard>

      <UModal
        :open="!!open"
        :title="open ? `${TYPE_NAMES[open.type] ?? open.type} · #${open.id}` : ''"
        :description="open ? `${open.status} · ${open.attempts} attempt${open.attempts === 1 ? '' : 's'} · ${took(open)}` : ''"
        @update:open="v => { if (!v) open = null }"
      >
        <template #body>
          <div
            v-if="open"
            class="space-y-3"
          >
            <UAlert
              v-if="open.error"
              :title="open.error"
              color="error"
              variant="subtle"
            />
            <pre class="max-h-80 overflow-auto rounded-lg bg-elevated p-3 text-xs">{{ JSON.stringify({ input: open.summary, result: open.result }, null, 2) }}</pre>
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
