<script setup lang="ts">
/** A course to choose: its flag or sign, its name and how far the learner is in it. */
import { SUBJECT_EMOJI } from '#shared/look'

defineProps<{ course: PathCourse, on: boolean }>()
defineEmits<{ pick: [] }>()
</script>

<template>
  <button
    type="button"
    role="radio"
    :aria-checked="on"
    class="tile flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-primary"
    :class="on ? 'tile-on' : ''"
    :data-testid="`course-${course.subject}-${course.id}`"
    @click="$emit('pick')"
  >
    <span class="text-3xl leading-tight">{{ SUBJECT_EMOJI[course.subject] }}</span>
    <span class="min-w-0 flex-1 space-y-1.5">
      <span class="block font-bold leading-tight text-highlighted">{{ course.title }}</span>
      <span
        v-if="course.done"
        class="block h-2 overflow-hidden rounded-full bg-accented"
      ><span
        class="block h-full rounded-full bg-correct"
        :style="{ width: `${Math.round((course.done / Math.max(1, course.lessons)) * 100)}%` }"
      /></span>
    </span>
    <UIcon
      v-if="on"
      name="i-lucide-check"
      class="size-6 text-primary"
    />
  </button>
</template>
