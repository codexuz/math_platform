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
    default: return []
  }
})
const chosen = computed(() => (props.step === 'birth' || props.step === 'school' || props.step === 'grade' ? null : v.value[props.step]))
function choose(value: string | number) {
  v.value = props.step === 'region' ? withRegion(v.value, String(value)) : { ...v.value, [props.step]: value }
}
const gradeOff = computed(() => v.value.grade !== null && !isAnswered('grade', v.value))
function typeGrade(e: Event) {
  const box = e.target as HTMLInputElement
  const grade = gradeOf(box.value)
  // Letters never stay in the box, also when the number is the same as before.
  box.value = grade === null ? '' : String(grade)
  v.value = { ...v.value, grade }
}
const field = 'tile h-16 w-full px-4 text-lg font-semibold text-highlighted outline-none focus-visible:border-primary!'
</script>

<template>
  <DateSelect
    v-if="step === 'birth'"
    :model-value="v.birthDate"
    :label="label"
    @update:model-value="v = { ...v, birthDate: $event }"
  />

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
    v-else-if="step === 'grade'"
    class="space-y-2"
  >
    <input
      :value="v.grade ?? ''"
      type="text"
      inputmode="numeric"
      maxlength="2"
      :class="[field, 'placeholder:font-normal placeholder:text-dimmed focus:border-primary!']"
      :placeholder="t('g.start.gradePh')"
      :aria-label="label"
      :aria-invalid="gradeOff"
      aria-describedby="grade-hint"
      autocomplete="off"
      enterkeyhint="done"
      data-testid="grade"
      @input="typeGrade"
      @keydown.enter.prevent="$emit('enter')"
    >
    <p
      id="grade-hint"
      class="text-sm"
      :class="gradeOff ? 'text-error' : 'text-muted'"
    >
      {{ t('g.start.gradeHint', { n: MAX_GRADE }) }}
    </p>
  </div>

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
