<script setup lang="ts">
/** One Google AdSense ad unit (responsive), asked for as an ad children will see. Needs the publisher id and the unit's slot id. */
const props = defineProps<{ client: string, unit: string }>()
const { t } = useI18n()
onMounted(() => {
  loadAdsense(props.client)
  try {
    const w = window as unknown as { adsbygoogle?: unknown[] }
    ;(w.adsbygoogle = w.adsbygoogle || []).push({})
  } catch {
    // AdSense not available (blocked): the space stays empty.
  }
})
</script>

<template>
  <div
    class="overflow-hidden"
    data-testid="ad-adsense"
  >
    <p class="mb-1 text-[0.65rem] font-bold uppercase tracking-wide text-dimmed">
      {{ t('ads.label') }}
    </p>
    <ins
      class="adsbygoogle block"
      style="display:block"
      :data-ad-client="client"
      :data-ad-slot="unit"
      data-ad-format="auto"
      data-full-width-responsive="true"
      data-tag-for-child-directed-treatment="1"
    />
  </div>
</template>
