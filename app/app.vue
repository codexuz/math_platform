<script setup lang="ts">
const { locale } = useI18n()
useHead({ htmlAttrs: { lang: () => (locale.value === 'uz' ? 'uz-Latn' : locale.value) } })
</script>

<template>
  <UApp :toaster="{ position: 'top-center' }">
    <NuxtLoadingIndicator color="#1e90ff" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <AdInterstitial />
  </UApp>
</template>
