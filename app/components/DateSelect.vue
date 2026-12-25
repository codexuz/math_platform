<script setup lang="ts">
/** A date of birth on three wheels: day, month and year. It is null until all three are chosen. */
defineProps<{ label: string }>()
const model = defineModel<string | null>({ required: true })
const { t } = useI18n()

const date = ref(partsOf(model.value))
const items = computed(() => ({
  day: Array.from({ length: daysIn(date.value.year, date.value.month) }, (_, i) => ({ value: i + 1, label: String(i + 1) })),
  month: Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: t(`g.start.months[${i}]`) })),
  year: birthYears().map(y => ({ value: y, label: String(y) }))
}))
function set(part: DatePart, value: number | null) {
  date.value = withPart(date.value, part, value)
  model.value = wholeDate(date.value)
}
</script>

<template>
  <div
    class="relative rounded-2xl border-2 border-b-4 border-default bg-default p-1.5"
    role="group"
    :aria-label="label"
    data-vaul-no-drag
  >
    <div
      class="absolute inset-x-1.5 top-1/2 h-12 -translate-y-1/2 rounded-xl bg-primary/10"
      aria-hidden="true"
    />
    <div class="grid grid-cols-[1fr_1.5fr_1.1fr]">
      <WheelColumn
        v-for="p in DATE_PARTS"
        :key="p"
        :name="t(`g.start.${p}`)"
        :items="items[p]"
        :model-value="date[p]"
        :testid="`birth-${p}`"
        @update:model-value="set(p, $event)"
      />
    </div>
  </div>
</template>
