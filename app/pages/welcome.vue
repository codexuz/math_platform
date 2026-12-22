<script setup lang="ts">
/** Where the sign-up buttons lead: on a phone the three welcome pages, then the login; on wide screens both at once. */
definePageMeta({ layout: 'auth', show: 'first', middleware: 'guest' })
const { t } = useI18n()
useSeoMeta({ title: () => t('onb.title'), robots: 'noindex' })
</script>

<template>
  <LoginForm />
</template>
