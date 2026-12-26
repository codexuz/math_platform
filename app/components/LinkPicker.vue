<script setup lang="ts">
/** Where a button leads: nowhere, a web page, a page of the app chosen by name, or one of the courses. */
import { APP_PAGES, courseLink } from '#shared/utils/links'

const url = defineModel<string>({ required: true })
withDefaults(defineProps<{ /** There may be no link at all. */ optional?: boolean }>(), { optional: true })

type Kind = 'none' | 'page' | 'course' | 'web'
const COURSE = /^\/app\?course=(\d+)$/
const kindOf = (v: string): Kind => !v ? 'none' : COURSE.test(v) ? 'course' : APP_PAGES.some(p => p.url === v) ? 'page' : 'web'
const kind = ref<Kind>(kindOf(url.value))
watch(url, (v) => { if (v) kind.value = kindOf(v) === 'web' && kind.value !== 'web' ? 'web' : kindOf(v) })

const { data: courses } = useFetch<{ id: number, title: Localized, status: string }[]>('/api/admin/courses', { key: 'link-courses', lazy: true })
const courseItems = computed(() => (courses.value ?? []).map(c => ({ label: `${c.title.uz}${c.status === 'published' ? '' : ' (not published)'}`, value: courseLink(c.id) })))
const pageItems = APP_PAGES.map(p => ({ label: p.label, value: p.url }))
const kinds = [{ label: 'No button', value: 'none' }, { label: 'A course', value: 'course' }, { label: 'A page of the app', value: 'page' }, { label: 'A web page', value: 'web' }]

function choose(k: Kind) {
  kind.value = k
  url.value = k === 'none' ? '' : k === 'page' ? APP_PAGES[0]!.url : k === 'course' ? courseItems.value[0]?.value ?? '' : 'https://'
}
</script>

<template>
  <div class="grid gap-2 sm:grid-cols-[12rem_1fr]">
    <USelect
      :model-value="kind"
      :items="optional ? kinds : kinds.slice(1)"
      class="w-full"
      aria-label="Where the button leads"
      data-testid="link-kind"
      @update:model-value="v => choose(v as Kind)"
    />
    <USelect
      v-if="kind === 'page'"
      v-model="url"
      :items="pageItems"
      class="w-full"
      aria-label="Page"
      data-testid="link-page"
    />
    <USelectMenu
      v-else-if="kind === 'course'"
      v-model="url"
      :items="courseItems"
      value-key="value"
      placeholder="Choose a course"
      class="w-full"
      aria-label="Course"
      data-testid="link-course"
    />
    <UInput
      v-else-if="kind === 'web'"
      v-model="url"
      placeholder="https://…"
      class="w-full"
      aria-label="Web address"
      data-testid="link-url"
    />
  </div>
</template>
