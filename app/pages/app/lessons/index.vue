<script setup lang="ts">
/** Darslar: the teacher's video courses for the student's school, each with its progress. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('app.lessons'), robots: 'noindex' })

const { data } = await useFetch<CourseCard[]>('/api/lessons', { query: { lang: locale } })
const pct = (c: CourseCard) => (c.lessons ? Math.round((c.done / c.lessons) * 100) : 0)
const TONES = ['bg-primary/10 text-primary', 'bg-warning/15 text-warning-700 dark:text-warning-300', 'bg-success/15 text-success-700 dark:text-success-300', 'bg-info/15 text-info-700 dark:text-info-300']
</script>

<template>
  <UDashboardPanel id="lessons">
    <template #header>
      <StudentNavbar :title="t('app.lessons')" />
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-6xl space-y-6">
        <div class="flex items-center gap-4 rounded-2xl bg-primary/8 p-5 ring-1 ring-primary/15">
          <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-inverted">
            <UIcon
              name="i-lucide-play"
              class="size-6"
            />
          </span>
          <div class="min-w-0">
            <h1 class="text-lg font-bold text-highlighted">
              {{ t('les.heroTitle') }}
            </h1>
            <p class="text-sm text-muted">
              {{ t('les.heroDesc') }}
            </p>
          </div>
        </div>

        <UEmpty
          v-if="!data?.length"
          icon="i-lucide-clapperboard"
          :title="t('les.none')"
          :description="t('les.noneDesc')"
          data-testid="lessons-empty"
        />
        <div
          v-else
          class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <NuxtLink
            v-for="(c, i) in data"
            :key="c.id"
            :to="`/app/lessons/${c.slug}`"
            class="group flex flex-col overflow-hidden rounded-2xl border border-default bg-default transition hover:border-accented hover:shadow-sm"
            :data-testid="`course-${c.slug}`"
          >
            <div
              class="relative grid aspect-[16/9] place-items-center"
              :class="c.coverUrl ? 'bg-elevated' : TONES[i % TONES.length]"
            >
              <img
                v-if="c.coverUrl"
                :src="c.coverUrl"
                alt=""
                class="size-full object-cover"
                loading="lazy"
              >
              <UIcon
                v-else
                name="i-lucide-book-open-text"
                class="size-12 opacity-80"
              />
              <UBadge
                v-if="c.premium"
                icon="i-lucide-lock"
                :label="t('les.premium')"
                color="warning"
                variant="solid"
                class="absolute end-3 top-3"
              />
            </div>
            <div class="flex flex-1 flex-col gap-3 p-4">
              <div class="space-y-1">
                <h2 class="line-clamp-2 font-bold text-highlighted group-hover:text-primary">
                  {{ c.title }}
                </h2>
                <p
                  v-if="c.description"
                  class="line-clamp-2 text-sm text-muted"
                >
                  {{ c.description }}
                </p>
              </div>
              <div class="mt-auto space-y-2">
                <div class="flex items-center justify-between gap-2 text-xs text-muted">
                  <span>{{ t('les.nLessons', { n: c.lessons }) }}<template v-if="c.seconds"> · {{ t('les.nMin', { n: minutes(c.seconds) }) }}</template></span>
                  <span class="font-semibold tabular text-toned">{{ c.done }}/{{ c.lessons }}</span>
                </div>
                <UProgress
                  :model-value="pct(c)"
                  size="xs"
                />
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
