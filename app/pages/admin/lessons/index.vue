<script setup lang="ts">
/** The courses, in the order students see them. */
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Courses · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

interface Row { id: number, slug: string, subject: CourseSubject, title: Localized, coverUrl: string | null, exams: string[], premium: boolean, status: 'draft' | 'published', position: number, lessons: number, published: number, withVideo: number }
const { data, refresh } = await useFetch<Row[]>('/api/admin/courses')

const createOpen = ref(false)
const blank = () => ({ title: '', slug: '', subject: 'maths' as CourseSubject })
const draft = ref(blank())
const slugTouched = ref(false)
/** A slug from the title: Uzbek letters made plain, the rest dashes. */
function slugify(s: string) {
  return s.toLowerCase().replace(/[‘’ʻʼ'`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
}
watch(() => draft.value.title, (v) => { if (!slugTouched.value) draft.value.slug = slugify(v) })
const creating = ref(false)
async function create() {
  creating.value = true
  try {
    const { id } = await $fetch<{ id: number }>('/api/admin/courses', {
      method: 'POST',
      body: { slug: draft.value.slug, subject: draft.value.subject, title: { uz: draft.value.title.trim() }, description: null, coverUrl: null, exams: ['pm', 'ax', 'mu'], premium: false, status: 'draft', position: data.value?.length ?? 0 }
    })
    createOpen.value = false
    await navigateTo(`/admin/lessons/${id}`)
  } catch (e) {
    fail(e)
  } finally {
    creating.value = false
  }
}

async function move(i: number, d: number) {
  const list = [...(data.value ?? [])]
  const j = i + d
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  data.value = list
  try {
    await $fetch('/api/admin/courses/order', { method: 'PUT', body: { ids: list.map(c => c.id) } })
    ok('Order saved')
  } catch (e) {
    fail(e)
    refresh()
  }
}
</script>

<template>
  <UDashboardPanel id="admin-lessons">
    <template #header>
      <AdminNavbar title="Courses">
        <template #right>
          <UButton
            label="New course"
            icon="i-lucide-plus"
            data-testid="new-course"
            @click="createOpen = true; draft = blank(); slugTouched = false"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <p class="shrink-0 text-sm text-muted">
        A course is a path of units. Each unit has levels: games the app makes from what you choose to practise, and topics with exercises, videos and a timed test. Learners see published courses in this order.
      </p>
      <div
        v-if="data?.length"
        class="grid shrink-0 gap-3"
      >
        <div
          v-for="(c, i) in data"
          :key="c.id"
          class="flex items-center gap-4 rounded-xl border border-default bg-default p-3 pe-4"
          :data-testid="`course-row-${c.slug}`"
        >
          <div class="flex flex-col">
            <UButton
              icon="i-lucide-chevron-up"
              size="xs"
              color="neutral"
              variant="ghost"
              :disabled="i === 0"
              aria-label="Move up"
              @click="move(i, -1)"
            />
            <UButton
              icon="i-lucide-chevron-down"
              size="xs"
              color="neutral"
              variant="ghost"
              :disabled="i === data.length - 1"
              aria-label="Move down"
              @click="move(i, 1)"
            />
          </div>
          <NuxtLink
            :to="`/admin/lessons/${c.id}`"
            class="flex min-w-0 flex-1 items-center gap-4"
          >
            <span class="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary/10 text-primary">
              <img
                v-if="c.coverUrl"
                :src="c.coverUrl"
                alt=""
                class="size-full object-cover"
              >
              <UIcon
                v-else
                name="i-lucide-book-open-text"
                class="size-6"
              />
            </span>
            <span class="min-w-0 flex-1">
              <span class="flex items-center gap-2">
                <span class="truncate font-semibold text-highlighted">{{ c.title.uz }}</span>
                <UBadge
                  :label="c.status === 'published' ? 'Published' : 'Draft'"
                  :color="c.status === 'published' ? 'success' : 'neutral'"
                  variant="subtle"
                  size="sm"
                />
                <UBadge
                  v-if="c.premium"
                  icon="i-lucide-lock"
                  label="Premium"
                  color="warning"
                  variant="subtle"
                  size="sm"
                />
              </span>
              <span class="block truncate text-xs text-muted">
                {{ SUBJECT_NAMES[c.subject] }}<template v-if="c.subject === 'exam'">: {{ c.exams.map(e => examByKey(e)?.short ?? e).join(', ') }}</template>
              </span>
            </span>
          </NuxtLink>
          <dl class="hidden gap-6 text-end sm:flex">
            <div>
              <dt class="text-xs text-muted">
                Levels
              </dt>
              <dd class="font-semibold tabular text-highlighted">
                {{ c.lessons }}
              </dd>
            </div>
            <div>
              <dt class="text-xs text-muted">
                Published
              </dt>
              <dd class="font-semibold tabular text-highlighted">
                {{ c.published }}
              </dd>
            </div>
            <div>
              <dt class="text-xs text-muted">
                With video
              </dt>
              <dd class="font-semibold tabular text-highlighted">
                {{ c.withVideo }}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <UEmpty
        v-else
        icon="i-lucide-clapperboard"
        title="No courses yet"
        description="Make one for each subject or book."
        :actions="[{ label: 'New course', icon: 'i-lucide-plus', onClick: () => { draft = blank(); slugTouched = false; createOpen = true } }]"
      />

      <UModal
        v-model:open="createOpen"
        title="New course"
        description="You can add the Russian and English titles, a cover and a description on the next page."
      >
        <template #body>
          <form
            id="new-course"
            class="space-y-4"
            @submit.prevent="create"
          >
            <UFormField
              label="Title (Uzbek)"
              required
            >
              <UInput
                v-model="draft.title"
                placeholder="Yosh iqtidor · 2-qism"
                class="w-full"
                autofocus
                data-testid="course-title"
              />
            </UFormField>
            <UFormField
              label="Subject"
              description="It decides which games a level can use. It can change until the course has game levels."
              required
            >
              <USelect
                v-model="draft.subject"
                :items="SUBJECT_ITEMS"
                class="w-full"
                data-testid="course-subject"
              />
            </UFormField>
            <UFormField
              label="Address"
              hint="letters, digits and dashes"
            >
              <UInput
                v-model="draft.slug"
                class="w-full"
                data-testid="course-slug"
                @update:model-value="slugTouched = true"
              >
                <template #leading>
                  <span class="text-xs text-muted">/app/lessons/</span>
                </template>
              </UInput>
            </UFormField>
          </form>
        </template>
        <template #footer>
          <div class="flex w-full justify-end gap-2">
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              @click="createOpen = false"
            />
            <UButton
              type="submit"
              form="new-course"
              label="Create"
              :loading="creating"
              :disabled="!draft.title.trim() || draft.slug.length < 2"
              data-testid="course-create"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
