<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Exam formats · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()
interface Template { key: string, name: Localized, timeMin: number, sections: TemplateSection[], scale: TemplateScale }
const { data, refresh } = await useFetch<Template[]>('/api/admin/templates', { default: () => [] })
const key = ref(data.value[0]?.key ?? 'pm-screen')
const keyItems = computed(() => data.value.map(t => ({ label: t.name.uz, value: t.key })))
const draft = ref<Template | null>(null)
watch([key, data], () => {
  const t = data.value.find(x => x.key === key.value)
  draft.value = t ? JSON.parse(JSON.stringify(t)) : null
}, { immediate: true })

const typeItems = Object.entries(TYPE_LABELS).map(([value, label]) => ({ label, value }))
function addSection() {
  const s = draft.value!.sections
  const from = (s.at(-1)?.to ?? 0) + 1
  s.push({ from, to: from, type: 'single', points: 1, label: { uz: 'Yangi bo‘lim' } })
}
function addBand() { draft.value!.scale.bands.push({ label: '', min: 0 }) }
const length = computed(() => (draft.value ? templateLength(draft.value.sections) : 0))
const maxRaw = computed(() => draft.value?.sections.reduce((n, s) => n + (s.to - s.from + 1) * s.points, 0) ?? 0)
const saving = ref(false)
async function save() {
  if (!draft.value) return
  saving.value = true
  try {
    const { timeMin, sections, scale } = draft.value
    await $fetch(`/api/admin/templates/${key.value}`, { method: 'PUT', body: { timeMin, sections, scale } })
    ok('Format saved')
    refresh()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="admin-templates">
    <template #header>
      <AdminNavbar title="Exam formats">
        <template #right>
          <USelect
            v-model="key"
            :items="keyItems"
            class="w-48"
          />
          <UButton
            label="Save"
            :loading="saving"
            @click="save"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <template v-if="draft">
        <UAlert
          title="Changing a format affects new papers and the scaling of new results. Published tests must still match it."
          color="warning"
          variant="subtle"
          icon="i-lucide-triangle-alert"
        />
        <UCard>
          <div class="flex flex-wrap items-end gap-4">
            <UFormField label="Time (minutes)">
              <UInputNumber
                v-model="draft.timeMin"
                :min="5"
                :max="600"
              />
            </UFormField>
            <UBadge
              :label="`${length} questions`"
              color="neutral"
              variant="subtle"
              size="lg"
            />
            <UBadge
              :label="`${maxRaw} raw points`"
              color="neutral"
              variant="subtle"
              size="lg"
            />
          </div>
        </UCard>
        <UCard :ui="{ body: 'space-y-3' }">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold text-highlighted">Sections</span>
              <UButton
                label="Add section"
                icon="i-lucide-plus"
                size="sm"
                variant="soft"
                @click="addSection"
              />
            </div>
          </template>
          <div
            v-for="(s, i) in draft.sections"
            :key="i"
            class="grid items-end gap-3 sm:grid-cols-[5rem_5rem_10rem_5rem_1fr_auto]"
          >
            <UFormField label="From">
              <UInputNumber
                v-model="s.from"
                :min="1"
              />
            </UFormField>
            <UFormField label="To">
              <UInputNumber
                v-model="s.to"
                :min="1"
              />
            </UFormField>
            <UFormField label="Type">
              <USelect
                v-model="s.type"
                :items="typeItems"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Points">
              <UInputNumber
                v-model="s.points"
                :min="0"
                :step="0.5"
              />
            </UFormField>
            <UFormField label="Label (uz)">
              <UInput
                v-model="s.label.uz"
                class="w-full"
              />
            </UFormField>
            <UButton
              icon="i-lucide-trash-2"
              color="neutral"
              variant="ghost"
              aria-label="Remove section"
              :disabled="draft.sections.length < 2"
              @click="draft.sections.splice(i, 1)"
            />
          </div>
        </UCard>
        <UCard :ui="{ body: 'space-y-3' }">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-semibold text-highlighted">Scale and bands</span>
              <UButton
                label="Add band"
                icon="i-lucide-plus"
                size="sm"
                variant="soft"
                @click="addBand"
              />
            </div>
          </template>
          <div class="flex flex-wrap gap-4">
            <UFormField
              label="Scale maximum"
              help="Raw points are scaled linearly to this."
            >
              <UInputNumber
                v-model="draft.scale.max"
                :min="1"
              />
            </UFormField>
            <UFormField label="Pass mark">
              <UInputNumber
                v-model="draft.scale.pass"
                :min="0"
              />
            </UFormField>
          </div>
          <div class="flex flex-wrap gap-3">
            <UFieldGroup
              v-for="(b, i) in draft.scale.bands"
              :key="i"
            >
              <UInput
                v-model="b.label"
                placeholder="A+"
                class="w-16"
              />
              <UInputNumber
                v-model="b.min"
                :min="0"
                class="w-28"
              />
              <UButton
                icon="i-lucide-x"
                color="neutral"
                variant="outline"
                aria-label="Remove band"
                @click="draft.scale.bands.splice(i, 1)"
              />
            </UFieldGroup>
          </div>
        </UCard>
      </template>
    </template>
  </UDashboardPanel>
</template>
