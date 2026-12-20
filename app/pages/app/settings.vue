<script setup lang="ts">
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale, setLocale } = useI18n()
useSeoMeta({ title: () => t('app.settings'), robots: 'noindex' })
const { data: me, refresh } = useMe()
const showError = useApiError()
const toast = useToast()

const profile = reactive({ name: '', exam: 'pm' as PrepExam, grade: undefined as number | undefined, examDate: '', target: 80, region: undefined as string | undefined, district: undefined as string | undefined, school: '' })
watchEffect(() => {
  if (!me.value) return
  profile.name = me.value.name
  profile.exam = prepExam(me.value.exam)
  profile.grade = me.value.grade ?? undefined
  profile.examDate = me.value.goal.examDate ?? ''
  profile.target = me.value.goal.target ?? 80
  profile.region = me.value.place.region ?? undefined
  profile.district = me.value.place.district ?? undefined
  profile.school = me.value.place.school ?? ''
})
const regionItems = computed(() => REGIONS.map(r => ({ label: r.name[locale.value as 'uz' | 'ru' | 'en'] ?? r.name.uz, value: r.code })))
const districtItems = computed(() => regionByCode(profile.region)?.districts ?? [])
function pickRegion(code: string | undefined) {
  profile.region = code
  if (!isDistrictOf(code, profile.district)) profile.district = undefined
}
// The school the student prepares for (it was a switcher in the sidebar): it changes topics,
// tests and the home plan.
const examItems = computed(() => EXAMS.map(e => ({ label: t(`exams.${e.key}.name`), value: e.key as PrepExam, avatar: { src: e.image, alt: '' } })))
const gradeItems = computed(() => Array.from({ length: 12 }, (_, i) => ({ label: t('onb.gradeN', { n: i + 1 }), value: i + 1 })))
const langItems = [{ label: 'O‘zbekcha', value: 'uz' }, { label: 'Русский', value: 'ru' }, { label: 'English', value: 'en' }]
const lang = computed({ get: () => locale.value, set: (v: string) => save({ locale: v }).then(() => setLocale(v as 'uz' | 'ru' | 'en')) })

const saving = ref<string | null>(null)
async function save(body: Record<string, unknown>, tag = 'profile') {
  saving.value = tag
  try {
    await $fetch('/api/me', { method: 'PATCH', body })
    await refresh()
    refreshNuxtData('game')
    toast.add({ title: t('set.saved'), color: 'success', icon: 'i-lucide-check' })
    return true
  } catch (e) {
    showError(e)
    return false
  } finally {
    saving.value = null
  }
}
async function saveProfile() {
  const examChanged = profile.exam !== prepExam(me.value?.exam)
  const ok = await save({
    name: profile.name.trim(),
    exam: profile.exam,
    grade: profile.grade ?? null,
    examDate: profile.examDate || null,
    target: profile.target,
    place: { region: profile.region ?? null, district: profile.district ?? null, school: profile.school.trim() || null }
  })
  if (ok && examChanged) await refreshNuxtData()
}
/** Accounts made through Telegram can add a number once, proven with a code from the bot. */
const addingPhone = ref(false)
const { data: providers } = useAuthProviders()
async function phoneAdded() {
  addingPhone.value = false
  await refresh()
  toast.add({ title: t('set.phoneAdded'), color: 'success', icon: 'i-lucide-check' })
}

const route = useRoute()
const TG_ERRORS = ['cancelled', 'expired', 'failed', 'off', 'taken']
onMounted(() => {
  const tg = route.query.tg
  if (tg === 'linked') toast.add({ title: t('set.telegramLinkedToast'), color: 'success', icon: 'i-simple-icons-telegram' })
  else if (typeof tg === 'string' && TG_ERRORS.includes(tg)) toast.add({ title: t('err.title'), description: t(`auth.tg.${tg}`), color: 'error', icon: 'i-lucide-circle-alert' })
  if (tg) navigateTo({ query: {} }, { replace: true })
})
const tgName = computed(() => (me.value?.telegram?.username ? `@${me.value.telegram.username}` : 'Telegram'))
const unlinking = ref(false)
async function unlinkTelegram() {
  unlinking.value = true
  try {
    await $fetch('/api/me/telegram', { method: 'DELETE' })
    await refresh()
    toast.add({ title: t('set.telegramUnlinked'), color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    showError(e)
  } finally {
    unlinking.value = false
  }
}
async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  const { clear } = useUserSession()
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <UDashboardPanel id="settings">
    <template #header>
      <StudentNavbar :title="t('app.settings')" />
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-3xl space-y-6">
        <UPageCard
          :title="t('set.profile')"
          :description="t('set.profileDesc')"
          variant="naked"
          orientation="horizontal"
          class="mb-2"
        >
          <UButton
            :label="t('set.save')"
            :loading="saving === 'profile'"
            class="w-fit lg:ms-auto"
            data-testid="save-profile"
            @click="saveProfile"
          />
        </UPageCard>
        <UPageCard variant="subtle">
          <UFormField
            :label="t('onb.name')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <UInput
              v-model="profile.name"
              class="w-full sm:w-72"
            />
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('auth.phone')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <UInput
              v-if="me?.phone"
              :model-value="me.phone"
              disabled
              class="w-full sm:w-72"
            />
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
                class="w-fit"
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
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('onb.grade')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <USelect
              v-model="profile.grade"
              :items="gradeItems"
              class="w-full sm:w-72"
            />
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('onb.region')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <USelectMenu
              :model-value="profile.region"
              :items="regionItems"
              value-key="value"
              :placeholder="t('onb.regionPh')"
              :search-input="{ placeholder: t('onb.search') }"
              class="w-full sm:w-72"
              data-testid="set-region"
              @update:model-value="pickRegion"
            />
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('onb.district')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <USelectMenu
              v-model="profile.district"
              :items="districtItems"
              :placeholder="profile.region ? t('onb.districtPh') : t('onb.districtFirst')"
              :search-input="{ placeholder: t('onb.search') }"
              :disabled="!profile.region"
              class="w-full sm:w-72"
              data-testid="set-district"
            />
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('onb.school')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <UInput
              v-model="profile.school"
              :placeholder="t('onb.schoolPh')"
              maxlength="120"
              class="w-full sm:w-72"
              data-testid="set-school"
            />
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('nav2.exam')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <USelectMenu
              v-model="profile.exam"
              :items="examItems"
              value-key="value"
              :search-input="false"
              class="w-full sm:w-72"
              data-testid="set-exam"
            />
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('onb.date')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <UInput
              v-model="profile.examDate"
              type="date"
              class="w-full sm:w-72"
              data-testid="exam-date"
            />
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('onb.target')"
            :description="t('onb.targetDescPct')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <div class="flex w-full items-center gap-3 sm:w-72">
              <USlider
                v-model="profile.target"
                :min="40"
                :max="100"
                :step="5"
                class="flex-1"
              />
              <UBadge
                :label="`${profile.target}%`"
                variant="soft"
                class="tabular"
              />
            </div>
          </UFormField>
          <USeparator />
          <UFormField
            :label="t('nav.language')"
            class="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <USelect
              v-model="lang"
              :items="langItems"
              class="w-full sm:w-72"
              data-testid="set-lang"
            >
              <template #leading>
                <FlagIcon :code="locale" />
              </template>
              <template #item-leading="{ item }">
                <FlagIcon :code="(item as { value: string }).value" />
              </template>
            </USelect>
          </UFormField>
        </UPageCard>

        <UPageCard
          :title="t('set.telegram')"
          :description="t('set.telegramDesc')"
          variant="outline"
          orientation="horizontal"
          data-testid="telegram-card"
        >
          <div class="flex flex-wrap items-center gap-3 lg:ms-auto lg:justify-end">
            <span
              class="inline-flex items-center gap-1.5 text-sm"
              :class="me?.telegram ? 'text-highlighted' : 'text-muted'"
            >
              <UIcon
                name="i-simple-icons-telegram"
                class="size-4 text-[#229ED9]"
              />
              {{ me?.telegram ? t('set.telegramLinked', { name: tgName }) : t('set.telegramNotLinked') }}
            </span>
            <UButton
              v-if="me?.telegram"
              :label="t('set.telegramUnlink')"
              color="neutral"
              variant="outline"
              :loading="unlinking"
              :disabled="!me.phone"
              :title="!me.phone ? t('set.telegramNeedPhone') : undefined"
              data-testid="telegram-unlink"
              @click="unlinkTelegram"
            />
            <TelegramButton
              v-else
              link
              next="/app/settings?tg=linked"
              :label="t('set.telegramLink')"
              size="md"
              :block="false"
            />
          </div>
          <p
            v-if="me?.telegram && !me.phone"
            class="text-xs text-muted"
          >
            {{ t('set.telegramNeedPhone') }}
          </p>
        </UPageCard>

        <UPageCard
          :title="t('app.logout')"
          :description="t('set.logoutDesc')"
          variant="outline"
          orientation="horizontal"
        >
          <UButton
            :label="t('app.logout')"
            icon="i-lucide-log-out"
            color="error"
            variant="soft"
            class="w-fit lg:ms-auto"
            @click="logout"
          />
        </UPageCard>

        <UPageCard
          :title="t('del.title')"
          :description="t('del.short')"
          variant="outline"
          orientation="horizontal"
          class="ring-error/30"
          data-testid="delete-card"
        >
          <div class="lg:ms-auto">
            <DeleteAccount @deleted="navigateTo('/account/delete?done=1')" />
          </div>
        </UPageCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
