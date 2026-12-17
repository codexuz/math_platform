<script setup lang="ts">
/** "Rate this test": five stars, asked once after a test is finished. */
const props = defineProps<{ testId: number }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ rated: [stars: number] }>()
const { t } = useI18n()
const toast = useToast()
const hover = ref(0)
const stars = ref(0)
const busy = ref(false)
async function rate(n: number) {
  stars.value = n
  busy.value = true
  try {
    await $fetch(`/api/tests/${props.testId}/rate`, { method: 'POST', body: { stars: n } })
    toast.add({ title: t('ex.thanks'), icon: 'i-lucide-heart', color: 'success' })
    emit('rated', n)
    setTimeout(() => { open.value = false }, 450)
  } catch {
    open.value = false
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :ui="{ content: 'sm:max-w-md' }"
  >
    <template #content>
      <div class="relative p-6 text-center sm:p-8">
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="soft"
          size="sm"
          class="absolute end-4 top-4 rounded-full"
          :aria-label="t('common.close')"
          @click="open = false"
        />
        <div class="mx-auto flex size-36 items-center justify-center rounded-full bg-primary/10">
          <img
            src="/img/prep/mascot-grad.webp"
            alt=""
            class="size-32"
          >
        </div>
        <h2 class="mt-4 text-2xl font-extrabold text-highlighted">
          {{ t('ex.rateTitle') }}
        </h2>
        <p class="mx-auto mt-2 max-w-xs text-muted">
          {{ t('ex.rateText') }}
        </p>
        <div
          class="mt-6 flex justify-center gap-2"
          role="radiogroup"
          :aria-label="t('ex.rateTitle')"
          @mouseleave="hover = 0"
        >
          <button
            v-for="n in 5"
            :key="n"
            type="button"
            role="radio"
            :aria-checked="stars === n"
            :aria-label="t('ex.stars', { n })"
            :disabled="busy"
            class="transition-transform hover:scale-115 active:scale-95"
            :data-testid="`star-${n}`"
            @mouseenter="hover = n"
            @focus="hover = n"
            @click="rate(n)"
          >
            <UIcon
              :name="(hover || stars) >= n ? 'i-lucide-star' : 'i-lucide-star'"
              class="size-10"
              :class="(hover || stars) >= n ? 'fill-warning-400 text-warning-500' : 'text-dimmed'"
            />
          </button>
        </div>
        <UButton
          :label="t('ex.notNow')"
          color="neutral"
          variant="outline"
          size="xl"
          block
          class="mt-7"
          @click="open = false"
        />
      </div>
    </template>
  </UModal>
</template>
