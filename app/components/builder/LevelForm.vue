<script setup lang="ts">
const props = defineProps<{ level: BuilderLevel }>()
const b = useBuilder()
const title = ref(loc3(props.level.title))
const grade = ref(props.level.grade ?? 0)
const isMaths = computed(() => b.data.value.course.subject === 'maths')
const GRADES = [{ label: 'No grade', value: 0 }, ...Array.from({ length: 11 }, (_, i) => ({ label: `Grade ${i + 1}`, value: i + 1 }))]
useAutosave(() => (title.value.uz.trim() ? { title: locOut(title.value), grade: grade.value || null } : null), async (body) => {
  await $fetch(`/api/admin/levels/${props.level.id}`, { method: 'PUT', body })
})
watch([title, grade], () => {
  const l = b.data.value.levels.find(x => x.id === props.level.id)
  if (l) Object.assign(l, { title: { ...title.value }, grade: grade.value || null })
}, { deep: true })
const up = computed(() => neighbour(b.data.value.levels, props.level.id, -1))
const down = computed(() => neighbour(b.data.value.levels, props.level.id, 1))
</script>

<template>
  <BuilderPanel
    title="Level"
    hint="Learners pick their level when they open the course, and walk its units from the top."
  >
    <BuilderLocField
      v-model="title"
      label="Name"
      required
      :maxlength="60"
      testid="level-title"
    />
    <UFormField
      v-if="isMaths"
      label="School grade"
      help="Children of this grade start here by themselves."
    >
      <USelect
        v-model="grade"
        :items="GRADES"
        class="w-48"
      />
    </UFormField>
    <UFormField
      v-if="b.data.value.levels.length > 1"
      label="Place in the course"
    >
      <div class="flex gap-2">
        <UButton
          icon="i-lucide-arrow-left"
          label="Earlier"
          color="neutral"
          variant="outline"
          :disabled="up === undefined"
          @click="b.moveLevel(level.id, up!)"
        />
        <UButton
          trailing-icon="i-lucide-arrow-right"
          label="Later"
          color="neutral"
          variant="outline"
          :disabled="down === undefined"
          @click="b.moveLevel(level.id, down!)"
        />
      </div>
    </UFormField>
    <template
      v-if="b.data.value.levels.length > 1"
      #footer
    >
      <UButton
        icon="i-lucide-trash-2"
        label="Delete level"
        color="error"
        variant="ghost"
        data-testid="delete-level"
        @click="b.deleting.value = { type: 'level', id: level.id }"
      />
    </template>
  </BuilderPanel>
</template>
