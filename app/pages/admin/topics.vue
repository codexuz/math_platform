<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Topics · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()
const { topics, refresh } = useTopicItems()

const strands = computed(() => topics.value.filter(t => t.parentId === null).map(s => ({ ...s, children: topics.value.filter(t => t.parentId === s.id) })))
const parentItems = computed(() => [{ label: 'None (a strand)', value: 0 }, ...topics.value.filter(t => t.parentId === null).map(s => ({ label: s.name.uz, value: s.id }))])

const open = ref(false)
const editing = ref<number | null>(null)
const form = reactive({ parentId: 0, slug: '', uz: '', ru: '', en: '', gradeFrom: 5, gradeTo: 11, position: 0 })
function edit(t?: AdminTopic, parentId?: number) {
  editing.value = t?.id ?? null
  Object.assign(form, t
    ? { parentId: t.parentId ?? 0, slug: t.slug, uz: t.name.uz, ru: t.name.ru ?? '', en: t.name.en ?? '', gradeFrom: t.gradeFrom, gradeTo: t.gradeTo, position: t.position }
    : { parentId: parentId ?? 0, slug: '', uz: '', ru: '', en: '', gradeFrom: 5, gradeTo: 11, position: topics.value.length })
  open.value = true
}
watch(() => form.en || form.uz, (v) => {
  if (editing.value === null) form.slug = v.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
})
const saving = ref(false)
async function save() {
  saving.value = true
  try {
    const body = {
      parentId: form.parentId || null, slug: form.slug, position: form.position, gradeFrom: form.gradeFrom, gradeTo: form.gradeTo,
      name: { uz: form.uz.trim(), ...(form.ru.trim() ? { ru: form.ru.trim() } : {}), ...(form.en.trim() ? { en: form.en.trim() } : {}) }
    }
    if (editing.value) await $fetch(`/api/admin/topics/${editing.value}`, { method: 'PUT', body })
    else await $fetch('/api/admin/topics', { method: 'POST', body })
    ok('Topic saved')
    open.value = false
    refresh()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
async function remove() {
  try {
    await $fetch(`/api/admin/topics/${editing.value}`, { method: 'DELETE' })
    ok('Topic deleted')
    open.value = false
    refresh()
  } catch (e) {
    fail(e)
  }
}
const grades = Array.from({ length: 12 }, (_, i) => ({ label: `Grade ${i + 1}`, value: i + 1 }))
</script>

<template>
  <UDashboardPanel id="admin-topics">
    <template #header>
      <AdminNavbar title="Topics">
        <template #right>
          <UButton
            label="New strand"
            icon="i-lucide-plus"
            @click="edit()"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <UPageGrid class="gap-4 lg:grid-cols-2">
        <UCard
          v-for="s in strands"
          :key="s.id"
          :ui="{ body: 'p-0 sm:p-0' }"
        >
          <template #header>
            <div class="flex items-center gap-2">
              <span class="font-semibold text-highlighted">{{ s.name.uz }}</span>
              <UBadge
                :label="`${s.children.length} topics`"
                color="neutral"
                variant="subtle"
              />
              <UButton
                icon="i-lucide-pencil"
                size="xs"
                color="neutral"
                variant="ghost"
                class="ms-auto"
                aria-label="Edit strand"
                @click="edit(s)"
              />
              <UButton
                icon="i-lucide-plus"
                size="xs"
                color="neutral"
                variant="ghost"
                aria-label="Add topic"
                @click="edit(undefined, s.id)"
              />
            </div>
          </template>
          <UButton
            v-for="tp in s.children"
            :key="tp.id"
            color="neutral"
            variant="ghost"
            block
            class="justify-start rounded-none px-4 py-2.5 sm:px-6"
            @click="edit(tp)"
          >
            <span class="flex-1 truncate text-start">{{ tp.name.uz }}</span>
            <span class="text-xs text-muted">{{ tp.gradeFrom }}–{{ tp.gradeTo }}</span>
            <UBadge
              :label="`${tp.published} / ${tp.questions}`"
              :color="tp.published < 10 ? 'warning' : 'success'"
              variant="soft"
              size="sm"
              class="tabular"
            />
          </UButton>
        </UCard>
      </UPageGrid>

      <UModal
        v-model:open="open"
        :title="editing ? 'Edit topic' : 'New topic'"
      >
        <template #body>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Strand"
              class="sm:col-span-2"
            >
              <USelect
                v-model="form.parentId"
                :items="parentItems"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Name (uz)"
              required
              class="sm:col-span-2"
            >
              <UInput
                v-model="form.uz"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Name (ru)">
              <UInput
                v-model="form.ru"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Name (en)">
              <UInput
                v-model="form.en"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Slug"
              help="Lowercase letters, digits and dashes"
            >
              <UInput
                v-model="form.slug"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Position">
              <UInputNumber
                v-model="form.position"
                :min="0"
                class="w-full"
              />
            </UFormField>
            <UFormField label="From">
              <USelect
                v-model="form.gradeFrom"
                :items="grades"
                class="w-full"
              />
            </UFormField>
            <UFormField label="To">
              <USelect
                v-model="form.gradeTo"
                :items="grades"
                class="w-full"
              />
            </UFormField>
          </div>
        </template>
        <template #footer>
          <div class="flex w-full gap-2">
            <UButton
              v-if="editing"
              label="Delete"
              color="error"
              variant="ghost"
              @click="remove"
            />
            <UButton
              label="Cancel"
              color="neutral"
              variant="ghost"
              class="ms-auto"
              @click="open = false"
            />
            <UButton
              label="Save"
              :loading="saving"
              :disabled="!form.uz.trim() || form.slug.length < 2"
              @click="save"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
