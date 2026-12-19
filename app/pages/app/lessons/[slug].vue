<script setup lang="ts">
/**
 * A course (one book), laid out like Ziyoly's topic list: count chips and a course switcher on top,
 * then the lessons in two columns as cards that unfold into a numbered line of their steps (videos,
 * notes, files) ending with a flag on the exercise.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const { data, error } = await useFetch<CourseView>(() => `/api/lessons/courses/${route.params.slug}`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
const { data: all } = await useFetch<{ courses: CourseCard[] }>('/api/lessons', { query: { lang: locale } })
useSeoMeta({ title: () => data.value?.title ?? t('app.lessons'), robots: 'noindex' })

const lessons = computed(() => data.value?.lessons ?? [])
type Row = CourseLessonRow & { n: number }
/** Runs of lessons that share a section, in course order. */
const groups = computed(() => {
  const out: { section: string | null, rows: Row[] }[] = []
  lessons.value.forEach((l, i) => {
    const last = out[out.length - 1]
    if (last && last.section === l.section) last.rows.push({ ...l, n: i + 1 })
    else out.push({ section: l.section, rows: [{ ...l, n: i + 1 }] })
  })
  return out
})
const totals = computed(() => ({
  lessons: lessons.value.length,
  videos: lessons.value.reduce((n, l) => n + l.videos, 0),
  exercises: lessons.value.reduce((n, l) => n + l.exercises, 0),
  done: lessons.value.filter(l => l.done).length
}))

// The first lesson still to do starts unfolded, as on Ziyoly.
const open = ref(new Set<number>())
const first = lessons.value.find(l => !l.done && !l.locked && l.steps.length) ?? lessons.value.find(l => l.steps.length)
if (first) open.value.add(first.id)
function toggle(id: number) {
  const s = new Set(open.value)
  if (s.has(id)) s.delete(id)
  else s.add(id)
  open.value = s
}

const courseItems = computed(() => (all.value?.courses ?? []).map(c => ({ label: c.title, value: c.slug })))
const slug = computed({ get: () => String(route.params.slug), set: v => navigateTo(`/app/lessons/${v}`) })
const courseIndex = computed(() => Math.max(0, (all.value?.courses ?? []).findIndex(c => c.slug === route.params.slug)))

const ICON: Record<BlockKind, string> = { video: 'i-lucide-play', text: 'i-lucide-text', file: 'i-lucide-paperclip', exercise: 'i-lucide-flag' }
const stepTitle = (s: LessonStep) => s.title || t(`les.step.${s.kind}`)
function stepMeta(s: LessonStep) {
  if (s.kind === 'video') return [s.seconds ? t('les.nMin', { n: minutes(s.seconds) }) : null, s.count ? t('les.nProblems', { n: s.count }) : null].filter(Boolean).join(' · ')
  if (s.kind === 'exercise') return t('les.nQuestions', { n: s.count })
  return ''
}
/** The step to carry on with: the first one not done yet. */
const nextStep = (l: CourseLessonRow) => l.steps.findIndex(s => !s.done)
const Link = resolveComponent('NuxtLink')
const stepsDone = (l: CourseLessonRow) => l.steps.filter(s => s.done).length
</script>

<template>
  <UDashboardPanel id="course">
    <template #header>
      <StudentNavbar :title="t('app.lessons')" />
    </template>

    <template #body>
      <div
        v-if="data"
        class="mx-auto w-full max-w-6xl space-y-5"
      >
        <div class="flex items-center gap-3">
          <UButton
            icon="i-lucide-arrow-left"
            to="/app/lessons"
            color="neutral"
            variant="ghost"
            :aria-label="t('app.lessons')"
          />
          <CourseMark
            :title="data.title"
            :cover="data.coverUrl"
            :index="courseIndex"
            size="sm"
          />
          <div class="min-w-0 flex-1">
            <h1 class="truncate text-lg font-bold text-highlighted sm:text-xl">
              {{ keepTogether(data.title) }}
            </h1>
            <p class="text-xs text-muted">
              {{ t('les.doneOf', { done: totals.done, total: totals.lessons }) }}
            </p>
          </div>
          <UBadge
            v-if="data.draft"
            :label="t('les.draft')"
            color="neutral"
            variant="subtle"
          />
        </div>

        <!-- Count chips and the course switcher. -->
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <div class="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1">
            <span class="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/8 px-3 py-1.5 text-sm font-semibold text-primary">
              <UIcon
                name="i-lucide-book-open-text"
                class="size-4"
              />{{ t('les.nLessons', { n: totals.lessons }) }}
            </span>
            <span
              v-if="totals.videos"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-default bg-default px-3 py-1.5 text-sm text-toned"
            >
              <UIcon
                name="i-lucide-video"
                class="size-4"
              />{{ t('les.nVideos', { n: totals.videos }) }}
            </span>
            <span
              v-if="totals.exercises"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-default bg-default px-3 py-1.5 text-sm text-toned"
            >
              <UIcon
                name="i-lucide-pencil-line"
                class="size-4"
              />{{ t('les.nExercises', { n: totals.exercises }) }}
            </span>
          </div>
          <USelect
            v-if="courseItems.length > 1"
            v-model="slug"
            :items="courseItems"
            color="neutral"
            variant="outline"
            class="w-full shrink-0 sm:w-56"
            :aria-label="t('les.pick')"
            data-testid="course-switch"
          />
        </div>

        <UEmpty
          v-if="!lessons.length"
          icon="i-lucide-clapperboard"
          :title="t('les.none')"
        />
        <section
          v-for="(g, gi) in groups"
          :key="gi"
          class="space-y-3"
        >
          <h2
            v-if="g.section"
            class="px-1 text-sm font-bold tracking-wide text-muted uppercase"
          >
            {{ g.section }}
          </h2>
          <div class="columns-1 gap-4 lg:columns-2">
            <article
              v-for="l in g.rows"
              :key="l.id"
              class="mb-4 break-inside-avoid overflow-hidden rounded-2xl transition-colors duration-200"
              :class="open.has(l.id) && !l.locked ? 'bg-primary/7' : 'bg-elevated/70'"
              :data-testid="`lesson-card-${l.id}`"
            >
              <component
                :is="l.locked || !l.steps.length ? Link : 'button'"
                v-bind="l.locked || !l.steps.length ? { to: `/app/lesson/${l.id}` } : { 'type': 'button', 'aria-expanded': open.has(l.id) }"
                class="flex w-full items-stretch text-start"
                :data-testid="`lesson-row-${l.id}`"
                @click="!l.locked && l.steps.length && toggle(l.id)"
              >
                <span class="min-w-0 flex-1 space-y-1 p-4">
                  <span class="flex items-start gap-2">
                    <span
                      class="font-semibold"
                      :class="open.has(l.id) && !l.locked ? 'text-primary' : 'text-highlighted'"
                    >{{ l.title }}</span>
                    <UIcon
                      v-if="l.done"
                      name="i-lucide-circle-check"
                      class="mt-0.5 size-4 shrink-0 text-success"
                      :aria-label="t('les.done')"
                    />
                    <UBadge
                      v-if="l.draft"
                      :label="t('les.draft')"
                      color="neutral"
                      variant="subtle"
                      size="sm"
                    />
                  </span>
                  <span class="block text-sm text-toned">
                    {{ t('les.lessonNo', { n: l.n }) }}<span class="px-1.5 text-dimmed">|</span>{{ l.locked ? t('les.premium') : l.steps.length ? t('les.nSteps', { n: l.steps.length }) : t('les.soon') }}
                  </span>
                  <span
                    v-if="l.steps.length"
                    class="flex items-center gap-3 pt-1"
                  >
                    <UProgress
                      :model-value="l.steps.length ? Math.round(stepsDone(l) / l.steps.length * 100) : 0"
                      size="xs"
                      :color="l.done ? 'success' : 'primary'"
                      class="max-w-64"
                    />
                    <span class="text-xs font-medium tabular text-muted">{{ stepsDone(l) }}/{{ l.steps.length }}</span>
                  </span>
                </span>
                <span
                  class="grid w-14 shrink-0 place-items-center border-s"
                  :class="open.has(l.id) && !l.locked ? 'border-primary/15' : 'border-default/70'"
                >
                  <UIcon
                    :name="l.locked ? 'i-lucide-lock' : !l.steps.length ? 'i-lucide-chevron-right' : open.has(l.id) ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
                    class="size-5"
                    :class="l.locked ? 'text-warning' : 'text-muted'"
                  />
                </span>
              </component>

              <!-- The lesson's steps on a line; the one to carry on with is a band with its progress ring. -->
              <ol
                v-if="open.has(l.id) && !l.locked"
                class="pb-2"
              >
                <li
                  v-for="(s, si) in l.steps"
                  :key="s.id"
                  class="relative"
                  :class="si === nextStep(l) ? 'bg-primary/10' : ''"
                >
                  <!-- The rail: the half above a circle and the half below it, so rows of any height join up. -->
                  <span
                    v-if="si > 0"
                    class="absolute start-[2.375rem] top-0 bottom-1/2 w-0.5 -translate-x-1/2 rtl:translate-x-1/2"
                    :class="l.steps[si - 1]!.done ? 'bg-success' : 'bg-neutral-400 dark:bg-neutral-600'"
                    aria-hidden="true"
                  />
                  <span
                    v-if="si < l.steps.length - 1"
                    class="absolute start-[2.375rem] top-1/2 bottom-0 w-0.5 -translate-x-1/2 rtl:translate-x-1/2"
                    :class="s.done ? 'bg-success' : 'bg-neutral-400 dark:bg-neutral-600'"
                    aria-hidden="true"
                  />
                  <NuxtLink
                    :to="`/app/lesson/${l.id}#block-${s.id}`"
                    class="group flex items-center gap-4 px-4 py-3.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                    :data-testid="`step-${s.id}`"
                  >
                    <span
                      class="relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 font-semibold tabular"
                      :class="s.done ? 'border-success bg-success text-inverted' : si === nextStep(l) ? 'border-primary bg-primary text-inverted' : 'border-neutral-400 bg-default text-toned group-hover:border-primary dark:border-neutral-600'"
                    >
                      <UIcon
                        v-if="s.done"
                        name="i-lucide-check"
                        class="size-5 stroke-3"
                      />
                      <UIcon
                        v-else-if="s.kind === 'exercise' || s.kind === 'file'"
                        :name="ICON[s.kind]"
                        class="size-5"
                      />
                      <template v-else>{{ si + 1 }}</template>
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block font-medium text-highlighted group-hover:text-primary">{{ stepTitle(s) }}</span>
                      <span class="mt-0.5 block text-sm">
                        <span :class="s.done ? 'text-success' : si === nextStep(l) ? 'font-medium text-primary' : 'text-muted'">{{ s.done ? t('les.done') : s.started ? t('les.continue') : t('les.start') }}</span>
                        <span
                          v-if="stepMeta(s)"
                          class="text-dimmed"
                        > · {{ stepMeta(s) }}</span>
                      </span>
                    </span>
                    <!-- How much of the video was watched, as on Ziyoly. -->
                    <span
                      v-if="!s.done && s.pct > 0"
                      class="relative grid size-11 shrink-0 place-items-center rounded-full bg-default"
                      :aria-label="t('les.watched', { n: s.pct })"
                    >
                      <svg
                        viewBox="0 0 44 44"
                        class="absolute inset-0 -rotate-90"
                        aria-hidden="true"
                      >
                        <circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="none"
                          stroke-width="3.5"
                          class="stroke-primary/15"
                        />
                        <circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="none"
                          stroke-width="3.5"
                          stroke-linecap="round"
                          class="stroke-primary"
                          :stroke-dasharray="`${(s.pct / 100) * 113.1} 113.1`"
                        />
                      </svg>
                      <span class="text-[0.625rem] font-bold text-primary tabular">{{ s.pct }}%</span>
                    </span>
                  </NuxtLink>
                </li>
              </ol>
            </article>
          </div>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
