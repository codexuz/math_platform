<script setup lang="ts">
/**
 * Today's XP in the top bar: XP flies into it, and the number counts up as each spark lands.
 */
const { t } = useI18n()
const { data: game } = useGame()
const fx = useRewardFx()
/** What has landed so far: the server's total less what is still in the air. */
const landed = computed(() => Math.max(0, (game.value?.todayXp ?? 0) - fx.inflight.xp))
// The number only goes down when nothing is flying (a new day), never while sparks are on their way.
const shown = ref(landed.value)
watch(landed, (v) => {
  if (v >= shown.value || fx.inflight.xp === 0) shown.value = v
})
const count = ref(shown.value)
let raf = 0
watch(shown, (to) => {
  cancelAnimationFrame(raf)
  const from = count.value
  const start = performance.now()
  const step = (now: number) => {
    const k = Math.min(1, (now - start) / 600)
    count.value = Math.round(from + (to - from) * (1 - (1 - k) ** 3))
    if (k < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
})
const bump = ref(false)
let bumpTimer: ReturnType<typeof setTimeout> | null = null
function onLand() {
  bump.value = true
  if (bumpTimer) clearTimeout(bumpTimer)
  bumpTimer = setTimeout(() => { bump.value = false }, 160)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <UTooltip
    v-if="game"
    :text="t('g.missions.xp', { n: landed })"
  >
    <NuxtLink
      to="/app/quests"
      class="rounded-full hover:bg-elevated"
      :aria-label="t('g.missions.xp', { n: landed })"
    >
      <span
        class="flex items-center gap-1.5 px-2 py-1 transition-transform duration-150"
        :class="bump ? 'scale-110' : ''"
        data-testid="xp-today"
        data-xp-target
        @fx:land="onLand"
      >
        <UIcon
          name="i-lucide-zap"
          class="size-5 shrink-0 text-xp"
          :class="bump ? 'animate-pulse' : ''"
        />
        <span class="text-sm font-extrabold text-warning-600 tabular dark:text-warning-400">{{ count }}<span class="ms-1 text-xs font-semibold text-muted">XP</span></span>
      </span>
    </NuxtLink>
  </UTooltip>
</template>
