<script setup lang="ts">
definePageMeta({ layout: 'student' })
const { t } = useI18n()
useSeoMeta({ title: () => t('app.soon'), robots: 'noindex' })
</script>

<template>
  <div class="grid min-h-[60dvh] place-items-center">
    <div class="max-w-md text-center">
      <span class="mx-auto grid size-36 place-items-center rounded-full bg-dodger-50"><PikoMascot
        mood="think"
        :size="110"
      /></span>
      <h1 class="display mt-6 text-3xl">
        {{ t('app.soon') }}
      </h1>
      <p class="mt-3 text-slate-600">
        {{ t('app.soonDesc') }}
      </p>
      <NuxtLink
        to="/app/practice"
        class="btn-press mt-6 inline-flex items-center gap-2 rounded-2xl bg-dodger-600 px-6 py-3.5 font-extrabold text-white"
      >
        <UIcon
          name="i-lucide-zap"
          class="size-5"
        />{{ t('app.toPractice') }}
      </NuxtLink>
    </div>
  </div>
</template>
