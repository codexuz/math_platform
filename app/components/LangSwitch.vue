<script setup lang="ts">
const props = withDefaults(defineProps<{ inverted?: boolean }>(), { inverted: false })
const { locale, locales, setLocale, t } = useI18n()
const items = computed(() => locales.value.map(l => ({
  label: l.name ?? l.code,
  icon: l.code === locale.value ? 'i-lucide-check' : undefined,
  onSelect: () => setLocale(l.code)
})))
const short = computed(() => ({ uz: 'UZ', ru: 'RU', en: 'EN' } as Record<string, string>)[locale.value] ?? locale.value)
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'end' }"
  >
    <UButton
      :label="short"
      icon="i-lucide-globe"
      variant="ghost"
      :color="props.inverted ? 'neutral' : 'neutral'"
      :class="props.inverted ? 'text-white hover:bg-white/15' : ''"
      :aria-label="t('nav.language')"
    />
  </UDropdownMenu>
</template>
