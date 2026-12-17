<script setup lang="ts">
const { t } = useI18n()
const small = [
  { k: 'drills', icon: 'i-lucide-target', tone: 'bg-violet-100 text-violet-600' },
  { k: 'mistakes', icon: 'i-lucide-notebook-pen', tone: 'bg-rose-100 text-rose-600' },
  { k: 'analytics', icon: 'i-lucide-chart-column', tone: 'bg-emerald-100 text-emerald-600' },
  { k: 'streak', icon: 'i-lucide-flame', tone: 'bg-orange-100 text-orange-600' },
  { k: 'tutor', icon: 'i-lucide-sparkles', tone: 'bg-dodger-100 text-dodger-600', soon: true },
  { k: 'classes', icon: 'i-lucide-users', tone: 'bg-sun-100 text-sun-700' }
]
const formula = '$$x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$'
</script>

<template>
  <section class="bg-white py-20 sm:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <LandingSectionTitle
        :title="t('feat.title')"
        :subtitle="t('feat.subtitle')"
      />
      <div class="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <!-- Mocks: big -->
        <article class="relative overflow-hidden rounded-3xl bg-ink p-7 text-white md:col-span-2 lg:row-span-2">
          <h3 class="text-2xl font-extrabold">
            {{ t('feat.mocks') }}
          </h3>
          <p class="mt-2 max-w-sm text-white/75">
            {{ t('feat.mocksD') }}
          </p>
          <div
            class="mt-8 grid gap-3 sm:grid-cols-[auto_1fr]"
            aria-hidden="true"
          >
            <div class="grid size-36 place-items-center rounded-full [background:conic-gradient(var(--color-sun-400)_0_82%,rgb(255_255_255/0.12)_82%_100%)]">
              <div class="grid size-28 place-items-center rounded-full bg-ink text-center">
                <p class="tabular text-4xl font-black leading-none">
                  82<span class="text-xl">%</span>
                </p>
              </div>
            </div>
            <div class="space-y-3 self-center">
              <div
                v-for="(row, i) in [[t('topics.t1'), 92], [t('topics.t3'), 74], [t('topics.t4'), 61], [t('topics.t5'), 88]]"
                :key="i"
              >
                <div class="mb-1 flex justify-between text-sm font-semibold">
                  <span>{{ row[0] }}</span><span class="tabular text-white/70">{{ row[1] }}%</span>
                </div>
                <div class="h-2.5 rounded-full bg-white/10">
                  <div
                    class="h-full rounded-full"
                    :class="Number(row[1]) > 80 ? 'bg-correct' : Number(row[1]) > 70 ? 'bg-dodger-400' : 'bg-flame'"
                    :style="{ width: `${row[1]}%` }"
                  />
                </div>
              </div>
            </div>
          </div>
          <div class="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-bold">
            <UIcon
              name="i-lucide-timer"
              class="size-4 text-sun-300"
            /><span class="tabular">01:24:37</span>
          </div>
        </article>

        <!-- Solutions: wide -->
        <article class="rounded-3xl bg-dodger-500 p-7 text-white md:col-span-2">
          <h3 class="text-2xl font-extrabold">
            {{ t('feat.solutions') }}
          </h3>
          <p class="mt-2 text-white/85">
            {{ t('feat.solutionsD') }}
          </p>
          <div class="mt-5 rounded-2xl bg-white px-4 py-3 text-ink shadow-lg">
            <MathText :text="formula" />
          </div>
        </article>

        <article
          v-for="f in small"
          :key="f.k"
          class="relative rounded-3xl border-2 border-slate-100 bg-white p-6"
        >
          <span
            v-if="f.soon"
            class="absolute right-4 top-4 rounded-full bg-dodger-50 px-2 py-0.5 text-xs font-extrabold text-dodger-700"
          >{{ t('feat.soon') }}</span>
          <span
            class="grid size-12 place-items-center rounded-2xl"
            :class="f.tone"
          ><UIcon
            :name="f.icon"
            class="size-6"
          /></span>
          <h3 class="mt-4 text-lg font-extrabold text-ink">
            {{ t(`feat.${f.k}`) }}
          </h3>
          <p class="mt-1.5 text-sm leading-relaxed text-slate-600">
            {{ t(`feat.${f.k}D`) }}
          </p>
        </article>
      </div>
    </div>
  </section>
</template>
