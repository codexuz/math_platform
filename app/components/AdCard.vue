<script setup lang="ts">
/**
 * One house ad drawn in its format: display (a picture banner), native (a card that sits in the
 * page), text (a title and a line, like a search ad) or anchor (a slim bar). Every ad says it is an
 * ad. Links go through the click counter and open in a new tab.
 */
const props = withDefaults(defineProps<{ ad: PublicAd, placement: AdPlacement, preview?: boolean }>(), { preview: false })
defineEmits<{ close: [] }>()
const { t } = useI18n()
const href = computed(() => props.preview ? undefined : adClickUrl(props.ad.id, props.placement))
const linkAttrs = computed(() => props.preview ? { role: 'link' } : { href: href.value, target: '_blank', rel: 'sponsored noopener' })
const picture = computed(() => props.ad.imageUrl || props.ad.imageWideUrl)
</script>

<template>
  <!-- Display: the picture is the ad. -->
  <a
    v-if="ad.format === 'display'"
    v-bind="linkAttrs"
    class="group relative block overflow-hidden rounded-2xl bg-elevated ring-1 ring-default"
    :aria-label="ad.title || ad.advertiser || t('ads.label')"
    data-testid="ad-display"
  >
    <picture>
      <source
        v-if="ad.imageWideUrl"
        media="(min-width: 768px)"
        :srcset="ad.imageWideUrl"
      >
      <img
        :src="picture ?? ''"
        :alt="ad.title ?? ''"
        class="block h-auto max-h-72 w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
        loading="lazy"
      >
    </picture>
    <span class="absolute start-2 top-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white">{{ t('ads.label') }}</span>
  </a>

  <!-- Text: like a search ad. -->
  <div
    v-else-if="ad.format === 'text'"
    class="rounded-2xl border border-default bg-default p-4"
    data-testid="ad-text"
  >
    <p class="flex items-center gap-1.5 text-xs text-muted">
      <span class="font-bold text-highlighted">{{ t('ads.label') }}</span>
      <span aria-hidden="true">·</span>
      <span class="truncate">{{ ad.domain }}</span>
    </p>
    <a
      v-bind="linkAttrs"
      class="mt-0.5 block text-lg font-semibold text-primary hover:underline"
    >{{ ad.title }}</a>
    <p
      v-if="ad.body"
      class="mt-0.5 line-clamp-2 text-sm text-toned"
    >
      {{ ad.body }}
    </p>
  </div>

  <!-- Anchor: a slim bar. -->
  <div
    v-else-if="ad.format === 'anchor'"
    class="flex items-center gap-3 rounded-2xl border border-default bg-default p-2 pe-1 shadow-lg"
    data-testid="ad-anchor"
  >
    <a
      v-bind="linkAttrs"
      class="flex min-w-0 flex-1 items-center gap-3"
    >
      <img
        v-if="picture"
        :src="picture"
        alt=""
        class="size-12 shrink-0 rounded-xl object-cover"
      >
      <span class="min-w-0 flex-1">
        <span class="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-wide text-muted">{{ t('ads.label') }}<template v-if="ad.advertiser"> · {{ ad.advertiser }}</template></span>
        <span class="block truncate font-semibold text-highlighted">{{ ad.title }}</span>
        <span
          v-if="ad.body"
          class="block truncate text-xs text-muted"
        >{{ ad.body }}</span>
      </span>
      <UButton
        v-if="ad.cta"
        :label="ad.cta"
        size="sm"
        class="hidden shrink-0 sm:inline-flex"
        tabindex="-1"
      />
    </a>
    <UButton
      icon="i-lucide-x"
      color="neutral"
      variant="ghost"
      size="sm"
      :aria-label="t('ads.close')"
      data-testid="ad-close"
      @click="$emit('close')"
    />
  </div>

  <!-- Native (and full-screen, which is a native card shown large). -->
  <div
    v-else
    class="overflow-hidden rounded-2xl border border-default bg-default"
    :class="ad.format === 'interstitial' ? '' : 'sm:flex'"
    data-testid="ad-native"
  >
    <a
      v-if="picture"
      v-bind="linkAttrs"
      class="block shrink-0"
      :class="ad.format === 'interstitial' ? '' : 'sm:w-56'"
      tabindex="-1"
      aria-hidden="true"
    >
      <img
        :src="picture"
        alt=""
        class="block w-full object-cover"
        :class="ad.format === 'interstitial' ? 'max-h-[50vh]' : 'aspect-[16/9] sm:aspect-auto sm:h-full'"
        loading="lazy"
      >
    </a>
    <div class="flex min-w-0 flex-1 flex-col gap-1.5 p-4">
      <p class="flex items-center gap-1.5 text-xs text-muted">
        <span class="rounded bg-elevated px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide">{{ t('ads.label') }}</span>
        <span
          v-if="ad.advertiser"
          class="truncate"
        >{{ ad.advertiser }}</span>
      </p>
      <a
        v-bind="linkAttrs"
        class="font-bold text-highlighted hover:underline"
        :class="ad.format === 'interstitial' ? 'text-2xl' : 'text-lg'"
      >{{ ad.title }}</a>
      <p
        v-if="ad.body"
        class="text-sm text-toned"
        :class="ad.format === 'interstitial' ? '' : 'line-clamp-3'"
      >
        {{ ad.body }}
      </p>
      <div
        v-if="ad.cta"
        class="mt-auto pt-2"
      >
        <UButton
          v-bind="preview ? {} : { to: href, target: '_blank', rel: 'sponsored noopener', external: true }"
          :label="ad.cta"
          trailing-icon="i-lucide-arrow-up-right"
          :block="ad.format === 'interstitial'"
          :size="ad.format === 'interstitial' ? 'xl' : 'md'"
        />
      </div>
    </div>
  </div>
</template>
