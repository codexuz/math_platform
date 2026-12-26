<script setup lang="ts">
/**
 * One house ad drawn in its format: display (a picture banner), native (a card that sits in the
 * page), text (a title and a line, like a search ad) or anchor (a slim bar). Each says whether it is
 * news or an ad. Links go through the click counter; web pages open in a new tab.
 */
const props = withDefaults(defineProps<{ ad: PublicAd, placement: AdPlacement, preview?: boolean }>(), { preview: false })
defineEmits<{ close: [] }>()
const { t } = useI18n()
const href = computed(() => props.preview ? undefined : adClickUrl(props.ad.id, props.placement))
const own = computed(() => !props.ad.domain)
const linkAttrs = computed(() => props.preview ? { role: 'link' } : { href: href.value, ...(own.value ? {} : { target: '_blank', rel: 'sponsored noopener' }) })
const label = computed(() => t(props.ad.kind === 'news' ? 'ads.news' : 'ads.label'))
const picture = computed(() => props.ad.imageUrl || props.ad.imageWideUrl)
</script>

<template>
  <!-- Display: the picture is the ad. -->
  <a
    v-if="ad.format === 'display'"
    v-bind="linkAttrs"
    class="group relative block overflow-hidden rounded-2xl bg-elevated ring-1 ring-default"
    :aria-label="ad.title || ad.advertiser || label"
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
    <span class="absolute start-2 top-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white">{{ label }}</span>
  </a>

  <!-- Text: like a search ad. -->
  <div
    v-else-if="ad.format === 'text'"
    class="rounded-2xl border border-default bg-default p-4"
    data-testid="ad-text"
  >
    <p class="flex items-center gap-1.5 text-xs text-muted">
      <span class="font-bold text-highlighted">{{ label }}</span>
      <template v-if="ad.domain">
        <span aria-hidden="true">·</span>
        <span class="truncate">{{ ad.domain }}</span>
      </template>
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
        <span class="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-wide text-muted">{{ label }}<template v-if="ad.advertiser"> · {{ ad.advertiser }}</template></span>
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

  <!-- Native. -->
  <div
    v-else
    class="overflow-hidden rounded-2xl border border-default bg-default sm:flex"
    data-testid="ad-native"
  >
    <a
      v-if="picture"
      v-bind="linkAttrs"
      class="block shrink-0 sm:w-56"
      tabindex="-1"
      aria-hidden="true"
    >
      <img
        :src="picture"
        alt=""
        class="block aspect-[16/9] w-full object-cover sm:aspect-auto sm:h-full"
        loading="lazy"
      >
    </a>
    <div class="flex min-w-0 flex-1 flex-col gap-1.5 p-4">
      <p class="flex items-center gap-1.5 text-xs text-muted">
        <span class="rounded bg-elevated px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide">{{ label }}</span>
        <span
          v-if="ad.advertiser"
          class="truncate"
        >{{ ad.advertiser }}</span>
      </p>
      <a
        v-bind="linkAttrs"
        class="text-lg font-bold text-highlighted hover:underline"
      >{{ ad.title }}</a>
      <p
        v-if="ad.body"
        class="line-clamp-3 text-sm text-toned"
      >
        {{ ad.body }}
      </p>
      <div
        v-if="ad.cta"
        class="mt-auto pt-2"
      >
        <UButton
          v-bind="preview ? {} : { to: href, external: true, ...(own ? {} : { target: '_blank', rel: 'sponsored noopener' }) }"
          :label="ad.cta"
          :trailing-icon="own ? 'i-lucide-arrow-right' : 'i-lucide-arrow-up-right'"
        />
      </div>
    </div>
  </div>
</template>
