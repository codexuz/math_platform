<script setup lang="ts">
/** The Practice tab, as in the app: the mock tests of the course, level by level, each with where the learner stands in it. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
const route = useRoute()
const level = computed(() => Number(route.query.level) || undefined)
const { data, error } = await useFetch<MocksView>('/api/mocks', { query: { level, lang: locale } })
useSeoMeta({ title: () => t('mock.title'), robots: 'noindex' })
const pick = (l: PathLevel) => navigateTo({ query: { level: l.id } }, { replace: true })
</script>

<template>
  <UDashboardPanel id="practice">
    <template #header>
      <StudentNavbar :title="t('mock.title')" />
    </template>
    <template #body>
      <div class="game mx-auto w-full max-w-2xl">
        <h1 class="mb-3 text-2xl font-extrabold text-highlighted lg:hidden">
          {{ t('mock.title') }}
        </h1>
        <PathLevelTabs
          v-if="data?.level && data.levels.length > 1"
          :levels="data.levels"
          :current="data.level"
          class="-mx-4 mb-4 sm:-mx-6 sm:px-6!"
          @pick="pick"
        />
        <template v-if="data?.tests.length">
          <MascotSays
            :text="t('mock.say')"
            pose="/img/prep/mascot-pencil.webp"
            class="mb-6"
          />
          <ul class="space-y-3.5">
            <li
              v-for="m in data.tests"
              :key="m.id"
            >
              <NuxtLink
                :to="`/app/mocks/${m.id}`"
                class="tile flex items-center gap-4 px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-primary"
                :data-testid="`mock-${m.id}`"
              >
                <span
                  class="grid size-14 shrink-0 place-items-center rounded-2xl"
                  :class="m.state === 'done' ? 'bg-jade-soft text-success' : 'bg-violet-soft text-primary'"
                >
                  <UIcon
                    :name="m.locked ? 'i-lucide-lock' : m.state === 'done' ? 'i-lucide-check' : 'i-lucide-timer'"
                    class="size-7"
                  />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-lg leading-tight font-extrabold text-highlighted">{{ m.title }}</span>
                  <span class="mt-0.5 block truncate text-sm text-muted">{{ t('les.nQuestions', { n: m.questions }) }}, {{ t('hub.minutes', { n: m.minutes }) }}</span>
                  <span
                    v-if="m.state !== 'new'"
                    class="mt-0.5 block truncate text-sm font-bold"
                    :class="m.state === 'going' ? 'text-primary' : 'text-toned'"
                  >{{ m.state === 'going' ? t('mock.going') : t('mock.best', { n: m.best! }) }}</span>
                </span>
                <UIcon
                  name="i-lucide-chevron-right"
                  class="size-6 shrink-0 text-muted"
                />
              </NuxtLink>
            </li>
          </ul>
        </template>
        <div
          v-else
          class="flex flex-col items-center gap-4 py-10 text-center text-muted"
        >
          <img
            src="/img/empty.webp"
            alt=""
            class="size-32 object-contain"
          >
          <p>{{ error && error.statusCode !== 404 ? t('err.generic') : t('mock.empty') }}</p>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
