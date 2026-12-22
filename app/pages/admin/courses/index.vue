<script setup lang="ts">
import { SUBJECT_EMOJI } from '#shared/look'

/** Every course, in the order learners see them. A new one opens straight in the builder. */
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Courses · Admin', robots: 'noindex' })
const { fail } = useAdminToast()
interface Row { id: number, subject: CourseSubject, title: Localized, status: 'draft' | 'published', premium: boolean, levels: number, units: number, lessons: number, published: number }
const { data, refresh } = await useFetch<Row[]>('/api/admin/courses', { default: () => [] })

const creating = ref(useRoute().query.new === '1')
const draft = reactive({ title: '', subject: 'maths' as CourseSubject })
const busy = ref<'ai' | 'own' | null>(null)
async function create(how: 'ai' | 'own') {
  if (draft.title.trim().length < 2) return
  busy.value = how
  try {
    const { id } = await $fetch<{ id: number }>('/api/admin/courses', { method: 'POST', body: draft })
    await navigateTo({ path: `/admin/courses/${id}`, query: how === 'ai' ? { ai: 1 } : {} })
  } catch (e) {
    fail(e)
  } finally {
    busy.value = null
  }
}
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
const n = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`
</script>

<template>
  <UDashboardPanel id="courses">
    <template #header>
      <AdminNavbar title="Courses">
        <template #right>
          <UButton
            label="New course"
            icon="i-lucide-plus"
            data-testid="new-course"
            @click="creating = true"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <ul
        v-if="data.length"
        class="mx-auto w-full max-w-4xl divide-y divide-default rounded-2xl border border-default bg-default"
      >
        <li
          v-for="(c, i) in data"
          :key="c.id"
          class="relative flex items-center gap-2 p-3 hover:bg-elevated/50 sm:gap-4 sm:p-4"
          :data-testid="`course-${c.id}`"
        >
          <span class="text-3xl leading-none">{{ SUBJECT_EMOJI[c.subject] }}</span>
          <div class="min-w-0 flex-1">
            <NuxtLink
              :to="`/admin/courses/${c.id}`"
              class="font-semibold text-highlighted before:absolute before:inset-0 focus-visible:outline-2 focus-visible:outline-primary"
            >{{ c.title.uz }}</NuxtLink>
            <p class="text-sm text-muted">
              {{ n(c.levels, 'level') }}, {{ n(c.units, 'unit') }}, {{ c.published }} of {{ n(c.lessons, 'step') }} published
            </p>
          </div>
          <UBadge
            v-if="c.premium"
            label="Premium"
            color="warning"
            variant="subtle"
          />
          <UBadge
            :label="c.status === 'published' ? 'Published' : 'Draft'"
            :color="c.status === 'published' ? 'success' : 'neutral'"
            variant="subtle"
          />
          <div class="relative z-10 hidden sm:flex">
            <UButton
              icon="i-lucide-arrow-up"
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="i === 0"
              :aria-label="`Move ${c.title.uz} up`"
              @click="move(c, -1)"
            />
            <UButton
              icon="i-lucide-arrow-down"
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="i === data.length - 1"
              :aria-label="`Move ${c.title.uz} down`"
              @click="move(c, 1)"
            />
          </div>
        </li>
      </ul>
      <UEmpty
        v-else
        icon="i-lucide-route"
        title="No courses yet"
        description="Create the first one, then build it yourself or let AI plan it."
        variant="naked"
        class="py-16"
      />

      <UModal
        v-model:open="creating"
        title="New course"
        description="It stays a draft until you publish it."
      >
        <template #body>
          <form
            class="space-y-5"
            @submit.prevent="create('own')"
          >
            <UFormField label="Name in Uzbek">
              <UInput
                v-model="draft.title"
                autofocus
                placeholder="Ingliz tili"
                :maxlength="120"
                class="w-full"
                data-testid="new-title"
              />
            </UFormField>
            <UFormField label="Subject">
              <URadioGroup
                v-model="draft.subject"
                :items="SUBJECT_ITEMS"
                variant="table"
                data-testid="new-subject"
              />
            </UFormField>
          </form>
        </template>
        <template #footer>
          <div class="flex w-full flex-wrap justify-end gap-2">
            <UButton
              label="Build it myself"
              color="neutral"
              variant="outline"
              :loading="busy === 'own'"
              :disabled="draft.title.trim().length < 2 || !!busy"
              data-testid="create-own"
              @click="create('own')"
            />
            <UButton
              icon="i-lucide-sparkles"
              label="Plan it with AI"
              :loading="busy === 'ai'"
              :disabled="draft.title.trim().length < 2 || !!busy"
              data-testid="create-ai"
              @click="create('ai')"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
