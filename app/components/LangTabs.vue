<script setup lang="ts">
/** The three languages side by side; the choice is kept with the profile. */
const { t, locale, locales, setLocale } = useI18n()
async function choose(code: 'uz' | 'ru' | 'en') {
  await setLocale(code)
  $fetch('/api/me', { method: 'PATCH', body: { locale: code } }).catch(() => {})
}
</script>

<template>
  <div
    class="flex gap-0.5 rounded-xl bg-elevated p-1"
    role="radiogroup"
    :aria-label="t('nav.language')"
  >
    <button
      v-for="l in locales"
      :key="l.code"
      type="button"
      role="radio"
      :aria-checked="l.code === locale"
      :aria-label="l.name"
      class="flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold uppercase focus-visible:outline-2 focus-visible:outline-primary"
      :class="l.code === locale ? 'bg-default text-primary shadow-xs' : 'text-muted hover:text-default'"
      :data-testid="`lang-${l.code}`"
      @click="choose(l.code)"
    >
      <FlagIcon
        :code="l.code"
        size="sm"
      />
      {{ l.code }}
    </button>
  </div>
</template>
