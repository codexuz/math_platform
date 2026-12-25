<script setup lang="ts">
/** Asks once before signing out, as in the app. */
const open = defineModel<boolean>('open', { required: true })
const { t } = useI18n()
const logout = useLogout()
const showError = useApiError()
const busy = ref(false)
async function go() {
  busy.value = true
  try {
    await logout()
  } catch (e) {
    showError(e)
    busy.value = false
  }
}
</script>

<template>
  <BottomSheet
    v-model:open="open"
    :title="t('g.profile.logoutTitle')"
  >
    <p class="text-toned">
      {{ t('g.profile.logoutSub') }}
    </p>
    <UButton
      :label="t('g.profile.logout')"
      icon="i-lucide-log-out"
      size="xl"
      block
      :loading="busy"
      data-testid="logout-go"
      @click="go"
    />
    <UButton
      :label="t('g.profile.cancel')"
      color="neutral"
      variant="ghost"
      size="xl"
      block
      @click="open = false"
    />
  </BottomSheet>
</template>
