<script setup lang="ts">
/**
 * A course, as Ziyoly's O'rganish page in the focused shell, with three tabs:
 * - Mavzular: the lessons as topics, in chapter cards (sections) that unfold into a numbered line.
 *   A topic opens its problems one at a time, each with a "Videoni ko'rish".
 * - Video darslar: the topics' video lessons as cards.
 * - Diagnostika: the course's mock test.
 * The tab is kept in the address (?tab=videos), so coming back lands on it. Only problems count:
 * a topic is done once its problems are finished, and progress is over the topics that have them.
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
const tab = computed<Tab>({
  get: () => (route.query.tab === 'videos' || route.query.tab === 'diagnostic' ? route.query.tab : 'topics'),
  set: v => router.replace({ query: { ...route.query, tab: v === 'topics' ? undefined : v } })
})

const topics = computed(() => (data.value?.topics ?? []).map((x, i) => ({ ...x, n: i + 1 })))
type Topic = (typeof topics.value)[number]
const videoTopics = computed(() => topics.value.filter(x => x.videos > 0))
const graded = computed(() => topics.value.filter(x => x.problems > 0))
const doneCount = computed(() => graded.value.filter(x => x.done).length)

/** Chapters: runs of topics that share a section; a course without sections is one chapter. */
const chapters = computed(() => {
  const out: { key: string, title: string, rows: Topic[] }[] = []
  for (const x of topics.value) {
    const last = out[out.length - 1]
    if (last && last.key === (x.section ?? '')) last.rows.push(x)
    else out.push({ key: x.section ?? '', title: x.section || t('course.allTopics'), rows: [x] })
  }
  return out.map((c, i) => ({ ...c, n: i + 1, graded: c.rows.filter(r => r.problems > 0).length, done: c.rows.filter(r => r.done).length }))
})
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

/** The line under a topic's title. */
function status(x: Topic) {
  if (x.locked) return t('course.locked')
  if (!x.problems) return x.videos ? t('course.videoOnly') : t('course.soon')
  if (x.try && !x.try.finished) return t('course.continue', { done: x.try.answered, total: x.try.total })
  if (x.done && x.try) return t('course.done', { correct: x.try.correct, total: x.try.total })
  return t('course.start')
}
const tone = (x: Topic) => x.done ? 'done' : x.try && !x.try.finished ? 'on' : 'idle'
/** A topic opens its problems; a topic with only a video (or a locked one) opens its lesson page. */
function openTopic(x: Topic) {
  if (!x.locked && x.problems) return start({ mode: 'lesson', lessonId: x.id }, `topic-${x.id}`)
  return navigateTo(`/app/lesson/${x.id}`)
}

const courseItems = computed(() => (all.value?.courses ?? []).map(c => ({ label: c.title, value: c.slug })))
const slug = computed({
  get: () => String(route.params.slug),
  set: v => navigateTo({ path: `/app/lessons/${v}`, query: tab.value === 'topics' ? {} : { tab: tab.value } })
})

const diag = computed(() => data.value?.diagnostic ?? null)
function startDiagnostic() {
  if (diag.value) start({ mode: 'mock', testId: diag.value.testId }, 'diagnostic')
}
const tabs = computed(() => [
  { key: 'topics' as const, icon: 'i-lucide-list-ordered', label: t('course.tabTopics', { n: topics.value.length }) },
  { key: 'videos' as const, icon: 'i-lucide-circle-play', label: t('course.tabVideos', { n: videoTopics.value.length }) },
  { key: 'diagnostic' as const, icon: 'i-lucide-scan-search', label: t('course.tabDiagnostic') }
])
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="keepTogether(data.title)"
    :crumbs="[{ label: t('app.lessons'), to: '/app/lessons' }, { label: t('course.learn') }]"
    :progress="graded.length ? { value: doneCount, max: graded.length } : undefined"
    width="6xl"
    @back="navigateTo('/app/lessons')"
  >
    <div class="space-y-5 pb-16">
      <!-- The three tabs, and the course switcher on the right. -->
      <div class="flex flex-col-reverse gap-3 md:flex-row md:items-center">
        <div
          class="grid min-w-0 flex-1 grid-cols-3 gap-2 sm:flex"
          role="tablist"
        >
          <button
            v-for="x in tabs"
            :key="x.key"
            type="button"
            role="tab"
            :aria-selected="tab === x.key"
            class="inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border-2 px-1.5 text-[0.8125rem] font-semibold transition-colors sm:shrink-0 sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            :class="tab === x.key ? 'border-primary bg-primary/8 text-primary' : 'border-default bg-default text-toned hover:border-accented hover:text-highlighted'"
            :data-testid="`course-tab-${x.key}`"
            @click="tab = x.key"
          >
            <UIcon
              :name="x.icon"
              class="size-5 shrink-0 max-sm:hidden"
            />
            <span class="truncate">{{ x.label }}</span>
          </button>
        </div>
        <div class="flex items-center gap-2">
          <UBadge
            v-if="data.draft"
            :label="t('les.draft')"
            color="neutral"
            variant="subtle"
          />
          <USelect
            v-if="courseItems.length > 1"
            v-model="slug"
            :items="courseItems"
            color="neutral"
            variant="outline"
            class="w-full md:w-64"
            :aria-label="t('les.pick')"
            data-testid="course-switch"
          />
        </div>
      </div>

      <!-- Mavzular: chapter cards in two columns that unfold into the numbered topics. -->
      <div
        v-if="tab === 'topics'"
        role="tabpanel"
      >
        <UEmpty
          v-if="!topics.length"
          icon="i-lucide-list-ordered"
          :title="t('course.noTopics')"
        />
        <div class="columns-1 gap-4 lg:columns-2">
          <article
            v-for="c in chapters"
            :key="c.n"
            class="mb-4 break-inside-avoid overflow-hidden rounded-2xl transition-colors duration-200"
            :class="open.has(c.n) ? 'bg-primary/7' : 'bg-elevated/70'"
            :data-testid="`chapter-${c.n}`"
          >
            <button
              type="button"
              class="flex w-full items-stretch text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              :aria-expanded="open.has(c.n)"
              @click="toggle(c.n)"
            >
              <span class="min-w-0 flex-1 space-y-1 p-4">
                <span class="flex items-start gap-2">
                  <span
                    class="font-semibold"
                    :class="open.has(c.n) ? 'text-primary' : 'text-highlighted'"
                  >{{ keepTogether(c.title) }}</span>
                  <UIcon
                    v-if="c.graded && c.done === c.graded"
                    name="i-lucide-circle-check"
                    class="mt-0.5 size-4 shrink-0 text-success"
                  />
                </span>
                <span class="block text-sm text-toned">{{ t('course.chapterMeta', { n: c.n, count: c.rows.length }) }}</span>
                <span
                  v-if="c.graded"
                  class="flex items-center gap-3 pt-1"
                >
                  <span class="h-2 max-w-64 flex-1 overflow-hidden rounded-full bg-accented">
                    <span
                      class="block h-full rounded-full transition-[width] duration-500"
                      :class="c.done === c.graded ? 'bg-success' : 'bg-primary'"
                      :style="{ width: `${Math.round(c.done / c.graded * 100)}%` }"
                    />
                  </span>
                  <span class="text-xs font-medium tabular text-muted">{{ c.done }}/{{ c.graded }}</span>
                </span>
              </span>
              <span
                class="grid w-14 shrink-0 place-items-center border-s"
                :class="open.has(c.n) ? 'border-primary/15' : 'border-default/70'"
              >
                <UIcon
                  :name="open.has(c.n) ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
                  class="size-5 text-muted"
                />
              </span>
            </button>

            <!-- The topics on a line; the circle turns green once a topic is done. -->
            <ol
              v-if="open.has(c.n)"
              class="pb-2"
            >
              <li
                v-for="(x, k) in c.rows"
                :key="x.id"
                class="relative flex items-center pe-2"
                :class="tone(x) === 'on' ? 'bg-primary/10' : ''"
                :data-testid="`topic-${x.id}`"
              >
                <span
                  v-if="k > 0"
                  class="absolute start-[2.375rem] top-0 bottom-1/2 w-0.5 -translate-x-1/2 rtl:translate-x-1/2"
                  :class="c.rows[k - 1]!.done ? 'bg-success' : 'bg-neutral-400 dark:bg-neutral-600'"
                  aria-hidden="true"
                />
                <span
                  v-if="k < c.rows.length - 1"
                  class="absolute start-[2.375rem] top-1/2 bottom-0 w-0.5 -translate-x-1/2 rtl:translate-x-1/2"
                  :class="x.done ? 'bg-success' : 'bg-neutral-400 dark:bg-neutral-600'"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  class="group flex min-w-0 flex-1 items-center gap-4 px-4 py-3.5 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:cursor-default"
                  :disabled="!x.locked && !x.problems && !x.videos"
                  :data-testid="`topic-open-${x.id}`"
                  @click="openTopic(x)"
                >
                  <span
                    class="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 font-semibold tabular"
                    :class="tone(x) === 'done' ? 'border-success bg-success text-inverted' : tone(x) === 'on' ? 'border-primary bg-primary text-inverted' : 'border-neutral-400 bg-default text-toned group-enabled:group-hover:border-primary dark:border-neutral-600'"
                  >
                    <UIcon
                      v-if="busy === `topic-${x.id}`"
                      name="i-lucide-loader-circle"
                      class="size-5 animate-spin"
                    />
                    <UIcon
                      v-else-if="x.done"
                      name="i-lucide-check"
                      class="size-5 stroke-3"
                    />
                    <UIcon
                      v-else-if="x.locked"
                      name="i-lucide-lock"
                      class="size-4"
                    />
                    <template v-else>{{ x.n }}</template>
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="flex items-center gap-2">
                      <span class="font-medium text-highlighted group-enabled:group-hover:text-primary">{{ keepTogether(x.title) }}</span>
                      <UBadge
                        v-if="x.draft"
                        :label="t('les.draft')"
                        color="neutral"
                        variant="subtle"
                        size="sm"
                      />
                    </span>
                    <span class="mt-0.5 block text-sm">
                      <span :class="tone(x) === 'done' ? 'text-success' : tone(x) === 'on' ? 'font-medium text-primary' : x.locked ? 'text-warning' : 'text-muted'">{{ status(x) }}</span>
                      <span
                        v-if="x.problems && tone(x) === 'idle' && !x.locked"
                        class="text-dimmed"
                      > · {{ t('les.nProblems', { n: x.problems }) }}</span>
                    </span>
                  </span>
                </button>
                <UTooltip
                  v-if="x.videos && x.problems && !x.locked"
                  :text="t('course.watch')"
                >
                  <UButton
                    :to="`/app/lesson/${x.id}`"
                    icon="i-lucide-circle-play"
                    color="neutral"
                    variant="ghost"
                    size="lg"
                    :aria-label="t('course.watch')"
                    :data-testid="`topic-video-${x.id}`"
                  />
                </UTooltip>
              </li>
            </ol>
          </article>
        </div>
      </div>

      <!-- Video darslar: one card per topic that has a video lesson. -->
      <div
        v-else-if="tab === 'videos'"
        role="tabpanel"
      >
        <UEmpty
          v-if="!videoTopics.length"
          icon="i-lucide-clapperboard"
          :title="t('course.noVideos')"
          :description="t('course.noVideosDesc')"
        />
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink
            v-for="x in videoTopics"
            :key="x.id"
            :to="`/app/lesson/${x.id}`"
            class="group overflow-hidden rounded-2xl border border-default bg-default transition-[border-color,translate] duration-200 hover:-translate-y-0.5 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            :data-testid="`video-card-${x.id}`"
          >
            <div class="relative aspect-video overflow-hidden bg-linear-to-br from-primary-600 to-primary-900">
              <img
                v-if="x.posterUrl"
                :src="x.posterUrl"
                alt=""
                class="size-full object-cover"
                loading="lazy"
              >
              <span
                v-else
                class="absolute start-4 top-2 text-6xl font-black text-white/15 tabular"
                aria-hidden="true"
              >{{ x.n }}</span>
              <span class="absolute inset-0 grid place-items-center">
                <span class="grid size-14 place-items-center rounded-full bg-white/95 text-primary shadow-lg transition-transform duration-200 group-hover:scale-110">
                  <UIcon
                    :name="x.locked ? 'i-lucide-lock' : 'i-lucide-play'"
                    class="size-6"
                    :class="!x.locked && 'translate-x-0.5'"
                  />
                </span>
              </span>
              <span
                v-if="x.seconds"
                class="absolute end-2 bottom-2.5 rounded-md bg-black/70 px-1.5 py-0.5 text-xs font-semibold text-white tabular"
              >{{ clock(x.seconds) }}</span>
              <span
                v-if="x.watched"
                class="absolute inset-x-0 bottom-0 h-1 bg-white/25"
              >
                <span
                  class="block h-full bg-primary-400"
                  :style="{ width: `${x.watched}%` }"
                />
              </span>
            </div>
            <div class="space-y-1 p-4">
              <p class="text-xs font-semibold tracking-wide text-muted uppercase">
                {{ t('course.topicN', { n: x.n }) }}
              </p>
              <p class="line-clamp-2 font-semibold text-highlighted group-hover:text-primary">
                {{ keepTogether(x.title) }}
              </p>
              <p class="text-xs text-muted">
                {{ t('course.nVideos', { n: x.videos }) }}
                <span
                  v-if="x.locked"
                  class="font-semibold text-warning"
                > · {{ t('course.locked') }}</span>
                <span
                  v-else-if="x.watched"
                  class="font-semibold text-primary"
                > · {{ t('course.watched', { n: x.watched }) }}</span>
              </p>
            </div>
          </NuxtLink>
        </div>
      </div>

      <!-- Diagnostika: the course's mock test. -->
      <div
        v-else
        role="tabpanel"
      >
        <section
          v-if="diag"
          class="grid items-center gap-6 overflow-hidden rounded-2xl bg-elevated/70 p-6 sm:grid-cols-[1fr_13rem] sm:p-8"
          data-testid="diagnostic"
        >
          <div class="space-y-4">
            <div>
              <h2 class="text-2xl font-bold text-highlighted">
                {{ t('course.diagTitle') }}
              </h2>
              <p class="mt-2 max-w-prose text-pretty text-toned">
                {{ t('course.diagDesc') }}
              </p>
            </div>
            <div class="flex flex-wrap gap-2 text-sm">
              <span class="inline-flex items-center gap-1.5 rounded-lg bg-default px-3 py-1.5 font-semibold text-highlighted">
                <UIcon
                  name="i-lucide-file-check-2"
                  class="size-4 text-primary"
                />{{ diag.title }}
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-lg bg-default px-3 py-1.5 text-toned">
                <UIcon
                  name="i-lucide-timer"
                  class="size-4 text-muted"
                />{{ t('course.diagMeta', { n: diag.questions, m: diag.minutes }) }}
              </span>
            </div>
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
                :icon="diag.last && !diag.last.finished ? 'i-lucide-play' : 'i-lucide-scan-search'"
                size="xl"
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
            class="mx-auto w-40 sm:w-full"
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
