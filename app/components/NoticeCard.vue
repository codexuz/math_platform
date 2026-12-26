<script setup lang="ts">
/**
 * What a sheet or a full page of news (or an ad) holds: its picture, what kind it is, title, text and
 * button, and the ring that counts down before it can be closed. The admin's preview draws it too.
 */
const props = withDefaults(defineProps<{ ad: PublicAd, left?: number, preview?: boolean }>(), { left: 0, preview: false })
const emit = defineEmits<{ close: [], go: [] }>()
const { t } = useI18n()
const full = computed(() => props.ad.format === 'interstitial')
const label = computed(() => t(props.ad.kind === 'news' ? 'ads.news' : 'ads.label'))
const button = computed(() => props.ad.url ? props.ad.cta || t('stories.more') : null)
</script>

<template>
  <div
    class="flex min-h-0 flex-col bg-default"
    :class="full ? 'h-full' : ''"
    :data-testid="full ? 'notice-page' : 'notice-sheet'"
  >
    <div
      class="relative shrink-0"
      :class="full ? 'min-h-0 flex-1 basis-[58%] bg-elevated' : 'px-4'"
    >
      <img
        v-if="ad.imageUrl"
        :src="ad.imageUrl"
        alt=""
        class="w-full object-cover"
        :class="full ? 'absolute inset-0 h-full' : 'aspect-[16/9] rounded-2xl'"
      >
      <div :class="ad.imageUrl || full ? 'absolute end-3 top-3' : 'flex justify-end'">
        <CountdownRing
          :left="left"
          :total="ad.countdownSec"
          :class="ad.imageUrl && !full ? 'me-4' : ''"
          @close="emit('close')"
        />
      </div>
    </div>
    <div
      class="flex shrink-0 flex-col gap-2 px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
      :class="full ? 'max-h-[55%] overflow-y-auto' : ''"
    >
      <p class="flex items-center gap-2 text-sm text-muted">
        <span
          class="rounded-md px-2 py-0.5 font-bold"
          :class="ad.kind === 'news' ? 'bg-primary/10 text-primary' : 'bg-elevated text-toned'"
        >{{ label }}</span>
        <span
          v-if="ad.advertiser"
          class="truncate"
        >{{ ad.advertiser }}</span>
      </p>
      <h2
        class="font-extrabold text-balance text-highlighted"
        :class="full ? 'text-2xl' : 'text-xl'"
      >
        {{ ad.title }}
      </h2>
      <p
        v-if="ad.body"
        class="whitespace-pre-line text-base text-toned"
      >
        {{ ad.body }}
      </p>
      <UButton
        v-if="button"
        :label="button"
        block
        size="xl"
        class="mt-3"
        :tabindex="preview ? -1 : undefined"
        data-testid="notice-go"
        @click="emit('go')"
      />
      <UButton
        v-else
        :label="left > 0 ? t('ads.wait', { n: left }) : t('ads.got')"
        block
        size="xl"
        class="mt-3"
        :disabled="left > 0"
        data-testid="notice-got"
        @click="emit('close')"
      />
    </div>
  </div>
</template>
