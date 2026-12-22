<script setup lang="ts">
/** Choosing the course the path shows. */
defineProps<{ courses: PathCourse[], current: number | null }>()
const open = defineModel<boolean>('open', { required: true })
defineEmits<{ pick: [PathCourse] }>()
const { t } = useI18n()
</script>

<template>
  <BottomSheet
    v-model:open="open"
    :title="t('g.map.courses')"
  >
    <div
      class="space-y-2.5"
      role="radiogroup"
      :aria-label="t('g.map.courses')"
      data-testid="courses"
    >
      <PathCourseRow
        v-for="c in courses"
        :key="c.id"
        :course="c"
        :on="c.id === current"
        @pick="$emit('pick', c)"
      />
    </div>
    <UButton
      :label="t('hub.allCourses')"
      to="/app/courses"
      icon="i-lucide-layout-grid"
      color="neutral"
      variant="ghost"
      size="lg"
      block
      data-testid="all-courses"
    />
  </BottomSheet>
</template>
