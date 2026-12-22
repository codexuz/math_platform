<script setup lang="ts">
/** A step of the path (a lesson, a review or a test): its block, its name on the free side, its stars once done, and "Start" over the next one. */
import { BLOCK, isShut, toneOf } from '#shared/look'

const props = defineProps<{ step: PathLesson, n: number, col: number, y: number, current: boolean }>()
defineEmits<{ open: [] }>()
const { t } = useI18n()
const shut = computed(() => isShut(props.step))
const icon = computed(() => shut.value && props.step.kind === 'lesson' ? 'i-lucide-lock' : STEP_ICONS[props.step.icon])
const x = computed(() => pathX(props.col))
/** What kind of step it is, unless its name says just that. */
const kind = computed(() => {
  const name = props.step.kind === 'lesson' ? t('g.map.lessonN', { n: props.n }) : t(`g.map.${props.step.kind}`)
  return name === props.step.title ? null : name
})
</script>

<template>
  <button
    type="button"
    class="group absolute rounded-3xl focus-visible:outline-3 focus-visible:outline-primary"
    :style="{ left: x, top: `${y}px`, width: `${BLOCK}px`, height: `${BLOCK}px` }"
    :aria-label="`${n}. ${step.title}`"
    :aria-disabled="shut || undefined"
    :data-testid="`step-${step.id}`"
    :data-next="current || undefined"
    @click="$emit('open')"
  >
    <PathBlock
      :tone="toneOf(step)"
      :icon="icon"
    />
    <span
      v-if="step.premium"
      class="absolute right-1 top-1 grid size-7 place-items-center rounded-full border-2 border-(--ui-bg) bg-flame text-white"
    >
      <UIcon
        name="i-lucide-crown"
        class="size-3.5"
      />
    </span>
  </button>
  <!-- The only thing here that moves by itself. -->
  <span
    v-if="current"
    aria-hidden="true"
    class="pointer-events-none absolute z-10 flex animate-bob flex-col items-center"
    :style="{ left: `calc(${x} - 20px)`, width: `${BLOCK + 40}px`, top: `${y - 38}px` }"
  >
    <span class="rounded-xl border-2 border-accented bg-default px-4 py-1.5 font-bold leading-tight text-primary">{{ t('g.map.start') }}</span>
    <span class="-mt-[7px] size-[11px] rotate-45 border-r-2 border-b-2 border-accented bg-default" />
  </span>
  <PathBeside
    :col="col"
    :y="y"
  >
    <span
      v-if="kind"
      class="text-sm font-semibold leading-tight text-muted"
    >{{ kind }}</span>
    <span
      class="line-clamp-2 font-bold leading-tight"
      :class="shut ? 'text-muted' : 'text-highlighted'"
    >{{ step.title }}</span>
    <span
      v-if="step.state === 'done'"
      class="mt-0.5 flex"
      role="img"
      :aria-label="`${step.stars}/3`"
    >
      <PathStar
        v-for="k in 3"
        :key="k"
        :size="18"
        :on="k <= step.stars"
      />
    </span>
  </PathBeside>
</template>
