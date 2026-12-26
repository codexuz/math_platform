<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { refDebounced } from '@vueuse/core'
import { GoogleMark } from '#components'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Users · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()
type Role = 'student' | 'teacher' | 'admin'
interface Row { id: number, name: string, phone: string | null, telegram: string | null, hasTelegram: boolean, google: string | null, hasGoogle: boolean, hasApple: boolean, role: Role, grade: number | null, xp: number, streak: number, lastActiveDay: string | null, createdAt: string, tests: number, best: number | null }
const search = ref('')
const q = refDebounced(search, 300)
const route = useRoute()
const role = ref<Role | undefined>(['student', 'teacher', 'admin'].includes(String(route.query.role)) ? route.query.role as Role : undefined)
/** The user whose statistics are open in the side panel. */
const open = ref<Row | null>(null)
const page = ref(1)
watch([q, role], () => { page.value = 1 })
const { data, refresh } = await useFetch<{ total: number, pageSize: number, items: Row[] }>('/api/admin/users', { query: { q, role, page } })
const roleItems = [{ label: 'Student', value: 'student' }, { label: 'Teacher', value: 'teacher' }, { label: 'Admin', value: 'admin' }]

async function setRole(u: Row, r: Role) {
  try {
    await $fetch(`/api/admin/users/${u.id}`, { method: 'PATCH', body: { role: r } })
    ok(`${u.name} is now ${r}`)
    refresh()
  } catch (e) {
    fail(e)
  }
}
const USelect = resolveComponent('USelect')
const UAvatar = resolveComponent('UAvatar')
const UIcon = resolveComponent('UIcon')
const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const columns: TableColumn<Row>[] = [
  {
    accessorKey: 'name',
    header: 'User',
    cell: ({ row }) => h('div', { class: 'flex items-center gap-3' }, [
      h(UAvatar, { alt: row.original.name, size: 'sm' }),
      h('div', { class: 'min-w-0' }, [h('p', { class: 'font-medium text-highlighted truncate' }, row.original.name), h('p', { class: 'text-xs text-muted tabular flex flex-wrap items-center gap-x-1.5' }, [row.original.phone ?? '', row.original.hasTelegram ? h('span', { class: 'inline-flex items-center gap-1', title: 'Signs in with Telegram' }, [h(UIcon, { name: 'i-simple-icons-telegram', class: 'size-3 text-[#229ED9]' }), row.original.telegram ? `@${row.original.telegram}` : 'Telegram']) : null, row.original.hasGoogle ? h('span', { class: 'inline-flex min-w-0 items-center gap-1', title: 'Signs in with Google' }, [h(GoogleMark, { class: 'size-3 shrink-0' }), h('span', { class: 'truncate' }, row.original.google ?? 'Google')]) : null, row.original.hasApple ? h('span', { class: 'inline-flex items-center gap-1', title: 'Signs in with Apple' }, [h(UIcon, { name: 'i-simple-icons-apple', class: 'size-3' }), 'Apple']) : null])])
    ])
  },
  { accessorKey: 'grade', header: 'Grade', cell: ({ row }) => row.original.grade ?? '—', meta: { class: { th: 'hidden md:table-cell', td: 'hidden md:table-cell' } } },
  { accessorKey: 'xp', header: 'XP', meta: { class: { th: 'hidden sm:table-cell', td: 'hidden sm:table-cell tabular' } } },
  { accessorKey: 'tests', header: 'Tests', cell: ({ row }) => `${row.original.tests}${row.original.best !== null ? ` · best ${Math.round(row.original.best)}%` : ''}`, meta: { class: { th: 'hidden md:table-cell', td: 'hidden md:table-cell tabular' } } },
  { accessorKey: 'lastActiveDay', header: 'Last active', cell: ({ row }) => row.original.lastActiveDay ?? '—', meta: { class: { th: 'hidden lg:table-cell', td: 'hidden lg:table-cell text-muted' } } },
  { accessorKey: 'createdAt', header: 'Joined', cell: ({ row }) => dateFmt.format(new Date(row.original.createdAt)), meta: { class: { th: 'hidden lg:table-cell', td: 'hidden lg:table-cell text-muted' } } },
  { accessorKey: 'role', header: 'Role', cell: ({ row }) => h('div', { onClick: (e: Event) => e.stopPropagation() }, [h(USelect, { 'modelValue': row.original.role, 'items': roleItems, 'size': 'sm', 'class': 'w-28', 'onUpdate:modelValue': (v: Role) => setRole(row.original, v) })]) }
]
</script>

<template>
  <UDashboardPanel id="admin-users">
    <template #header>
      <AdminNavbar title="Users" />
      <UDashboardToolbar>
        <div class="flex w-full flex-wrap items-center gap-2 py-1">
          <UInput
            v-model="search"
            icon="i-lucide-search"
            placeholder="Name, phone or @username"
            class="w-full sm:w-64"
          />
          <USelect
            v-model="role"
            :items="roleItems"
            placeholder="Any role"
            class="w-36"
          />
          <UButton
            v-if="role"
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            aria-label="Clear role"
            @click="role = undefined"
          />
          <span class="ms-auto text-sm text-muted tabular">{{ data?.total ?? 0 }} users</span>
        </div>
      </UDashboardToolbar>
    </template>
    <template #body>
      <UTable
        :data="data?.items ?? []"
        :columns="columns"
        empty="No users match."
        :ui="{ tr: 'cursor-pointer' }"
        @select="(_e: Event, row: { original: Row }) => { open = row.original }"
      />
      <USlideover
        :open="!!open"
        :title="open?.name ?? ''"
        description="Statistics"
        :ui="{ content: 'sm:max-w-xl' }"
        @update:open="v => { if (!v) open = null }"
      >
        <template #body>
          <AdminUserStats
            v-if="open"
            :key="open.id"
            :user-id="open.id"
          />
        </template>
      </USlideover>
      <div
        v-if="(data?.total ?? 0) > (data?.pageSize ?? 20)"
        class="flex justify-center"
      >
        <UPagination
          v-model:page="page"
          :total="data?.total ?? 0"
          :items-per-page="data?.pageSize ?? 20"
        />
      </div>
    </template>
  </UDashboardPanel>
</template>
