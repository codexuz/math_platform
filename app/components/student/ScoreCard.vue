<script setup lang="ts">
/** Current score against the target, drawn as a staircase (Makon's idea, our colours). */
const props = defineProps<{ current: number | null, target: number | null, scale: ExamDef['scale'] }>()
const { t } = useI18n()
const pct = computed(() => {
  if (!props.scale || props.current === null || props.target === null) return null
  const span = props.scale.max - props.scale.min
  return Math.max(0, Math.min(1, (props.current - props.scale.min) / span))
})
const steps = computed(() => [0.2, 0.4, 0.6, 0.8, 1].map(h => ({ h, reached: pct.value !== null && h <= Math.max(0.2, pct.value + 0.05) })))
</script>

<template>
  <div class="grid grid-cols-[1fr_auto] gap-4 rounded-3xl bg-white p-5 ring-1 ring-slate-200/70">
    <div class="space-y-4">
      <div>
        <p class="text-sm font-semibold text-slate-500">
          {{ t('app.current') }}
        </p>
        <p
          v-if="current !== null"
          class="tabular text-4xl font-black leading-tight text-ink"
        >
          {{ current }}<span class="text-xl">{{ scale?.unit }}</span>
        </p>
        <p
          v-else
          class="mt-1 text-sm font-semibold text-slate-500"
        >
          {{ t('app.noScore') }}
        </p>
      </div>
      <div>
        <p class="text-sm font-semibold text-slate-500">
          {{ t('app.target') }}
        </p>
        <p class="tabular text-4xl font-black leading-tight text-dodger-600">
          {{ target ?? '—' }}<span
            v-if="target !== null"
            class="text-xl"
          >{{ scale?.unit }}</span>
        </p>
      </div>
    </div>
    <div
      class="flex h-full min-h-32 items-end gap-1.5 self-end"
      aria-hidden="true"
    >
      <span
        v-for="(s, i) in steps"
        :key="i"
        class="w-6 rounded-t-lg sm:w-7"
        :class="i === 4 ? 'bg-sun-400' : s.reached ? 'bg-dodger-500' : 'bg-dodger-100'"
        :style="{ height: `${Math.round(s.h * 120)}px` }"
      />
    </div>
  </div>
</template>
