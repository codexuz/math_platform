<script setup lang="ts">
/**
 * Free school-entrance tests: chips for each school, a banner with the chosen school's format,
 * and a card per test with its rating, time, how many students took it, and Start / Continue.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('cat.title'), robots: 'noindex' })

interface Tpl { key: string, exam: PrepExam, name: string, timeMin: number, length: number, sections: { label: string, from: number, to: number, count: number }[] }
interface TestCard {
  id: number
  title: string
  template: string
  exam: PrepExam
  questions: number
  takers: number
  rating: number | null
  ratings: number
  attempts: number
  best: { id: number, scaled: number, correct: number } | null
  open: { id: number, deadline: string } | null
}
const { data } = await useFetch<{ exam: PrepExam, templates: Tpl[], tests: TestCard[] }>('/api/mocks', { query: { lang: locale } })
const { start, busy } = useStart()

const chip = ref<'all' | PrepExam | 'mine'>('all')
const chips = computed(() => [
  { value: 'all' as const, label: t('common.all') },
  ...PREP_EXAMS.map(e => ({ value: e, label: t(`cat.school.${e}`) })),
  { value: 'mine' as const, label: t('cat.mine') }
])
const ex = (key: string | null | undefined) => examByKey(key) ?? EXAMS[0]!
const tpl = (key: string) => data.value?.templates.find(x => x.key === key)
const shown = computed(() => (data.value?.tests ?? []).filter((m) => {
  if (chip.value === 'mine') return m.attempts > 0 || !!m.open
  if (chip.value === 'all') return true
  return m.exam === chip.value
}).sort((a, b) => Number(b.exam === data.value?.exam) - Number(a.exam === data.value?.exam)))
const titleOf = (m: TestCard) => `${m.title} — ${tpl(m.template)?.name ?? ''}`
/** The banner shows the chosen school, or the student's own one. */
const bannerExam = computed(() => ex((chip.value === 'all' || chip.value === 'mine') ? data.value?.exam ?? 'pm' : chip.value))
const bannerTemplates = computed(() => bannerExam.value.templates.map(tpl).filter(Boolean) as Tpl[])

const startOpen = ref<number | null>(null)
const chosen = computed(() => data.value?.tests.find(x => x.id === startOpen.value))
const chosenTpl = computed(() => (chosen.value ? tpl(chosen.value.template) : undefined))
function open(m: TestCard) {
  if (m.open) return navigateTo(`/app/mocks/${m.open.id}`)
  startOpen.value = m.id
}
</script>

<template>
  <UDashboardPanel id="mocks">
    <template #header>
      <StudentNavbar :title="t('nav2.tests')" />
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-6xl space-y-6">
        <div class="space-y-2">
          <h1 class="text-2xl font-extrabold text-highlighted sm:text-3xl">
            {{ t('cat.title') }}
          </h1>
          <p class="max-w-3xl text-muted">
            {{ t('cat.sub') }}
          </p>
        </div>
        <div
          class="flex flex-wrap gap-2"
          role="tablist"
          data-testid="test-tabs"
        >
          <UButton
            v-for="c in chips"
            :key="c.value"
            :label="c.label"
            role="tab"
            :aria-selected="chip === c.value"
            size="lg"
            :color="chip === c.value ? 'primary' : 'neutral'"
            :variant="chip === c.value ? 'soft' : 'outline'"
            :class="chip === c.value ? 'ring-1 ring-primary/50' : ''"
            @click="chip = c.value"
          />
        </div>

        <!-- Banner: the school and its exam format. -->
        <section class="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-400 via-primary-500 to-primary-700 p-6 text-white sm:p-8">
          <div class="pointer-events-none absolute -top-24 -left-16 size-72 rounded-full bg-white/15 blur-3xl" />
          <div class="relative grid items-center gap-6 lg:grid-cols-[1fr_24rem]">
            <div class="space-y-4">
              <UBadge
                :label="t('cat.useful')"
                icon="i-lucide-sparkles"
                color="neutral"
                variant="soft"
                class="rounded-full bg-white/20 text-white"
              />
              <h2 class="max-w-md text-2xl leading-tight font-extrabold sm:text-4xl">
                {{ t(`cat.banner.${bannerExam.key}`) }}
              </h2>
              <p class="max-w-md opacity-90">
                {{ t('cat.bannerText') }}
              </p>
              <img
                src="/img/prep/hero-prep.webp"
                alt=""
                class="hidden h-36 lg:block"
              >
            </div>
            <div class="space-y-3 rounded-2xl bg-default p-5 text-default shadow-lg">
              <div class="flex items-center gap-3">
                <img
                  :src="bannerExam.image"
                  alt=""
                  class="size-12 object-contain"
                >
                <p class="font-bold text-highlighted">
                  {{ t('cat.format') }}
                </p>
              </div>
              <div
                v-for="f in bannerTemplates"
                :key="f.key"
                class="rounded-xl bg-elevated/60 p-3"
              >
                <p class="text-sm font-semibold text-highlighted">
                  {{ f.name }}
                </p>
                <p class="mt-0.5 text-xs text-muted">
                  {{ t('cat.meta', { n: f.length, min: f.timeMin }) }}
                </p>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  <UBadge
                    v-for="s in f.sections"
                    :key="s.label"
                    :label="`${s.label} · ${s.count}`"
                    color="primary"
                    variant="soft"
                    size="sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Test cards -->
        <div
          v-if="shown.length"
          class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <template
            v-for="(m, i) in shown"
            :key="m.id"
          >
            <article
              class="flex flex-col gap-4 rounded-2xl border border-default bg-default p-5 transition hover:border-primary/40 hover:shadow-md"
              :data-testid="`test-${m.id}`"
            >
              <div class="flex items-start gap-3">
                <img
                  :src="ex(m.exam).image"
                  alt=""
                  class="size-14 shrink-0 object-contain"
                >
                <h3 class="line-clamp-2 min-w-0 flex-1 text-lg leading-snug font-semibold text-highlighted">
                  {{ titleOf(m) }}
                </h3>
                <UPopover :content="{ side: 'bottom', align: 'end' }">
                  <UButton
                    icon="i-lucide-info"
                    size="sm"
                    color="neutral"
                    variant="ghost"
                    :aria-label="t('cat.about')"
                  />
                  <template #content>
                    <div class="w-72 space-y-2 p-4 text-sm">
                      <p class="font-semibold text-highlighted">
                        {{ titleOf(m) }}
                      </p>
                      <p class="text-muted">
                        {{ t('cat.meta', { n: m.questions, min: tpl(m.template)?.timeMin ?? 0 }) }}
                      </p>
                      <ul class="space-y-1">
                        <li
                          v-for="s in tpl(m.template)?.sections ?? []"
                          :key="s.label"
                          class="flex justify-between gap-2"
                        >
                          <span>{{ s.label }}</span><span class="text-muted tabular">{{ s.from }}–{{ s.to }}</span>
                        </li>
                      </ul>
                    </div>
                  </template>
                </UPopover>
              </div>
              <div class="flex flex-wrap gap-1.5 text-xs">
                <span class="flex items-center gap-1 rounded-full border border-default px-2.5 py-1 text-muted">
                  <UIcon
                    name="i-lucide-star"
                    class="size-3.5 fill-warning-400 text-warning-500"
                  />{{ m.rating ? m.rating.toFixed(1) : t('cat.new') }}
                </span>
                <span class="flex items-center gap-1 rounded-full border border-default px-2.5 py-1 text-muted">
                  <UIcon
                    name="i-lucide-clock-3"
                    class="size-3.5"
                  />{{ t('cat.minutes', { n: tpl(m.template)?.timeMin ?? 0 }) }}
                </span>
                <span class="flex items-center gap-1 rounded-full border border-default px-2.5 py-1 text-muted">
                  <UIcon
                    name="i-lucide-user-round"
                    class="size-3.5"
                  />{{ t('cat.students', { n: m.takers }) }}
                </span>
              </div>
              <div class="mt-auto flex items-end justify-between gap-3">
                <div>
                  <NuxtLink
                    v-if="m.best"
                    :to="`/app/results/${m.best.id}`"
                    class="text-sm font-semibold text-primary hover:underline"
                  >
                    {{ t('cat.best', { n: Math.round(m.best.scaled) }) }}
                  </NuxtLink>
                  <p
                    v-else
                    class="text-lg font-bold text-highlighted"
                  >
                    {{ t('cat.free') }}
                  </p>
                </div>
                <UButton
                  :label="m.open ? t('cat.resume') : m.attempts ? t('cat.again') : t('cat.start')"
                  :variant="m.open ? 'outline' : 'solid'"
                  :color="m.open ? 'neutral' : 'primary'"
                  size="lg"
                  class="game min-w-32 justify-center"
                  :loading="busy === `mock${m.id}`"
                  @click="open(m)"
                />
              </div>
            </article>
            <AdSlot
              v-if="i === Math.min(2, shown.length - 1)"
              placement="catalogue"
              class="sm:col-span-2 lg:col-span-3"
            />
          </template>
        </div>
        <UEmpty
          v-else
          icon="i-lucide-file-question"
          :title="t('cat.empty')"
          variant="naked"
          class="py-12"
        />
      </div>

      <UModal
        :open="!!chosen"
        :ui="{ content: 'sm:max-w-lg' }"
        @update:open="v => { if (!v) startOpen = null }"
      >
        <template #content>
          <div
            v-if="chosen && chosenTpl"
            class="relative space-y-5 p-6 sm:p-8"
          >
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="soft"
              size="sm"
              class="absolute end-4 top-4 rounded-full"
              :aria-label="t('common.close')"
              @click="startOpen = null"
            />
            <div class="flex items-center gap-4">
              <img
                :src="ex(chosen.exam).image"
                alt=""
                class="size-16 object-contain"
              >
              <div>
                <h2 class="text-xl font-extrabold text-highlighted">
                  {{ titleOf(chosen) }}
                </h2>
                <p class="text-sm text-muted">
                  {{ t('cat.meta', { n: chosen.questions, min: chosenTpl.timeMin }) }}
                </p>
              </div>
            </div>
            <div class="divide-y divide-default rounded-2xl border border-default">
              <div
                v-for="s in chosenTpl.sections"
                :key="s.label"
                class="flex items-center justify-between px-4 py-3 text-sm"
              >
                <span class="font-semibold text-highlighted">{{ s.label }}</span>
                <span class="text-muted tabular">{{ t('ex.nQuestions', { n: s.count }) }} · {{ s.from }}–{{ s.to }}</span>
              </div>
            </div>
            <ul class="space-y-2 text-sm text-muted">
              <li class="flex gap-2">
                <UIcon
                  name="i-lucide-timer"
                  class="mt-0.5 size-4 shrink-0 text-primary"
                />{{ t('cat.rule1', { min: chosenTpl.timeMin }) }}
              </li>
              <li class="flex gap-2">
                <UIcon
                  name="i-lucide-save"
                  class="mt-0.5 size-4 shrink-0 text-primary"
                />{{ t('cat.rule2') }}
              </li>
              <li class="flex gap-2">
                <UIcon
                  name="i-lucide-chart-column"
                  class="mt-0.5 size-4 shrink-0 text-primary"
                />{{ t('cat.rule3') }}
              </li>
            </ul>
            <UButton
              :label="t('cat.go')"
              color="success"
              size="xl"
              block
              class="game"
              :loading="busy === `mock${chosen.id}`"
              data-testid="start-confirm"
              @click="start({ mode: 'mock', testId: chosen.id }, `mock${chosen.id}`)"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
