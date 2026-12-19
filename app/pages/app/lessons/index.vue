<script setup lang="ts">
/**
 * Darslar: the teacher's courses for the student's school as cards (a coloured circle with the
 * book's number, its topics and video lessons, progress), and the mascot's card with the lesson to carry on with.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('app.lessons'), robots: 'noindex' })

const { data } = await useFetch<{ courses: CourseCard[], resume: LessonResume | null }>('/api/lessons', { query: { lang: locale } })
const courses = computed(() => data.value?.courses ?? [])
const resume = computed(() => data.value?.resume ?? null)
/** Progress counts only topics with problems: solved ones of them. */
const pct = (c: CourseCard) => (c.graded ? Math.round((c.done / c.graded) * 100) : 0)
</script>

<template>
  <UDashboardPanel id="lessons">
    <template #header>
      <StudentNavbar :title="t('app.lessons')" />
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-6xl">
        <UEmpty
          v-if="!courses.length"
          icon="i-lucide-clapperboard"
          :title="t('les.none')"
          :description="t('les.noneDesc')"
          data-testid="lessons-empty"
        />
        <div
          v-else
          class="grid items-start gap-6"
          :class="resume ? 'lg:grid-cols-[1fr_22rem]' : ''"
        >
          <!-- What to carry on with, said by the mascot (first on phones). -->
          <div
            v-if="resume"
            class="overflow-hidden rounded-2xl border border-default bg-default lg:sticky lg:top-4 lg:order-last"
            data-testid="lessons-resume"
          >
            <div class="relative flex h-40 items-end justify-end bg-warning/15 px-4">
              <p class="absolute start-4 top-4 max-w-[58%] rounded-2xl rounded-bl-none bg-default p-3 text-sm font-medium text-highlighted shadow-sm">
                {{ resume.started ? t('les.sayContinue', { lesson: resume.title }) : t('les.sayStart', { lesson: resume.title }) }}
              </p>
              <img
                src="/img/prep/mascot-pencil.webp"
                alt=""
                class="h-36"
              >
            </div>
            <div class="space-y-3 p-4">
              <div class="space-y-0.5">
                <p class="truncate font-semibold text-highlighted">
                  {{ resume.title }}
                </p>
                <div class="flex items-center justify-between gap-2 text-sm text-muted">
                  <span class="truncate">{{ resume.course.title }}</span>
                  <span class="tabular">{{ resume.course.pct }}%</span>
                </div>
              </div>
              <UProgress
                :model-value="resume.course.pct"
                size="sm"
                color="warning"
              />
              <UButton
                :label="resume.started ? t('les.continue') : t('les.start')"
                color="warning"
                size="lg"
                block
                class="game"
                :to="`/app/lessons/${resume.course.slug}`"
                data-testid="lessons-resume-go"
              />
            </div>
          </div>

          <section class="space-y-3">
            <h1 class="text-lg font-bold text-highlighted">
              {{ t('les.pick') }}
            </h1>
            <div
              class="grid grid-cols-2 gap-3"
              :class="resume ? 'xl:grid-cols-3' : 'md:grid-cols-3 xl:grid-cols-4'"
            >
              <NuxtLink
                v-for="(c, i) in courses"
                :key="c.id"
                :to="`/app/lessons/${c.slug}`"
                class="group flex flex-col gap-3 rounded-2xl border-2 p-3 transition sm:p-4"
                :class="resume?.course.slug === c.slug ? 'border-primary bg-primary/5' : 'border-default bg-default hover:border-accented'"
                :data-testid="`course-${c.slug}`"
              >
                <div class="flex items-start justify-between gap-2">
                  <CourseMark
                    :title="c.title"
                    :cover="c.coverUrl"
                    :index="i"
                  />
                  <UIcon
                    v-if="c.premium"
                    name="i-lucide-lock"
                    class="size-5 text-warning"
                    :aria-label="t('les.premium')"
                  />
                  <UIcon
                    v-else
                    name="i-lucide-star"
                    class="size-6"
                    :class="pct(c) === 100 ? 'fill-warning text-warning' : resume?.course.slug === c.slug ? 'fill-warning/80 text-warning' : 'text-dimmed'"
                    aria-hidden="true"
                  />
                </div>
                <h2 class="line-clamp-2 min-h-[2.5em] font-bold leading-tight text-highlighted group-hover:text-primary">
                  {{ keepTogether(c.title) }}
                </h2>
                <div class="mt-auto space-y-1.5">
                  <div class="flex items-center justify-between gap-2 text-xs text-muted">
                    <span class="truncate">{{ t('course.tabTopics', { n: c.lessons }) }}<template v-if="c.videos"> · {{ t('les.nVideos', { n: c.videos }) }}</template></span>
                    <span class="tabular">{{ pct(c) }}%</span>
                  </div>
                  <UProgress
                    :model-value="pct(c)"
                    size="xs"
                  />
                </div>
              </NuxtLink>
            </div>
          </section>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
