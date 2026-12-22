<script setup lang="ts">
const props = defineProps<{ unit: BuilderUnit }>()
const b = useBuilder()
const title = ref(loc3(props.unit.title))
const emoji = ref(props.unit.emoji)
const chestCoins = ref(props.unit.chestCoins)
useAutosave(() => (title.value.uz.trim() && emoji.value.trim() ? { title: locOut(title.value), emoji: emoji.value, chestCoins: chestCoins.value } : null), async (body) => {
  await $fetch(`/api/admin/units/${props.unit.id}`, { method: 'PUT', body })
})
watch([title, emoji, chestCoins], () => {
  const u = b.data.value.units.find(x => x.id === props.unit.id)
  if (u) Object.assign(u, { title: { ...title.value }, emoji: emoji.value, chestCoins: chestCoins.value })
}, { deep: true })

const steps = computed(() => b.stepsOf(props.unit.id))
const ready = computed(() => steps.value.filter(s => s.status === 'draft' && !b.gapOf(s)))
const publishing = ref(false)
async function publish() {
  publishing.value = true
  await b.flush()
  const r = await b.act(() => $fetch<{ published: number, left: number }>(`/api/admin/units/${props.unit.id}/publish`, { method: 'POST' }))
  publishing.value = false
  if (!r) return
  b.ok(`Published ${r.published}${r.left ? `; ${r.left} still need something` : ''}`)
  await b.refresh()
}
</script>

<template>
  <div class="space-y-5">
    <BuilderPanel title="Unit">
      <template #actions>
        <UButton
          v-if="ready.length"
          :label="ready.length === 1 ? 'Publish 1 ready step' : `Publish ${ready.length} ready steps`"
          icon="i-lucide-send"
          :loading="publishing"
          data-testid="publish-unit"
          @click="publish"
        />
      </template>
      <div class="flex items-start gap-3">
        <UFormField label="Picture">
          <BuilderEmojiInput v-model="emoji" />
        </UFormField>
        <BuilderLocField
          v-model="title"
          label="Name"
          required
          :maxlength="80"
          class="flex-1"
          testid="unit-title"
        />
      </div>
      <template #footer>
        <UButton
          icon="i-lucide-trash-2"
          label="Delete unit"
          color="error"
          variant="ghost"
          data-testid="delete-unit"
          @click="b.deleting.value = { type: 'unit', id: unit.id }"
        />
      </template>
    </BuilderPanel>

    <BuilderPanel
      title="Chest"
      hint="It opens when a learner has finished every step of the unit."
    >
      <div class="flex items-center gap-5">
        <PathChest
          state="ready"
          :size="88"
        />
        <UFormField label="Coins inside">
          <UInputNumber
            v-model="chestCoins"
            :min="0"
            :max="CHEST_COINS_MAX"
            :step="5"
            class="w-40"
            data-testid="chest-coins"
          />
        </UFormField>
      </div>
    </BuilderPanel>
  </div>
</template>
