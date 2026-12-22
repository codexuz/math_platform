<script setup lang="ts">
/**
 * A page inside a lesson, as in the app: a bar with a back arrow, a narrow column, and what to press
 * next at the bottom. The lesson's own page has a violet head; the others a plain one.
 */
defineProps<{ title: string, /** Where the arrow leads. */ back: string, violet?: boolean, wide?: boolean }>()
</script>

<template>
  <div class="game flex min-h-dvh flex-col bg-default">
    <header :class="violet ? 'bg-[#7c3aed] text-white' : 'sticky top-0 z-30 border-b-2 border-accented bg-default'">
      <div
        class="mx-auto flex h-14 w-full items-center gap-2 px-2 sm:h-16 sm:px-5"
        :class="wide ? 'max-w-6xl' : 'max-w-2xl'"
      >
        <NuxtLink
          :to="back"
          class="grid size-12 shrink-0 place-items-center rounded-full focus-visible:outline-3 active:opacity-70"
          :class="violet ? 'focus-visible:outline-white' : 'text-highlighted focus-visible:outline-primary'"
          :aria-label="$t('player.back')"
          data-testid="back"
        >
          <UIcon
            name="i-lucide-arrow-left"
            class="size-6.5"
          />
        </NuxtLink>
        <h1
          class="min-w-0 flex-1 truncate text-lg font-extrabold sm:text-xl"
          :class="violet ? 'sr-only' : 'text-highlighted'"
        >
          {{ title }}
        </h1>
        <slot name="right" />
      </div>
      <div
        v-if="$slots.head"
        class="mx-auto w-full max-w-2xl px-5 pb-6"
      >
        <slot name="head" />
      </div>
    </header>
    <main
      class="mx-auto w-full flex-1 px-5 pt-6 pb-10"
      :class="wide ? 'max-w-6xl' : 'max-w-2xl'"
    >
      <slot />
    </main>
    <div
      v-if="$slots.foot"
      class="sticky bottom-0 z-20 border-t-2 border-accented bg-default pb-[env(safe-area-inset-bottom)]"
    >
      <div class="mx-auto w-full max-w-2xl px-5 py-3">
        <slot name="foot" />
      </div>
    </div>
  </div>
</template>
