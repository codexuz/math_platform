<script setup lang="ts">
/**
 * One unit of the path. The unit being played opens with a card (its name, grade and progress); the
 * others with a line and their name. Then its levels, each with its name beside it, and a chest.
 */
import { BLOCK, CARD, column, DIVIDER, PAD, stepY, unitHeight } from '#shared/look'

const props = defineProps<{
  unit: PathUnit
  /** Levels in the units before this one: the path and its numbers run on. */
  first: number
  /** Index of the level to play next, or -1 when it is in another unit. */
  next: number
  graded: boolean
}>()
defineEmits<{ level: [PathLevel], chest: [PathUnit] }>()
const { t } = useI18n()
const total = computed(() => props.unit.levels.length)
const done = computed(() => props.unit.levels.filter(l => l.state === 'done').length)
const end = computed(() => ({ col: column(props.first + total.value), y: stepY(total.value, props.next) }))
</script>

<template>
  <section
    class="relative"
    :style="{ height: `${unitHeight(total, next)}px` }"
    :aria-label="unit.title"
  >
    <div
      v-if="next >= 0"
      class="flex flex-col justify-center"
      :style="{ height: `${CARD}px`, paddingInline: `${PAD}px` }"
    >
      <div
        class="flex items-center rounded-2xl border-b-4 border-[#5b21b6] bg-[#7c3aed] py-4 pr-3 pl-5 text-white"
        data-testid="unit-card"
      >
        <div class="min-w-0 flex-1">
          <p
            v-if="graded"
            class="text-sm font-semibold text-white/85"
          >
            {{ t('g.map.grade', { n: unit.grade }) }}
          </p>
          <h2 class="line-clamp-2 text-xl font-extrabold leading-tight">
            {{ unit.emoji }} {{ unit.title }}
          </h2>
          <div class="mt-3 flex items-center gap-3">
            <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-black/25">
              <div
                class="h-full rounded-full bg-white"
                :style="{ width: `${(done / Math.max(1, total)) * 100}%` }"
              />
            </div>
            <span class="text-sm font-bold tabular">{{ t('g.map.levels', { done, total }) }}</span>
          </div>
        </div>
        <img
          src="/img/prep/mascot-flag.webp"
          alt=""
          class="size-23 object-contain"
        >
      </div>
    </div>
    <div
      v-else
      class="flex items-center gap-3"
      :style="{ height: `${DIVIDER}px`, paddingInline: `${PAD}px` }"
    >
      <span class="h-0.5 flex-1 rounded-full bg-accented" />
      <h2 class="truncate font-bold text-highlighted">
        {{ unit.emoji }} {{ unit.title }}
      </h2>
      <span class="shrink-0 text-sm font-semibold text-muted">{{ graded && !done ? t('g.map.grade', { n: unit.grade }) : t('g.map.levels', { done, total }) }}</span>
      <span class="h-0.5 flex-1 rounded-full bg-accented" />
    </div>

    <PathStep
      v-for="(l, i) in unit.levels"
      :key="l.id"
      :level="l"
      :n="first + i + 1"
      :col="column(first + i)"
      :y="stepY(i, next)"
      :current="i === next"
      @open="$emit('level', l)"
    />

    <button
      type="button"
      class="absolute flex justify-center rounded-3xl transition-transform focus-visible:outline-3 focus-visible:outline-primary active:scale-95"
      :style="{ left: pathX(end.col), top: `${end.y + 6}px`, width: `${BLOCK}px` }"
      :aria-label="t('g.map.chest')"
      :aria-disabled="unit.chest !== 'ready' || undefined"
      :data-testid="`chest-${unit.id}`"
      @click="$emit('chest', unit)"
    >
      <PathChest :state="unit.chest" />
    </button>
    <PathBeside
      :col="end.col"
      :y="end.y"
    >
      <span
        class="font-bold leading-tight"
        :class="unit.chest === 'ready' ? 'text-highlighted' : 'text-muted'"
      >{{ t(unit.chest === 'taken' ? 'g.missions.taken' : 'g.map.chest') }}</span>
    </PathBeside>
  </section>
</template>
