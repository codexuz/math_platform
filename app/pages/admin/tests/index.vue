<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Tests · Admin', robots: 'noindex' })
interface Row { id: number, exam: string, title: string, kind: string, status: string, position: number, questions: number, attempts: number, avg: number | null }
const { data } = await useFetch<Row[]>('/api/admin/tests', { default: () => [] })
const UBadge = resolveComponent('UBadge')
const columns: TableColumn<Row>[] = [
  { accessorKey: 'position', header: '#', meta: { class: { td: 'w-10 text-muted tabular' } } },
  { accessorKey: 'title', header: 'Title', meta: { class: { td: 'font-medium text-highlighted' } } },
  { accessorKey: 'exam', header: 'Exam', cell: ({ row }) => row.original.exam.toUpperCase() },
  { accessorKey: 'kind', header: 'Kind', cell: ({ row }) => (row.original.kind === 'mock' ? 'Mock' : 'Predicted') },
  { accessorKey: 'questions', header: 'Questions', meta: { class: { td: 'tabular' } } },
  { accessorKey: 'attempts', header: 'Taken', meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { accessorKey: 'avg', header: 'Avg score', cell: ({ row }) => row.original.avg ?? '—', meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => h(UBadge, { label: row.original.status === 'published' ? 'Published' : 'Draft', color: row.original.status === 'published' ? 'success' : 'warning', variant: 'soft' }) }
]
</script>

<template>
  <UDashboardPanel id="admin-tests">
    <template #header>
      <AdminNavbar title="Tests">
        <template #right>
          <UButton
            label="Generate variants"
            icon="i-lucide-wand-sparkles"
            color="neutral"
            variant="outline"
            to="/admin/jobs?generate=1"
          />
          <UButton
            label="New test"
            icon="i-lucide-plus"
            to="/admin/tests/new"
          />
        </template>
      </AdminNavbar>
    </template>
    <template #body>
      <UTable
        :data="data"
        :columns="columns"
        empty="No tests yet."
        :ui="{ tr: 'cursor-pointer' }"
        @select="(_e: Event, row: { original: Row }) => navigateTo(`/admin/tests/${row.original.id}`)"
      />
    </template>
  </UDashboardPanel>
</template>
