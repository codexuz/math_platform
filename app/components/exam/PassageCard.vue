<script setup lang="ts">
/** A reading text that the next questions are about. Long texts fold on phones. */
const props = defineProps<{ title?: string, text: string, foldable?: boolean }>()
const { t } = useI18n()
const open = ref(!props.foldable)
</script>

<template>
  <div
    class="rounded-2xl border border-default bg-elevated/50 p-5 sm:p-6"
    data-testid="passage"
  >
    <div class="mb-3 flex items-center gap-3">
      <img
        src="/img/prep/mascot-read.webp"
        alt=""
        class="size-11"
      >
      <div class="min-w-0 flex-1">
        <p class="text-xs font-bold tracking-wide text-primary uppercase">
          {{ t('qv.reading') }}
        </p>
        <p
          v-if="title"
          class="truncate text-lg font-bold text-highlighted"
        >
          {{ title }}
        </p>
      </div>
      <UButton
        v-if="foldable"
        :label="open ? t('qv.hideText') : t('qv.showText')"
        :trailing-icon="open ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
        color="neutral"
        variant="outline"
        size="sm"
        @click="open = !open"
      />
    </div>
    <MathText
      v-show="open"
      :text="text"
      class="text-[1.02rem] leading-7 text-default [&_br+br]:block [&_br+br]:h-2"
    />
  </div>
</template>
