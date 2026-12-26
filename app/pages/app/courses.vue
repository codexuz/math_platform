<script setup lang="ts">
/** Every course the learner can take, with how far they are in each. Choosing one opens its path. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('hub.courses'), robots: 'noindex' })
const { data, error, refresh } = await useFetch<PathView>('/api/path', { key: 'path', query: { lang: locale } })
const courses = computed(() => [...(data.value?.courses ?? [])].sort((a, b) => Number(b.id === data.value?.course.id) - Number(a.id === data.value?.course.id)))
const percent = (c: PathCourse) => percentOf(c.done, c.lessons)
const showError = useApiError()
const busy = ref(0)
async function open(c: PathCourse) {
  busy.value = c.id
  try {
    if (c.id !== data.value?.course.id) {
      await $fetch('/api/path/course', { method: 'PUT', body: { courseId: c.id } })
      await Promise.all([refresh(), refreshNuxtData('me')])
    }
    await navigateTo('/app')
  } catch (e) {
    showError(e)
  } finally {
    busy.value = 0
  }
}
</script>

<template>
  <UDashboardPanel id="courses">
    <template #header>
      <StudentNavbar :title="t('hub.courses')" />
    </template>
    <template #body>
      <div class="mx-auto w-full max-w-4xl space-y-6">
        <div>
          <h1 class="text-2xl font-extrabold text-highlighted">
            {{ t('hub.courses') }}
          </h1>
          <p class="text-muted">
            {{ t('hub.coursesSub') }}
          </p>
        </div>
        <ul class="grid gap-4 sm:grid-cols-2">
          <li
            v-for="c in courses"
            :key="c.id"
          >
            <button
              type="button"
              class="tile flex size-full items-center gap-4 p-4 text-start focus-visible:outline-3 focus-visible:outline-primary"
              :class="c.id === data?.course.id ? 'tile-on' : ''"
              :disabled="!!busy"
              :data-testid="`course-card-${c.id}`"
              @click="open(c)"
            >
              <span class="grid size-16 shrink-0 place-items-center rounded-2xl bg-violet-soft"><CourseSign
                :emoji="c.emoji"
                size="2xl"
              /></span>
              <span class="min-w-0 flex-1">
                <span
                  v-if="c.id === data?.course.id"
                  class="block text-sm font-bold text-primary"
                >{{ t('hub.now') }}</span>
                <span class="block text-lg leading-tight font-extrabold text-highlighted">{{ c.title }}</span>
                <span
                  v-if="c.description"
                  class="mt-0.5 line-clamp-2 text-sm text-muted"
                >{{ c.description }}</span>
                <span class="mt-2 flex items-center gap-3">
                  <span class="h-2.5 flex-1 overflow-hidden rounded-full bg-accented"><span
                    class="block h-full rounded-full bg-correct"
                    :style="{ width: `${percent(c)}%` }"
                  /></span>
                  <span class="text-sm font-bold text-highlighted tabular">{{ percent(c) }}%</span>
                </span>
                <span class="mt-1 block text-sm text-muted">{{ c.premium ? t('g.map.premium') : t('hub.lessonsOf', { done: c.done, total: c.lessons }) }}</span>
              </span>
              <UIcon
                :name="busy === c.id ? 'i-lucide-loader-circle' : 'i-lucide-chevron-right'"
                class="size-6 shrink-0 text-muted"
                :class="busy === c.id ? 'animate-spin' : ''"
              />
            </button>
          </li>
        </ul>
        <div
          v-if="!courses.length"
          class="flex flex-col items-center gap-4 py-16 text-center text-muted"
        >
          <img
            src="/img/empty.webp"
            alt=""
            class="size-32 object-contain"
          >
          <p>{{ error && error.statusCode !== 404 ? t('err.generic') : t('g.map.empty') }}</p>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
