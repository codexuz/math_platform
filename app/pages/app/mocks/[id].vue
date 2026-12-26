<script setup lang="ts">
/** A mock test before it starts: what it covers, its time, the earlier tries, and the button that starts or goes on with one. */
import { whenText } from '#shared/utils/when'

definePageMeta({ layout: false, middleware: 'auth' })
const { t, locale } = useI18n()
const id = Number(useRoute().params.id)
const { data, error } = await useFetch<MockView>(`/api/mocks/${id}`, { query: { lang: locale } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: 'Not found', fatal: true })
useSeoMeta({ title: () => data.value?.title ?? '', robots: 'noindex' })
useHead({ bodyAttrs: { class: 'game' } })
const m = computed(() => data.value!)
const { start, busy } = useStart()
const POSES: Record<MockState, string> = { new: '/img/prep/mascot-pencil.webp', going: '/img/mascot.webp', done: '/img/prep/mascot-flag.webp' }
const facts = computed(() => [
  ...(m.value.units ? [{ icon: 'i-lucide-route', label: t(...unitsText(m.value.units)) }] : []),
  { icon: 'i-lucide-list-checks', label: t('les.nQuestions', { n: m.value.questions }) },
  { icon: 'i-lucide-clock-3', label: t('hub.minutes', { n: m.value.minutes }) },
  { icon: 'i-lucide-rotate-ccw', label: t('task.triesAny') }
])
const closed = computed(() => (m.value.locked ? t('mock.locked') : m.value.questions ? '' : t('mock.notReady')))
</script>

<template>
  <LessonPage
    :title="m.course"
    back="/app/tests"
  >
    <div class="space-y-6">
      <div class="flex flex-col items-center gap-3 text-center">
        <img
          :src="POSES[m.state]"
          alt=""
          class="h-36 object-contain"
        >
        <h2 class="text-2xl leading-tight font-extrabold text-balance text-highlighted sm:text-3xl">
          {{ m.title }}
        </h2>
        <p
          class="font-bold text-primary"
          data-testid="mock-state"
        >
          {{ closed || t(m.state === 'done' ? 'mock.done' : `task.say.${m.state}`) }}
        </p>
        <p
          v-if="m.summary"
          class="max-w-prose whitespace-pre-line text-toned"
        >
          {{ m.summary }}
        </p>
      </div>
      <ul class="grid gap-3">
        <li
          v-for="f in facts"
          :key="f.icon"
          class="flex items-center gap-2.5 rounded-2xl border-2 border-accented bg-default px-3 py-3"
        >
          <UIcon
            :name="f.icon"
            class="size-6 shrink-0 text-primary"
          />
          <span class="min-w-0 text-[0.95rem] leading-tight font-bold text-highlighted">{{ f.label }}</span>
        </li>
      </ul>
      <ul class="space-y-1.5 text-sm text-muted">
        <li>{{ t('mock.clock') }}</li>
        <li>{{ t('task.rule.end') }}</li>
      </ul>

      <section
        v-if="m.history.length"
        class="space-y-3"
        data-testid="history"
      >
        <h3 class="text-lg font-extrabold text-highlighted">
          {{ t('task.history') }}
        </h3>
        <ul class="divide-y-2 divide-accented overflow-hidden rounded-2xl border-2 border-accented">
          <li
            v-for="a in m.history"
            :key="a.id"
          >
            <NuxtLink
              :to="tryPlace(true).result(a.id)"
              class="flex items-center gap-3 px-4 py-3 hover:bg-elevated/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <span class="w-14 text-lg font-extrabold text-highlighted tabular">{{ a.percent }}%</span>
              <span class="flex-1 text-sm text-muted">{{ whenText(a.at, locale) }}</span>
              <span class="text-sm font-bold text-primary">{{ t('task.view') }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
    <template #foot>
      <UButton
        v-if="closed"
        :label="t('mock.all')"
        to="/app/tests"
        size="xl"
        block
      />
      <UButton
        v-else
        :label="t(m.openTry ? 'task.resume' : m.history.length ? 'task.retry' : 'task.start')"
        size="xl"
        block
        :loading="!!busy"
        data-testid="mock-start"
        @click="start({ mode: 'mock', mockId: id })"
      />
    </template>
  </LessonPage>
</template>
