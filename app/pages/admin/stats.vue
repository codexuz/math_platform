<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Statistics · Admin', robots: 'noindex' })

interface Day { day: string, pageViews: number, visitors: number, active: number, answers: number, correct: number, minutes: number, signups: number, tests: number, ai: number, adViews: number, adClicks: number, storyViews: number }
interface Stats {
  days: number
  series: Day[]
  people: { dau: number, wau: number, mau: number, visitors: number, visitorsBefore: number, returning: number, users: Record<string, number> }
  devices: { key: string, n: number }[]
  langs: { key: string, n: number }[]
  pages: { path: string, views: number, visitors: number }[]
  modes: { mode: string, n: number, avg: number | null }[]
  exams: { key: string, n: number }[]
  ai: { features: { feature: string, calls: number, failed: number, tokens: number, ms: number }[], models: { provider: string, model: string, calls: number, tokens: number }[] }
  ads: { id: number, name: string, format: string, views: number, clicks: number }[]
  stories: { id: number, title: Localized, views: number, viewers: number, clicks: number }[]
}

const days = ref(30)
const periods = [{ label: '7 days', value: 7 }, { label: '30 days', value: 30 }, { label: '90 days', value: 90 }]
const { data, status } = await useFetch<Stats>('/api/admin/stats', { query: { days } })

const nf = new Intl.NumberFormat('en-GB')
const compact = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 })
const big = (n: number) => n >= 10_000 ? compact.format(n) : nf.format(n)
const pct = (n: number) => `${Math.round(n * 100)}%`

/** The period shown, and the one before it (the series covers both). */
const now = computed(() => data.value?.series.slice(-(data.value.days)) ?? [])
const before = computed(() => data.value?.series.slice(0, data.value.days) ?? [])
const sum = (rows: Day[], k: keyof Day) => rows.reduce((s, r) => s + Number(r[k]), 0)

function delta(cur: number, prev: number): { text: string, up: boolean | null } | null {
  if (!prev) return cur ? { text: 'new', up: true } : null
  const d = Math.round(((cur - prev) / prev) * 100)
  if (!d) return { text: 'same', up: null }
  return { text: `${d > 0 ? '+' : '−'}${Math.abs(d)}%`, up: d > 0 }
}

const tiles = computed(() => {
  const p = data.value?.people
  const answers = sum(now.value, 'answers')
  const correct = sum(now.value, 'correct')
  const t = [
    { label: 'Visitors', icon: 'i-lucide-eye', tone: 'tone-sky', value: p?.visitors ?? 0, delta: delta(p?.visitors ?? 0, p?.visitorsBefore ?? 0), hint: `${nf.format(p?.returning ?? 0)} came back on another day` },
    { label: 'Active students today', icon: 'i-lucide-activity', tone: 'tone-grass', value: p?.dau ?? 0, delta: null, hint: `${nf.format(p?.wau ?? 0)} this week · ${nf.format(p?.mau ?? 0)} this month` },
    { label: 'Sign-ups', icon: 'i-lucide-user-plus', tone: 'tone-violet', value: sum(now.value, 'signups'), delta: delta(sum(now.value, 'signups'), sum(before.value, 'signups')), hint: `${nf.format(p?.users.student ?? 0)} students in all` },
    { label: 'Answers', icon: 'i-lucide-circle-check', tone: 'tone-pink', value: answers, delta: delta(answers, sum(before.value, 'answers')), hint: answers ? `${pct(correct / answers)} correct` : 'none yet' },
    { label: 'Tests finished', icon: 'i-lucide-clipboard-check', tone: 'tone-orange', value: sum(now.value, 'tests'), delta: delta(sum(now.value, 'tests'), sum(before.value, 'tests')), hint: `${nf.format(Math.round(sum(now.value, 'minutes') / 60))} hours of study` },
    { label: 'Page views', icon: 'i-lucide-mouse-pointer-click', tone: 'tone-grape', value: sum(now.value, 'pageViews'), delta: delta(sum(now.value, 'pageViews'), sum(before.value, 'pageViews')), hint: `${nf.format(sum(now.value, 'ai'))} AI calls` }
  ]
  return t
})

const DEVICE_LABELS: Record<string, string> = { phone: 'Phone', tablet: 'Tablet', desktop: 'Computer' }
const LANG_LABELS: Record<string, string> = { 'uz': 'O‘zbekcha', 'ru': 'Русский', 'en': 'English', '—': 'Not chosen' }
const MODE_LABELS: Record<string, string> = { lesson: 'Lesson problems', test: 'Tests', topic: 'Topic practice', daily: 'Daily practice', mistakes: 'Mistakes review' }
const FEATURE_LABELS: Record<string, string> = { translate: 'Translate', solution: 'Write solution', generate: 'Write questions', explain: 'Explain to student', course: 'Course builder', tutor: 'AI tutor', mark: 'Marking written answers', speech: 'Word recordings', test: 'Connection test' }
const examLabel = (k: string) => examByKey(k)?.short ?? k.toUpperCase()

const ctr = (v: number, c: number) => v ? `${((c / v) * 100).toFixed(1)}%` : '—'
const adTotals = computed(() => ({ views: sum(now.value, 'adViews'), clicks: sum(now.value, 'adClicks') }))
</script>

<template>
  <UDashboardPanel id="admin-stats">
    <template #header>
      <AdminNavbar title="Statistics" />
      <UDashboardToolbar>
        <div class="flex w-full items-center gap-3 py-1">
          <UTabs
            v-model="days"
            :items="periods"
            :content="false"
            size="sm"
            class="w-auto"
            data-testid="stats-period"
          />
          <span class="text-sm text-muted">compared with the {{ days }} days before · Tashkent time</span>
        </div>
      </UDashboardToolbar>
    </template>
    <template #body>
      <div
        class="space-y-6 transition-opacity"
        :class="{ 'opacity-60': status === 'pending' }"
      >
        <div class="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <div
            v-for="t in tiles"
            :key="t.label"
            :class="[t.tone, 'tint-card flex items-start gap-3 p-4 sm:p-5']"
          >
            <span class="tone-chip size-10">
              <UIcon
                :name="t.icon"
                class="size-5"
              />
            </span>
            <div class="min-w-0">
              <p class="truncate text-sm text-muted">
                {{ t.label }}
              </p>
              <p class="text-2xl font-semibold text-highlighted tabular">
                {{ big(t.value) }}
              </p>
              <p
                v-if="t.delta"
                class="inline-flex items-center gap-0.5 text-xs font-semibold"
                :class="t.delta.up === null ? 'text-muted' : t.delta.up ? 'text-jade-700 dark:text-jade-400' : 'text-orange-700 dark:text-orange-400'"
              >
                <UIcon
                  :name="t.delta.up === null ? 'i-lucide-minus' : t.delta.up ? 'i-lucide-trending-up' : 'i-lucide-trending-down'"
                  class="size-3.5"
                />{{ t.delta.text === 'new' ? 'New this period' : t.delta.text === 'same' ? 'Same as before' : `${t.delta.text} vs before` }}
              </p>
              <p class="mt-0.5 text-xs text-muted">
                {{ t.hint }}
              </p>
            </div>
          </div>
        </div>

        <div class="grid shrink-0 gap-4 lg:grid-cols-2">
          <UCard class="lg:col-span-2">
            <template #header>
              <p class="font-semibold text-highlighted">
                People per day
              </p>
              <p class="text-xs text-muted">
                Visitors open at least one page; active students answer at least one question.
              </p>
            </template>
            <AdminChart
              :rows="now"
              kind="line"
              :series="[{ key: 'visitors', label: 'Visitors' }, { key: 'active', label: 'Active students' }]"
              :height="220"
            />
          </UCard>
          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Answers per day
              </p>
            </template>
            <AdminChart
              :rows="now"
              :series="[{ key: 'answers', label: 'Answers' }]"
            />
          </UCard>
          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Sign-ups per day
              </p>
            </template>
            <AdminChart
              :rows="now"
              :series="[{ key: 'signups', label: 'Sign-ups' }]"
            />
          </UCard>
          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Page views per day
              </p>
            </template>
            <AdminChart
              :rows="now"
              :series="[{ key: 'pageViews', label: 'Page views' }]"
            />
          </UCard>
          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Tests finished per day
              </p>
            </template>
            <AdminChart
              :rows="now"
              :series="[{ key: 'tests', label: 'Tests finished' }]"
            />
          </UCard>
        </div>

        <div class="grid shrink-0 gap-4 lg:grid-cols-3">
          <UCard class="lg:col-span-2">
            <template #header>
              <p class="font-semibold text-highlighted">
                Most visited pages
              </p>
            </template>
            <AdminBars
              :items="(data?.pages ?? []).map(p => ({ key: p.path, n: p.views, hint: `${nf.format(p.visitors)} visitors` }))"
              empty="No page views in this period."
            />
          </UCard>
          <div class="space-y-4">
            <UCard>
              <template #header>
                <p class="font-semibold text-highlighted">
                  Devices
                </p>
              </template>
              <AdminBars
                :items="(data?.devices ?? []).map(d => ({ key: d.key, label: DEVICE_LABELS[d.key] ?? d.key, n: d.n }))"
                share
              />
            </UCard>
            <UCard>
              <template #header>
                <p class="font-semibold text-highlighted">
                  App language
                </p>
              </template>
              <AdminBars
                :items="(data?.langs ?? []).map(d => ({ key: d.key, label: LANG_LABELS[d.key] ?? d.key, n: d.n }))"
                share
              />
            </UCard>
          </div>
        </div>

        <div class="grid shrink-0 gap-4 lg:grid-cols-3">
          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Students by exam
              </p>
            </template>
            <AdminBars :items="(data?.exams ?? []).map(e => ({ key: e.key, label: examLabel(e.key), n: e.n }))" />
          </UCard>
          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Practice by kind
              </p>
            </template>
            <AdminBars
              :items="(data?.modes ?? []).map(m => ({ key: m.mode, label: MODE_LABELS[m.mode] ?? m.mode, n: m.n, hint: m.avg === null ? undefined : `${pct(m.avg)} correct` }))"
              empty="No tests finished in this period."
            />
          </UCard>
          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Accounts
              </p>
            </template>
            <AdminBars
              :items="Object.entries(data?.people.users ?? {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, label: k[0]!.toUpperCase() + k.slice(1), n, to: `/admin/users?role=${k}` }))"
            />
          </UCard>
        </div>

        <div class="grid shrink-0 gap-4 xl:grid-cols-2">
          <UCard>
            <template #header>
              <div class="flex items-center justify-between">
                <p class="font-semibold text-highlighted">
                  AI calls
                </p>
                <UButton
                  label="AI settings"
                  to="/admin/ai"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  trailing-icon="i-lucide-arrow-right"
                />
              </div>
            </template>
            <table
              v-if="data?.ai.features.length"
              class="w-full text-sm"
            >
              <thead class="text-xs text-muted">
                <tr>
                  <th class="py-1 text-start font-medium">
                    Feature
                  </th>
                  <th class="py-1 text-end font-medium">
                    Calls
                  </th>
                  <th class="py-1 text-end font-medium">
                    Failed
                  </th>
                  <th class="py-1 text-end font-medium">
                    Tokens
                  </th>
                  <th class="py-1 text-end font-medium">
                    Avg time
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="f in data.ai.features"
                  :key="f.feature"
                  class="border-t border-default"
                >
                  <td class="py-1.5">
                    {{ FEATURE_LABELS[f.feature] ?? f.feature }}
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ nf.format(f.calls) }}
                  </td>
                  <td
                    class="py-1.5 text-end tabular"
                    :class="f.failed ? 'text-error' : 'text-muted'"
                  >
                    {{ nf.format(f.failed) }}
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ big(f.tokens) }}
                  </td>
                  <td class="py-1.5 text-end tabular text-muted">
                    {{ (f.ms / 1000).toFixed(1) }} s
                  </td>
                </tr>
              </tbody>
            </table>
            <p
              v-else
              class="text-sm text-muted"
            >
              No AI calls in this period.
            </p>
            <p
              v-if="data?.ai.models.length"
              class="mt-3 text-xs text-muted"
            >
              Models: <span
                v-for="(m, i) in data.ai.models"
                :key="m.model"
              >{{ i ? ', ' : '' }}{{ m.model }} ({{ nf.format(m.calls) }})</span>
            </p>
          </UCard>
          <UCard>
            <template #header>
              <div class="flex items-center justify-between">
                <p class="font-semibold text-highlighted">
                  Ads
                  <span class="ms-2 text-sm font-normal text-muted tabular">{{ nf.format(adTotals.views) }} views · {{ nf.format(adTotals.clicks) }} clicks · {{ ctr(adTotals.views, adTotals.clicks) }} CTR</span>
                </p>
                <UButton
                  label="Ads"
                  to="/admin/ads"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  trailing-icon="i-lucide-arrow-right"
                />
              </div>
            </template>
            <table
              v-if="data?.ads.length"
              class="w-full text-sm"
            >
              <thead class="text-xs text-muted">
                <tr>
                  <th class="py-1 text-start font-medium">
                    Ad
                  </th>
                  <th class="py-1 text-end font-medium">
                    Views
                  </th>
                  <th class="py-1 text-end font-medium">
                    Clicks
                  </th>
                  <th class="py-1 text-end font-medium">
                    CTR
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="a in data.ads"
                  :key="a.id"
                  class="border-t border-default"
                >
                  <td class="py-1.5">
                    <ULink
                      :to="`/admin/ads/${a.id}`"
                      class="text-highlighted hover:underline"
                    >{{ a.name }}</ULink>
                    <span class="ms-1 text-xs text-muted">{{ a.format }}</span>
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ nf.format(a.views) }}
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ nf.format(a.clicks) }}
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ ctr(a.views, a.clicks) }}
                  </td>
                </tr>
              </tbody>
            </table>
            <p
              v-else
              class="text-sm text-muted"
            >
              No ad views in this period.
            </p>
          </UCard>
          <UCard class="xl:col-span-2">
            <template #header>
              <div class="flex items-center justify-between">
                <p class="font-semibold text-highlighted">
                  Stories
                </p>
                <UButton
                  label="Stories"
                  to="/admin/stories"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  trailing-icon="i-lucide-arrow-right"
                />
              </div>
            </template>
            <table
              v-if="data?.stories.length"
              class="w-full text-sm"
            >
              <thead class="text-xs text-muted">
                <tr>
                  <th class="py-1 text-start font-medium">
                    Story
                  </th>
                  <th class="py-1 text-end font-medium">
                    Slide views
                  </th>
                  <th class="py-1 text-end font-medium">
                    Viewers
                  </th>
                  <th class="py-1 text-end font-medium">
                    Link taps
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="s in data.stories"
                  :key="s.id"
                  class="border-t border-default"
                >
                  <td class="py-1.5">
                    <ULink
                      :to="`/admin/stories/${s.id}`"
                      class="text-highlighted hover:underline"
                    >{{ s.title.uz || s.title.en || s.title.ru }}</ULink>
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ nf.format(s.views) }}
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ nf.format(s.viewers) }}
                  </td>
                  <td class="py-1.5 text-end tabular">
                    {{ nf.format(s.clicks) }}
                  </td>
                </tr>
              </tbody>
            </table>
            <p
              v-else
              class="text-sm text-muted"
            >
              No story views in this period.
            </p>
          </UCard>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
