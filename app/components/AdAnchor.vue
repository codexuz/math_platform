<script setup lang="ts">
/**
 * The bottom-bar ad on student pages: above the tab bar on phones, a small card in the corner on
 * large screens. Closing it hides it for the hours the admin chose. With AdSense, its Auto ads
 * (set up in the AdSense account) draw their own anchor ad, so only the script is loaded here.
 */
const { data: cfg } = useAdsConfig()
const route = useRoute()
const ad = ref<PublicAd | null>(null)
const box = ref<HTMLElement>()
const KEY = 'ad-anchor-hidden-until'
/** Only beside exam preparation, and never over a test or an exercise: games, missions and profiles are free of ads. */
const allowed = computed(() => /^\/app\/(exam|topics|mocks|lessons|mistakes|analytics|contests)\/?$/.test(route.path))

async function load() {
  ad.value = null
  const c = cfg.value
  if (!c?.enabled) return
  const p = c.placements.anchor
  if (p.provider === 'adsense' && c.adsenseClient) return loadAdsense(c.adsenseClient)
  if (p.provider !== 'house' || Number(localStorage.getItem(KEY) || 0) > Date.now()) return
  try {
    ad.value = (await $fetch<{ ad: PublicAd | null }>('/api/ads/serve', { query: { placement: 'anchor' } })).ad
  } catch {
    ad.value = null
  }
}
function close() {
  localStorage.setItem(KEY, String(Date.now() + (cfg.value?.anchorHideHours ?? 12) * 3600_000))
  ad.value = null
}
onMounted(() => watch([cfg, allowed], () => { if (allowed.value) load() }, { immediate: true }))
useAdView(box, () => { if (ad.value) reportAdView(ad.value.id, 'anchor') })
</script>

<template>
  <ClientOnly>
    <Transition
      enter-from-class="translate-y-4 opacity-0"
      enter-active-class="transition duration-300"
    >
      <div
        v-if="ad && allowed"
        ref="box"
        class="fixed inset-x-2 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 lg:inset-x-auto lg:bottom-4 lg:end-4 lg:w-[26rem]"
        data-placement="anchor"
      >
        <AdCard
          :ad="ad"
          placement="anchor"
          @close="close"
        />
      </div>
    </Transition>
  </ClientOnly>
</template>
