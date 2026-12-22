<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import CourseModal from '~/components/builder/CourseModal.vue'
import ImportModal from '~/components/builder/ImportModal.vue'

/** Every course as a card, in the order learners see them. A new one opens straight on its page. */
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Courses · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()
const confirm = useConfirm()
const overlay = useOverlay()
interface Row { id: number, subject: CourseSubject, title: Localized, status: 'draft' | 'published', premium: boolean, levels: number, units: number, lessons: number, published: number }
const { data, refresh } = await useFetch<Row[]>('/api/admin/courses', { default: () => [] })
const search = ref('')
const shown = computed(() => {
  const q = search.value.trim().toLowerCase()
  return data.value.filter(c => !q || [...Object.values(c.title), subjectLabel(c.subject)].some(t => t?.toLowerCase().includes(q)))
})
const sum = (key: 'units' | 'lessons') => data.value.reduce((n, c) => n + c[key], 0)

async function create() {
  const made = await overlay.create(CourseModal).open({}).result
  if (made) await navigateTo({ path: `/admin/courses/${made.id}`, query: made.ai ? { ai: 1 } : {} })
}
async function bring() {
  const id = await overlay.create(ImportModal).open().result
  if (id) await navigateTo(`/admin/courses/${id}`)
}
onMounted(() => { if (useRoute().query.new === '1') create() })

async function move(c: Row, d: -1 | 1) {
  const before = neighbour(data.value, c.id, d)
  if (before === undefined) return
  data.value = placeIn(data.value, c.id, before, {})
  try {
    await $fetch('/api/admin/courses/order', { method: 'PUT', body: { ids: data.value.map(x => x.id) } })
  } catch (e) {
    fail(e)
    await refresh()
  }
}
async function copy(c: Row) {
  try {
    const { id } = await $fetch<{ id: number }>(`/api/admin/courses/${c.id}/copy`, { method: 'POST' })
    ok('Copied as a draft')
    await navigateTo(`/admin/courses/${id}`)
  } catch (e) {
    fail(e)
  }
}
const menu = (c: Row): DropdownMenuItem[][] => [
  [
    { label: 'Move earlier', icon: 'i-lucide-arrow-up', disabled: data.value[0]?.id === c.id, onSelect: () => { move(c, -1) } },
    { label: 'Move later', icon: 'i-lucide-arrow-down', disabled: data.value.at(-1)?.id === c.id, onSelect: () => { move(c, 1) } }
  ],
  [
    { label: 'Copy course', icon: 'i-lucide-copy', onSelect: () => { copy(c) } },
    { label: 'Save a backup', icon: 'i-lucide-download', onSelect: () => { location.assign(`/api/admin/courses/${c.id}/backup`) } }
  ],
  [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', onSelect: async () => {
    if (await confirm({ title: 'Delete this course?', text: `“${c.title.uz}” is deleted for good with ${plural(c.lessons, 'lesson')} and learners’ progress. Save a backup first if you may need it.`, action: 'Delete course', run: () => $fetch(`/api/admin/courses/${c.id}`, { method: 'DELETE' }) })) await refresh()
  } }]
]
</script>

<template>
  <UDashboardPanel id="courses">
    <template #header>
      <AdminNavbar title="Courses">
        <template #right>
          <UButton
            icon="i-lucide-upload"
            label="Import"
            color="neutral"
            variant="outline"
            :ui="{ label: 'max-sm:hidden' }"
            aria-label="Import a course"
            data-testid="import-course"
            @click="bring"
          />
          <UButton
            label="New course"
            icon="i-lucide-plus"
            data-testid="new-course"
            @click="create"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <div
        v-if="data.length"
        class="space-y-6"
      >
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-default pb-5">
          <div>
            <p class="text-3xl font-bold text-highlighted tabular">
              {{ plural(data.length, 'course') }}
            </p>
            <p class="text-sm text-muted">
              {{ plural(sum('units'), 'unit') }}, {{ plural(sum('lessons'), 'lesson') }}
            </p>
          </div>
          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Name or subject"
            aria-label="Search courses"
            class="w-full sm:w-64"
            data-testid="course-search"
          />
        </div>
        <ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <li
            v-for="c in shown"
            :key="c.id"
            class="relative flex flex-col gap-4 rounded-2xl border border-default bg-default p-5 transition-colors hover:border-primary/60"
            :data-testid="`course-${c.id}`"
          >
            <div class="flex items-center gap-2">
              <span class="me-1 text-2xl leading-none">{{ courseEmoji(c) }}</span>
              <UBadge
                :label="subjectLabel(c.subject)"
                color="neutral"
                variant="subtle"
              />
              <UBadge
                v-if="c.premium"
                label="Premium"
                color="warning"
                variant="subtle"
              />
              <UBadge
                v-if="!EXAM_PREP && c.subject === 'exam'"
                label="Hidden from learners"
                color="warning"
                variant="subtle"
                class="ms-auto"
              />
              <UBadge
                v-else
                :label="c.status === 'published' ? 'Published' : 'Draft'"
                :color="c.status === 'published' ? 'success' : 'neutral'"
                variant="subtle"
                class="ms-auto"
              />
              <UDropdownMenu
                :items="menu(c)"
                :content="{ align: 'end' }"
              >
                <UButton
                  icon="i-lucide-ellipsis"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  class="relative z-10 -my-1 -me-2"
                  :aria-label="`Actions for ${c.title.uz}`"
                />
              </UDropdownMenu>
            </div>
            <NuxtLink
              :to="`/admin/courses/${c.id}`"
              class="text-lg font-semibold text-highlighted before:absolute before:inset-0 before:rounded-2xl focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:outline-primary"
            >{{ c.title.uz }}</NuxtLink>
            <div class="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-default pt-3 text-sm text-muted">
              <span class="flex items-center gap-1.5"><UIcon
                name="i-lucide-layers"
                class="size-4"
              />{{ plural(c.units, 'unit') }}</span>
              <span class="flex items-center gap-1.5"><UIcon
                name="i-lucide-circle-play"
                class="size-4"
              />{{ plural(c.lessons, 'lesson') }}</span>
              <span
                v-if="c.lessons > c.published"
                class="flex items-center gap-1.5"
              ><UIcon
                name="i-lucide-eye-off"
                class="size-4"
              />{{ c.lessons - c.published }} hidden</span>
            </div>
          </li>
        </ul>
        <p
          v-if="!shown.length"
          class="text-muted"
        >
          No course matches “{{ search }}”.
        </p>
      </div>
      <UEmpty
        v-else
        icon="i-lucide-route"
        title="No courses yet"
        description="Create the first one, then build it yourself or let AI plan it."
        :actions="[{ label: 'New course', icon: 'i-lucide-plus', onClick: create }]"
        variant="naked"
        class="py-16"
      />
    </template>
  </UDashboardPanel>
</template>
