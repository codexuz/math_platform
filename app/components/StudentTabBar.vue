<script setup lang="ts">
/**
 * The phone tab bar: four icon-only tabs and a More button. More opens a bottom sheet with the
 * other sections, the exam switcher, settings, admin, language and logging out. Icons carry their
 * names as aria-labels; the current tab sits on a tinted pill.
 */
import type { NavigationMenuItem } from '@nuxt/ui'

const { t, locale, locales, setLocale } = useI18n()
const route = useRoute()
const { tabs, more } = useStudentNav()
const { me, exam, setExam, shortExams, logout, links } = await useStudentAccount()
const open = ref(false)
watch(() => route.fullPath, () => { open.value = false })

function isActive(item: { to?: unknown, exact?: boolean }) {
  if (typeof item.to !== 'string') return false
  return item.exact ? route.path === item.to : route.path === item.to || route.path.startsWith(`${item.to}/`)
}
const moreActive = computed(() => more.value.some(isActive) || links.value.some(isActive))
const langs = computed(() => locales.value.map(l => ({ code: l.code, short: l.code.toUpperCase(), name: l.name ?? l.code })))
const NuxtLink = resolveComponent('NuxtLink')
const sections = computed(() => more.value as (NavigationMenuItem & { to?: string })[])
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 border-t border-default bg-default/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    :aria-label="t('nav2.tabs')"
    data-testid="tab-bar"
  >
    <ul class="grid grid-cols-5">
      <li
        v-for="item in tabs"
        :key="String(item.to)"
      >
        <NuxtLink
          :to="item.to"
          :aria-label="item.label"
          :aria-current="isActive(item) ? 'page' : undefined"
          class="group flex h-15 items-center justify-center focus-visible:outline-none"
        >
          <span
            class="grid h-9 w-14 place-items-center rounded-full transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-primary"
            :class="isActive(item) ? 'bg-primary/12 text-primary' : 'text-muted group-hover:text-default group-active:bg-elevated'"
          >
            <UIcon
              :name="item.icon!"
              class="size-6"
            />
          </span>
        </NuxtLink>
      </li>
      <li>
        <UDrawer
          v-model:open="open"
          :title="t('nav2.moreTitle')"
          :description="me?.name"
          :ui="{
            content: 'rounded-t-3xl pb-[env(safe-area-inset-bottom)]',
            container: 'gap-4 px-4 pt-2 pb-4',
            header: 'hidden'
          }"
        >
          <button
            type="button"
            class="group flex h-15 w-full items-center justify-center focus-visible:outline-none"
            :aria-label="t('nav2.more')"
            :aria-expanded="open"
            aria-haspopup="dialog"
            data-testid="tab-more"
          >
            <span
              class="grid h-9 w-14 place-items-center rounded-full transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-primary"
              :class="moreActive || open ? 'bg-primary/12 text-primary' : 'text-muted group-hover:text-default group-active:bg-elevated'"
            >
              <UIcon
                name="i-lucide-layout-grid"
                class="size-6"
              />
            </span>
          </button>

          <template #body>
            <div
              class="flex flex-col gap-4"
              data-testid="more-sheet"
            >
              <!-- Who is signed in, and for which school. -->
              <div class="flex items-center gap-3">
                <UAvatar
                  :alt="me?.name"
                  size="lg"
                  :ui="{ root: 'bg-primary/12', fallback: 'text-primary font-bold' }"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate font-bold text-highlighted">
                    {{ me?.name }}
                  </p>
                  <p class="truncate text-sm text-muted">
                    {{ t(`exams.${exam.key}.name`) }}
                  </p>
                </div>
              </div>

              <!-- The exam switcher, as in the sidebar. -->
              <div
                class="grid grid-cols-3 gap-1 rounded-2xl bg-elevated p-1"
                role="radiogroup"
                :aria-label="t('nav2.exam')"
              >
                <button
                  v-for="e in shortExams"
                  :key="e.key"
                  type="button"
                  role="radio"
                  :aria-checked="e.key === exam.key"
                  :aria-label="e.name"
                  class="flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary"
                  :class="e.key === exam.key ? 'bg-default text-primary shadow-sm' : 'text-muted hover:text-default'"
                  @click="setExam(e.key)"
                >
                  <img
                    :src="e.image"
                    alt=""
                    class="size-5 object-contain"
                  >
                  {{ e.short }}
                </button>
              </div>

              <!-- The other sections, as tiles. -->
              <ul class="grid grid-cols-4 gap-2">
                <li
                  v-for="item in sections"
                  :key="String(item.label)"
                >
                  <component
                    :is="item.disabled ? 'div' : NuxtLink"
                    :to="item.disabled ? undefined : item.to"
                    :aria-current="isActive(item) ? 'page' : undefined"
                    :aria-disabled="item.disabled || undefined"
                    class="flex h-full flex-col items-center gap-1.5 rounded-2xl px-1 pt-2.5 pb-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-primary"
                    :class="item.disabled ? 'opacity-55' : isActive(item) ? 'bg-primary/10' : 'bg-muted/60 hover:bg-elevated active:bg-accented'"
                  >
                    <span
                      class="grid size-10 place-items-center rounded-xl"
                      :class="isActive(item) ? 'bg-primary text-inverted' : 'bg-default text-primary shadow-xs'"
                    >
                      <UIcon
                        :name="item.icon!"
                        class="size-5"
                      />
                    </span>
                    <span
                      class="text-xs font-semibold leading-tight break-words hyphens-auto"
                      :class="isActive(item) ? 'text-primary' : 'text-default'"
                    >{{ item.label }}</span>
                    <span
                      v-if="item.badge"
                      class="-mt-1 text-[0.65rem] font-medium text-muted"
                    >{{ item.badge }}</span>
                  </component>
                </li>
              </ul>

              <!-- Account: settings, admin, language, log out. -->
              <div class="divide-y divide-default overflow-hidden rounded-2xl ring ring-default">
                <NuxtLink
                  v-for="l in links"
                  :key="l.to"
                  :to="l.to"
                  :aria-current="isActive(l) ? 'page' : undefined"
                  class="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-default transition-colors hover:bg-elevated/60"
                >
                  <UIcon
                    :name="l.icon"
                    class="size-5 text-muted"
                  />
                  <span class="flex-1">{{ l.label }}</span>
                  <UIcon
                    name="i-lucide-chevron-right"
                    class="size-4 text-dimmed"
                  />
                </NuxtLink>
                <div class="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-default">
                  <UIcon
                    name="i-lucide-globe"
                    class="size-5 text-muted"
                  />
                  <span
                    id="more-lang"
                    class="flex-1"
                  >{{ t('nav.language') }}</span>
                  <div
                    class="flex gap-0.5 rounded-lg bg-elevated p-0.5"
                    role="radiogroup"
                    aria-labelledby="more-lang"
                  >
                    <button
                      v-for="l in langs"
                      :key="l.code"
                      type="button"
                      role="radio"
                      :aria-checked="l.code === locale"
                      :aria-label="l.name"
                      class="rounded-md px-2.5 py-1 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary"
                      :class="l.code === locale ? 'bg-default text-primary shadow-xs' : 'text-muted hover:text-default'"
                      @click="setLocale(l.code)"
                    >
                      {{ l.short }}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  class="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-error transition-colors hover:bg-error/8"
                  data-testid="more-logout"
                  @click="logout"
                >
                  <UIcon
                    name="i-lucide-log-out"
                    class="size-5"
                  />
                  {{ t('app.logout') }}
                </button>
              </div>
            </div>
          </template>
        </UDrawer>
      </li>
    </ul>
  </nav>
</template>
