<script setup lang="ts">
/** The mock tests of a level, in the order learners see them. A row opens the test on a page of its own. */
import type { DropdownMenuItem } from '@nuxt/ui'

defineProps<{ mocks: BuilderMock[], level: string, busy: boolean, menu: (m: BuilderMock) => DropdownMenuItem[][] }>()
const emit = defineEmits<{ add: [], move: [id: number, d: -1 | 1] }>()
const look = (m: BuilderMock) => (!m.questions
  ? { name: 'i-lucide-circle-dashed', tone: 'text-warning', title: 'Add at least one question' }
  : m.status === 'draft' ? { name: 'i-lucide-eye-off', tone: 'text-dimmed', title: 'Hidden from learners' } : { name: 'i-lucide-timer', tone: 'text-primary', title: 'Learners see it' })
const inside = (m: BuilderMock) => [plural(m.questions, 'question'), `${m.minutes} min`, ...(m.learners ? [`${plural(m.learners, 'learner')}, ${m.percent}% on average`] : [])].join(', ')
</script>

<template>
  <section
    v-if="mocks.length"
    class="overflow-hidden rounded-2xl border border-default bg-default"
    data-testid="mocks"
  >
    <ul class="divide-y divide-default">
      <li
        v-for="(m, i) in mocks"
        :key="m.id"
        class="relative flex min-h-15 items-center gap-1 py-2 ps-4 pe-2 hover:bg-elevated/50 sm:ps-5"
        :data-testid="`mock-${m.id}`"
      >
        <UIcon
          :name="look(m).name"
          class="me-2.5 size-5 shrink-0"
          :class="look(m).tone"
          :title="look(m).title"
        />
        <div class="min-w-0 flex-1">
          <NuxtLink
            :to="`/admin/mocks/${m.id}`"
            class="block truncate text-sm font-medium text-highlighted before:absolute before:inset-0 focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:-outline-offset-2 focus-visible:before:outline-primary"
          >{{ m.title.uz }}</NuxtLink>
          <p class="truncate text-xs text-muted">
            {{ inside(m) }}<span
              v-if="m.status === 'draft'"
              class="ms-2 font-medium text-toned"
            >{{ m.questions ? 'Hidden' : 'Empty' }}</span>
          </p>
        </div>
        <UBadge
          v-if="m.premium"
          label="Premium"
          color="warning"
          variant="subtle"
          class="max-sm:hidden"
        />
        <div class="relative z-10 flex shrink-0">
          <UButton
            icon="i-lucide-chevron-up"
            color="neutral"
            variant="ghost"
            size="sm"
            :disabled="i === 0 || busy"
            :aria-label="`Move ${m.title.uz} up`"
            data-testid="mock-up"
            @click="emit('move', m.id, -1)"
          />
          <UButton
            icon="i-lucide-chevron-down"
            color="neutral"
            variant="ghost"
            size="sm"
            :disabled="i === mocks.length - 1 || busy"
            :aria-label="`Move ${m.title.uz} down`"
            data-testid="mock-down"
            @click="emit('move', m.id, 1)"
          />
          <UDropdownMenu
            :items="menu(m)"
            :content="{ align: 'end' }"
          >
            <UButton
              icon="i-lucide-ellipsis"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="`Actions for ${m.title.uz}`"
              data-testid="mock-menu"
            />
          </UDropdownMenu>
        </div>
      </li>
    </ul>
    <footer class="border-t border-default p-1.5">
      <UButton
        icon="i-lucide-plus"
        label="Add mock test"
        color="neutral"
        variant="ghost"
        size="sm"
        data-testid="add-mock"
        @click="emit('add')"
      />
    </footer>
  </section>
  <UEmpty
    v-else
    icon="i-lucide-timer"
    :title="`“${level}” has no mock tests yet`"
    description="A mock test is timed and covers all the units of this level. Learners find it on their Tests tab, apart from the lessons on their path."
    :actions="[{ label: 'Add the first mock test', icon: 'i-lucide-plus', onClick: () => emit('add') }]"
    variant="naked"
    class="py-12"
  />
</template>
