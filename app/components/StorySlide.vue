<script setup lang="ts">
/** One story slide: its picture over its colour, the caption at the bottom and a link button. */
const props = withDefaults(defineProps<{ slide: StorySlideView, preview?: boolean }>(), { preview: false })
defineEmits<{ loaded: [] }>()
const { t } = useI18n()
const external = computed(() => !!props.slide.linkUrl && /^https?:/i.test(props.slide.linkUrl))
const href = computed(() => props.preview || !props.slide.linkUrl ? undefined : `/api/stories/click/${props.slide.id}`)
</script>

<template>
  <div
    class="absolute inset-0 overflow-hidden"
    :style="{ background: slide.background }"
  >
    <!-- On a longer screen the picture's top and bottom rows, stretched, go on above and below it. -->
    <div
      v-for="end in ['top', 'bottom']"
      :key="end"
      class="absolute inset-x-0 h-1/2 overflow-hidden"
      :class="end === 'top' ? 'top-0' : 'bottom-0'"
    >
      <img
        :src="slide.imageUrl"
        alt=""
        class="size-full scale-y-[16] object-fill"
        :style="{ transformOrigin: end }"
        draggable="false"
      >
    </div>
    <img
      :key="slide.imageUrl"
      :src="slide.imageUrl"
      alt=""
      class="absolute inset-0 size-full object-contain"
      draggable="false"
      @load="$emit('loaded')"
      @error="$emit('loaded')"
    >
    <div
      v-if="slide.caption || slide.linkUrl"
      class="absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 bg-linear-to-t from-black/75 via-black/35 to-transparent px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-24 text-center"
    >
      <p
        v-if="slide.caption"
        class="whitespace-pre-line text-lg font-bold leading-snug text-white drop-shadow"
      >
        {{ slide.caption }}
      </p>
      <a
        v-if="slide.linkUrl"
        :href="href"
        :target="external ? '_blank' : undefined"
        :rel="external ? 'noopener' : undefined"
        class="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-gray-900 shadow-lg transition active:scale-95"
        data-testid="story-link"
        @pointerdown.stop
        @pointerup.stop
        @click.stop
      >
        {{ slide.linkLabel || t('stories.more') }}
        <UIcon
          :name="external ? 'i-lucide-arrow-up-right' : 'i-lucide-arrow-right'"
          class="size-4"
        />
      </a>
    </div>
  </div>
</template>
