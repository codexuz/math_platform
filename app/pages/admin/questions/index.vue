<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { refDebounced } from '@vueuse/core'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Questions · Admin', robots: 'noindex' })
const route = useRoute()
const router = useRouter()

interface Row { id: number, type: QuestionType, difficulty: number, status: 'draft' | 'published', stem: string, topicId: number, topic: string, langs: string[], updatedAt: string, reports: number }
const { items: topicItems } = useTopicItems()
const f = reactive({
  q: String(route.query.q ?? ''),
  topic: route.query.topic ? Number(route.query.topic) : undefined as number | undefined,
  type: (route.query.type as QuestionType) || undefined,
  status: (route.query.status as string) || undefined,
  difficulty: route.query.difficulty ? Number(route.query.difficulty) : undefined as number | undefined,
  /** A fixed set, e.g. the drafts an AI job wrote (?ids=1,2,3). */
  ids: typeof route.query.ids === 'string' ? route.query.ids : undefined as string | undefined,
  /** Only questions with open student reports (the flag in the feedback banner). */
  reported: route.query.reported === '1',
  page: Number(route.query.page ?? 1)
})
const q = refDebounced(toRef(f, 'q'), 300)
const query = computed(() => ({ q: q.value || undefined, topic: f.topic, type: f.type, status: f.status, difficulty: f.difficulty, ids: f.ids, reported: f.reported ? '1' : undefined, page: f.page }))
watch(() => [q.value, f.topic, f.type, f.status, f.difficulty, f.reported], () => { f.page = 1 })
watch(query, v => router.replace({ query: Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== '' && !(x === 1))) }))
const { data, status } = await useFetch<{ total: number, page: number, pageSize: number, items: Row[] }>('/api/admin/questions', { query })

const typeItems = Object.entries(TYPE_LABELS).map(([value, label]) => ({ label, value }))
const statusItems = [{ label: 'Published', value: 'published' }, { label: 'Draft', value: 'draft' }]
const diffItems = [1, 2, 3, 4, 5].map(n => ({ label: `Difficulty ${n}`, value: n }))
const anyFilter = computed(() => !!(f.q || f.topic || f.type || f.status || f.difficulty || f.ids || f.reported))
function clear() { Object.assign(f, { q: '', topic: undefined, type: undefined, status: undefined, difficulty: undefined, ids: undefined, reported: false, page: 1 }) }

const UBadge = resolveComponent('UBadge')
const columns: TableColumn<Row>[] = [
  { accessorKey: 'id', header: '#', meta: { class: { td: 'text-muted tabular w-12' } } },
  {
    accessorKey: 'stem',
    header: 'Question',
    cell: ({ row }) => row.original.reports
      ? h('span', { class: 'inline-flex items-center gap-2' }, [h(UBadge, { label: String(row.original.reports), icon: 'i-lucide-flag', color: 'error', variant: 'soft', size: 'sm', title: 'Open student reports' }), row.original.stem])
      : row.original.stem
  },
  { accessorKey: 'topic', header: 'Topic', meta: { class: { th: 'hidden md:table-cell', td: 'hidden md:table-cell text-muted' } } },
  { accessorKey: 'type', header: 'Type', cell: ({ row }) => h(UBadge, { label: TYPE_LABELS[row.original.type], color: 'neutral', variant: 'subtle' }) },
  { accessorKey: 'difficulty', header: 'Diff.', meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { accessorKey: 'langs', header: 'Lang', cell: ({ row }) => ['uz', ...row.original.langs].join(' · '), meta: { class: { th: 'hidden lg:table-cell', td: 'hidden lg:table-cell text-muted uppercase text-xs' } } },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => h(UBadge, { label: row.original.status === 'published' ? 'Published' : 'Draft', color: row.original.status === 'published' ? 'success' : 'warning', variant: 'soft' }) }
]
function onSelect(_e: Event, row: { original: Row }) {
  navigateTo(`/admin/questions/${row.original.id}`)
}
</script>

<template>
  <UDashboardPanel id="admin-questions">
    <template #header>
      <AdminNavbar title="Questions">
        <template #right>
          <UButton
            label="New question"
            icon="i-lucide-plus"
            to="/admin/questions/new"
          />
        </template>
      </AdminNavbar>
      <UDashboardToolbar>
        <div class="flex w-full flex-wrap items-center gap-2 py-1">
          <UInput
            v-model="f.q"
            icon="i-lucide-search"
            placeholder="Search text or #id"
            class="w-full sm:w-64"
          />
          <USelectMenu
            v-model="f.topic"
            :items="topicItems"
            value-key="value"
            placeholder="Topic"
            class="w-48"
            :search-input="{ placeholder: 'Find a topic' }"
          />
          <USelect
            v-model="f.type"
            :items="typeItems"
            placeholder="Type"
            class="w-40"
          />
          <USelect
            v-model="f.status"
            :items="statusItems"
            placeholder="Status"
            class="w-36"
          />
          <USelect
            v-model="f.difficulty"
            :items="diffItems"
            placeholder="Difficulty"
            class="w-36"
          />
          <UButton
            label="Reported"
            icon="i-lucide-flag"
            :color="f.reported ? 'error' : 'neutral'"
            :variant="f.reported ? 'soft' : 'outline'"
            :aria-pressed="f.reported"
            data-testid="filter-reported"
            @click="f.reported = !f.reported"
          />
          <UButton
            v-if="anyFilter"
            label="Clear"
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            @click="clear"
          />
          <span class="ms-auto text-sm text-muted tabular">{{ data?.total ?? 0 }} questions</span>
        </div>
      </UDashboardToolbar>
    </template>
    <template #body>
      <UTable
        :data="data?.items ?? []"
        :columns="columns"
        :loading="status === 'pending'"
        empty="No questions match."
        class="shrink-0"
        :ui="{ tr: 'cursor-pointer' }"
        @select="onSelect"
      >
        <template #stem-cell="{ row }">
          <MathText
            :text="row.original.stem.split('\n')[0]!"
            inline
            class="line-clamp-1 max-w-xl text-highlighted"
          />
        </template>
      </UTable>
      <div
        v-if="(data?.total ?? 0) > (data?.pageSize ?? 20)"
        class="flex justify-center"
      >
        <UPagination
          v-model:page="f.page"
          :total="data?.total ?? 0"
          :items-per-page="data?.pageSize ?? 20"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
