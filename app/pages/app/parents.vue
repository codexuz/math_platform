<script setup lang="ts">
/**
 * The parents' page, as in the app: children's profiles, the account (phone, Telegram), signing out
 * and deleting the account. The parents' PIN keeps children out, or a sum while there is none; either
 * is asked again after ten minutes.
 */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('g.family.parents'), robots: 'noindex' })
const { data: me } = await useMe()
const { data: family, refresh } = await useFamily()
const { switchTo } = useSwitchPlayer()
const showError = useApiError()
const toast = useToast()
const route = useRoute()

// ---------- The gate ----------
const open = ref(false)
const pin = computed(() => !!family.value?.account.pin)
function pass() {
  open.value = true
  // The server keeps the time of a PIN; a sum is remembered by this tab alone.
  if (pin.value) return
  try {
    sessionStorage.setItem(GATE_KEY, String(Date.now() + 10 * 60_000))
  } catch { /* storage blocked: it will ask again */ }
}
// With a PIN, leaving the page closes it for whoever comes next.
onBeforeRouteLeave(() => {
  if (pin.value && open.value) void $fetch('/api/family/lock', { method: 'POST' }).catch(() => {})
})
/** A failed change: when the PIN's ten minutes are over, it is asked again. */
function failed(e: unknown) {
  showError(e)
  if ((e as { data?: { statusMessage?: string } })?.data?.statusMessage !== 'pin') return
  formOpen.value = removeOpen.value = pinOpen.value = deleting.value = addingPhone.value = false
  open.value = false
}
const TG_ERRORS = ['cancelled', 'expired', 'failed', 'off', 'taken']
onMounted(() => {
  try {
    open.value = pin.value ? !!family.value?.account.open : Number(sessionStorage.getItem(GATE_KEY) || 0) > Date.now()
  } catch { /* storage blocked */ }
  // Back from linking Telegram.
  const tg = route.query.tg
  if (tg === 'linked') toast.add({ title: t('set.telegramLinkedToast'), color: 'success', icon: 'i-simple-icons-telegram' })
  else if (typeof tg === 'string' && TG_ERRORS.includes(tg)) toast.add({ title: t('err.title'), description: t(`auth.tg.${tg}`), color: 'error', icon: 'i-lucide-circle-alert' })
  if (tg) navigateTo({ query: {} }, { replace: true })
})

// Sent here from the profile to sign out or delete the account: that opens once the gate is passed.
const leaving = ref(false)
const deleting = ref(false)
watch(open, (now) => {
  const what = route.query.do
  if (!now || !what) return
  if (what === 'logout') leaving.value = true
  if (what === 'delete') deleting.value = true
  navigateTo({ query: {} }, { replace: true })
})

// ---------- Children ----------
const owner = computed(() => family.value?.profiles.find(p => p.owner))
const children = computed(() => family.value?.profiles.filter(p => !p.owner) ?? [])
const form = ref({ name: '', avatar: '🐼', grade: 1 })
const editing = ref<number | null>(null)
const formOpen = ref(false)
const problem = ref<string | null>(null)
const busy = ref(false)
function edit(p?: Profile) {
  form.value = p ? { name: p.name, avatar: p.avatar ?? '🦊', grade: shownGrade(p.grade) } : { name: '', avatar: '🐼', grade: 1 }
  editing.value = p?.id ?? null
  problem.value = null
  formOpen.value = true
}
async function save() {
  const body = { ...form.value, name: form.value.name.trim() }
  if (body.name.length < 2) {
    problem.value = t('g.start.nickNeeded')
    return
  }
  busy.value = true
  try {
    if (editing.value) await $fetch(`/api/family/${editing.value}`, { method: 'PATCH', body })
    else await $fetch('/api/family', { method: 'POST', body })
    await Promise.all([refresh(), refreshNuxtData('me')])
    formOpen.value = false
  } catch (e) {
    failed(e)
  } finally {
    busy.value = false
  }
}
const removing = ref<Profile | null>(null)
const removeOpen = ref(false)
function askRemove(p: Profile) {
  removing.value = p
  removeOpen.value = true
}
async function remove() {
  const p = removing.value
  if (!p || !owner.value) return
  busy.value = true
  try {
    await $fetch(`/api/family/${p.id}`, { method: 'DELETE' })
    // The one playing is gone: go on as the account.
    if (me.value?.id === p.id) return switchTo(owner.value.id, '/app/parents')
    await refresh()
    removeOpen.value = false
  } catch (e) {
    failed(e)
  } finally {
    busy.value = false
  }
}

// ---------- The account ----------
const { data: providers } = await useAuthProviders()
const addingPhone = ref(false)
async function phoneAdded() {
  addingPhone.value = false
  await refresh()
  toast.add({ title: t('set.phoneAdded'), color: 'success', icon: 'i-lucide-check' })
}
const linked = computed(() => family.value?.account.telegram ?? null)
const unlinking = ref(false)
async function unlinkTelegram() {
  unlinking.value = true
  try {
    await $fetch('/api/me/telegram', { method: 'DELETE' })
    await refresh()
    toast.add({ title: t('set.telegramUnlinked'), color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    failed(e)
  } finally {
    unlinking.value = false
  }
}

// ---------- The PIN ----------
const pinOpen = ref(false)
const newPin = ref('')
function askPin() {
  newPin.value = ''
  pinOpen.value = true
}
async function savePin(value: string | null) {
  busy.value = true
  try {
    if (value === null) await $fetch('/api/family/pin', { method: 'DELETE' })
    else await $fetch('/api/family/pin', { method: 'PUT', body: { pin: value } })
    await refresh()
    pinOpen.value = false
    toast.add({ title: t(value === null ? 'g.family.pinRemoved' : 'g.family.pinSaved'), color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    failed(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="parents">
    <template #header>
      <StudentNavbar :title="t('g.family.parents')" />
    </template>
    <template #body>
      <div class="mx-auto w-full max-w-xl">
        <UButton
          :label="t('g.tabs.profile')"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          to="/app/profile"
          class="-ms-2 mb-3"
        />

        <ParentGate
          v-if="!open"
          :pin="pin"
          @pass="pass"
        />

        <div
          v-else-if="family"
          class="space-y-8"
        >
          <h1 class="text-2xl font-extrabold text-highlighted">
            {{ t('g.family.parents') }}
          </h1>

          <section class="space-y-3">
            <h2 class="text-lg font-bold text-highlighted">
              {{ t('g.family.title') }}
            </h2>
            <ul
              v-if="children.length"
              class="divide-y divide-default rounded-2xl border-2 border-accented"
            >
              <li
                v-for="p in children"
                :key="p.id"
                class="flex items-center gap-3 py-2 pr-2 pl-4"
                :data-testid="`child-${p.id}`"
              >
                <span class="text-3xl leading-tight">{{ p.avatar ?? '🙂' }}</span>
                <div class="min-w-0 flex-1">
                  <p class="truncate font-bold text-highlighted">
                    {{ p.name }}
                  </p>
                  <p class="text-sm text-muted">
                    {{ p.grade ? `${t('onb.gradeN', { n: p.grade })}, ` : '' }}{{ p.xp }} XP
                  </p>
                </div>
                <UButton
                  icon="i-lucide-pencil"
                  variant="ghost"
                  size="xl"
                  :aria-label="`${t('g.family.edit')} ${p.name}`"
                  @click="edit(p)"
                />
                <UButton
                  icon="i-lucide-trash-2"
                  color="error"
                  variant="ghost"
                  size="xl"
                  :aria-label="`${t('g.family.remove')} ${p.name}`"
                  :data-testid="`remove-${p.id}`"
                  @click="askRemove(p)"
                />
              </li>
            </ul>
            <UButton
              v-if="children.length < CHILDREN_MAX"
              :label="t('g.family.add')"
              icon="i-lucide-plus"
              color="neutral"
              variant="outline"
              size="xl"
              block
              data-testid="add-child"
              @click="edit()"
            />
            <p
              v-else
              class="text-sm text-muted"
            >
              {{ t('g.family.full') }}
            </p>
          </section>

          <section class="space-y-3">
            <h2 class="text-lg font-bold text-highlighted">
              {{ t('g.profile.account') }}
            </h2>
            <div class="divide-y divide-default rounded-2xl border-2 border-accented">
              <div class="flex min-h-14 flex-wrap items-center gap-3 px-4 py-2">
                <UIcon
                  name="i-lucide-phone"
                  class="size-5 text-primary"
                />
                <span class="flex-1 font-bold text-highlighted">{{ t('g.profile.phone') }}</span>
                <span
                  v-if="family.account.phone"
                  class="text-toned tabular"
                >{{ family.account.phone }}</span>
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
                  class="size-5 text-[#229ED9]"
                />
                <span class="flex-1 font-bold text-highlighted">{{ t('g.profile.telegram') }}</span>
                <template v-if="linked !== null">
                  <span class="text-toned">{{ linked ? `@${linked}` : '✓' }}</span>
                  <UButton
                    :label="t('set.telegramUnlink')"
                    color="neutral"
                    variant="outline"
                    :loading="unlinking"
                    :disabled="!family.account.phone"
                    data-testid="telegram-unlink"
                    @click="unlinkTelegram"
                  />
                  <p
                    v-if="!family.account.phone"
                    class="basis-full text-sm text-muted"
                  >
                    {{ t('set.telegramNeedPhone') }}
                  </p>
                </template>
                <TelegramButton
                  v-else
                  link
                  next="/app/parents?tg=linked"
                  :label="t('set.telegramLink')"
                  size="md"
                  :block="false"
                />
              </div>
              <button
                type="button"
                class="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start hover:bg-elevated/60"
                data-testid="pin-row"
                @click="askPin"
              >
                <UIcon
                  name="i-lucide-lock"
                  class="size-5 text-primary"
                />
                <span class="flex-1 font-bold text-highlighted">{{ t('g.family.pinRow') }}</span>
                <span class="text-toned">{{ t(pin ? 'g.family.pinOn' : 'g.family.pinOff') }}</span>
                <UIcon
                  name="i-lucide-chevron-right"
                  class="size-5 text-muted"
                />
              </button>
              <NuxtLink
                to="/privacy"
                class="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-elevated/60"
                data-testid="privacy"
              >
                <UIcon
                  name="i-lucide-file-lock-2"
                  class="size-5 text-primary"
                />
                <span class="flex-1 font-bold text-highlighted">{{ t('priv.title') }}</span>
                <UIcon
                  name="i-lucide-chevron-right"
                  class="size-5 text-muted"
                />
              </NuxtLink>
            </div>
            <UButton
              :label="t('g.profile.logout')"
              icon="i-lucide-log-out"
              color="neutral"
              variant="outline"
              size="xl"
              block
              data-testid="logout"
              @click="leaving = true"
            />
          </section>

          <section
            class="space-y-3"
            data-testid="delete-card"
          >
            <h2 class="text-lg font-bold text-highlighted">
              {{ t('del.title') }}
            </h2>
            <p class="text-toned">
              {{ t('g.profile.deleteHint') }}
            </p>
            <DeleteAccount
              v-model:open="deleting"
              @deleted="navigateTo('/account/delete?done=1')"
              @failed="failed"
            />
          </section>
        </div>
      </div>

      <LogoutSheet v-model:open="leaving" />
      <BottomSheet
        v-model:open="pinOpen"
        :title="t(pin ? 'g.family.pinChange' : 'g.family.pinSet')"
      >
        <p class="text-toned">
          {{ t('g.family.pinWhy') }}
        </p>
        <form
          class="flex flex-col gap-3.5"
          @submit.prevent="newPin.length === 4 && savePin(newPin)"
        >
          <UInput
            :model-value="newPin"
            inputmode="numeric"
            maxlength="4"
            size="xl"
            autocomplete="off"
            class="w-full"
            :ui="{ base: 'text-center text-2xl tracking-[0.5em] placeholder:text-base placeholder:tracking-normal' }"
            :placeholder="t('g.family.pinNew')"
            :aria-label="t('g.family.pinNew')"
            data-testid="new-pin"
            @update:model-value="x => { newPin = String(x).replace(/\D/g, '') }"
          />
          <UButton
            type="submit"
            :label="t('g.family.save')"
            size="xl"
            block
            :loading="busy"
            :disabled="newPin.length !== 4"
            data-testid="save-pin"
          />
        </form>
        <UButton
          v-if="pin"
          :label="t('g.family.pinRemove')"
          color="neutral"
          variant="ghost"
          size="xl"
          block
          :disabled="busy"
          data-testid="remove-pin"
          @click="savePin(null)"
        />
      </BottomSheet>
      <BottomSheet
        v-model:open="formOpen"
        :title="t(editing ? 'g.family.edit' : 'g.family.add')"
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
          :loading="busy"
          data-testid="save-child"
          @click="save"
        />
      </BottomSheet>
      <BottomSheet
        v-model:open="removeOpen"
        :title="t('g.family.remove')"
      >
        <p class="text-toned">
          {{ t('g.family.removeSub', { name: removing?.name ?? '' }) }}
        </p>
        <UButton
          :label="t('g.family.remove')"
          color="error"
          size="xl"
          block
          :loading="busy"
          data-testid="remove-go"
          @click="remove"
        />
        <UButton
          :label="t('g.family.cancel')"
          color="neutral"
          variant="ghost"
          size="xl"
          block
          @click="removeOpen = false"
        />
      </BottomSheet>
    </template>
  </UDashboardPanel>
</template>
