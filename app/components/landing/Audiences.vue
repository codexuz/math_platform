<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section
    id="kids"
    class="scroll-mt-20 bg-white pb-20 sm:pb-24"
  >
    <div class="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
      <!-- Kids -->
      <article class="relative overflow-hidden rounded-[2rem] bg-sun-100 p-7 sm:p-10">
        <span class="inline-flex rounded-full bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-sun-700">{{ t('aud.kidsTag') }}</span>
        <h3 class="display mt-4 max-w-md text-3xl text-ink sm:text-4xl">
          {{ t('aud.kidsTitle') }}
        </h3>
        <p class="mt-3 max-w-md text-slate-700">
          {{ t('aud.kidsDesc') }}
        </p>
        <ul class="mt-5 space-y-2.5">
          <li
            v-for="k in ['kids1', 'kids2', 'kids3']"
            :key="k"
            class="flex items-start gap-2.5 font-semibold text-ink"
          >
            <UIcon
              name="i-lucide-circle-check"
              class="mt-0.5 size-5 shrink-0 text-sun-600"
            />{{ t(`aud.${k}`) }}
          </li>
        </ul>
        <div class="mt-7 flex flex-wrap items-end justify-between gap-6">
          <NuxtLink
            to="/onboarding?exam=kids"
            class="btn-press inline-flex items-center gap-2 rounded-2xl bg-ink px-6 py-3.5 font-extrabold text-white [--edge:#000]"
          >
            {{ t('aud.kidsCta') }} <UIcon
              name="i-lucide-arrow-right"
              class="size-5"
            />
          </NuxtLink>
          <!-- a little path -->
          <div
            class="pointer-events-none ml-auto flex items-center gap-3 pt-10"
            aria-hidden="true"
          >
            <span class="grid size-12 place-items-center rounded-full bg-correct text-white shadow-[0_5px_0_#178a42]"><UIcon
              name="i-lucide-check"
              class="size-6"
            /></span>
            <span class="h-1 w-5 rounded bg-sun-300" />
            <span class="grid size-12 place-items-center rounded-full bg-correct text-white shadow-[0_5px_0_#178a42]"><UIcon
              name="i-lucide-star"
              class="size-6"
            /></span>
            <span class="h-1 w-5 rounded bg-sun-300" />
            <span class="relative grid size-14 place-items-center rounded-full bg-dodger-500 text-xl font-black text-white shadow-[0_5px_0_var(--color-dodger-700)]">7×8
              <PikoMascot
                mood="cheer"
                :size="54"
                class="absolute -right-6 -top-12"
              />
            </span>
          </div>
        </div>
      </article>

      <!-- Students -->
      <article class="relative overflow-hidden rounded-[2rem] bg-dodger-50 p-7 sm:p-10">
        <span class="inline-flex rounded-full bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-dodger-600">{{ t('aud.teenTag') }}</span>
        <h3 class="display mt-4 max-w-md text-3xl text-ink sm:text-4xl">
          {{ t('aud.teenTitle') }}
        </h3>
        <p class="mt-3 max-w-md text-slate-700">
          {{ t('aud.teenDesc') }}
        </p>
        <ul class="mt-5 space-y-2.5">
          <li
            v-for="k in ['teen1', 'teen2', 'teen3']"
            :key="k"
            class="flex items-start gap-2.5 font-semibold text-ink"
          >
            <UIcon
              name="i-lucide-circle-check"
              class="mt-0.5 size-5 shrink-0 text-dodger-500"
            />{{ t(`aud.${k}`) }}
          </li>
        </ul>
        <div class="mt-7 flex flex-wrap items-end justify-between gap-6">
          <NuxtLink
            to="/onboarding"
            class="btn-press inline-flex items-center gap-2 rounded-2xl bg-dodger-600 px-6 py-3.5 font-extrabold text-white"
          >
            {{ t('aud.teenCta') }} <UIcon
              name="i-lucide-arrow-right"
              class="size-5"
            />
          </NuxtLink>
          <!-- a score staircase -->
          <div
            class="pointer-events-none ml-auto flex items-end gap-2 pt-8"
            aria-hidden="true"
          >
            <span
              v-for="(h, i) in [28, 44, 60, 78]"
              :key="i"
              class="w-9 rounded-t-xl"
              :class="i === 3 ? 'bg-sun-400' : 'bg-dodger-300'"
              :style="{ height: `${h}px` }"
            />
            <span
              class="relative w-9 rounded-t-xl bg-dodger-500"
              style="height: 96px"
            >
              <span class="absolute -top-8 left-1/2 -translate-x-1/2 rounded-lg bg-ink px-2 py-0.5 text-xs font-black text-white">85%</span>
            </span>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
