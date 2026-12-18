<script setup lang="ts">
/**
 * The student app: a solid violet, collapsible sidebar (exam switcher, labelled sections, account)
 * on large screens. Phones get no sidebar: an icon tab bar sits at the bottom, and its More button
 * opens a bottom sheet with the other sections, the exam switcher and the account.
 */
const { t } = useI18n()
const { groups } = useStudentNav()
const { me, exam, setExam, shortExams, logout, links } = await useStudentAccount()
// Overlays (popovers, modals) are teleported to <body>, so the app class is set there too.
useHead({ bodyAttrs: { class: 'game' } })

const exams = computed(() => [shortExams.value.map(e => ({
  label: e.name,
  avatar: { src: e.image, alt: '' },
  type: 'checkbox' as const,
  checked: e.key === exam.value.key,
  onSelect: () => setExam(e.key)
}))])
const account = computed(() => [
  [{ label: me.value?.name ?? '', type: 'label' as const }],
  links.value,
  [{ label: t('app.logout'), icon: 'i-lucide-log-out', onSelect: logout }]
])
</script>

<template>
  <UDashboardGroup
    unit="rem"
    class="game"
  >
    <UDashboardSidebar
      collapsible
      :default-size="16"
      :ui="BRAND_SIDEBAR_UI"
    >
      <template #header="{ collapsed }">
        <AppLogo
          :compact="collapsed"
          on-brand
        />
      </template>

      <template #default="{ collapsed }">
        <!-- The exam switcher: a segmented control, as Makon's SAT / ACT / AP. -->
        <div
          v-if="!collapsed"
          class="grid grid-cols-3 gap-1 rounded-xl bg-white/12 p-1"
          role="radiogroup"
          :aria-label="t('nav2.exam')"
          data-testid="exam-switch"
        >
          <UTooltip
            v-for="e in shortExams"
            :key="e.key"
            :text="e.name"
          >
            <button
              type="button"
              role="radio"
              :aria-checked="e.key === exam.key"
              :aria-label="e.name"
              class="rounded-lg py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white"
              :class="e.key === exam.key ? 'bg-white/25 text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'"
              @click="setExam(e.key)"
            >
              {{ e.short }}
            </button>
          </UTooltip>
        </div>
        <UDropdownMenu
          v-else
          :items="exams"
          :content="{ align: 'start', side: 'right' }"
          :ui="{ content: 'w-60' }"
        >
          <UButton
            :label="exam.short"
            :aria-label="t(`exams.${exam.key}.name`)"
            color="neutral"
            variant="ghost"
            square
            class="w-full justify-center rounded-lg bg-white/12 text-xs text-white hover:bg-white/20"
          />
        </UDropdownMenu>

        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[0]"
          orientation="vertical"
          tooltip
          :ui="BRAND_NAV_UI"
        />
        <UNavigationMenu
          :collapsed="collapsed"
          :items="groups[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
          :ui="BRAND_NAV_UI"
        />
      </template>

      <template #footer="{ collapsed }">
        <UDropdownMenu
          :items="account"
          :content="{ align: 'start', side: 'top' }"
          :ui="{ content: 'w-56' }"
        >
          <UButton
            color="neutral"
            variant="ghost"
            block
            :square="collapsed"
            class="justify-start text-white hover:bg-white/10"
            data-testid="account"
          >
            <UAvatar
              :alt="me?.name"
              size="sm"
              :ui="{ root: 'bg-white/20', fallback: 'text-white' }"
            />
            <span
              v-if="!collapsed"
              class="truncate"
            >{{ me?.name }}</span>
            <UIcon
              v-if="!collapsed"
              name="i-lucide-chevrons-up-down"
              class="ms-auto size-4 text-white/60"
            />
          </UButton>
        </UDropdownMenu>
      </template>
    </UDashboardSidebar>

    <slot />

    <StudentTabBar />
    <AdAnchor />
  </UDashboardGroup>
</template>
