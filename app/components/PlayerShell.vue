<script setup lang="ts">
/**
 * The focused page lessons and exercises play in, as on Ziyoly: no sidebar, a header with
 * "Ortga qaytish" and the title in the middle, a thick progress bar with chips beside it, a
 * breadcrumb, then the content (usually one white card) in a narrow column. The admin lesson
 * editor uses it too, with `home="/admin"`, `game` off and its buttons in the `actions` slot.
 */
withDefaults(defineProps<{
  title: string
  crumbs?: { label: string, to?: string }[]
  progress?: { value: number, max: number, label?: string } | null
  tone?: 'success' | 'primary'
  /** Where the logo and the phone home button go. */
  home?: string
  /** Student styles (`game:` classes); off in admin. */
  game?: boolean
  /** The back button's text; "Ortga qaytish" in the student's language by default. */
  backLabel?: string
  /** The column's width: `3xl` for a player, `4xl` for an editor, `6xl` for a course. */
  width?: '3xl' | '4xl' | '6xl'
  /** The chips are for wide screens only: phones get no empty strip. */
  wideChips?: boolean
}>(), { crumbs: () => [], tone: 'success', progress: null, home: '/app', game: true, backLabel: undefined, width: '3xl', wideChips: false })
const emit = defineEmits<{ back: [] }>()
const { t } = useI18n()
</script>

<template>
  <div
    class="flex min-h-dvh flex-col bg-default"
    :class="game && 'game'"
  >
    <header class="sticky top-0 z-30 border-b border-default bg-default/95 backdrop-blur">
      <div class="relative mx-auto flex h-14 max-w-6xl items-center gap-1 px-2 sm:h-20 sm:gap-3 sm:px-6">
        <AppLogo
          :to="home"
          class="max-lg:hidden"
        />
        <span
          class="h-6 w-px bg-accented max-lg:hidden"
          aria-hidden="true"
        />
        <UButton
          icon="i-lucide-arrow-left"
          :label="backLabel ?? t('player.back')"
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
          :aria-label="backLabel ?? t('player.back')"
          @click="emit('back')"
        />
        <UButton
          icon="i-lucide-house"
          :to="home"
          color="neutral"
          variant="ghost"
          size="lg"
          class="sm:hidden"
          :aria-label="t('player.home')"
        />
        <h1 class="min-w-0 truncate ps-2 text-lg font-semibold text-highlighted sm:absolute sm:start-1/2 sm:max-w-[40%] sm:-translate-x-1/2 sm:ps-0 sm:text-center sm:text-2xl rtl:sm:translate-x-1/2">
          {{ title }}
        </h1>
        <div
          v-if="$slots.actions"
          class="ms-auto flex shrink-0 items-center gap-2"
        >
          <slot name="actions" />
        </div>
      </div>
    </header>

    <div
      v-if="progress || $slots.chips"
      class="border-b border-default"
      :class="wideChips && !progress && 'max-sm:hidden'"
    >
      <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
        <div class="min-w-0 flex-1">
          <FxBar
            v-if="progress"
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

    <main
      class="mx-auto w-full flex-1 px-4 pt-5 sm:px-6 sm:pt-8"
      :class="{ '3xl': 'max-w-3xl', '4xl': 'max-w-4xl', '6xl': 'max-w-6xl' }[width]"
    >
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
