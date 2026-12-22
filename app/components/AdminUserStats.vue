<script setup lang="ts">
/** One user's statistics, shown in a side panel on the admin Users page. */
const props = defineProps<{ userId: number }>()

interface Detail {
  user: { id: number, name: string, phone: string | null, telegram: string | null, role: string, grade: number | null, place: string | null, exam: string, locale: string, xp: number, coins: number, streak: number, bestStreak: number, createdAt: string }
  totals: { activeDays: number, answers: number, accuracy: number | null, minutes: number, pageViews: number, firstSeen: string | null, lastSeen: string | null, aiCalls: number, aiTokens: number }
  series: { day: string, answers: number, correct: number, minutes: number, xp: number }[]
  attempts: { id: number, mode: string, title: string | null, topic: Localized | null, total: number, correct: number, scaled: number | null, startedAt: string, finishedAt: string | null }[]
  weak: { id: number, name: Localized, level: number, seen: number }[]
  devices: { key: string, n: number }[]
  pages: { path: string, n: number }[]
}
const { data, status, error } = await useFetch<Detail>(() => `/api/admin/users/${props.userId}`, { key: `admin-user-${props.userId}` })

const nf = new Intl.NumberFormat('en-GB')
const when = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' })
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Tashkent' })
const MODE: Record<string, string> = { test: 'Test', topic: 'Topic', daily: 'Daily', mistakes: 'Mistakes', lesson: 'Lesson' }
const DEVICE: Record<string, string> = { phone: 'Phone', tablet: 'Tablet', desktop: 'Computer' }
const hours = (m: number) => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`

const facts = computed(() => {
  const t = data.value?.totals
  const u = data.value?.user
  if (!t || !u) return []
  return [
    { label: 'Answers', value: nf.format(t.answers), hint: t.accuracy === null ? '—' : `${Math.round(t.accuracy * 100)}% correct` },
    { label: 'Active days', value: nf.format(t.activeDays), hint: `streak ${u.streak} · best ${u.bestStreak}` },
    { label: 'Study time', value: hours(t.minutes), hint: `${nf.format(u.xp)} XP · ${nf.format(u.coins)} coins` },
    { label: 'Page views', value: nf.format(t.pageViews), hint: t.lastSeen ? `last ${when.format(new Date(t.lastSeen))}` : 'not seen yet' }
  ]
})
</script>

<template>
  <div
    v-if="error"
    class="text-sm text-error"
  >
    {{ error.statusMessage || error.message }}
  </div>
  <div
    v-else-if="data"
    class="space-y-5 transition-opacity"
    :class="{ 'opacity-60': status === 'pending' }"
    data-testid="user-stats"
  >
    <div class="flex items-center gap-3">
      <UAvatar
        :alt="data.user.name"
        size="lg"
      />
      <div class="min-w-0">
        <p class="truncate font-semibold text-highlighted">
          {{ data.user.name }}
        </p>
        <p class="text-sm text-muted tabular">
          {{ [data.user.phone, data.user.telegram ? `@${data.user.telegram}` : null].filter(Boolean).join(' · ') || 'Telegram' }} · {{ data.user.role }}
          <template v-if="data.user.grade">
            · grade {{ data.user.grade }}
          </template>
          · {{ examByKey(data.user.exam)?.short ?? data.user.exam.toUpperCase() }} · {{ data.user.locale }}
        </p>
        <p
          v-if="data.user.place"
          class="text-sm text-muted"
          data-testid="user-place"
        >
          {{ data.user.place }}
        </p>
        <p class="text-xs text-muted">
          Joined {{ date.format(new Date(data.user.createdAt)) }}
        </p>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div
        v-for="f in facts"
        :key="f.label"
        class="rounded-lg border border-default p-3"
      >
        <p class="text-xs text-muted">
          {{ f.label }}
        </p>
        <p class="text-xl font-bold text-highlighted">
          {{ f.value }}
        </p>
        <p class="text-xs text-muted">
          {{ f.hint }}
        </p>
      </div>
    </div>

    <section>
      <p class="mb-1 text-sm font-semibold text-highlighted">
        Answers in the last 30 days
      </p>
      <AdminChart
        :rows="data.series"
        :series="[{ key: 'answers', label: 'Answers' }]"
        :height="150"
      />
    </section>

    <section>
      <p class="mb-2 text-sm font-semibold text-highlighted">
        Recent tests and practice
      </p>
      <ul
        v-if="data.attempts.length"
        class="divide-y divide-default rounded-lg border border-default text-sm"
      >
        <li
          v-for="a in data.attempts"
          :key="a.id"
          class="flex items-center gap-3 px-3 py-2"
        >
          <div class="min-w-0 flex-1">
            <p class="truncate text-highlighted">
              {{ a.title || a.topic?.uz || MODE[a.mode] || a.mode }}
            </p>
            <p class="text-xs text-muted">
              {{ MODE[a.mode] ?? a.mode }} · {{ when.format(new Date(a.startedAt)) }}
            </p>
          </div>
          <span
            v-if="a.finishedAt"
            class="shrink-0 tabular"
          >{{ a.correct }}/{{ a.total }}<template v-if="a.scaled !== null"> · {{ Math.round(a.scaled) }}%</template></span>
          <UBadge
            v-else
            label="not finished"
            color="neutral"
            variant="subtle"
            size="sm"
          />
        </li>
      </ul>
      <p
        v-else
        class="text-sm text-muted"
      >
        No tests yet.
      </p>
    </section>

    <section v-if="data.weak.length">
      <p class="mb-2 text-sm font-semibold text-highlighted">
        Weakest topics
      </p>
      <AdminBars
        :items="data.weak.map(w => ({ key: String(w.id), label: w.name.uz, n: Math.round(w.level * 100), hint: `${w.seen} answers` }))"
      />
      <p class="mt-1 text-xs text-muted">
        Mastery out of 100.
      </p>
    </section>

    <div class="space-y-5">
      <section>
        <p class="mb-2 text-sm font-semibold text-highlighted">
          Devices
        </p>
        <AdminBars
          :items="data.devices.map(d => ({ key: d.key, label: DEVICE[d.key] ?? d.key, n: d.n }))"
          share
        />
      </section>
      <section>
        <p class="mb-2 text-sm font-semibold text-highlighted">
          Most opened pages
        </p>
        <AdminBars :items="data.pages.map(p => ({ key: p.path, n: p.n }))" />
      </section>
    </div>

    <p class="text-xs text-muted">
      AI: {{ nf.format(data.totals.aiCalls) }} calls, {{ nf.format(data.totals.aiTokens) }} tokens.
      <template v-if="data.totals.firstSeen">
        First page view {{ date.format(new Date(data.totals.firstSeen)) }}.
      </template>
    </p>
  </div>
</template>
