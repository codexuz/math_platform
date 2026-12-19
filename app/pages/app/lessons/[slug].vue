<script setup lang="ts">
/** A course (one book): its lessons in order, grouped by section, with done ticks and locks. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const { data, error } = await useFetch<CourseView>(() => `/api/lessons/courses/${route.params.slug}`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title ?? t('app.lessons'), robots: 'noindex' })

type Row = CourseLessonRow & { n: number }
/** Runs of lessons that share a section, in course order. */
const groups = computed(() => {
  const out: { section: string | null, rows: Row[] }[] = []
  ;(data.value?.lessons ?? []).forEach((l, i) => {
    const last = out[out.length - 1]
    if (last && last.section === l.section) last.rows.push({ ...l, n: i + 1 })
    else out.push({ section: l.section, rows: [{ ...l, n: i + 1 }] })
  })
  return out
})
const done = computed(() => data.value?.lessons.filter(l => l.done).length ?? 0)
const total = computed(() => data.value?.lessons.length ?? 0)
const seconds = computed(() => data.value?.lessons.reduce((n, l) => n + l.durationSec, 0) ?? 0)
/** Where to carry on: the first started-but-not-done lesson, else the first not done. */
const resume = computed(() => {
  const ls = (data.value?.lessons ?? []).filter(l => !l.locked)
  return ls.find(l => l.started && !l.done) ?? ls.find(l => !l.done) ?? null
})
</script>

<template>
  <UDashboardPanel id="course">
    <template #header>
      <StudentNavbar :title="t('app.lessons')" />
    </template>

    <template #body>
      <div
        v-if="data"
        class="mx-auto w-full max-w-4xl space-y-6"
      >
        <UButton
          :label="t('app.lessons')"
          icon="i-lucide-arrow-left"
          to="/app/lessons"
          color="neutral"
          variant="link"
          class="-ms-2"
        />
        <div class="flex flex-col gap-5 rounded-2xl border border-default bg-default p-5 sm:flex-row sm:items-center">
          <div class="min-w-0 flex-1 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge
                v-if="data.draft"
                :label="t('les.draft')"
                color="neutral"
                variant="subtle"
              />
              <UBadge
                v-if="data.premium"
                icon="i-lucide-lock"
                :label="t('les.premium')"
                color="warning"
                variant="subtle"
              />
            </div>
            <h1 class="text-2xl font-extrabold tracking-tight text-highlighted">
              {{ data.title }}
            </h1>
            <p
              v-if="data.description"
              class="text-muted"
            >
              {{ data.description }}
            </p>
            <p class="text-sm text-muted">
              {{ t('les.nLessons', { n: total }) }}<template v-if="seconds">
                · {{ t('les.nMin', { n: minutes(seconds) }) }}
              </template>
              · {{ t('les.doneOf', { done, total }) }}
            </p>
            <UProgress
              :model-value="total ? Math.round(done / total * 100) : 0"
              size="sm"
              class="max-w-sm"
            />
          </div>
          <UButton
            v-if="resume"
            :label="resume.started ? t('les.continue') : done ? t('les.next') : t('les.start')"
            icon="i-lucide-play"
            size="xl"
            class="justify-center sm:min-w-44"
            :to="`/app/lesson/${resume.id}`"
            data-testid="course-resume"
          />
        </div>

        <UEmpty
          v-if="!total"
          icon="i-lucide-clapperboard"
          :title="t('les.none')"
        />
        <section
          v-for="(g, gi) in groups"
          :key="gi"
          class="space-y-2"
        >
          <h2
            v-if="g.section"
            class="px-1 text-sm font-bold tracking-wide text-muted uppercase"
          >
            {{ g.section }}
          </h2>
          <ol class="divide-y divide-default overflow-hidden rounded-2xl border border-default bg-default">
            <li
              v-for="l in g.rows"
              :key="l.id"
            >
              <NuxtLink
                :to="`/app/lesson/${l.id}`"
                class="flex items-center gap-3 px-4 py-3 transition hover:bg-elevated/60"
                :data-testid="`lesson-row-${l.id}`"
              >
                <span
                  class="grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold tabular"
                  :class="l.done ? 'bg-success text-inverted' : l.started ? 'bg-primary/10 text-primary ring-2 ring-primary/40' : 'bg-elevated text-toned'"
                >
                  <UIcon
                    v-if="l.done"
                    name="i-lucide-check"
                    class="size-5 stroke-3"
                  />
                  <template v-else>{{ l.n }}</template>
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate font-semibold text-highlighted">{{ l.title }}</span>
                  <span class="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
                    <span
                      v-if="l.videos"
                      class="inline-flex items-center gap-1"
                    ><UIcon name="i-lucide-play-circle" />{{ l.durationSec ? t('les.nMin', { n: minutes(l.durationSec) }) : t('les.nVideos', { n: l.videos }) }}</span>
                    <span
                      v-if="l.exercises"
                      class="inline-flex items-center gap-1"
                    ><UIcon name="i-lucide-pencil-line" />{{ t('les.nExercises', { n: l.exercises }) }}</span>
                    <span
                      v-if="l.files"
                      class="inline-flex items-center gap-1"
                    ><UIcon name="i-lucide-paperclip" />{{ t('les.nFiles', { n: l.files }) }}</span>
                    <span v-if="!l.videos && !l.exercises && !l.files">{{ t('les.soon') }}</span>
                  </span>
                </span>
                <UBadge
                  v-if="l.draft"
                  :label="t('les.draft')"
                  color="neutral"
                  variant="subtle"
                  size="sm"
                />
                <UIcon
                  :name="l.locked ? 'i-lucide-lock' : 'i-lucide-chevron-right'"
                  class="size-5 shrink-0"
                  :class="l.locked ? 'text-warning' : 'text-dimmed'"
                  :aria-label="l.locked ? t('les.premium') : undefined"
                />
              </NuxtLink>
            </li>
          </ol>
        </section>
      </div>
    </template>
  </UDashboardPanel>
</template>
