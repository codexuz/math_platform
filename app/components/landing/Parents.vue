<script setup lang="ts">
const { t } = useI18n()
const week = [18, 25, 12, 30, 22, 35, 15]
const days = computed(() => t('par.days').split(','))
</script>

<template>
  <section class="bg-slate-50 py-20 sm:py-24">
    <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div>
        <h2 class="display text-3xl text-ink sm:text-5xl">
          {{ t('par.title') }}
        </h2>
        <p class="mt-4 text-lg text-slate-600">
          {{ t('par.desc') }}
        </p>
        <ul class="mt-6 space-y-3">
          <li
            v-for="(b, i) in ['b1', 'b2', 'b3']"
            :key="b"
            class="flex items-center gap-3 font-semibold text-ink"
          >
            <span class="grid size-9 place-items-center rounded-xl bg-white shadow-sm"><UIcon
              :name="['i-lucide-users', 'i-lucide-shield-check', 'i-lucide-send'][i]!"
              class="size-5 text-dodger-600"
            /></span>
            {{ t(`par.${b}`) }}
          </li>
        </ul>
      </div>
      <div
        class="relative mx-auto w-full max-w-md"
        aria-hidden="true"
      >
        <div class="absolute -left-4 -top-6 rotate-[-4deg] rounded-2xl bg-[#2aabee] px-3 py-2 text-sm font-bold text-white shadow-lg">
          <UIcon
            name="i-lucide-send"
            class="mr-1 inline size-4"
          />Telegram
        </div>
        <div class="rounded-[2rem] bg-white p-6 shadow-[0_30px_60px_-30px_rgb(15_37_71/0.35)] ring-1 ring-slate-100">
          <div class="flex items-center gap-3">
            <span class="grid size-12 place-items-center rounded-2xl bg-sun-100 text-2xl">🧒</span>
            <div>
              <p class="font-extrabold text-ink">
                Madina · 3
              </p>
              <p class="text-sm text-slate-500">
                {{ t('par.week') }}
              </p>
            </div>
            <span class="tabular ml-auto rounded-xl bg-dodger-50 px-3 py-1.5 text-sm font-extrabold text-dodger-700">157 {{ t('par.minutes') }}</span>
          </div>
          <div class="mt-6 flex h-32 items-end justify-between gap-2">
            <div
              v-for="(m, i) in week"
              :key="i"
              class="flex flex-1 flex-col items-center gap-1.5"
            >
              <div
                class="w-full rounded-t-lg"
                :class="i === 5 ? 'bg-sun-400' : 'bg-dodger-400'"
                :style="{ height: `${m * 3}px` }"
              />
              <span class="text-xs font-semibold text-slate-500">{{ days[i] }}</span>
            </div>
          </div>
          <div class="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div class="rounded-2xl bg-correct/10 p-3">
              <p class="font-extrabold text-[#178a42]">
                {{ t('par.mastered') }}
              </p>
              <p class="mt-1 text-ink">
                {{ t('par.t1') }}
              </p>
              <p class="text-ink">
                {{ t('par.t2') }}
              </p>
            </div>
            <div class="rounded-2xl bg-flame/10 p-3">
              <p class="font-extrabold text-[#c25400]">
                {{ t('par.practise') }}
              </p>
              <p class="mt-1 text-ink">
                {{ t('par.t3') }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
