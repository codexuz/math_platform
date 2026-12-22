<script setup lang="ts">
/** What a card shows: a picture, a word with its reading, a number, or a fraction drawn as one. */
const props = withDefaults(defineProps<{ face: Face, size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })
const SIZES = { sm: ['text-base', 'text-2xl', 'w-5'], md: ['text-xl', 'text-4xl', 'w-6.5'], lg: ['text-3xl', 'text-6xl', 'w-9.5'] } as const
const { t } = useI18n()
const PICTURES = { sm: 'size-13', md: 'size-20', lg: 'size-36' }
const s = computed(() => SIZES[props.size])
const parts = computed(() => /^(.*?)(\d+)\/(\d+)$/.exec(props.face.label))
</script>

<template>
  <span
    class="flex flex-col items-center justify-center text-center text-highlighted"
    role="img"
    :aria-label="face.label || face.emoji || t('les.step.image')"
  >
    <WordPicture
      v-if="face.image"
      :image="face.image"
      class="my-1"
      :class="PICTURES[size]"
    />
    <span
      v-else-if="face.emoji"
      class="leading-tight"
      :class="s[1]"
    >{{ face.emoji }}</span>
    <span
      v-if="parts"
      class="flex items-center gap-1 font-extrabold"
      :class="s[0]"
    >
      <span v-if="parts[1]">{{ parts[1] }}</span>
      <span class="flex flex-col items-center leading-tight">
        <span>{{ parts[2] }}</span>
        <span
          class="h-0.5 rounded-full bg-current"
          :class="s[2]"
        />
        <span>{{ parts[3] }}</span>
      </span>
    </span>
    <span
      v-else-if="face.label"
      class="max-w-full font-extrabold leading-tight wrap-anywhere"
      :class="s[0]"
    >{{ face.label }}</span>
    <span
      v-if="face.sub"
      class="text-sm font-normal text-muted"
    >{{ face.sub }}</span>
  </span>
</template>
