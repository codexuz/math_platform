<script setup lang="ts">
/**
 * A place for an ad in a student page. Shows a house ad, an AdSense unit, or nothing, as the admin
 * set the placement up. Loaded in the browser only, so each page view gets its own pick.
 */
const props = defineProps<{ placement: AdPlacement }>()
const { data: cfg } = useAdsConfig()
const setup = computed(() => cfg.value?.enabled ? cfg.value.placements[props.placement] : null)
const ad = ref<PublicAd | null>(null)
const box = ref<HTMLElement>()
const mounted = ref(false)

async function load() {
  ad.value = null
  if (setup.value?.provider !== 'house') return
  try {
    ad.value = (await $fetch<{ ad: PublicAd | null }>('/api/ads/serve', { query: { placement: props.placement } })).ad
  } catch {
    ad.value = null
  }
}
onMounted(() => {
  mounted.value = true
  watch(setup, load, { immediate: true })
})
useAdView(box, () => { if (ad.value) reportAdView(ad.value.id, props.placement) })
</script>

<template>
  <div
    v-if="ad"
    ref="box"
    :data-placement="placement"
  >
    <AdCard
      :ad="ad"
      :placement="placement"
    />
  </div>
  <AdSense
    v-else-if="mounted && setup?.provider === 'adsense' && setup.slot && cfg?.adsenseClient"
    :client="cfg.adsenseClient"
    :unit="setup.slot"
  />
</template>
