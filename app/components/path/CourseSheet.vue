<script setup lang="ts">
/** Choosing the course the path shows: maths and languages first, then exam preparation. */
const props = defineProps<{ courses: PathCourse[], current: number | null }>()
const open = defineModel<boolean>('open', { required: true })
defineEmits<{ pick: [PathCourse] }>()
const { t } = useI18n()
const games = computed(() => props.courses.filter(c => c.subject !== 'exam'))
const exams = computed(() => props.courses.filter(c => c.subject === 'exam'))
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
        v-for="c in games"
        :key="c.id"
        :course="c"
        :on="c.id === current"
        @pick="$emit('pick', c)"
      />
    </div>
    <template v-if="exams.length">
      <h3 class="pt-1 font-bold text-highlighted">
        {{ t('g.map.schools') }}
      </h3>
      <div
        class="space-y-2.5"
        role="radiogroup"
        :aria-label="t('g.map.schools')"
      >
        <PathCourseRow
          v-for="c in exams"
          :key="c.id"
          :course="c"
          :on="c.id === current"
          @pick="$emit('pick', c)"
        />
      </div>
    </template>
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
