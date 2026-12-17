<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="relative overflow-hidden bg-dodger-500 text-white">
    <MathShapes dense />
    <div class="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-28 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:px-8 lg:pb-32 lg:pt-36">
      <div class="text-center lg:text-left">
        <p class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold ring-1 ring-white/25 backdrop-blur sm:text-sm">
          <span class="size-2 rounded-full bg-sun-400" />
          {{ t('hero.badge') }}
        </p>
        <h1 class="display mt-5 text-[2.6rem] sm:text-6xl xl:text-[4.6rem]">
          {{ t('hero.title1') }}
          <span class="relative inline-block whitespace-nowrap">
            <span class="relative z-10 text-sun-300">{{ t('hero.titleAccent') }}</span>
            <svg
              class="absolute -bottom-2 left-0 z-0 h-3 w-full text-sun-400 sm:-bottom-3 sm:h-4"
              viewBox="0 0 200 12"
              preserveAspectRatio="none"
              aria-hidden="true"
            ><path
              d="M2 9c40-7 90-9 196-3"
              stroke="currentColor"
              stroke-width="5"
              stroke-linecap="round"
              fill="none"
            /></svg>
          </span>
          <span class="block text-[0.62em] font-extrabold leading-tight text-white/95">{{ t('hero.title2') }}</span>
        </h1>
        <p class="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg lg:mx-0">
          {{ t('hero.subtitle') }}
        </p>
        <div class="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
          <NuxtLink
            to="/onboarding"
            class="btn-press inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sun-400 px-7 py-4 text-lg font-extrabold text-ink sm:w-auto [--edge:var(--color-sun-600)]"
          >
            {{ t('hero.cta') }}
            <UIcon
              name="i-lucide-arrow-right"
              class="size-5"
            />
          </NuxtLink>
          <NuxtLink
            to="/app"
            class="inline-flex w-full items-center justify-center rounded-2xl px-6 py-4 text-base font-bold text-white ring-2 ring-white/50 transition hover:bg-white/10 sm:w-auto"
          >
            {{ t('hero.secondary') }}
          </NuxtLink>
        </div>
        <p class="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-white/80 lg:justify-start">
          <UIcon
            name="i-lucide-shield-check"
            class="size-4"
          /> {{ t('hero.note') }}
        </p>
      </div>
      <LandingPhoneMock />
    </div>
    <svg
      class="absolute -bottom-px left-0 h-10 w-full text-white sm:h-16"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      aria-hidden="true"
    ><path
      d="M0 80V40c240 30 480 40 720 20S1200 0 1440 30v50z"
      fill="currentColor"
    /></svg>
  </section>
</template>
