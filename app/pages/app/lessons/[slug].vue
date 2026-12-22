<script setup lang="ts">
/**
 * A course: its topics, grouped by chapter (bo'lim) where they have one, seen through three tabs
 * (kept in the address, ?tab=):
 * - Mashqlar: each topic's exercises, one at a time with feedback (no videos there).
 * - Video darslar: each topic with its videos; a topic unfolds into its videos, each opening the
 *   topic's video lessons page at that video.
 * - Testlar: each topic's timed test, scored at the end, without help (no AI, no solutions).
 * A topic shows under a tab only when it has that part. Only exercises count toward progress.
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

type Tab = 'exercises' | 'videos' | 'tests'
const tab = computed<Tab>(() => (route.query.tab === 'videos' || route.query.tab === 'tests' ? route.query.tab : 'exercises'))
const setTab = (v: Tab) => router.replace({ query: v === 'exercises' ? {} : { tab: v } })

/** Topics numbered in course order; the number stays the same under every tab. */
const topics = computed(() => (data.value?.topics ?? []).map((x, i) => ({ ...x, n: i + 1 })))
type Topic = (typeof topics.value)[number]
const withExercises = computed(() => topics.value.filter(x => x.problems > 0))
const withVideos = computed(() => topics.value.filter(x => x.videos > 0))
const withTests = computed(() => topics.value.filter(x => x.test.questions > 0))
const doneCount = computed(() => withExercises.value.filter(x => x.done).length)

/** Chapters (bo'limlar) numbered in course order, the same under every tab. */
const chapterNo = computed(() => {
  const m = new Map<string, number>()
  for (const x of topics.value) if (x.section && !m.has(x.section)) m.set(x.section, m.size + 1)
  return m
})
/** A tab's topics in runs that share a chapter; topics with none form runs of their own. */
function chapters(list: Topic[]) {
  const out: { key: string, name: string | null, n: number, items: Topic[] }[] = []
  for (const x of list) {
    const last = out.at(-1)
    if (last && last.name === x.section) last.items.push(x)
    else out.push({ key: `${x.section ?? ''}-${x.id}`, name: x.section, n: x.section ? chapterNo.value.get(x.section) ?? 0 : 0, items: [x] })
  }
  return out
}
const hasChapters = computed(() => topics.value.some(x => x.section))
const exGroups = computed(() => chapters(withExercises.value))
const videoGroups = computed(() => chapters(withVideos.value))
const testGroups = computed(() => chapters(withTests.value))
type Group = ReturnType<typeof chapters>[number]
/** With chapters, two columns as on Ziyoly: the first half on the left, the rest on the right. */
function columns(groups: Group[]) {
  if (!hasChapters.value) return [groups]
  const half = Math.ceil(groups.length / 2)
  return [groups.slice(0, half), groups.slice(half)].filter(c => c.length)
}
/** A card's title: the chapter, "Boshqa mavzular" for topics outside one, none in a course without chapters. */
const cardName = (g: Group) => (hasChapters.value ? g.name ?? t('course.otherTopics') : null)

// Chapter cards fold in and out. Each tab starts with one open: the first with work left.
type Fold = 'ex' | 'vid' | 'test'
const folds = ref<Record<string, boolean>>({})
const firstOpen = computed<Record<Fold, string | undefined>>(() => ({
  ex: (exGroups.value.find(g => g.items.some(x => !x.done)) ?? exGroups.value[0])?.key,
  vid: videoGroups.value[0]?.key,
  test: (testGroups.value.find(g => g.items.some(x => !x.test.last?.finished)) ?? testGroups.value[0])?.key
}))
const isOpen = (k: Fold, g: Group) => folds.value[`${k}:${g.key}`] ?? g.key === firstOpen.value[k]
const setOpen = (k: Fold, g: Group, v: boolean) => { folds.value = { ...folds.value, [`${k}:${g.key}`]: v } }

const tabs = computed(() => [
  { key: 'exercises' as const, icon: 'i-lucide-pencil-line', label: t('course.tabExercises'), n: withExercises.value.length },
  { key: 'videos' as const, icon: 'i-lucide-circle-play', label: t('course.tabVideosShort'), n: withVideos.value.length },
  { key: 'tests' as const, icon: 'i-lucide-timer', label: t('course.tabTests'), n: withTests.value.length }
])

// Mashqlar: a row starts the topic's exercises (the server resumes an open try).
function exerciseStatus(x: Topic) {
  if (x.locked) return t('course.locked')
  if (x.try && !x.try.finished) return t('course.continue', { done: x.try.answered, total: x.try.total })
  if (x.done && x.try) return t('course.done', { correct: x.try.correct, total: x.try.total })
  return t('les.nProblems', { n: x.problems })
}
function exerciseAction(x: Topic) {
  if (x.try && !x.try.finished) return t('course.resume')
  if (x.try?.finished) return t('course.retry')
  return t('course.start')
}
function openExercises(x: Topic) {
  if (x.locked) return
  start({ mode: 'lesson', lessonId: x.id, ...(x.try?.finished ? { again: true } : {}) }, `ex-${x.id}`)
}

// Video darslar: topics unfold into their videos; the first one starts open.
const open = ref(new Set<number>(withVideos.value[0] ? [withVideos.value[0].id] : []))
function toggle(id: number) {
  const s = new Set(open.value)
  if (s.has(id)) s.delete(id)
  else s.add(id)
  open.value = s
}

// Testlar: a timed test, resumed while its time lasts.
function testLine(x: Topic) {
  const last = x.test.last
  if (x.locked) return t('course.locked')
  if (last && !last.finished) return t('course.testOpen')
  if (last?.finished) return t('course.testLast', { correct: last.correct, total: last.total })
  return null
}
function testAction(x: Topic) {
  const last = x.test.last
  if (last && !last.finished) return t('course.resume')
  if (last?.finished) return t('course.testAgain')
  return t('course.start')
}
function openTest(x: Topic) {
  if (!x.locked) start({ mode: 'test', lessonId: x.id }, `test-${x.id}`)
}

const courseItems = computed(() => (all.value?.courses ?? []).map(c => ({ label: c.title, value: c.slug })))
const slug = computed({
  get: () => String(route.params.slug),
  set: v => navigateTo({ path: `/app/lessons/${v}`, query: tab.value === 'exercises' ? {} : { tab: tab.value } })
})
/** The circle in front of a row: the topic's number, a check once its exercises are done, a lock when closed. */
const circle = (x: Topic, done: boolean) => x.locked ? 'locked' : done ? 'done' : 'idle'
</script>

<template>
  <PlayerShell
    v-if="data"
    :title="keepTogether(data.title)"
    :progress="withExercises.length ? { value: doneCount, max: withExercises.length } : undefined"
    :width="hasChapters ? '6xl' : '4xl'"
    @back="navigateTo('/app/lessons')"
  >
    <div class="space-y-5 pb-16">
      <!-- The three tabs, and the course switcher. -->
      <div class="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <div
          class="grid min-w-0 flex-1 grid-cols-3 gap-1 rounded-2xl bg-elevated p-1"
          role="tablist"
        >
          <button
            v-for="x in tabs"
            :key="x.key"
            type="button"
            role="tab"
            :aria-selected="tab === x.key"
            class="flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            :class="tab === x.key ? 'bg-default text-primary shadow-sm' : 'text-toned hover:text-highlighted'"
            :data-testid="`course-tab-${x.key}`"
            @click="setTab(x.key)"
          >
            <UIcon
              :name="x.icon"
              class="size-5 shrink-0 max-sm:hidden"
            />
            <span class="truncate">{{ x.label }}</span>
            <span
              class="rounded-md px-1.5 text-xs tabular"
              :class="tab === x.key ? 'bg-primary/10' : 'bg-accented/60'"
            >{{ x.n }}</span>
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
            size="lg"
            class="w-full sm:w-56"
            :aria-label="t('les.pick')"
            data-testid="course-switch"
          />
        </div>
      </div>

      <!-- Mashqlar: each topic's exercises. -->
      <section
        v-if="tab === 'exercises'"
        role="tabpanel"
      >
        <UEmpty
          v-if="!withExercises.length"
          icon="i-lucide-pencil-line"
          :title="t('course.noExercises')"
        />
        <div
          v-else
          class="grid items-start gap-4"
          :class="hasChapters && 'lg:grid-cols-2'"
        >
          <div
            v-for="(col, c) in columns(exGroups)"
            :key="c"
            class="min-w-0 space-y-4"
          >
            <ChapterCard
              v-for="g in col"
              :key="g.key"
              :name="cardName(g)"
              :sub="`${t('course.chapterN', { n: g.n })} | ${t('course.chapterTopics', { n: g.items.length })}`"
              :done="g.items.filter(x => x.done).length"
              :total="g.items.length"
              :open="isOpen('ex', g)"
              :testid="`chapter-ex-${g.n || 0}`"
              @update:open="v => setOpen('ex', g, v)"
            >
              <ol class="py-2">
                <li
                  v-for="(x, i) in g.items"
                  :key="x.id"
                  class="relative"
                  :data-testid="`ex-${x.id}`"
                >
                  <TopicRail
                    :up="i > 0 ? g.items[i - 1]!.done : null"
                    :down="i < g.items.length - 1 ? x.done : null"
                  />
                  <button
                    type="button"
                    class="group flex w-full items-center gap-4 px-5 py-3 text-start transition-colors hover:bg-accented/30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:hover:bg-transparent"
                    :disabled="x.locked"
                    @click="openExercises(x)"
                  >
                    <TopicCircle
                      :n="x.n"
                      :state="circle(x, x.done)"
                      :busy="busy === `ex-${x.id}`"
                    />
                    <span class="min-w-0 flex-1">
                      <span class="flex items-center gap-2">
                        <span class="font-semibold text-highlighted group-enabled:group-hover:text-primary">{{ keepTogether(x.title) }}</span>
                        <UBadge
                          v-if="x.draft"
                          :label="t('les.draft')"
                          color="neutral"
                          variant="subtle"
                          size="sm"
                        />
                      </span>
                      <span
                        class="mt-0.5 block text-sm"
                        :class="x.locked ? 'text-warning' : x.try && !x.try.finished ? 'font-medium text-primary' : x.done ? 'text-success' : 'text-muted'"
                      >{{ exerciseStatus(x) }}</span>
                    </span>
                    <span
                      v-if="!x.locked"
                      class="shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold max-sm:hidden"
                      :class="x.try && !x.try.finished ? 'bg-primary text-inverted' : 'bg-default text-highlighted group-hover:bg-primary group-hover:text-inverted'"
                    >{{ exerciseAction(x) }}</span>
                    <UIcon
                      v-else
                      name="i-lucide-lock"
                      class="size-5 shrink-0 text-warning"
                    />
                  </button>
                </li>
              </ol>
            </ChapterCard>
          </div>
        </div>
      </section>

      <!-- Video darslar: each topic with its videos. -->
      <section
        v-else-if="tab === 'videos'"
        role="tabpanel"
      >
        <UEmpty
          v-if="!withVideos.length"
          icon="i-lucide-clapperboard"
          :title="t('course.noVideos')"
          :description="t('course.noVideosDesc')"
        />
        <div
          v-else
          class="grid items-start gap-4"
          :class="hasChapters && 'lg:grid-cols-2'"
        >
          <div
            v-for="(col, c) in columns(videoGroups)"
            :key="c"
            class="min-w-0 space-y-4"
          >
            <ChapterCard
              v-for="g in col"
              :key="g.key"
              :name="cardName(g)"
              :sub="`${t('course.chapterN', { n: g.n })} | ${t('course.nVideos', { n: g.items.reduce((n, x) => n + x.videos, 0) })}`"

              :open="isOpen('vid', g)"
              :testid="`chapter-vid-${g.n || 0}`"
              @update:open="v => setOpen('vid', g, v)"
            >
              <ol class="py-2">
                <li
                  v-for="x in g.items"
                  :key="x.id"
                  :data-testid="`vt-${x.id}`"
                >
                  <button
                    type="button"
                    class="group flex w-full items-center gap-4 px-5 py-3 text-start transition-colors hover:bg-accented/30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                    :aria-expanded="open.has(x.id)"
                    :data-testid="`vt-toggle-${x.id}`"
                    @click="toggle(x.id)"
                  >
                    <TopicCircle
                      :n="x.n"
                      :state="x.locked ? 'locked' : 'idle'"
                    />
                    <span class="min-w-0 flex-1">
                      <span class="block font-semibold text-highlighted group-hover:text-primary">{{ keepTogether(x.title) }}</span>
                      <span class="mt-0.5 block text-sm text-muted">
                        {{ t('course.nVideos', { n: x.videos }) }}<template v-if="x.seconds"> · {{ clock(x.seconds) }}</template>
                        <span
                          v-if="x.locked"
                          class="text-warning"
                        > · {{ t('course.locked') }}</span>
                      </span>
                    </span>
                    <UIcon
                      name="i-lucide-chevron-down"
                      class="size-5 shrink-0 text-muted transition-transform duration-200"
                      :class="open.has(x.id) && 'rotate-180'"
                    />
                  </button>
                  <div
                    v-if="open.has(x.id)"
                    :class="hasChapters ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'"
                    class="grid gap-3 px-5 pb-4"
                  >
                    <NuxtLink
                      v-for="(v, k) in x.clips"
                      :key="v.blockId"
                      :to="`/app/lesson/${x.id}/theory#block-${v.blockId}`"
                      class="group/v overflow-hidden rounded-xl border border-default bg-default transition-[border-color,translate] duration-200 hover:-translate-y-0.5 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      :data-testid="`clip-${v.blockId}`"
                    >
                      <span class="relative grid aspect-video place-items-center overflow-hidden bg-primary/8">
                        <img
                          v-if="v.posterUrl"
                          :src="v.posterUrl"
                          alt=""
                          class="absolute inset-0 size-full object-cover"
                          loading="lazy"
                        >
                        <span class="relative grid size-12 place-items-center rounded-full bg-primary text-inverted shadow-lg shadow-primary/30 transition-transform duration-200 group-hover/v:scale-110">
                          <UIcon
                            :name="x.locked ? 'i-lucide-lock' : 'i-lucide-play'"
                            class="size-5"
                            :class="!x.locked && 'translate-x-0.5'"
                          />
                        </span>
                        <span
                          v-if="v.seconds"
                          class="absolute end-2 bottom-2 rounded-md bg-black/65 px-1.5 py-0.5 text-xs font-semibold text-white tabular"
                        >{{ clock(v.seconds) }}</span>
                        <span
                          v-if="v.watched"
                          class="absolute inset-x-0 bottom-0 h-1 bg-black/10"
                        >
                          <span
                            class="block h-full bg-primary"
                            :style="{ width: `${v.watched}%` }"
                          />
                        </span>
                      </span>
                      <span class="block px-3 py-2.5 text-sm font-semibold text-highlighted group-hover/v:text-primary">
                        {{ v.title || t('course.videoN', { n: k + 1 }) }}
                      </span>
                    </NuxtLink>
                  </div>
                </li>
              </ol>
            </ChapterCard>
          </div>
        </div>
      </section>

      <!-- Testlar: each topic's timed test. -->
      <section
        v-else
        role="tabpanel"
        class="space-y-3"
      >
        <p
          v-if="withTests.length"
          class="flex items-center gap-2 text-sm text-muted"
        >
          <UIcon
            name="i-lucide-info"
            class="size-4 shrink-0"
          />
          {{ t('course.testsNote') }}
        </p>
        <UEmpty
          v-if="!withTests.length"
          icon="i-lucide-timer"
          :title="t('course.noTests')"
          :description="t('course.noTestsDesc')"
        />
        <div
          v-else
          class="grid items-start gap-4"
          :class="hasChapters && 'lg:grid-cols-2'"
        >
          <div
            v-for="(col, c) in columns(testGroups)"
            :key="c"
            class="min-w-0 space-y-4"
          >
            <ChapterCard
              v-for="g in col"
              :key="g.key"
              :name="cardName(g)"
              :sub="`${t('course.chapterN', { n: g.n })} | ${t('course.nTests', { n: g.items.length })}`"
              :done="g.items.filter(x => x.test.last?.finished).length"
              :total="g.items.length"
              :open="isOpen('test', g)"
              :testid="`chapter-test-${g.n || 0}`"
              @update:open="v => setOpen('test', g, v)"
            >
              <ol class="py-2">
                <li
                  v-for="(x, i) in g.items"
                  :key="x.id"
                  class="relative flex items-center gap-4 px-5 py-3"
                  :data-testid="`test-${x.id}`"
                >
                  <TopicRail
                    :up="i > 0 ? !!g.items[i - 1]!.test.last?.finished : null"
                    :down="i < g.items.length - 1 ? !!x.test.last?.finished : null"
                  />
                  <TopicCircle
                    :n="x.n"
                    :state="circle(x, !!x.test.last?.finished)"
                    :busy="busy === `test-${x.id}`"
                  />
                  <span class="min-w-0 flex-1">
                    <span class="block font-semibold text-highlighted">{{ keepTogether(x.title) }}</span>
                    <span class="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                      <span class="inline-flex items-center gap-1">
                        <UIcon
                          name="i-lucide-timer"
                          class="size-3.5"
                        />{{ t('course.testMeta', { n: x.test.questions, m: x.test.minutes }) }}
                      </span>
                      <span
                        v-if="testLine(x)"
                        class="font-medium"
                        :class="x.locked ? 'text-warning' : x.test.last?.finished ? 'text-success' : 'text-primary'"
                        :data-testid="`test-last-${x.id}`"
                      >· {{ testLine(x) }}</span>
                    </span>
                  </span>
                  <UButton
                    v-if="x.test.last?.finished"
                    :to="`/app/results/${x.test.last.id}`"
                    icon="i-lucide-chart-column"
                    color="neutral"
                    variant="ghost"
                    :aria-label="t('course.testResult')"
                    class="max-sm:hidden"
                  />
                  <UButton
                    v-if="!x.locked"
                    :label="testAction(x)"
                    :color="x.test.last && !x.test.last.finished ? 'primary' : 'neutral'"
                    :variant="x.test.last && !x.test.last.finished ? 'solid' : 'outline'"
                    :loading="busy === `test-${x.id}`"
                    :data-testid="`test-start-${x.id}`"
                    @click="openTest(x)"
                  />
                  <UIcon
                    v-else
                    name="i-lucide-lock"
                    class="size-5 shrink-0 text-warning"
                  />
                </li>
              </ol>
            </ChapterCard>
          </div>
        </div>
      </section>
    </div>
  </PlayerShell>
</template>
