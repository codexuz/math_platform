<script setup lang="ts">
/**
 * One unit of the path: a card with its number, name and progress (larger on the unit being played,
 * with a lock while none of its steps is open), then its steps, each with its name beside it, and a chest.
 */
import { BLOCK, column, headHeight, isUnitShut, PAD, stepY, unitHeight, unitPaint } from '#shared/look'

const props = defineProps<{
  unit: PathUnit
  /** Its number in the level. */
  order: number
  /** Steps in the units before this one: the path and its numbers run on. */
  first: number
  /** Index of the step to play next, or -1 when it is in another unit. */
  next: number
  /** The course's level, when it has several. */
  level: string | null
}>()
defineEmits<{ step: [PathLesson], chest: [PathUnit] }>()
const { t } = useI18n()
const total = computed(() => props.unit.lessons.length)
const done = computed(() => props.unit.lessons.filter(l => l.state === 'done').length)
const current = computed(() => props.next >= 0)
const shut = computed(() => isUnitShut(props.unit))
const paint = computed(() => unitPaint(props.unit, props.order))
const end = computed(() => ({ col: column(props.first + total.value), y: stepY(total.value, props.next) }))
</script>

<template>
  <section
    class="relative"
    :style="{ height: `${unitHeight(total, next)}px` }"
    :aria-label="unit.title"
  >
    <div
      class="flex flex-col justify-center"
      :style="{ height: `${headHeight(current)}px`, paddingInline: `${PAD}px` }"
    >
      <div
        class="flex items-center gap-4 rounded-2xl border-b-4 pr-3 pl-4 text-white"
        :class="current ? 'py-4' : 'py-3'"
        :style="{ backgroundColor: paint[0], borderColor: paint[1] }"
        :data-testid="current ? 'unit-card' : `unit-card-${unit.id}`"
      >
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-white/85">
            {{ [t('g.map.unitN', { n: order }), current ? level : null].filter(Boolean).join(' · ') }}
          </p>
          <h2
            class="font-extrabold leading-tight"
            :class="current ? 'line-clamp-2 text-xl' : 'truncate text-lg'"
          >
            {{ unit.emoji }} {{ unit.title }}
          </h2>
          <p class="mt-0.5 text-sm font-semibold text-white/85">
            {{ t('hub.lessonsOf', { done, total }) }}
          </p>
        </div>
        <img
          v-if="current"
          src="/img/prep/mascot-flag.webp"
          alt=""
          class="size-21 shrink-0 object-contain max-[400px]:hidden"
        >
        <span
          v-if="shut"
          class="grid size-13 shrink-0 place-items-center rounded-full bg-white/20"
          role="img"
          :aria-label="t('g.map.shut')"
        >
          <UIcon
            name="i-lucide-lock"
            class="size-6"
          />
        </span>
        <ProgressRing
          v-else
          :percent="percentOf(done, total)"
          :size="current ? 68 : 52"
          light
        />
      </div>
    </div>

    <PathStep
      v-for="(l, i) in unit.lessons"
      :key="l.id"
      :step="l"
      :n="first + i + 1"
      :col="column(first + i)"
      :y="stepY(i, next)"
      :current="i === next"
      @open="$emit('step', l)"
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
