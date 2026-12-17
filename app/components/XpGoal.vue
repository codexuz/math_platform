<script setup lang="ts">
/**
 * Today's XP against the daily goal, in the top bar: a canvas bar that XP flies into, a number
 * that counts up as each spark lands, and confetti when the goal is reached.
 */
const { t } = useI18n()
const { data: game } = useGame()
const fx = useRewardFx()
const goal = computed(() => game.value?.dailyGoal || 50)
/** What has landed so far: the server's total less what is still in the air. */
const landed = computed(() => Math.max(0, (game.value?.todayXp ?? 0) - fx.inflight.xp))
// The bar only moves down when nothing is flying (a new day), never while sparks are on their way.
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
const root = ref<HTMLElement | null>(null)
let bumpTimer: ReturnType<typeof setTimeout> | null = null
function onLand() {
  bump.value = true
  if (bumpTimer) clearTimeout(bumpTimer)
  bumpTimer = setTimeout(() => { bump.value = false }, 160)
}
watch(() => shown.value >= goal.value, (now, before) => {
  if (now && before === false) {
    useSfx().play('finish')
    fx.confetti(root.value)
  }
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <UTooltip
    v-if="game"
    :text="t('game.goalTip', { now: landed, goal })"
  >
    <NuxtLink
      to="/app/quests"
      class="rounded-full hover:bg-elevated"
      :aria-label="t('game.goalTip', { now: landed, goal })"
    >
      <span
        ref="root"
        class="flex items-center gap-1.5 px-2 py-1 transition-transform duration-150"
        :class="bump ? 'scale-110' : ''"
        data-testid="xp-goal"
        @fx:land="onLand"
      >
        <UIcon
          name="i-lucide-zap"
          class="size-5 shrink-0 text-xp"
          :class="bump ? 'animate-pulse' : ''"
        />
        <div class="w-12 sm:w-24">
          <FxBar
            :value="Math.min(shown, goal)"
            :max="goal"
            tone="xp"
            :height="10"
            :label="t('game.goalTip', { now: landed, goal })"
            data-xp-target
          />
        </div>
        <span class="min-w-[4ch] text-sm font-extrabold text-warning-600 tabular max-sm:hidden dark:text-warning-400">{{ count }}<span class="text-xs font-semibold text-muted">/{{ goal }}</span></span>
      </span>
    </NuxtLink>
  </UTooltip>
</template>
