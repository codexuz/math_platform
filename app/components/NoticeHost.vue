<script setup lang="ts">
/** Draws the sheet or full page that is up now, and counts its seconds; until they are over it stays. */
const { t } = useI18n()
const { state, close } = useNotice()
const left = ref(0)
/** Kept while it slides away. */
const shown = ref<PublicAd | null>(null)
let timer: ReturnType<typeof setInterval> | undefined

watch(() => state.value.ad, (ad) => {
  clearInterval(timer)
  if (!ad) return
  shown.value = ad
  left.value = ad.countdownSec
  timer = setInterval(() => {
    left.value = Math.max(0, left.value - 1)
    if (!left.value) clearInterval(timer)
  }, 1000)
  reportAdView(ad.id, state.value.placement)
})
onBeforeUnmount(() => clearInterval(timer))

const tryClose = () => { if (left.value <= 0) close() }
const isOpen = (format: AdFormat) => computed({ get: () => state.value.ad?.format === format, set: (v) => { if (!v) tryClose() } })
const sheet = isOpen('sheet')
const page = isOpen('interstitial')

/** The way on is always open, also while it counts. */
async function go() {
  const { ad, placement } = state.value
  if (!ad?.url) return tryClose()
  const link = adClickUrl(ad.id, placement)
  if (!ad.url.startsWith('/')) window.open(link, '_blank', 'noopener')
  else $fetch(`${link}&count=1`).catch(() => {})
  const own = ad.url.startsWith('/')
  close(own)
  if (own) await navigateTo(ad.url)
}
</script>

<template>
  <UDrawer
    v-model:open="sheet"
    :title="shown?.title ?? t('ads.news')"
    :dismissible="left <= 0"
    :ui="{ overlay: 'bg-ink/50', content: 'mx-auto max-w-xl rounded-t-3xl game', container: 'gap-0 p-0 pt-3 overflow-y-auto', header: 'sr-only' }"
  >
    <template #body>
      <NoticeCard
        v-if="shown"
        :ad="shown"
        :left="left"
        @close="tryClose"
        @go="go"
      />
    </template>
  </UDrawer>
  <UModal
    v-model:open="page"
    :title="shown?.title ?? t('ads.news')"
    :dismissible="left <= 0"
    :close="false"
    :ui="{ content: 'game overflow-hidden max-sm:inset-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none sm:h-[min(46rem,92dvh)] sm:max-w-md' }"
  >
    <template #content>
      <NoticeCard
        v-if="shown"
        :ad="shown"
        :left="left"
        @close="tryClose"
        @go="go"
      />
    </template>
  </UModal>
</template>
