<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Stories · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

interface Row { id: number, title: Localized, coverUrl: string, status: 'draft' | 'published', exams: string[], position: number, startsAt: string | null, endsAt: string | null, slides: number, views: number, viewers: number, clicks: number }
const { data, refresh } = await useFetch<Row[]>('/api/admin/stories')
const nf = new Intl.NumberFormat('en-GB')
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

function state(s: Row) {
  const now = Date.now()
  if (s.status === 'draft') return { label: 'Draft', color: 'neutral' as const }
  if (s.startsAt && new Date(s.startsAt).getTime() > now) return { label: `From ${date.format(new Date(s.startsAt))}`, color: 'info' as const }
  if (s.endsAt && new Date(s.endsAt).getTime() < now) return { label: 'Ended', color: 'neutral' as const }
  return { label: 'Live', color: 'success' as const }
}

async function move(i: number, d: number) {
  const list = [...(data.value ?? [])]
  const j = i + d
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  data.value = list
  try {
    await $fetch('/api/admin/stories/order', { method: 'PUT', body: { ids: list.map(s => s.id) } })
    ok('Order saved')
  } catch (e) {
    fail(e)
    refresh()
  }
}
</script>

<template>
  <UDashboardPanel id="admin-stories">
    <template #header>
      <AdminNavbar title="Stories">
        <template #right>
          <UButton
            label="New story"
            icon="i-lucide-plus"
            to="/admin/stories/new"
            data-testid="new-story"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <p class="shrink-0 text-sm text-muted">
        Round covers at the top of the student's home page that open full-screen slides. Students see them in this order; the ones they have watched move to the end.
      </p>
      <div
        v-if="data?.length"
        class="grid shrink-0 gap-3"
      >
        <div
          v-for="(s, i) in data"
          :key="s.id"
          class="flex items-center gap-4 rounded-xl border border-default bg-default p-3 pe-4"
          :data-testid="`story-row-${s.id}`"
        >
          <div class="flex flex-col">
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
              :disabled="i === data.length - 1"
              aria-label="Move down"
              @click="move(i, 1)"
            />
          </div>
          <NuxtLink
            :to="`/admin/stories/${s.id}`"
            class="flex min-w-0 flex-1 items-center gap-4"
          >
            <span class="story-ring grid size-14 shrink-0 place-items-center rounded-full p-[2px]">
              <img
                :src="s.coverUrl"
                alt=""
                class="size-full rounded-full border-2 border-default object-cover"
              >
            </span>
            <span class="min-w-0 flex-1">
              <span class="flex items-center gap-2">
                <span class="truncate font-semibold text-highlighted">{{ s.title.uz }}</span>
                <UBadge
                  v-bind="state(s)"
                  variant="subtle"
                  size="sm"
                />
              </span>
              <span class="block truncate text-xs text-muted">
                {{ s.slides }} slides
                <template v-if="s.exams.length"> · {{ s.exams.map(e => examByKey(e)?.short ?? e).join(', ') }} only</template>
                <template v-if="s.endsAt"> · until {{ date.format(new Date(s.endsAt)) }}</template>
              </span>
            </span>
          </NuxtLink>
          <dl class="hidden gap-6 text-end sm:flex">
            <div>
              <dt class="text-xs text-muted">
                Viewers
              </dt>
              <dd class="font-semibold tabular text-highlighted">
                {{ nf.format(s.viewers) }}
              </dd>
            </div>
            <div>
              <dt class="text-xs text-muted">
                Slide views
              </dt>
              <dd class="font-semibold tabular text-highlighted">
                {{ nf.format(s.views) }}
              </dd>
            </div>
            <div>
              <dt class="text-xs text-muted">
                Link taps
              </dt>
              <dd class="font-semibold tabular text-highlighted">
                {{ nf.format(s.clicks) }}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <UEmpty
        v-else
        icon="i-lucide-circle-play"
        title="No stories yet"
        description="Make one: a cover, a title and a few picture slides."
        :actions="[{ label: 'New story', icon: 'i-lucide-plus', to: '/admin/stories/new' }]"
      />
    </template>
  </UDashboardPanel>
</template>

<style scoped>
.story-ring {
  background: conic-gradient(from 210deg, #1e90ff, #22d3ee, #facc15, #f97316, #ec4899, #8b5cf6, #1e90ff);
}
</style>
