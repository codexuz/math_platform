<script setup lang="ts">
/** A phone showing the student home, drawn in HTML so it stays crisp and translated. */
const { t } = useI18n()
</script>

<template>
  <div
    class="relative mx-auto w-[17.5rem] sm:w-[19.5rem]"
    aria-hidden="true"
  >
    <!-- floating chips -->
    <div
      class="float absolute -left-14 top-24 z-20 hidden items-center gap-1.5 rounded-2xl bg-white px-3 py-2 text-sm font-extrabold text-ink shadow-xl sm:flex"
      style="--r:-6deg"
    >
      <span class="grid size-7 place-items-center rounded-lg bg-xp/20 text-xp"><UIcon
        name="i-lucide-zap"
        class="size-4"
      /></span>
      {{ t('hero.chipXp') }}
    </div>
    <div
      class="float absolute -right-12 top-52 z-20 hidden items-center gap-1.5 rounded-2xl bg-white px-3 py-2 text-sm font-extrabold text-ink shadow-xl sm:flex"
      style="--r:5deg; animation-delay:1.1s"
    >
      <span class="grid size-7 place-items-center rounded-lg bg-flame/15 text-flame"><UIcon
        name="i-lucide-flame"
        class="size-4"
      /></span>
      {{ t('hero.chipStreak') }}
    </div>
    <div
      class="float absolute -left-10 bottom-16 z-20 hidden items-center gap-1.5 rounded-2xl bg-correct px-3 py-2 text-sm font-extrabold text-white shadow-xl sm:flex"
      style="--r:4deg; animation-delay:.5s"
    >
      <UIcon
        name="i-lucide-circle-check"
        class="size-5"
      />
      {{ t('hero.chipRight') }}
    </div>

    <div class="relative rotate-[2deg] rounded-[2.6rem] bg-ink p-2.5 shadow-[0_40px_80px_-20px_rgb(15_37_71/0.55)]">
      <div class="absolute left-1/2 top-2.5 z-10 h-5 w-24 -translate-x-1/2 rounded-b-2xl bg-ink" />
      <div class="overflow-hidden rounded-[2.1rem] bg-slate-50">
        <div class="flex items-center justify-between px-5 pb-1 pt-3 text-[0.65rem] font-bold text-ink">
          <span>9:41</span>
          <span class="flex gap-1"><UIcon
            name="i-lucide-signal"
            class="size-3"
          /><UIcon
            name="i-lucide-battery-full"
            class="size-3"
          /></span>
        </div>
        <div class="space-y-3 px-3.5 pb-4 pt-2">
          <div class="flex items-center justify-between">
            <span class="text-sm font-black text-ink">Math<span class="text-dodger-500">mee</span></span>
            <span class="flex items-center gap-1 rounded-full bg-flame px-2 py-0.5 text-[0.7rem] font-extrabold text-white"><UIcon
              name="i-lucide-flame"
              class="size-3"
            />7</span>
          </div>
          <div class="flex items-center gap-2.5 rounded-2xl bg-white p-3 shadow-sm">
            <PikoMascot
              mood="wave"
              :size="46"
            />
            <div class="min-w-0">
              <p class="truncate text-[0.8rem] font-extrabold text-ink">
                {{ t('mock.hi') }}
              </p>
              <span class="mt-1 inline-flex rounded-lg bg-dodger-600 px-2 py-1 text-[0.65rem] font-bold text-white">{{ t('mock.start') }}</span>
            </div>
          </div>
          <div class="rounded-2xl bg-dodger-500 p-3 text-white">
            <p class="text-[0.65rem] font-semibold text-white/80">
              {{ t('mock.countdown') }}
            </p>
            <div class="mt-1 flex items-end justify-between">
              <p class="tabular text-3xl font-black leading-none">
                48 <span class="text-xs font-bold text-white/80">{{ t('mock.days') }}</span>
              </p>
              <div class="flex items-end gap-1">
                <span class="h-3 w-3 rounded-sm bg-white/30" /><span class="h-5 w-3 rounded-sm bg-white/45" /><span class="h-7 w-3 rounded-sm bg-white/60" /><span class="h-9 w-3 rounded-sm bg-sun-400" />
              </div>
            </div>
            <div class="mt-2.5 grid grid-cols-2 gap-2 text-ink">
              <div class="rounded-xl bg-white/95 px-2.5 py-1.5">
                <p class="text-[0.6rem] font-semibold text-slate-500">
                  {{ t('mock.score') }}
                </p>
                <p class="tabular text-lg font-black">
                  62%
                </p>
              </div>
              <div class="rounded-xl bg-sun-400 px-2.5 py-1.5">
                <p class="text-[0.6rem] font-semibold text-ink/70">
                  {{ t('mock.target') }}
                </p>
                <p class="tabular text-lg font-black">
                  85%
                </p>
              </div>
            </div>
          </div>
          <div class="rounded-2xl bg-white p-3 shadow-sm">
            <p class="mb-2 text-[0.7rem] font-extrabold text-ink">
              {{ t('mock.today') }}
            </p>
            <ul class="space-y-1.5 text-[0.7rem] font-semibold text-ink">
              <li class="flex items-center gap-2">
                <UIcon
                  name="i-lucide-circle-check"
                  class="size-4 text-correct"
                /><span class="line-through decoration-slate-300">{{ t('mock.item1') }}</span>
              </li>
              <li class="flex items-center gap-2">
                <span class="size-4 rounded-full border-2 border-dodger-400" />{{ t('mock.item2') }}
              </li>
              <li class="flex items-center gap-2">
                <span class="size-4 rounded-full border-2 border-slate-300" />{{ t('mock.item3') }}
              </li>
            </ul>
          </div>
          <div class="rounded-2xl bg-white p-3 shadow-sm">
            <p class="text-[0.65rem] font-semibold text-slate-500">
              x² − 5x + 6 = 0
            </p>
            <div class="mt-1.5 grid grid-cols-2 gap-1.5 text-[0.7rem] font-bold">
              <span class="rounded-lg border-2 border-correct bg-correct/10 px-2 py-1 text-correct">x = 2; 3</span>
              <span class="rounded-lg border-2 border-slate-200 px-2 py-1 text-ink">x = −2; −3</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
