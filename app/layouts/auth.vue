<script setup lang="ts">
/** Log-in and sign-up: the logo and language on top, one card in the middle. */
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-gradient-to-b from-primary-50 to-default dark:from-primary-950/40">
    <UContainer class="flex h-16 items-center justify-between">
      <AppLogo />
      <LangSwitch />
    </UContainer>
    <UMain class="flex flex-1 items-start justify-center px-4 pb-16 pt-4 sm:items-center sm:pt-0">
      <slot />
    </UMain>
  </div>
</template>
