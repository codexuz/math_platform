<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Admin', robots: 'noindex' })
interface Overview {
  students: number
  newThisWeek: number
  activeToday: number
  questions: number
  drafts: number
  tests: number
  answersToday: number
  mocksThisWeek: number
  byTopic: { id: number, name: Localized, n: number }[]
}
const { data } = await useFetch<Overview>('/api/admin/overview')
const tiles = computed(() => [
  { label: 'Students', value: data.value?.students, hint: `+${data.value?.newThisWeek ?? 0} this week`, icon: 'i-lucide-users', tone: 'tone-blue', to: '/admin/users' },
  { label: 'Active today', value: data.value?.activeToday, hint: `${data.value?.answersToday ?? 0} answers today`, icon: 'i-lucide-activity', tone: 'tone-grass' },
  { label: 'Published questions', value: data.value?.questions, hint: `${data.value?.drafts ?? 0} drafts`, icon: 'i-lucide-list-checks', tone: 'tone-grape', to: '/admin/questions' },
  { label: 'Published tests', value: data.value?.tests, hint: `${data.value?.mocksThisWeek ?? 0} mocks taken this week`, icon: 'i-lucide-clipboard-list', tone: 'tone-sun', to: '/admin/tests' }
])
</script>

<template>
  <UDashboardPanel id="admin-home">
    <template #header>
      <AdminNavbar title="Overview" />
    </template>
    <template #body>
      <UPageGrid class="gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <UPageCard
          v-for="tile in tiles"
          :key="tile.label"
          :icon="tile.icon"
          :to="tile.to"
          :description="`${tile.label} · ${tile.hint}`"
          variant="subtle"
          :class="tile.tone"
          :ui="{ root: 'bg-(--tone-soft) ring-(--tone-ring) shadow-[0_3px_0_0_var(--tone-ring)]', leadingIcon: 'text-(--tone-ink)' }"
        >
          <template #title>
            <span class="text-3xl font-bold tabular">{{ tile.value ?? '—' }}</span>
          </template>
        </UPageCard>
      </UPageGrid>
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-semibold text-highlighted">Topics with the fewest published questions</span>
            <UButton
              label="Add a question"
              icon="i-lucide-plus"
              to="/admin/questions/new"
              size="sm"
            />
          </div>
        </template>
        <div class="space-y-3">
          <div
            v-for="tp in data?.byTopic ?? []"
            :key="tp.id"
            class="flex items-center gap-3"
          >
            <span class="w-56 truncate text-sm">{{ tp.name.uz }}</span>
            <UProgress
              :model-value="Math.min(tp.n, 40)"
              :max="40"
              size="sm"
              :color="tp.n < 10 ? 'error' : tp.n < 20 ? 'warning' : 'success'"
              class="flex-1"
            />
            <span class="w-10 text-end text-sm text-muted tabular">{{ tp.n }}</span>
            <UButton
              icon="i-lucide-arrow-right"
              size="xs"
              color="neutral"
              variant="ghost"
              :to="`/admin/questions?topic=${tp.id}`"
              aria-label="Open"
            />
          </div>
        </div>
      </UCard>
    </template>
  </UDashboardPanel>
</template>
