<script setup lang="ts">
/** Log in or sign up; on wide screens the welcome pages play beside it. */
definePageMeta({ layout: 'auth', show: 'beside', middleware: 'guest' })
const { t } = useI18n()
useSeoMeta({ title: () => t('auth.loginTitle'), robots: 'noindex' })
</script>

<template>
  <LoginForm />
</template>
