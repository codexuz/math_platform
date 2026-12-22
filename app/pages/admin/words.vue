<script setup lang="ts">
/** The words the language courses share: one row per meaning, with its form in each language. */
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Words · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()
type Row = Word & { id: number }
const { data, refresh } = await useFetch<Row[]>('/api/admin/words', { default: () => [] })

const LANGS = [{ key: 'uz', label: 'Uzbek' }, { key: 'ru', label: 'Russian' }, { key: 'en', label: 'English' }, { key: 'de', label: 'German' }, { key: 'zh', label: 'Chinese' }] as const
const search = ref('')
const group = ref('all')
const groups = computed(() => [...new Set(data.value.map(w => w.category))].sort())
const rows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return data.value.filter(w => (group.value === 'all' || w.category === group.value) && (!q || [w.key, ...Object.values(w.forms)].some(x => x.toLowerCase().includes(q))))
})

const open = ref(false)
const blank = () => ({ id: 0, key: '', category: group.value === 'all' ? '' : group.value, emoji: '', forms: { uz: '', ru: '', en: '', de: '', zh: '' }, article: 'none' as 'none' | 'der' | 'die' | 'das', pinyin: '' })
const form = ref(blank())
function edit(w?: Row) {
  form.value = w ? { id: w.id, key: w.key, category: w.category, emoji: w.emoji, forms: { ...w.forms }, article: w.article ?? 'none', pinyin: w.pinyin ?? '' } : blank()
  open.value = true
}
const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const full = computed(() => {
  const f = form.value
  return !!(slug(f.forms.en) && f.forms.uz.trim() && f.forms.ru.trim() && f.emoji.trim() && slug(f.category))
})
const saving = ref(false)
async function save() {
  const f = form.value
  saving.value = true
  try {
    // A new word is named after its English form; the name never changes, since levels use it.
    const body = { key: f.key || slug(f.forms.en).slice(0, 40), category: slug(f.category), emoji: f.emoji.trim(), forms: f.forms, article: f.article === 'none' || !f.forms.de.trim() ? null : f.article, pinyin: f.pinyin.trim() || null }
    await $fetch(f.id ? `/api/admin/words/${f.id}` : '/api/admin/words', { method: f.id ? 'PUT' : 'POST', body })
    open.value = false
    ok(f.id ? 'Word saved' : 'Word added')
    await refresh()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
async function remove() {
  try {
    await $fetch(`/api/admin/words/${form.value.id}`, { method: 'DELETE' })
    open.value = false
    ok('Word deleted')
    await refresh()
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <UDashboardPanel id="admin-words">
    <template #header>
      <AdminNavbar title="Words">
        <template #right>
          <UButton
            label="New word"
            icon="i-lucide-plus"
            data-testid="new-word"
            @click="edit()"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <p class="shrink-0 text-sm text-muted">
        The words of the language courses. A game level picks from them; the emoji is the picture children see. A word without a German or Chinese form is not offered in that course.
      </p>
      <div class="flex shrink-0 flex-wrap gap-2">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Find a word"
          class="w-full sm:w-72"
          data-testid="word-search"
        />
        <USelect
          v-model="group"
          :items="[{ label: 'All groups', value: 'all' }, ...groups.map(g => ({ label: g, value: g }))]"
          class="w-44"
          aria-label="Group"
        />
        <span class="self-center text-sm text-muted">{{ rows.length }} words</span>
      </div>
      <div
        v-if="rows.length"
        class="shrink-0 overflow-x-auto rounded-xl border border-default bg-default"
      >
        <table class="w-full min-w-3xl text-sm">
          <thead class="bg-elevated/60 text-start text-muted">
            <tr>
              <th class="w-14 px-4 py-2.5">
                <span class="sr-only">Picture</span>
              </th>
              <th
                v-for="l in LANGS"
                :key="l.key"
                class="px-3 py-2.5 text-start font-medium"
              >
                {{ l.label }}
              </th>
              <th class="px-3 py-2.5 text-start font-medium">
                Group
              </th>
              <th class="w-14">
                <span class="sr-only">Edit</span>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr
              v-for="w in rows"
              :key="w.id"
              :data-testid="`word-row-${w.key}`"
            >
              <td class="px-4 py-2 text-2xl leading-none">
                {{ w.emoji }}
              </td>
              <td class="px-3 py-2 font-medium text-highlighted">
                {{ w.forms.uz }}
              </td>
              <td class="px-3 py-2">
                {{ w.forms.ru }}
              </td>
              <td class="px-3 py-2">
                {{ w.forms.en }}
              </td>
              <td class="px-3 py-2">
                {{ [w.article, w.forms.de].filter(Boolean).join(' ') }}
              </td>
              <td class="px-3 py-2">
                {{ w.forms.zh }} <span class="text-muted">{{ w.pinyin }}</span>
              </td>
              <td class="px-3 py-2 text-muted">
                {{ w.category }}
              </td>
              <td class="px-2 py-2">
                <UButton
                  icon="i-lucide-pencil"
                  size="sm"
                  color="neutral"
                  variant="ghost"
                  :aria-label="`Edit ${w.forms.en}`"
                  @click="edit(w)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <UEmpty
        v-else
        icon="i-lucide-languages"
        title="No words found"
        description="Change the search, or add the word."
      />

      <UModal
        v-model:open="open"
        :title="form.id ? 'Edit word' : 'New word'"
        description="Uzbek, Russian and English are needed."
      >
        <template #body>
          <form
            id="word-form"
            class="grid gap-4 sm:grid-cols-2"
            @submit.prevent="save"
          >
            <UFormField
              v-for="l in LANGS"
              :key="l.key"
              :label="l.label"
              :required="['uz', 'ru', 'en'].includes(l.key)"
            >
              <UInput
                v-model="form.forms[l.key]"
                class="w-full"
                :data-testid="`word-form-${l.key}`"
              />
            </UFormField>
            <UFormField label="Pinyin">
              <UInput
                v-model="form.pinyin"
                class="w-full"
              />
            </UFormField>
            <UFormField label="German article">
              <USelect
                v-model="form.article"
                :items="[{ label: 'None', value: 'none' }, 'der', 'die', 'das']"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Picture"
              hint="an emoji"
              required
            >
              <UInput
                v-model="form.emoji"
                class="w-full"
                data-testid="word-form-emoji"
              />
            </UFormField>
            <UFormField
              label="Group"
              description="Words of a group are sorted and mixed together."
              required
              class="sm:col-span-2"
            >
              <UInput
                v-model="form.category"
                list="word-groups"
                autocomplete="off"
                class="w-full"
                data-testid="word-form-category"
              />
              <datalist id="word-groups">
                <option
                  v-for="g in groups"
                  :key="g"
                  :value="g"
                />
              </datalist>
            </UFormField>
          </form>
        </template>
        <template #footer>
          <div class="flex w-full gap-2">
            <UButton
              v-if="form.id"
              label="Delete"
              color="error"
              variant="ghost"
              data-testid="word-delete"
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
              type="submit"
              form="word-form"
              :label="form.id ? 'Save' : 'Add'"
              :loading="saving"
              :disabled="!full"
              data-testid="word-save"
            />
          </div>
        </template>
      </UModal>
    </template>
  </UDashboardPanel>
</template>
