<script setup lang="ts">
/**
 * A course, as Ziyoly's O'rganish page: the course switcher in the header and three tabs:
 * - Mavzular: two columns of grey chapter cards ("1-dars | 11 ko'nikma", a bar, 0/11) that unfold
 *   into the chapter's topics on a numbered line; each opens the topic's page (/app/lesson/:id).
 *   An assessment ("O'zlashtirishni baholash") has a flag in place of its number.
 * - Video darslar: a coloured card per chapter ("1-BO'LIM", "8 ta video dars"); a card opens the
 *   chapter's video lessons (?unit=1) in its colour, each to /app/lesson/:id/video.
 * - Diagnostika: the course's mock test.
 * The tab and chapter are kept in the address (?tab=videos&unit=2), so coming back lands there.
 * Only problems count: a topic is done once its problems are finished.
 */
definePageMeta({ layout: false, middleware: 'auth' })
useHead({ bodyAttrs: { class: 'game' } })
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const { data, error } = await useFetch<CourseView>(() => `/api/lessons/courses/${route.params.slug}`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
const { data: all } = await useFetch<{ courses: CourseCard[] }>('/api/lessons', { query: { lang: locale } })
useSeoMeta({ title: () => data.value?.title ?? t('app.lessons'), robots: 'noindex' })
const { start, busy } = useStart()

type Tab = 'topics' | 'videos' | 'diagnostic'
const tab = computed<Tab>(() => (route.query.tab === 'videos' || route.query.tab === 'diagnostic' ? route.query.tab : 'topics'))
const setTab = (v: Tab) => router.replace({ query: v === 'topics' ? {} : { tab: v } })

const topics = computed(() => data.value?.topics ?? [])
type Topic = CourseTopic

/** Chapters: runs of topics that share a section; a course without sections is one chapter. */
const chapters = computed(() => {
  const out: { key: string, title: string, rows: Topic[] }[] = []
  for (const x of topics.value) {
    const last = out[out.length - 1]
    if (last && last.key === (x.section ?? '')) last.rows.push(x)
    else out.push({ key: x.section ?? '', title: x.section || t('course.allTopics'), rows: [x] })
  }
  return out.map((c, i) => ({
    ...c,
    n: i + 1,
    graded: c.rows.filter(r => r.problems > 0).length,
    done: c.rows.filter(r => r.done).length,
    videos: c.rows.filter(r => r.videos > 0)
  }))
})
type Chapter = (typeof chapters.value)[number]
const videoCount = computed(() => topics.value.filter(x => x.videos > 0).length)

// The first chapter with work left starts unfolded, as on Ziyoly.
const open = ref(new Set<number>())
const firstOpen = chapters.value.find(c => c.done < c.graded) ?? chapters.value[0]
if (firstOpen) open.value.add(firstOpen.n)
function toggle(n: number) {
  const s = new Set(open.value)
  if (s.has(n)) s.delete(n)
  else s.add(n)
  open.value = s
}

/** The small line under a topic's title, as Ziyoly's "Boshlash". */
function status(x: Topic) {
  if (x.locked) return t('course.locked')
  if (!x.problems) return x.videos ? t('course.videoOnly') : t('course.soon')
  if (x.try && !x.try.finished) return t('course.continue', { done: x.try.answered, total: x.try.total })
  if (x.done && x.try) return t('course.done', { correct: x.try.correct, total: x.try.total })
  return t('course.start')
}
const tone = (x: Topic) => x.done ? 'done' : x.try && !x.try.finished ? 'on' : 'idle'

/** Chapter colours on the Video darslar tab, in turn as on Ziyoly. */
const TINTS = [
  { card: 'border-sky-200 dark:border-sky-900/70', top: 'bg-sky-50 dark:bg-sky-950/50', label: 'text-sky-700 dark:text-sky-300', icon: 'text-sky-500', chev: 'bg-sky-100 text-sky-600 dark:bg-sky-900/60 dark:text-sky-300', disc: 'bg-sky-500 shadow-sky-500/40' },
  { card: 'border-violet-200 dark:border-violet-900/70', top: 'bg-violet-50 dark:bg-violet-950/50', label: 'text-violet-700 dark:text-violet-300', icon: 'text-violet-500', chev: 'bg-violet-100 text-violet-600 dark:bg-violet-900/60 dark:text-violet-300', disc: 'bg-violet-500 shadow-violet-500/40' },
  { card: 'border-green-200 dark:border-green-900/70', top: 'bg-green-50 dark:bg-green-950/50', label: 'text-green-700 dark:text-green-300', icon: 'text-green-500', chev: 'bg-green-100 text-green-600 dark:bg-green-900/60 dark:text-green-300', disc: 'bg-green-500 shadow-green-500/40' },
  { card: 'border-amber-200 dark:border-amber-900/70', top: 'bg-amber-50 dark:bg-amber-950/50', label: 'text-amber-700 dark:text-amber-300', icon: 'text-amber-500', chev: 'bg-amber-100 text-amber-600 dark:bg-amber-900/60 dark:text-amber-300', disc: 'bg-amber-500 shadow-amber-500/40' },
  { card: 'border-blue-200 dark:border-blue-900/70', top: 'bg-blue-50 dark:bg-blue-950/50', label: 'text-blue-700 dark:text-blue-300', icon: 'text-blue-500', chev: 'bg-blue-100 text-blue-600 dark:bg-blue-900/60 dark:text-blue-300', disc: 'bg-blue-500 shadow-blue-500/40' },
  { card: 'border-red-200 dark:border-red-900/70', top: 'bg-red-50 dark:bg-red-950/50', label: 'text-red-700 dark:text-red-300', icon: 'text-red-500', chev: 'bg-red-100 text-red-600 dark:bg-red-900/60 dark:text-red-300', disc: 'bg-red-500 shadow-red-500/40' },
  { card: 'border-pink-200 dark:border-pink-900/70', top: 'bg-pink-50 dark:bg-pink-950/50', label: 'text-pink-700 dark:text-pink-300', icon: 'text-pink-500', chev: 'bg-pink-100 text-pink-600 dark:bg-pink-900/60 dark:text-pink-300', disc: 'bg-pink-500 shadow-pink-500/40' },
  { card: 'border-cyan-200 dark:border-cyan-900/70', top: 'bg-cyan-50 dark:bg-cyan-950/50', label: 'text-cyan-700 dark:text-cyan-300', icon: 'text-cyan-500', chev: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/60 dark:text-cyan-300', disc: 'bg-cyan-500 shadow-cyan-500/40' },
  { card: 'border-purple-200 dark:border-purple-900/70', top: 'bg-purple-50 dark:bg-purple-950/50', label: 'text-purple-700 dark:text-purple-300', icon: 'text-purple-500', chev: 'bg-purple-100 text-purple-600 dark:bg-purple-900/60 dark:text-purple-300', disc: 'bg-purple-500 shadow-purple-500/40' }
] as const
const tint = (n: number) => TINTS[(n - 1) % TINTS.length]!
const videoChapters = computed(() => chapters.value.filter(c => c.videos.length))
/** The chapter whose videos are open (?unit=2), on the Video darslar tab. */
const unit = computed<Chapter | null>(() => tab.value === 'videos' ? videoChapters.value.find(c => String(c.n) === route.query.unit) ?? null : null)
const openUnit = (n: number) => router.push({ query: { tab: 'videos', unit: String(n) } })

const courseItems = computed(() => (all.value?.courses ?? []).map(c => ({ label: c.title, value: c.slug })))
const slug = computed({
  get: () => String(route.params.slug),
  set: v => navigateTo({ path: `/app/lessons/${v}`, query: tab.value === 'topics' ? {} : { tab: tab.value } })
})
function back() {
  if (unit.value) return router.push({ query: { tab: 'videos' } })
  return navigateTo('/app/lessons')
}

const diag = computed(() => data.value?.diagnostic ?? null)
function startDiagnostic() {
  if (diag.value) start({ mode: 'mock', testId: diag.value.testId }, 'diagnostic')
}
const tabs = computed(() => [
  { key: 'topics' as const, icon: 'i-lucide-briefcase', label: t('course.tabTopics', { n: topics.value.length }) },
  { key: 'videos' as const, icon: 'i-lucide-video', label: t('course.tabVideos', { n: videoCount.value }) },
  { key: 'diagnostic' as const, icon: 'i-lucide-search', label: t('course.tabDiagnostic') }
])
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="unit ? keepTogether(unit.title) : t('course.learn')"
    width="6xl"
    @back="back"
  >
    <div class="space-y-5 pb-16 sm:space-y-8">
      <!-- The three tabs, and the course switcher on the right (as Ziyoly's subject switcher). -->
      <div class="flex items-center gap-3">
        <div
          class="-mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:gap-4 sm:px-0"
          role="tablist"
        >
          <button
            v-for="x in tabs"
            :key="x.key"
            type="button"
            role="tab"
            :aria-selected="tab === x.key"
            class="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            :class="tab === x.key ? 'border-primary/40 bg-primary/10 text-primary' : 'border-default bg-default text-toned hover:border-accented hover:text-highlighted'"
            :data-testid="`course-tab-${x.key}`"
            @click="setTab(x.key)"
          >
            <UIcon
              :name="x.icon"
              class="size-5 shrink-0"
              :class="tab === x.key ? 'text-primary' : 'text-muted'"
            />
            {{ x.label }}
          </button>
        </div>
        <UBadge
          v-if="data.draft"
          :label="t('les.draft')"
          color="neutral"
          variant="subtle"
          class="max-sm:hidden"
        />
        <USelect
          v-if="courseItems.length > 1"
          v-model="slug"
          :items="courseItems"
          color="neutral"
          variant="outline"
          size="lg"
          class="w-56 max-md:hidden"
          :aria-label="t('les.pick')"
          data-testid="course-switch"
        />
      </div>
      <USelect
        v-if="courseItems.length > 1"
        v-model="slug"
        :items="courseItems"
        color="neutral"
        variant="outline"
        size="lg"
        class="w-full md:hidden"
        :aria-label="t('les.pick')"
      />

      <!-- Mavzular: grey chapter cards in two columns that unfold into the numbered topics. -->
      <div
        v-if="tab === 'topics'"
        role="tabpanel"
      >
        <UEmpty
          v-if="!topics.length"
          icon="i-lucide-list-ordered"
          :title="t('course.noTopics')"
        />
        <div class="columns-1 gap-5 lg:columns-2">
          <article
            v-for="c in chapters"
            :key="c.n"
            class="mb-5 break-inside-avoid overflow-hidden rounded-2xl bg-elevated/80"
            :data-testid="`chapter-${c.n}`"
          >
            <button
              type="button"
              class="flex w-full items-stretch text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              :class="open.has(c.n) && 'border-b border-default'"
              :aria-expanded="open.has(c.n)"
              @click="toggle(c.n)"
            >
              <span class="min-w-0 flex-1 px-6 py-5">
                <span class="flex items-start gap-2">
                  <span class="text-[1.0625rem] font-semibold text-highlighted">{{ keepTogether(c.title) }}</span>
                  <UIcon
                    v-if="c.graded && c.done === c.graded"
                    name="i-lucide-circle-check"
                    class="mt-1 size-4 shrink-0 text-success"
                  />
                </span>
                <span class="mt-1 block text-[0.9375rem] text-default">{{ t('course.chapterMeta', { n: c.n, count: c.rows.length }) }}</span>
                <span class="mt-3.5 flex items-center gap-2.5">
                  <span class="h-1.5 max-w-64 flex-1 overflow-hidden rounded-full bg-accented">
                    <span
                      class="block h-full rounded-full transition-[width] duration-500"
                      :class="c.graded && c.done === c.graded ? 'bg-success' : 'bg-primary'"
                      :style="{ width: `${c.graded ? Math.round(c.done / c.graded * 100) : 0}%` }"
                    />
                  </span>
                  <span class="text-xs font-semibold tabular text-muted">{{ c.done }}/{{ c.graded }}</span>
                </span>
              </span>
              <span class="grid w-14 shrink-0 place-items-center border-s border-default sm:w-20">
                <UIcon
                  :name="open.has(c.n) ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
                  class="size-5 text-toned"
                />
              </span>
            </button>

            <!-- The topics on a line; each opens its page. The circle turns green once a topic is done. -->
            <ol
              v-if="open.has(c.n)"
              class="py-3"
            >
              <li
                v-for="(x, k) in c.rows"
                :key="x.id"
                class="relative"
                :data-testid="`topic-${x.id}`"
              >
                <span
                  v-if="k > 0"
                  class="absolute start-[2.875rem] top-0 bottom-1/2 w-0.5 -translate-x-1/2 rtl:translate-x-1/2"
                  :class="c.rows[k - 1]!.done ? 'bg-success' : 'bg-slate-400 dark:bg-slate-600'"
                  aria-hidden="true"
                />
                <span
                  v-if="k < c.rows.length - 1"
                  class="absolute start-[2.875rem] top-1/2 bottom-0 w-0.5 -translate-x-1/2 rtl:translate-x-1/2"
                  :class="x.done ? 'bg-success' : 'bg-slate-400 dark:bg-slate-600'"
                  aria-hidden="true"
                />
                <NuxtLink
                  :to="`/app/lesson/${x.id}`"
                  class="group relative flex items-center gap-4 px-6 py-2.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                  :data-testid="`topic-open-${x.id}`"
                >
                  <span
                    class="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 text-[0.9375rem] font-medium tabular transition-colors"
                    :class="tone(x) === 'done' ? 'border-success bg-success text-inverted' : tone(x) === 'on' ? 'border-primary bg-primary text-inverted' : 'border-slate-500 bg-elevated text-slate-600 group-hover:border-primary group-hover:text-primary dark:border-slate-500 dark:text-slate-300'"
                  >
                    <UIcon
                      v-if="x.done"
                      name="i-lucide-check"
                      class="size-5 stroke-3"
                    />
                    <UIcon
                      v-else-if="x.locked"
                      name="i-lucide-lock"
                      class="size-4"
                    />
                    <UIcon
                      v-else-if="x.assessment"
                      name="i-lucide-flag"
                      class="size-5"
                      :data-testid="`topic-flag-${x.id}`"
                    />
                    <template v-else>{{ k + 1 }}</template>
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="flex items-center gap-2">
                      <span class="text-[0.9375rem] font-medium text-highlighted group-hover:text-primary">{{ keepTogether(x.title) }}</span>
                      <UBadge
                        v-if="x.draft"
                        :label="t('les.draft')"
                        color="neutral"
                        variant="subtle"
                        size="sm"
                      />
                    </span>
                    <span
                      class="mt-0.5 block text-[0.8125rem]"
                      :class="tone(x) === 'done' ? 'text-success' : tone(x) === 'on' ? 'font-medium text-primary' : x.locked ? 'text-warning' : 'text-muted'"
                    >{{ status(x) }}</span>
                  </span>
                </NuxtLink>
              </li>
            </ol>
          </article>
        </div>
      </div>

      <!-- Video darslar: a coloured card per chapter; a card opens its video lessons. -->
      <div
        v-else-if="tab === 'videos'"
        role="tabpanel"
      >
        <UEmpty
          v-if="!videoChapters.length"
          icon="i-lucide-clapperboard"
          :title="t('course.noVideos')"
          :description="t('course.noVideosDesc')"
        />

        <!-- One chapter's video lessons, in its colour. -->
        <div
          v-else-if="unit"
          class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          :data-testid="`unit-${unit.n}`"
        >
          <NuxtLink
            v-for="x in unit.videos"
            :key="x.id"
            :to="`/app/lesson/${x.id}/video`"
            class="group overflow-hidden rounded-2xl border bg-default transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            :class="tint(unit.n).card"
            :data-testid="`video-card-${x.id}`"
          >
            <div
              class="relative grid aspect-[2/1] place-items-center overflow-hidden"
              :class="tint(unit.n).top"
            >
              <img
                v-if="x.posterUrl"
                :src="x.posterUrl"
                alt=""
                class="absolute inset-0 size-full object-cover"
                loading="lazy"
              >
              <span
                class="relative grid size-14 place-items-center rounded-full text-white shadow-lg transition-transform duration-200 group-hover:scale-110"
                :class="tint(unit.n).disc"
              >
                <svg
                  viewBox="0 0 24 24"
                  class="size-6 translate-x-0.5"
                  aria-hidden="true"
                ><path
                  d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z"
                  fill="currentColor"
                /></svg>
              </span>
              <UTooltip
                v-if="x.premium || x.locked"
                :text="t('course.premium')"
              >
                <span
                  class="absolute end-3 top-3 grid size-8 place-items-center rounded-lg bg-slate-600/90 text-sky-300"
                  :data-testid="`video-premium-${x.id}`"
                >
                  <UIcon
                    :name="x.locked ? 'i-lucide-lock' : 'i-lucide-gem'"
                    class="size-4"
                  />
                </span>
              </UTooltip>
              <span
                v-if="x.seconds"
                class="absolute start-3 bottom-3 rounded-md bg-black/60 px-1.5 py-0.5 text-xs font-semibold text-white tabular"
              >{{ clock(x.seconds) }}</span>
              <span
                v-if="x.watched"
                class="absolute inset-x-0 bottom-0 h-1 bg-black/10"
              >
                <span
                  class="block h-full"
                  :class="tint(unit.n).disc"
                  :style="{ width: `${x.watched}%` }"
                />
              </span>
            </div>
            <p class="line-clamp-2 px-5 py-4 text-xl leading-snug text-highlighted">
              {{ keepTogether(x.title) }}
            </p>
          </NuxtLink>
        </div>

        <!-- The chapters. -->
        <div
          v-else
          class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <button
            v-for="c in videoChapters"
            :key="c.n"
            type="button"
            class="group overflow-hidden rounded-2xl border bg-default text-start transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            :class="tint(c.n).card"
            :data-testid="`video-unit-${c.n}`"
            @click="openUnit(c.n)"
          >
            <span
              class="block space-y-1.5 px-5 pt-5 pb-4"
              :class="tint(c.n).top"
            >
              <span
                class="block text-[0.8125rem] font-medium uppercase"
                :class="tint(c.n).label"
              >{{ t('course.unit', { n: c.n }) }}</span>
              <span class="line-clamp-2 block text-[1.375rem] leading-snug text-highlighted">{{ keepTogether(c.title) }}</span>
            </span>
            <span class="flex items-center gap-3 px-5 py-4">
              <svg
                viewBox="0 0 24 24"
                class="size-6 shrink-0"
                :class="tint(c.n).icon"
                aria-hidden="true"
              ><rect
                x="1.5"
                y="5"
                width="15"
                height="14"
                rx="3.5"
                fill="currentColor"
              /><path
                d="M17.5 10.2 21 8a1 1 0 0 1 1.5.85v6.3A1 1 0 0 1 21 16l-3.5-2.2Z"
                fill="currentColor"
              /><circle
                cx="6"
                cy="9.5"
                r="1.4"
                fill="white"
                fill-opacity=".7"
              /></svg>
              <span class="flex-1 text-default">{{ t('course.tabVideos', { n: c.videos.length }) }}</span>
              <span
                class="grid size-10 place-items-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5"
                :class="tint(c.n).chev"
              >
                <UIcon
                  name="i-lucide-chevron-right"
                  class="size-5"
                />
              </span>
            </span>
          </button>
        </div>
      </div>

      <!-- Diagnostika: the course's mock test. -->
      <div
        v-else
        role="tabpanel"
      >
        <section
          v-if="diag"
          class="mx-auto grid max-w-3xl items-center overflow-hidden rounded-3xl bg-primary/8 sm:grid-cols-[1fr_15rem]"
          data-testid="diagnostic"
        >
          <div class="space-y-5 p-6 sm:p-8">
            <span class="inline-block rounded-full border border-primary/50 px-4 py-1 text-lg font-medium text-primary">{{ data.title }}</span>
            <h2 class="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              {{ t('course.diagTitle') }}
            </h2>
            <p class="max-w-sm text-lg leading-snug font-medium text-pretty text-highlighted">
              {{ t('course.diagDesc', { course: data.title }) }}
            </p>
            <p class="flex items-center gap-1.5 text-sm text-toned">
              <UIcon
                name="i-lucide-timer"
                class="size-4 text-muted"
              />{{ t('course.diagMeta', { n: diag.questions, m: diag.minutes }) }}
            </p>
            <p
              v-if="diag.last"
              class="text-sm font-semibold"
              :class="diag.last.finished ? 'text-success' : 'text-primary'"
              data-testid="diagnostic-last"
            >
              {{ diag.last.finished ? t('course.diagLast', { correct: diag.last.correct, total: diag.last.total }) : t('course.diagOpen') }}
            </p>
            <div class="flex flex-wrap gap-2">
              <UButton
                :label="diag.last && !diag.last.finished ? t('course.resume') : diag.last ? t('course.diagAgain') : t('course.start')"
                size="xl"
                class="min-w-64 justify-center max-sm:w-full"
                :loading="busy === 'diagnostic'"
                data-testid="diagnostic-start"
                @click="startDiagnostic"
              />
              <UButton
                v-if="diag.last?.finished"
                :label="t('course.diagResult')"
                icon="i-lucide-chart-column"
                size="xl"
                color="neutral"
                variant="outline"
                :to="`/app/results/${diag.last.id}`"
              />
            </div>
          </div>
          <img
            src="/img/prep/diagnostic.webp"
            alt=""
            class="mx-auto w-44 self-end sm:w-full"
          >
        </section>
        <UEmpty
          v-else
          icon="i-lucide-scan-search"
          :title="t('course.diagNone')"
          :description="t('course.diagNoneDesc')"
          data-testid="diagnostic-none"
        />
      </div>
    </div>
  </PlayerShell>
</template>
