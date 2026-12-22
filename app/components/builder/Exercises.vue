<script setup lang="ts">
/** A lesson's games: what each practises, in the order they are played. */
const items = defineModel<ActivityItem[]>({ required: true })
defineEmits<{ try: [] }>()
const b = useBuilder()
const taught = computed(() => isTaughtLang(b.data.value.course.subject))
const ready = computed(() => items.value.some(x => !activityGap(x.data)))
function move(i: number, d: number) {
  const [x] = items.value.splice(i, 1)
  items.value.splice(i + d, 0, x!)
}
</script>

<template>
  <BuilderPanel
    title="Exercises"
    :hint="taught ? 'Games that practise the lesson’s words and sentences.' : 'Games that practise a skill with new numbers every time.'"
  >
    <template #actions>
      <UButton
        v-if="ready"
        icon="i-lucide-play"
        label="Try it"
        color="neutral"
        variant="outline"
        data-testid="try"
        @click="$emit('try')"
      />
    </template>
    <BuilderActivityCard
      v-for="(x, i) in items"
      :key="x.key"
      v-model="x.data"
      :first="i === 0"
      :last="i === items.length - 1"
      :data-testid="`activity-${i}`"
      @move="d => move(i, d)"
      @remove="items.splice(i, 1)"
    />
    <div
      v-if="items.length < ACTIVITIES_MAX"
      class="flex flex-wrap gap-2"
    >
      <template v-if="taught">
        <UButton
          icon="i-lucide-languages"
          label="Add words"
          color="neutral"
          variant="outline"
          data-testid="add-words"
          @click="items.push(emptyActivity('words'))"
        />
        <UButton
          icon="i-lucide-message-circle"
          label="Add sentences"
          color="neutral"
          variant="outline"
          data-testid="add-sentences"
          @click="items.push(emptyActivity('sentences'))"
        />
      </template>
      <UDropdownMenu
        v-else
        :items="MATHS_SKILLS.map(s => ({ label: SKILL_NAMES[s], onSelect: () => { items.push(emptyActivity('maths', s)) } }))"
      >
        <UButton
          icon="i-lucide-plus"
          label="Add a number game"
          color="neutral"
          variant="outline"
          data-testid="add-maths"
        />
      </UDropdownMenu>
    </div>
  </BuilderPanel>
</template>
