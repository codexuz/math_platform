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
const { data: me } = useMe()
const firstName = computed(() => me.value?.name?.split(' ')[0] ?? '')
const tiles = computed(() => [
  { label: 'Students', value: data.value?.students, hint: `+${data.value?.newThisWeek ?? 0} this week`, icon: 'i-lucide-users', tone: 'tone-violet', to: '/admin/users' },
  { label: 'Active today', value: data.value?.activeToday, hint: `${data.value?.answersToday ?? 0} answers today`, icon: 'i-lucide-activity', tone: 'tone-grass', to: '/admin/stats' },
  { label: 'Published questions', value: data.value?.questions, hint: `${data.value?.drafts ?? 0} drafts`, icon: 'i-lucide-list-checks', tone: 'tone-sky', to: '/admin/questions' },
  { label: 'Published tests', value: data.value?.tests, hint: `${data.value?.mocksThisWeek ?? 0} mocks taken this week`, icon: 'i-lucide-clipboard-list', tone: 'tone-grape', to: '/admin/tests' }
])
const shortcuts = [
  { label: 'New test', hint: 'Build a paper from the bank', icon: 'i-lucide-clipboard-plus', tone: 'tone-orange', to: '/admin/tests/new' },
  { label: 'New story', hint: 'Shown at the top of the home page', icon: 'i-lucide-circle-play', tone: 'tone-pink', to: '/admin/stories/new' },
  { label: 'New ad', hint: 'House ads and AdSense', icon: 'i-lucide-megaphone', tone: 'tone-sun', to: '/admin/ads/new' },
  { label: 'Upload media', hint: 'Pictures and recordings', icon: 'i-lucide-images', tone: 'tone-teal', to: '/admin/media' }
]
</script>

<template>
  <UDashboardPanel id="admin-home">
    <template #header>
      <AdminNavbar title="Overview" />
    </template>
    <template #body>
      <div class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-x-6 gap-y-8 *:min-w-0 lg:grid-cols-3">
        <section class="flex flex-wrap items-end justify-between gap-4 lg:col-span-3">
          <div class="space-y-1.5">
            <h1 class="text-3xl font-bold text-highlighted">
              Hello, {{ firstName }}
            </h1>
            <p class="text-muted">
              Here is how Mathmee is doing today.
            </p>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <UButton
              label="New question"
              icon="i-lucide-plus"
              to="/admin/questions/new"
              size="lg"
            />
            <UButton
              label="Write with AI"
              icon="i-lucide-sparkles"
              to="/admin/jobs"
              size="lg"
              color="neutral"
              variant="outline"
            />
          </div>
        </section>

        <section class="space-y-4 lg:col-span-3">
          <div class="flex items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 font-semibold text-highlighted">
              <UIcon
                name="i-lucide-layout-grid"
                class="size-5 text-muted"
              />
              At a glance
            </h2>
            <UButton
              label="All statistics"
              to="/admin/stats"
              size="sm"
              color="neutral"
              variant="outline"
            />
          </div>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <NuxtLink
              v-for="tile in tiles"
              :key="tile.label"
              :to="tile.to"
              :class="[tile.tone, 'tint-card flex items-center gap-3 p-4 transition-shadow hover:shadow-[inset_0_0_0_1px_var(--tone-ring),0_8px_20px_-14px_rgb(80_40_180/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-5']"
            >
              <span class="tone-chip size-10">
                <UIcon
                  :name="tile.icon"
                  class="size-5"
                />
              </span>
              <div class="min-w-0">
                <p class="truncate text-sm text-muted">
                  {{ tile.label }}
                </p>
                <p class="text-2xl font-semibold text-highlighted tabular">
                  {{ tile.value ?? '—' }}
                </p>
                <p class="truncate text-xs text-muted">
                  {{ tile.hint }}
                </p>
              </div>
            </NuxtLink>
          </div>
        </section>

        <section class="space-y-4 lg:col-span-2">
          <div class="flex items-center justify-between gap-3">
            <h2 class="flex items-center gap-2 font-semibold text-highlighted">
              <UIcon
                name="i-lucide-folder-tree"
                class="size-5 text-muted"
              />
              Topics with the fewest published questions
            </h2>
          </div>
          <div class="divide-y divide-default overflow-hidden rounded-2xl bg-default ring-1 ring-default">
            <div
              v-for="tp in data?.byTopic ?? []"
              :key="tp.id"
              class="flex items-center gap-4 px-4 py-3 sm:px-5"
            >
              <div class="min-w-0 flex-1 space-y-1.5">
                <div class="flex items-baseline justify-between gap-3">
                  <p class="truncate font-medium text-highlighted">
                    {{ tp.name.uz }}
                  </p>
                  <span class="shrink-0 text-sm text-muted tabular">{{ tp.n }} published</span>
                </div>
                <UProgress
                  :model-value="Math.min(tp.n, 40)"
                  :max="40"
                  size="xs"
                  :color="tp.n < 10 ? 'error' : tp.n < 20 ? 'warning' : 'success'"
                />
              </div>
              <UButton
                label="Open"
                trailing-icon="i-lucide-chevron-right"
                size="sm"
                color="neutral"
                variant="outline"
                :to="`/admin/questions?topic=${tp.id}`"
              />
            </div>
          </div>
        </section>

        <section class="space-y-4">
          <h2 class="flex items-center gap-2 font-semibold text-highlighted">
            <UIcon
              name="i-lucide-zap"
              class="size-5 text-muted"
            />
            Shortcuts
          </h2>
          <div class="divide-y divide-default overflow-hidden rounded-2xl bg-default ring-1 ring-default">
            <NuxtLink
              v-for="sc in shortcuts"
              :key="sc.label"
              :to="sc.to"
              :class="[sc.tone, 'group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-elevated/50 focus-visible:bg-elevated/60 focus-visible:outline-none']"
            >
              <span class="tone-chip size-9">
                <UIcon
                  :name="sc.icon"
                  class="size-[1.15rem]"
                />
              </span>
              <div class="min-w-0 flex-1">
                <p class="font-medium text-highlighted">
                  {{ sc.label }}
                </p>
                <p class="truncate text-sm text-muted">
                  {{ sc.hint }}
                </p>
              </div>
              <UIcon
                name="i-lucide-chevron-right"
                class="size-4 text-dimmed transition-transform group-hover:translate-x-0.5"
              />
            </NuxtLink>
          </div>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
