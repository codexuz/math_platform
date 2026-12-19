<script setup lang="ts">
/**
 * The focused page lessons and exercises play in, as on Ziyoly: no sidebar, a header with
 * "Ortga qaytish" and the title in the middle, a thick progress bar with chips beside it, a
 * breadcrumb, then the content (usually one white card) in a narrow column.
 */
withDefaults(defineProps<{
  title: string
  crumbs?: { label: string, to?: string }[]
  progress: { value: number, max: number, label?: string }
  tone?: 'success' | 'primary'
}>(), { crumbs: () => [], tone: 'success' })
const emit = defineEmits<{ back: [] }>()
const { t } = useI18n()
</script>

<template>
  <div class="game flex min-h-dvh flex-col bg-default">
    <header class="sticky top-0 z-30 border-b border-default bg-default/95 backdrop-blur">
      <div class="relative mx-auto flex h-14 max-w-6xl items-center gap-1 px-2 sm:h-20 sm:gap-3 sm:px-6">
        <AppLogo
          to="/app"
          class="max-lg:hidden"
        />
        <span
          class="h-6 w-px bg-accented max-lg:hidden"
          aria-hidden="true"
        />
        <UButton
          icon="i-lucide-arrow-left"
          :label="t('player.back')"
          color="neutral"
          variant="ghost"
          class="max-sm:hidden"
          data-testid="player-back"
          @click="emit('back')"
        />
        <UButton
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          size="lg"
          class="sm:hidden"
          :aria-label="t('player.back')"
          @click="emit('back')"
        />
        <UButton
          icon="i-lucide-house"
          to="/app"
          color="neutral"
          variant="ghost"
          size="lg"
          class="sm:hidden"
          :aria-label="t('player.home')"
        />
        <h1 class="min-w-0 truncate ps-2 text-lg font-semibold text-highlighted sm:absolute sm:start-1/2 sm:max-w-[40%] sm:-translate-x-1/2 sm:ps-0 sm:text-center sm:text-2xl rtl:sm:translate-x-1/2">
          {{ title }}
        </h1>
      </div>
    </header>

    <div class="border-b border-default">
      <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
        <div class="min-w-0 flex-1">
          <FxBar
            :value="progress.value"
            :max="progress.max || 1"
            :height="16"
            :tone="tone"
            :label="progress.label"
            data-testid="progress"
          />
        </div>
        <slot name="chips" />
      </div>
    </div>

    <main class="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 sm:px-6 sm:pt-8">
      <nav
        v-if="crumbs.length"
        :aria-label="t('player.where')"
        class="mb-4"
      >
        <ol class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          <li
            v-for="(c, i) in crumbs"
            :key="i"
            class="flex min-w-0 items-center gap-2"
          >
            <span
              v-if="i"
              aria-hidden="true"
            >/</span>
            <NuxtLink
              v-if="c.to && i < crumbs.length - 1"
              :to="c.to"
              class="truncate hover:text-highlighted"
            >{{ c.label }}</NuxtLink>
            <span
              v-else
              class="truncate"
              :class="i === crumbs.length - 1 ? 'font-semibold text-highlighted' : ''"
              :aria-current="i === crumbs.length - 1 ? 'page' : undefined"
            >{{ c.label }}</span>
          </li>
        </ol>
      </nav>
      <slot />
    </main>
  </div>
</template>
