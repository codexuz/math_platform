<script setup lang="ts">
/** The language menu: the current language's flag and code, and a flag beside each language. */
const props = withDefaults(defineProps<{ inverted?: boolean }>(), { inverted: false })
const { locale, locales, setLocale, t } = useI18n()
const items = computed(() => locales.value.map(l => ({
  label: l.name ?? l.code,
  code: l.code,
  onSelect: () => setLocale(l.code)
})))
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'end' }"
  >
    <UButton
      variant="ghost"
      color="neutral"
      :class="props.inverted ? 'text-white hover:bg-white/15' : ''"
      :aria-label="t('nav.language')"
      data-testid="lang-switch"
    >
      <FlagIcon :code="locale" />
      <span class="uppercase">{{ locale }}</span>
    </UButton>
    <template #item-leading="{ item }">
      <FlagIcon :code="(item as { code: string }).code" />
    </template>
    <template #item-trailing="{ item }">
      <UIcon
        v-if="(item as { code: string }).code === locale"
        name="i-lucide-check"
        class="size-4 text-primary"
      />
    </template>
  </UDropdownMenu>
</template>
