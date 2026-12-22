<script setup lang="ts">
/** The profile, as in the app: who is playing, their totals, switching to another player, the language and the way to the parents' page; then achievements. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('g.tabs.profile'), robots: 'noindex' })

interface Badge { id: number, metric: BadgeKey, icon: string, color: BadgeColor, name: Localized, hint: Localized | null, steps: number[], value: number, level: number, next: number | null }
interface Stats { xp: number, bestStreak: number, lessons: number, badges: Badge[] }
const { data: me, refresh } = await useMe()
const { data } = await useFetch<Stats>('/api/profile', { key: 'profile' })
const { data: family, refresh: refreshFamily } = await useFamily()
const { switchTo, switching } = useSwitchPlayer()
const sfx = useSfx()
const showError = useApiError()

const totals = computed(() => [
  { v: data.value?.xp, label: 'XP' },
  { v: data.value?.bestStreak, label: t('g.profile.bestStreak') },
  { v: data.value?.lessons, label: t('g.profile.levels') }
])
const links = computed(() => [
  ...(EXAM_PREP && me.value?.subject === 'exam' ? [{ to: '/app/settings', icon: 'i-lucide-target', label: t('set.examTitle'), key: 'exam-details' }] : []),
  { to: '/app/parents', icon: 'i-lucide-shield-check', label: t('g.family.parents'), key: 'parents' },
  ...(me.value?.role === 'admin' ? [{ to: '/admin', icon: 'i-lucide-shield', label: 'Admin', key: 'admin' }] : [])
])

/** Leaving the account asks an adult first when a child is playing; deleting it always does. */
const leaving = ref(false)
const logout = () => (me.value?.child ? navigateTo('/app/parents?do=logout') : void (leaving.value = true))

const editing = ref(false)
const form = ref({ name: '', avatar: '🦊', grade: 1 })
const problem = ref<string | null>(null)
const saving = ref(false)
function edit() {
  form.value = { name: me.value?.name ?? '', avatar: me.value?.avatar ?? '🦊', grade: shownGrade(me.value?.grade) }
  problem.value = null
  editing.value = true
}
async function save() {
  if (form.value.name.trim().length < 2) {
    problem.value = t('g.start.nickNeeded')
    return
  }
  saving.value = true
  try {
    await $fetch('/api/me', { method: 'PATCH', body: { ...form.value, name: form.value.name.trim() } })
    await Promise.all([refresh(), refreshFamily()])
    editing.value = false
  } catch (e) {
    showError(e)
  } finally {
    saving.value = false
  }
}

/** What to do for the next level: the admin's hint with the step filled in, or the built-in one. */
const hintOf = (b: Badge) => b.next === null
  ? t('badge.max')
  : b.hint ? fillN(pickLang(b.hint, locale.value) || b.hint.uz, b.next) : t(`badge.${b.metric}.next`, { n: b.next })
</script>

<template>
  <UDashboardPanel id="profile">
    <template #header>
      <StudentNavbar :title="t('g.tabs.profile')" />
    </template>
    <template #body>
      <div
        v-if="me"
        class="mx-auto w-full max-w-xl space-y-7"
      >
        <div class="flex items-center gap-4">
          <span class="grid size-24 shrink-0 place-items-center rounded-full bg-violet-soft text-6xl leading-none">{{ me.avatar ?? '🙂' }}</span>
          <div class="min-w-0 flex-1">
            <h1 class="text-2xl font-extrabold leading-tight wrap-anywhere text-highlighted">
              {{ me.name }}
            </h1>
            <p
              v-if="me.grade"
              class="text-muted"
            >
              {{ t('onb.gradeN', { n: me.grade }) }}
            </p>
          </div>
          <UButton
            icon="i-lucide-pencil"
            color="neutral"
            variant="soft"
            size="xl"
            class="size-12 justify-center rounded-full"
            :ui="{ leadingIcon: 'text-primary' }"
            :aria-label="t('g.family.edit')"
            data-testid="edit-profile"
            @click="edit"
          />
        </div>

        <dl class="grid grid-cols-3 divide-x divide-default text-center">
          <div
            v-for="x in totals"
            :key="x.label"
            class="flex flex-col-reverse px-1"
          >
            <dt class="text-sm text-muted">
              {{ x.label }}
            </dt>
            <dd class="text-2xl font-extrabold text-highlighted tabular">
              {{ x.v ?? '–' }}
            </dd>
          </div>
        </dl>

        <section
          v-if="family && family.profiles.length > 1"
          class="space-y-3"
        >
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.family.who') }}
          </h2>
          <div
            class="flex flex-wrap gap-3"
            role="radiogroup"
            :aria-label="t('g.family.who')"
          >
            <button
              v-for="p in family.profiles"
              :key="p.id"
              type="button"
              role="radio"
              :aria-checked="p.id === me.id"
              :disabled="switching !== null"
              class="tile flex w-24 flex-col items-center gap-1 px-1 py-3 focus-visible:outline-2 focus-visible:outline-primary"
              :class="p.id === me.id ? 'tile-on' : ''"
              :data-testid="`player-${p.id}`"
              @click="p.id !== me.id && switchTo(p.id)"
            >
              <span
                class="text-4xl leading-tight"
                :class="switching === p.id ? 'animate-pulse' : ''"
              >{{ p.avatar ?? '🙂' }}</span>
              <span class="w-full truncate text-center text-sm font-bold text-highlighted">{{ p.name }}</span>
            </button>
          </div>
        </section>

        <div class="space-y-3">
          <div class="flex items-center justify-between gap-3 rounded-2xl border-2 border-accented py-2.5 pr-3 pl-4">
            <span class="font-bold text-highlighted">{{ t('g.profile.language') }}</span>
            <LangTabs />
          </div>
          <div class="flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-accented px-4 py-2.5">
            <span class="font-bold text-highlighted">{{ t('profile.sounds') }}</span>
            <USwitch
              :model-value="sfx.on.value"
              size="lg"
              :aria-label="t('profile.sounds')"
              @update:model-value="v => { sfx.set(v); if (v) sfx.play('right') }"
            />
          </div>
          <NuxtLink
            v-for="l in links"
            :key="l.key"
            :to="l.to"
            class="tile flex min-h-14 items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-primary"
            :data-testid="l.key"
          >
            <UIcon
              :name="l.icon"
              class="size-6 text-primary"
            />
            <span class="flex-1 font-bold text-highlighted">{{ l.label }}</span>
            <UIcon
              name="i-lucide-chevron-right"
              class="size-5 text-muted"
            />
          </NuxtLink>
        </div>

        <section
          v-if="data?.badges.length"
          class="space-y-3"
        >
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('profile.badges') }}
          </h2>
          <div class="divide-y divide-default rounded-2xl border-2 border-accented">
            <div
              v-for="b in data.badges"
              :key="b.id"
              class="flex items-center gap-4 p-4"
              :data-testid="`badge-${b.id}`"
            >
              <UChip
                :text="b.level ? t('profile.level', { n: b.level }) : undefined"
                :show="b.level > 0"
                size="3xl"
                color="neutral"
                position="bottom-right"
                :ui="{ base: 'px-1.5 font-extrabold' }"
              >
                <UAvatar
                  :icon="b.icon"
                  size="3xl"
                  :ui="{ root: `${b.level ? BADGE_BG[b.color] : 'bg-elevated'} rounded-2xl`, icon: b.level ? 'text-white size-8' : 'text-dimmed size-8' }"
                />
              </UChip>
              <div class="min-w-0 flex-1 space-y-1.5">
                <p class="font-bold text-highlighted">
                  {{ pickLang(b.name, locale) || b.name.uz }}
                </p>
                <p class="text-sm text-muted">
                  {{ hintOf(b) }}
                </p>
                <UProgress
                  v-if="b.next !== null"
                  :model-value="Math.min(b.value, b.next)"
                  :max="b.next"
                  color="success"
                  size="md"
                />
              </div>
            </div>
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.profile.account') }}
          </h2>
          <button
            type="button"
            class="tile flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start focus-visible:outline-2 focus-visible:outline-primary"
            data-testid="logout"
            @click="logout"
          >
            <UIcon
              name="i-lucide-log-out"
              class="size-6 text-primary"
            />
            <span class="flex-1 font-bold text-highlighted">{{ t('g.profile.logout') }}</span>
          </button>
          <NuxtLink
            to="/app/parents?do=delete"
            class="tile flex min-h-14 items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-primary"
            data-testid="delete-account-link"
          >
            <UIcon
              name="i-lucide-trash-2"
              class="size-6 text-error"
            />
            <span class="flex-1 font-bold text-error">{{ t('del.button') }}</span>
            <UIcon
              name="i-lucide-chevron-right"
              class="size-5 text-muted"
            />
          </NuxtLink>
        </section>
      </div>

      <LogoutSheet v-model:open="leaving" />
      <BottomSheet
        v-model:open="editing"
        :title="t('g.family.edit')"
      >
        <ProfileForm
          v-model="form"
          @enter="save"
        />
        <p
          v-if="problem"
          class="rounded-xl bg-error/10 p-3 text-sm text-error"
          role="alert"
        >
          {{ problem }}
        </p>
        <UButton
          :label="t('g.family.save')"
          size="xl"
          block
          :loading="saving"
          data-testid="save-profile"
          @click="save"
        />
      </BottomSheet>
    </template>
  </UDashboardPanel>
</template>
