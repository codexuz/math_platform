<script setup lang="ts">
/** Where the student studies, as the entrance exams ask: region, then its district or city, then the school. */
const place = defineModel<{ region: string | null, district: string | null, school: string }>({ required: true })
defineProps<{ errors?: Partial<Record<'region' | 'district' | 'school', string>>, required?: boolean }>()
const { t, locale } = useI18n()
const regions = computed(() => REGIONS.map(r => ({ label: r.name[locale.value as 'uz' | 'ru' | 'en'] ?? r.name.uz, value: r.code })))
const districts = computed(() => regionByCode(place.value.region)?.districts ?? [])
function pickRegion(code: string | undefined) {
  place.value = { ...place.value, region: code ?? null, district: isDistrictOf(code, place.value.district) ? place.value.district : null }
}
</script>

<template>
  <UFormField
    :label="t('onb.region')"
    :required="required"
    :error="errors?.region"
  >
    <USelectMenu
      :model-value="place.region ?? undefined"
      :items="regions"
      value-key="value"
      :placeholder="t('onb.regionPh')"
      :search-input="{ placeholder: t('onb.search') }"
      size="lg"
      class="w-full"
      data-testid="region"
      @update:model-value="pickRegion"
    />
  </UFormField>
  <UFormField
    :label="t('onb.district')"
    :required="required"
    :error="errors?.district"
  >
    <USelectMenu
      :model-value="place.district ?? undefined"
      :items="districts"
      :placeholder="place.region ? t('onb.districtPh') : t('onb.districtFirst')"
      :search-input="{ placeholder: t('onb.search') }"
      :disabled="!place.region"
      size="lg"
      class="w-full"
      data-testid="district"
      @update:model-value="d => { place = { ...place, district: d ?? null } }"
    />
  </UFormField>
  <UFormField
    :label="t('onb.school')"
    :help="t('onb.schoolHelp')"
    :required="required"
    :error="errors?.school"
  >
    <UInput
      :model-value="place.school"
      :placeholder="t('onb.schoolPh')"
      maxlength="120"
      size="lg"
      class="w-full"
      data-testid="school"
      @update:model-value="s => { place = { ...place, school: String(s) } }"
    />
  </UFormField>
</template>
