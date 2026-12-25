<script setup lang="ts">
/**
 * Deleting the account (asked by Google Play and the App Store): what goes, a typed confirmation,
 * then the account and everything in it is removed and the student is signed out.
 */
const emit = defineEmits<{ deleted: [] }>()
const { t } = useI18n()
const { clear } = useUserSession()
const showError = useApiError()
const open = defineModel<boolean>('open', { default: false })
const typed = ref('')
const word = computed(() => t('del.word'))
const busy = ref(false)

async function remove() {
  if (typed.value.trim().toLowerCase() !== word.value.toLowerCase()) return
  busy.value = true
  try {
    await $fetch('/api/me', { method: 'DELETE', body: { confirm: true } })
    open.value = false
    // Tell the page first: clearing the session can unmount this component.
    emit('deleted')
    await clear()
    clearNuxtData()
  } catch (e) {
    showError(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('del.title')"
    :description="t('del.desc')"
  >
    <!-- What opens it. -->
    <slot>
      <UButton
        :label="t('del.button')"
        icon="i-lucide-trash-2"
        color="error"
        variant="soft"
        class="w-fit"
        data-testid="delete-account"
      />
    </slot>
    <template #body>
      <ul class="space-y-2 text-sm text-toned">
        <li
          v-for="k in ['progress', 'rewards', 'tutor', 'signins']"
          :key="k"
          class="flex gap-2"
        >
          <UIcon
            name="i-lucide-x"
            class="mt-0.5 size-4 shrink-0 text-error"
          />
          {{ t(`del.what.${k}`) }}
        </li>
      </ul>
      <p class="mt-4 text-sm text-muted">
        {{ t('del.final') }}
      </p>
      <UFormField
        :label="t('del.type', { word })"
        class="mt-4"
      >
        <UInput
          v-model="typed"
          autocomplete="off"
          class="w-full"
          data-testid="delete-confirm"
        />
      </UFormField>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          :label="t('del.cancel')"
          color="neutral"
          variant="ghost"
          @click="open = false"
        />
        <UButton
          :label="t('del.confirm')"
          color="error"
          :loading="busy"
          :disabled="typed.trim().toLowerCase() !== word.toLowerCase()"
          data-testid="delete-go"
          @click="remove"
        />
      </div>
    </template>
  </UModal>
</template>
