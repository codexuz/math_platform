<script setup lang="ts">
definePageMeta({ layout: 'student' })
const { t } = useI18n()
const { goal, exam, isSample } = useGoal()
useSeoMeta({ title: () => t('app.home'), robots: 'noindex' })

const examName = computed(() => t(`exams.${exam.value.key}.name`))
const name = computed(() => goal.value.name || 'Aziz')
const stats = computed(() => [
  { label: t('app.solved'), value: '449', delta: '+73', icon: 'i-lucide-circle-check', tone: 'text-correct bg-correct/10' },
  { label: t('app.accuracy'), value: '72%', delta: '+4%', icon: 'i-lucide-target', tone: 'text-rose-500 bg-rose-50' },
  { label: t('app.time'), value: '9:12', delta: '+2:30', icon: 'i-lucide-clock', tone: 'text-dodger-600 bg-dodger-50' },
  { label: t('app.active'), value: '26/30', delta: '', icon: 'i-lucide-calendar-check', tone: 'text-violet-600 bg-violet-50' }
])
const plan = computed(() => [
  { title: t('topics.t3'), kind: t('app.lessons'), mins: 15, done: true, icon: 'i-lucide-circle-play', tone: 'bg-dodger-100 text-dodger-700' },
  { title: t('topics.t1'), kind: t('app.practise'), mins: 10, done: false, icon: 'i-lucide-zap', tone: 'bg-violet-100 text-violet-700', to: '/app/practice' },
  { title: t('topics.t2'), kind: t('app.mistakes'), mins: 8, done: false, icon: 'i-lucide-bookmark', tone: 'bg-rose-100 text-rose-700', to: '/app/practice' },
  { title: t('app.nextMock'), kind: t('app.mocks'), mins: 20, done: false, icon: 'i-lucide-clipboard-check', tone: 'bg-sun-100 text-sun-800' }
])
const done = computed(() => plan.value.filter(p => p.done).length)
const topics = computed(() => [
  { name: t('topics.t1'), v: 92 },
  { name: t('topics.t2'), v: 81 },
  { name: t('topics.t5'), v: 68 },
  { name: t('topics.t3'), v: 54 },
  { name: t('topics.t4'), v: 41 }
])
const barTone = (v: number) => v >= 80 ? 'bg-correct' : v >= 60 ? 'bg-dodger-500' : 'bg-flame'
</script>

<template>
  <div class="space-y-5">
    <p
      v-if="isSample"
      class="flex items-center gap-2 rounded-xl bg-sun-100 px-3 py-2 text-sm font-semibold text-sun-900"
    >
      <UIcon
        name="i-lucide-info"
        class="size-4 shrink-0"
      />{{ t('app.demo') }}
      <NuxtLink
        to="/onboarding"
        class="ml-auto shrink-0 font-extrabold underline underline-offset-2"
      >
        {{ t('nav.start') }}
      </NuxtLink>
    </p>

    <div class="grid gap-5 lg:grid-cols-3">
      <!-- Greeting -->
      <section class="relative overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-slate-200/70 lg:col-span-2 lg:p-8">
        <div
          class="pointer-events-none absolute -bottom-16 -right-10 size-56 rounded-full bg-dodger-50"
          aria-hidden="true"
        />
        <div class="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <PikoMascot
            mood="wave"
            :size="104"
            class="shrink-0"
          />
          <div class="min-w-0">
            <h1
              class="display text-3xl sm:text-4xl"
              data-testid="greeting"
            >
              {{ t('app.greeting', { name }) }}
            </h1>
            <p class="mt-2 text-slate-600">
              {{ t('app.greetSub') }}
            </p>
            <div class="mt-5 flex flex-wrap gap-2">
              <NuxtLink
                to="/app/practice"
                class="btn-press inline-flex items-center gap-2 rounded-2xl bg-dodger-600 px-5 py-3 font-extrabold text-white"
                data-testid="start-session"
              >
                <UIcon
                  name="i-lucide-play"
                  class="size-5"
                />{{ t('app.start') }}
              </NuxtLink>
              <a
                href="#plan"
                class="inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-bold text-ink ring-2 ring-slate-200 hover:bg-slate-50"
              >
                {{ t('app.plan') }}<UIcon
                  name="i-lucide-arrow-right"
                  class="size-4"
                />
              </a>
            </div>
          </div>
        </div>
      </section>

      <StudentCountdown
        :date="goal.date"
        :exam-name="examName"
      />
    </div>

    <div class="grid gap-5 lg:grid-cols-3">
      <StudentScoreCard
        :current="goal.current"
        :target="goal.target"
        :scale="exam.scale"
      />
      <!-- Stats -->
      <section
        class="grid grid-cols-2 gap-3 lg:col-span-2"
        :aria-label="t('app.stats')"
      >
        <div
          v-for="s in stats"
          :key="s.label"
          class="rounded-3xl bg-white p-4 ring-1 ring-slate-200/70 sm:p-5"
        >
          <span
            class="grid size-10 place-items-center rounded-xl"
            :class="s.tone"
          ><UIcon
            :name="s.icon"
            class="size-5"
          /></span>
          <p class="mt-3 text-sm font-semibold text-slate-500">
            {{ s.label }}
          </p>
          <p class="tabular text-2xl font-black text-ink sm:text-3xl">
            {{ s.value }}
          </p>
          <p
            v-if="s.delta"
            class="text-xs font-bold text-correct"
          >
            {{ s.delta }}
          </p>
        </div>
      </section>
    </div>

    <div class="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <!-- Today's plan -->
      <section
        id="plan"
        class="scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-slate-200/70 sm:p-6"
      >
        <div class="mb-4 flex items-center justify-between gap-2">
          <h2 class="text-xl font-extrabold">
            {{ t('app.today') }}
          </h2>
          <span class="text-sm font-bold text-slate-500">{{ t('app.doneOf', { done, total: plan.length }) }}</span>
        </div>
        <div class="mb-4 h-2.5 rounded-full bg-slate-100">
          <div
            class="h-full rounded-full bg-correct transition-all"
            :style="{ width: `${(done / plan.length) * 100}%` }"
          />
        </div>
        <ul class="divide-y divide-slate-100">
          <li
            v-for="p in plan"
            :key="p.title"
            class="flex items-center gap-3 py-3"
          >
            <span
              class="grid size-11 shrink-0 place-items-center rounded-xl"
              :class="p.tone"
            ><UIcon
              :name="p.icon"
              class="size-5"
            /></span>
            <div class="min-w-0 flex-1">
              <p
                class="truncate font-bold"
                :class="p.done ? 'text-slate-400 line-through' : 'text-ink'"
              >
                {{ p.title }}
              </p>
              <p class="text-sm text-slate-500">
                {{ p.kind }} · {{ p.mins }} {{ t('app.mins') }}
              </p>
            </div>
            <UIcon
              v-if="p.done"
              name="i-lucide-circle-check"
              class="size-7 text-correct"
            />
            <UButton
              v-else
              :to="p.to || '/app/practice'"
              :label="t('app.go')"
              trailing-icon="i-lucide-chevron-right"
              variant="soft"
            />
          </li>
        </ul>
      </section>

      <div class="space-y-5">
        <!-- Topics -->
        <section class="rounded-3xl bg-white p-5 ring-1 ring-slate-200/70 sm:p-6">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-xl font-extrabold">
              {{ t('app.topics') }}
            </h2>
            <NuxtLink
              to="/app/analytics"
              class="text-sm font-bold text-dodger-600"
            >
              {{ t('app.seeAll') }}
            </NuxtLink>
          </div>
          <ul class="space-y-3.5">
            <li
              v-for="tp in topics"
              :key="tp.name"
            >
              <div class="mb-1 flex justify-between text-sm font-bold">
                <span>{{ tp.name }}</span><span class="tabular text-slate-500">{{ tp.v }}%</span>
              </div>
              <div class="h-2.5 rounded-full bg-slate-100">
                <div
                  class="h-full rounded-full"
                  :class="barTone(tp.v)"
                  :style="{ width: `${tp.v}%` }"
                />
              </div>
            </li>
          </ul>
        </section>
        <!-- Next mock -->
        <section class="relative overflow-hidden rounded-3xl bg-ink p-6 text-white">
          <div
            class="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-dodger-500/40 blur-2xl"
            aria-hidden="true"
          />
          <p class="relative text-sm font-bold text-sun-300">
            {{ examName }}
          </p>
          <h2 class="relative mt-1 text-xl font-extrabold">
            {{ t('app.nextMock') }}
          </h2>
          <p class="relative mt-1 text-sm text-white/75">
            {{ t('app.mockDesc') }}
          </p>
          <NuxtLink
            to="/app/mocks"
            class="btn-press relative mt-4 inline-flex items-center gap-2 rounded-xl bg-sun-400 px-4 py-2.5 font-extrabold text-ink [--edge:var(--color-sun-600)]"
          >
            {{ t('app.go') }}<UIcon
              name="i-lucide-arrow-right"
              class="size-4"
            />
          </NuxtLink>
        </section>
      </div>
    </div>
  </div>
</template>
