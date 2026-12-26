<script setup lang="ts">
import { useEventListener } from '@vueuse/core'

/** "Continue with Google": goes to Google's sign-in and comes back signed in (or, with `link`, linked). */
const props = withDefaults(defineProps<{ next?: string, link?: boolean, label?: string, size?: 'md' | 'lg' | 'xl', block?: boolean }>(), { size: 'lg', block: true })
const { t } = useI18n()
const going = ref(false)
function go() {
  going.value = true
  const q = new URLSearchParams({ ...(props.next ? { next: props.next } : {}), ...(props.link ? { link: '1' } : {}) })
  window.location.assign(`/api/auth/google?${q}`)
}
// Back from Google with the browser's Back button: the page is shown again as it was left.
useEventListener('pageshow', () => { going.value = false })
</script>

<template>
  <UButton
    :size="size"
    color="neutral"
    variant="outline"
    :block="block"
    :loading="going"
    class="justify-center"
    :class="block ? 'min-h-13' : ''"
    data-testid="google-login"
    @click="go"
  >
    <template #leading>
      <GoogleMark
        v-if="!going"
        class="size-5 shrink-0"
      />
    </template>
    {{ label ?? t('auth.continueGoogle') }}
  </UButton>
</template>
