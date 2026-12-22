<script setup lang="ts">
/**
 * Log-in and sign-up. On wide screens a violet panel on the left (Piko, the promise and three
 * true benefits); the form sits in a plain white column on the right with the logo and language.
 */
const { t } = useI18n()
const points = computed(() => [
  { icon: 'i-lucide-gamepad-2', label: t('feat.games') },
  { icon: 'i-lucide-volume-2', label: t('feat.langs') },
  { icon: 'i-lucide-clipboard-check', label: t('feat.mocks') }
])
</script>

<template>
  <div class="grid min-h-dvh bg-default lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    <aside class="hidden p-3 lg:block">
      <div class="bg-hero sticky top-3 flex h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-3xl p-10 text-white">
        <div
          aria-hidden="true"
          class="brand-dots pointer-events-none absolute inset-0"
        />
        <AppLogo
          on-brand
          class="relative self-start"
        />
        <div class="relative my-auto space-y-8 py-8">
          <img
            src="/img/prep/mascot-flag.webp"
            alt=""
            width="471"
            height="512"
            class="w-40 drop-shadow-[0_20px_24px_rgb(20_5_60/0.4)] xl:w-48"
          >
          <h2 class="max-w-md text-4xl font-semibold text-balance">
            {{ t('hero.title') }}
          </h2>
          <ul class="max-w-md space-y-4">
            <li
              v-for="p in points"
              :key="p.label"
              class="flex items-start gap-3 text-white/90"
            >
              <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20">
                <UIcon
                  :name="p.icon"
                  class="size-5 text-white"
                />
              </span>
              <span class="pt-1.5">{{ p.label }}</span>
            </li>
          </ul>
        </div>
        <p class="relative text-sm text-white/85">
          {{ t('hero.badge') }}
        </p>
      </div>
    </aside>

    <div class="flex min-w-0 flex-col">
      <div class="flex h-16 items-center justify-between px-4 sm:px-8">
        <AppLogo class="lg:invisible" />
        <LangSwitch />
      </div>
      <UMain class="flex flex-1 items-start justify-center px-4 pb-16 pt-6 sm:px-8 sm:pt-10 lg:items-center lg:pt-0">
        <slot />
      </UMain>
    </div>
  </div>
</template>
