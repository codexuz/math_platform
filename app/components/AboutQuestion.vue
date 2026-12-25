<script setup lang="ts">
/** One question about the learner (shared/utils/about.ts): the same field at the start and in the profile. */
const props = defineProps<{ step: AboutStep, label: string }>()
const v = defineModel<About>({ required: true })
defineEmits<{ enter: [] }>()
const { t, locale } = useI18n()

const choices = computed((): { value: string | number, label: string }[] => {
  switch (props.step) {
    case 'gender': return GENDERS.map(value => ({ value, label: t(`g.start.${value}`) }))
    case 'region': return REGIONS.map(r => ({ value: r.code, label: pickLang(r.name, locale.value) }))
    case 'district': return (regionByCode(v.value.region)?.districts ?? []).map(d => ({ value: d, label: d }))
    case 'grade': return GRADES.map(n => ({ value: n, label: t('g.start.gradeN', { n }) }))
    default: return []
  }
})
const chosen = computed(() => (props.step === 'birth' || props.step === 'school' ? null : v.value[props.step]))
function choose(value: string | number) {
  v.value = props.step === 'region' ? withRegion(v.value, String(value)) : { ...v.value, [props.step]: value }
}

// ---------- The date of birth: a day, a month and a year, each picked on its own ----------
const date = reactive(partsOf(v.value.birthDate))
const days = computed(() => daysIn(date.year, date.month))
watch(date, () => {
  if (date.day && date.day > days.value) date.day = days.value
  v.value = { ...v.value, birthDate: date.year && date.month && date.day ? dateOf(date.year, date.month, date.day) : null }
})
const PARTS = computed(() => [
  { key: 'day' as const, items: Array.from({ length: days.value }, (_, i) => ({ value: i + 1, label: String(i + 1) })) },
  { key: 'month' as const, items: Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: t(`g.start.months[${i}]`) })) },
  { key: 'year' as const, items: birthYears().map(y => ({ value: y, label: String(y) })) }
])
const field = 'tile h-16 w-full px-4 text-lg font-semibold text-highlighted outline-none focus-visible:border-primary!'
</script>

<template>
  <div
    v-if="step === 'birth'"
    class="grid grid-cols-[1fr_1.5fr_1.2fr] gap-2.5"
    role="group"
    :aria-label="label"
  >
    <label
      v-for="p in PARTS"
      :key="p.key"
      class="min-w-0 space-y-1.5"
    >
      <span class="block text-sm font-semibold text-muted">{{ t(`g.start.${p.key}`) }}</span>
      <span class="relative block">
        <select
          v-model="date[p.key]"
          :class="[field, 'appearance-none truncate pe-9! ps-3! sm:ps-4!', date[p.key] ? 'tile-on' : '']"
          :data-testid="`birth-${p.key}`"
        >
          <option
            :value="null"
            disabled
          >
            –
          </option>
          <option
            v-for="o in p.items"
            :key="o.value"
            :value="o.value"
          >
            {{ o.label }}
          </option>
        </select>
        <UIcon
          name="i-lucide-chevron-down"
          class="pointer-events-none absolute end-3 top-1/2 size-5 -translate-y-1/2 text-muted"
        />
      </span>
    </label>
  </div>

  <input
    v-else-if="step === 'school'"
    :value="v.school ?? ''"
    type="text"
    :class="[field, 'placeholder:font-normal placeholder:text-dimmed focus:border-primary!']"
    :placeholder="t('g.start.schoolPh')"
    :aria-label="label"
    :maxlength="SCHOOL_MAX"
    autocomplete="off"
    enterkeyhint="next"
    data-testid="school"
    @input="v = { ...v, school: ($event.target as HTMLInputElement).value }"
    @keydown.enter.prevent="$emit('enter')"
  >

  <div
    v-else
    class="space-y-2.5"
    role="radiogroup"
    :aria-label="label"
  >
    <button
      v-for="c in choices"
      :key="c.value"
      type="button"
      role="radio"
      class="tile flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-start text-lg font-semibold text-highlighted focus-visible:outline-2 focus-visible:outline-primary"
      :class="chosen === c.value ? 'tile-on' : ''"
      :aria-checked="chosen === c.value"
      :data-testid="`${step}-${c.value}`"
      @click="choose(c.value)"
    >
      <span class="flex-1">{{ c.label }}</span>
      <span
        class="grid size-6 shrink-0 place-items-center rounded-full border-2"
        :class="chosen === c.value ? 'border-primary bg-primary text-inverted' : 'border-accented'"
        aria-hidden="true"
      >
        <UIcon
          v-if="chosen === c.value"
          name="i-lucide-check"
          class="size-4"
        />
      </span>
    </button>
  </div>
</template>
