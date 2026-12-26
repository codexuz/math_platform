<script setup lang="ts">
/** Adds a course from a file saved with "Save a backup". It is read here first, to show what is in it. */
const emit = defineEmits<{ close: [id: number | null] }>()
const { ok, fail } = useAdminToast()
interface HasUnits { units?: { steps?: unknown[] }[] }
/** Files saved earlier have their units in levels. */
interface FileLike extends HasUnits { app?: string, course?: { title?: Localized }, levels?: HasUnits[] }
const file = shallowRef<FileLike | null>(null)
const name = ref('')
const bad = ref('')
async function read(f: File | null | undefined) {
  file.value = null
  bad.value = ''
  if (!f) return
  name.value = f.name
  try {
    const data = JSON.parse(await f.text()) as FileLike
    if (data.app !== 'mathmee-course' || !Array.isArray(data.units ?? data.levels)) throw new Error('other')
    file.value = data
  } catch {
    bad.value = 'This is not a course file. Choose one saved with “Save a backup”.'
  }
}
const units = computed(() => file.value?.units ?? file.value?.levels?.flatMap(l => l.units ?? []) ?? [])
const busy = ref(false)
async function add() {
  busy.value = true
  try {
    const r = await $fetch<{ id: number, missing: number }>('/api/admin/courses/import', { method: 'POST', body: file.value as Record<string, unknown> })
    ok(r.missing ? `Added as a draft. ${plural(r.missing, 'block')} left out: the uploads are not on this site.` : 'Added as a draft.')
    emit('close', r.id)
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UModal
    title="Import a course"
    description="A new draft course is made of the file. Nothing you have is changed."
    :close="{ onClick: () => emit('close', null) }"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <UFileUpload
        accept="application/json,.json"
        icon="i-lucide-file-json"
        label="Choose a course file"
        description="A .json file saved from a course’s menu"
        class="min-h-36 w-full"
        :preview="false"
        data-testid="import-file"
        @update:model-value="f => read(f as File)"
      />
      <p
        v-if="bad"
        class="mt-3 text-sm text-error"
      >
        {{ bad }}
      </p>
      <p
        v-else-if="file"
        class="mt-3 text-sm"
        data-testid="import-found"
      >
        <span class="font-semibold text-highlighted">{{ file.course?.title?.uz ?? name }}</span>
        <span class="text-muted">: {{ plural(units.length, 'unit') }}, {{ plural(units.reduce((n, u) => n + (u.steps?.length ?? 0), 0), 'lesson') }}</span>
      </p>
    </template>
    <template #footer>
      <UButton
        label="Cancel"
        color="neutral"
        variant="ghost"
        @click="emit('close', null)"
      />
      <UButton
        label="Import"
        :loading="busy"
        :disabled="!file"
        data-testid="import-go"
        @click="add"
      />
    </template>
  </UModal>
</template>
