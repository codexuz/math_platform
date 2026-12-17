<script setup lang="ts">
/** The full-screen ad between a finished test and its results. It can be closed after 3 seconds. */
const { t } = useI18n()
const { state, close } = useInterstitial()
const wait = ref(0)
const box = ref<HTMLElement>()
let timer: ReturnType<typeof setInterval> | undefined
watch(() => state.value.ad, (ad) => {
  clearInterval(timer)
  if (!ad) return
  wait.value = 3
  timer = setInterval(() => {
    wait.value--
    if (wait.value <= 0) clearInterval(timer)
  }, 1000)
  reportAdView(ad.id, 'interstitial')
})
onBeforeUnmount(() => clearInterval(timer))
const open = computed({
  get: () => !!state.value.ad,
  set: (v) => { if (!v && wait.value <= 0) close() }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :dismissible="wait <= 0"
    :close="false"
    :ui="{ content: 'sm:max-w-lg', body: 'p-0 sm:p-0' }"
    :title="t('ads.label')"
  >
    <template #content>
      <div
        ref="box"
        class="relative"
        data-testid="ad-interstitial"
      >
        <AdCard
          v-if="state.ad"
          :ad="state.ad"
          placement="interstitial"
          class="rounded-none border-0"
        />
        <UButton
          :label="wait > 0 ? t('ads.skipIn', { n: wait }) : undefined"
          :icon="wait > 0 ? undefined : 'i-lucide-x'"
          :disabled="wait > 0"
          color="neutral"
          variant="solid"
          size="sm"
          class="absolute end-3 top-3 rounded-full"
          :aria-label="t('ads.close')"
          data-testid="ad-skip"
          @click="close"
        />
      </div>
    </template>
  </UModal>
</template>
