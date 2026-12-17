<script setup lang="ts">
const { t } = useI18n()
const name = useRuntimeConfig().public.siteName as string
useSeoMeta({
  title: () => `${name} — ${t('hero.title1')} ${t('hero.titleAccent')}`,
  description: () => t('hero.subtitle'),
  ogTitle: () => name,
  ogDescription: () => t('hero.subtitle')
})
</script>

<template>
  <div>
    <LandingHero />
    <LandingExams />
    <LandingAudiences />
    <LandingHow />
    <LandingTryIt />
    <LandingFeatures />
    <LandingParents />
    <LandingClosing />
  </div>
</template>
