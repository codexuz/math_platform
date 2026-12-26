<script setup lang="ts">
/** The profile, as in the app: the learner and their totals, the language, what they said about themselves, achievements, then the account (phone, Telegram, Google, signing out and deleting it). */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('g.tabs.profile'), robots: 'noindex' })

interface Badge { id: number, metric: BadgeKey, icon: string, color: BadgeColor, name: Localized, hint: Localized | null, steps: number[], value: number, level: number, next: number | null }
interface Stats { xp: number, bestStreak: number, lessons: number, badges: Badge[] }
const { data: me, refresh } = await useMe()
const { data } = await useFetch<Stats>('/api/profile', { key: 'profile' })
const { data: providers } = await useAuthProviders()
const sfx = useSfx()
const showError = useApiError()
const toast = useToast()
const route = useRoute()

const totals = computed(() => [
  { v: data.value?.xp, label: 'XP' },
  { v: data.value?.bestStreak, label: t('g.profile.bestStreak') },
  { v: data.value?.lessons, label: t('g.profile.levels') }
])
// ---------- The account ----------
const leaving = ref(false)
const addingPhone = ref(false)
async function phoneAdded() {
  addingPhone.value = false
  await refresh()
  toast.add({ title: t('set.phoneAdded'), color: 'success', icon: 'i-lucide-check' })
}
const unlinking = ref<'telegram' | 'google' | null>(null)
async function unlink(way: 'telegram' | 'google') {
  unlinking.value = way
  try {
    await $fetch(`/api/me/${way}`, { method: 'DELETE' })
    await refresh()
    toast.add({ title: t(`set.${way}Unlinked`), color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    showError(e)
  } finally {
    unlinking.value = null
  }
}
onMounted(() => {
  // Back from linking Telegram or Google.
  const { tg, google } = route.query
  const problem = signInProblem(route.query)
  if (google === 'linked') toast.add({ title: t('set.googleLinkedToast'), color: 'success', icon: 'i-lucide-check' })
  else if (tg === 'linked') toast.add({ title: t('set.telegramLinkedToast'), color: 'success', icon: 'i-simple-icons-telegram' })
  else if (problem) toast.add({ title: t('err.title'), description: t(problem), color: 'error', icon: 'i-lucide-circle-alert' })
  if (tg || google) navigateTo({ query: {} }, { replace: true })
})

// ---------- The profile ----------

const editing = ref(false)
const form = ref({ name: '', avatar: '🦊' })
const problem = ref<string | null>(null)
const saving = ref(false)
function edit() {
  form.value = { name: me.value?.name ?? '', avatar: me.value?.avatar ?? '🦊' }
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
    await refresh()
    editing.value = false
  } catch (e) {
    showError(e)
  } finally {
    saving.value = false
  }
}

// ---------- About me: each row opens its question ----------
const ROWS: { step: AboutStep, icon: string, key: string }[] = [
  { step: 'gender', icon: 'i-lucide-user-round', key: 'gender' }, { step: 'birth', icon: 'i-lucide-cake', key: 'birth' },
  { step: 'region', icon: 'i-lucide-map-pin', key: 'region' }, { step: 'district', icon: 'i-lucide-map', key: 'district' },
  { step: 'school', icon: 'i-lucide-school', key: 'school' }, { step: 'grade', icon: 'i-lucide-graduation-cap', key: 'grade' }
]
const mine = computed((): About => {
  const { gender = null, birthDate = null, region = null, district = null, school = null, grade = null } = me.value ?? {}
  return { gender, birthDate, region, district, school, grade }
})
function valueOf(step: AboutStep): string | null {
  const a = mine.value
  switch (step) {
    case 'gender': return a.gender && t(`g.start.${a.gender}`)
    case 'birth': return shortDate(a.birthDate)
    case 'region': {
      const region = regionByCode(a.region)
      return region ? pickLang(region.name, locale.value) : null
    }
    case 'district': return a.district
    case 'school': return a.school
    case 'grade': return a.grade ? t('g.start.gradeN', { n: a.grade }) : null
  }
}
const asking = ref<AboutStep | null>(null)
const answers = ref<About>({ ...NO_ANSWERS })
const sheet = computed({ get: () => !!asking.value, set: (v) => { if (!v) asking.value = null } })
function ask(step: AboutStep) {
  answers.value = { ...mine.value }
  // A district is one of a region.
  asking.value = step === 'district' && !mine.value.region ? 'region' : step
}
async function answer() {
  const step = asking.value
  if (!step || !isAnswered(step, answers.value) || saving.value) return
  if (step === 'region' && !answers.value.district) {
    asking.value = 'district'
    return
  }
  const { gender, birthDate, region, district, school, grade } = answers.value
  const body = { gender: { gender }, birth: { birthDate }, region: { region, district }, district: { region, district }, school: { school }, grade: { grade } }[step]
  saving.value = true
  try {
    await $fetch('/api/me', { method: 'PATCH', body })
    await refresh()
    asking.value = null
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
          <span class="grid size-16 shrink-0 place-items-center rounded-full bg-violet-soft text-4xl leading-none">{{ me.avatar ?? '🙂' }}</span>
          <div class="min-w-0 flex-1">
            <h1 class="truncate text-xl font-extrabold leading-tight text-highlighted">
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
            :aria-label="t('g.profile.edit')"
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
            v-if="me.role === 'admin'"
            to="/admin"
            class="tile flex min-h-14 items-center gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-primary"
            data-testid="admin"
          >
            <UIcon
              name="i-lucide-shield"
              class="size-6 text-primary"
            />
            <span class="flex-1 font-bold text-highlighted">Admin</span>
            <UIcon
              name="i-lucide-chevron-right"
              class="size-5 text-muted"
            />
          </NuxtLink>
        </div>

        <section class="space-y-3">
          <h2 class="text-lg font-bold text-highlighted">
            {{ t('g.profile.aboutMe') }}
          </h2>
          <div class="divide-y divide-default overflow-hidden rounded-2xl border-2 border-accented">
            <button
              v-for="r in ROWS"
              :key="r.step"
              type="button"
              class="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start hover:bg-elevated/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              :data-testid="`about-${r.step}`"
              @click="ask(r.step)"
            >
              <UIcon
                :name="r.icon"
                class="size-6 shrink-0 text-primary"
              />
              <span class="font-bold text-highlighted">{{ t(`g.profile.${r.key}`) }}</span>
              <span
                class="min-w-0 flex-1 text-end wrap-anywhere"
                :class="valueOf(r.step) ? 'text-toned' : 'text-muted'"
              >{{ valueOf(r.step) ?? t('g.profile.empty') }}</span>
              <UIcon
                name="i-lucide-chevron-right"
                class="size-5 shrink-0 text-muted"
              />
            </button>
          </div>
          <p class="text-sm text-muted">
            {{ t('g.profile.seen') }}
          </p>
        </section>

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
          <div class="divide-y divide-default rounded-2xl border-2 border-accented">
            <div class="flex min-h-14 flex-wrap items-center gap-3 px-4 py-2">
              <UIcon
                name="i-lucide-phone"
                class="size-6 text-primary"
              />
              <span class="flex-1 font-bold text-highlighted">{{ t('g.profile.phone') }}</span>
              <span
                v-if="me.phone"
                class="text-toned tabular"
              >{{ me.phone.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4') }}</span>
              <UModal
                v-else-if="providers?.phone"
                v-model:open="addingPhone"
                :title="t('set.phoneAddTitle')"
                :description="t('set.phoneAddDesc')"
              >
                <UButton
                  :label="t('set.phoneAdd')"
                  icon="i-lucide-plus"
                  color="neutral"
                  variant="outline"
                  data-testid="add-phone"
                />
                <template #body>
                  <PhoneCode
                    mode="add"
                    @done="phoneAdded"
                  />
                </template>
              </UModal>
              <span
                v-else
                class="text-sm text-muted"
              >{{ t('set.noPhone') }}</span>
            </div>
            <div
              class="flex min-h-14 flex-wrap items-center gap-3 px-4 py-2"
              data-testid="telegram-card"
            >
              <UIcon
                name="i-simple-icons-telegram"
                class="size-6 text-[#229ED9]"
              />
              <span class="flex-1 font-bold text-highlighted">{{ t('g.profile.telegram') }}</span>
              <template v-if="me.telegram">
                <span class="text-toned">{{ me.telegram.username ? `@${me.telegram.username}` : '✓' }}</span>
                <UButton
                  :label="t('set.unlink')"
                  color="neutral"
                  variant="outline"
                  :loading="unlinking === 'telegram'"
                  :disabled="!me.phone && !me.google"
                  data-testid="telegram-unlink"
                  @click="unlink('telegram')"
                />
                <p
                  v-if="!me.phone && !me.google"
                  class="basis-full text-sm text-muted"
                >
                  {{ t('set.needWay') }}
                </p>
              </template>
              <TelegramButton
                v-else
                link
                next="/app/profile?tg=linked"
                :label="t('set.telegramLink')"
                size="md"
                :block="false"
              />
            </div>
            <div
              v-if="me.google || providers?.google"
              class="flex min-h-14 flex-wrap items-center gap-3 px-4 py-2"
              data-testid="google-card"
            >
              <GoogleMark class="size-6" />
              <span class="flex-1 font-bold text-highlighted">Google</span>
              <template v-if="me.google">
                <span class="min-w-0 truncate text-toned">{{ me.google.email ?? '✓' }}</span>
                <UButton
                  :label="t('set.unlink')"
                  color="neutral"
                  variant="outline"
                  :loading="unlinking === 'google'"
                  :disabled="!me.phone && !me.telegram"
                  data-testid="google-unlink"
                  @click="unlink('google')"
                />
                <p
                  v-if="!me.phone && !me.telegram"
                  class="basis-full text-sm text-muted"
                >
                  {{ t('set.needWay') }}
                </p>
              </template>
              <GoogleButton
                v-else
                link
                next="/app/profile?google=linked"
                :label="t('set.googleLink')"
                size="md"
                :block="false"
              />
            </div>
            <div
              v-if="me.apple"
              class="flex min-h-14 items-center gap-3 px-4 py-2"
              data-testid="apple-card"
            >
              <UIcon
                name="i-simple-icons-apple"
                class="size-6 text-highlighted"
              />
              <span class="flex-1 font-bold text-highlighted">Apple</span>
              <span class="text-toned">✓</span>
            </div>
            <NuxtLink
              to="/privacy"
              class="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-elevated/60"
              data-testid="privacy"
            >
              <UIcon
                name="i-lucide-file-lock-2"
                class="size-6 text-primary"
              />
              <span class="flex-1 font-bold text-highlighted">{{ t('priv.title') }}</span>
              <UIcon
                name="i-lucide-chevron-right"
                class="size-5 text-muted"
              />
            </NuxtLink>
          </div>
          <button
            type="button"
            class="tile flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start focus-visible:outline-2 focus-visible:outline-primary"
            data-testid="logout"
            @click="leaving = true"
          >
            <UIcon
              name="i-lucide-log-out"
              class="size-6 text-primary"
            />
            <span class="flex-1 font-bold text-highlighted">{{ t('g.profile.logout') }}</span>
          </button>
          <DeleteAccount @deleted="navigateTo('/account/delete?done=1')">
            <button
              type="button"
              class="tile flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start focus-visible:outline-2 focus-visible:outline-primary"
              data-testid="delete-account"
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
            </button>
          </DeleteAccount>
        </section>
      </div>

      <LogoutSheet v-model:open="leaving" />
      <BottomSheet
        v-model:open="sheet"
        :title="asking ? t(`g.start.${asking}`) : ''"
      >
        <AboutQuestion
          v-if="asking"
          :key="asking"
          v-model="answers"
          :step="asking"
          :label="t(`g.start.${asking}`)"
          @enter="answer"
        />
        <div class="sticky -bottom-5 -mb-5 bg-default pb-5 pt-2">
          <UButton
            :label="asking === 'region' && !answers.district ? t('onb.next') : t('g.profile.save')"
            size="xl"
            block
            :disabled="!asking || !isAnswered(asking, answers)"
            :loading="saving"
            data-testid="save-about"
            @click="answer"
          />
        </div>
      </BottomSheet>
      <BottomSheet
        v-model:open="editing"
        :title="t('g.profile.edit')"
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
          :label="t('g.profile.save')"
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
