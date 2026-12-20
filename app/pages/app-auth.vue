<script setup lang="ts">
/**
 * The mobile app's Telegram sign-in, opened in the phone's browser when only Telegram's login
 * widget is set up (no client secret for the redirect flow). After Telegram, /api/app/handoff
 * sends the browser back to the app.
 */
definePageMeta({ layout: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('auth.loginTitle'), robots: 'noindex' })
</script>

<template>
  <div class="w-full max-w-md">
    <span class="mb-4 grid size-20 place-items-center rounded-3xl bg-primary-50 ring-1 ring-primary-100 dark:bg-primary-950/40 dark:ring-primary-900/60">
      <img
        src="/img/game/mascot-wave.webp"
        alt=""
        width="96"
        height="96"
        class="size-16"
      >
    </span>
    <h1 class="text-3xl font-semibold tracking-tight text-highlighted">
      {{ t('appAuth.title') }}
    </h1>
    <p class="mt-2 text-muted">
      {{ t('appAuth.desc') }}
    </p>
    <div class="mt-8">
      <TelegramButton
        next="/api/app/handoff"
        size="xl"
      />
    </div>
  </div>
</template>
