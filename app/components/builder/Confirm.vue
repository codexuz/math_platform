<script setup lang="ts">
const props = withDefaults(defineProps<{ title: string, text: string, action: string, color?: 'error' | 'primary' | 'success', run: () => Promise<unknown> }>(), { color: 'error' })
const emit = defineEmits<{ close: [done: boolean] }>()
const { fail } = useAdminToast()
const busy = ref(false)
async function go() {
  busy.value = true
  try {
    await props.run()
    emit('close', true)
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UModal
    :title="title"
    :description="text"
    :close="{ onClick: () => emit('close', false) }"
    :ui="{ footer: 'justify-end' }"
  >
    <template #footer>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close', false)"
      />
      <UButton
        :label="action"
        :color="color"
        :loading="busy"
        data-testid="confirm"
        @click="go"
      />
    </template>
  </UModal>
</template>
