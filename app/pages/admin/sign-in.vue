<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Sign-in · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

interface State {
  enabled: boolean
  clientId: string
  secret: { hasKey: boolean, hint: string | null, readable: boolean | null }
  requestPhone: boolean
  env: { clientId: boolean, clientSecret: boolean }
  redirectUri: string
  origin: string
  active: boolean
  redirectActive: boolean
  linked: number
}
const { data, refresh } = await useFetch<State>('/api/admin/telegram')

const form = reactive({ enabled: false, clientId: '', clientSecret: '', clearSecret: false, requestPhone: true })
function load() {
  if (!data.value) return
  Object.assign(form, {
    enabled: data.value.enabled,
    clientId: data.value.clientId,
    clientSecret: '',
    clearSecret: false,
    requestPhone: data.value.requestPhone
  })
}
/** Where the widget is shown: Telegram checks the page against Allowed URLs. */
const allowed = computed(() => (data.value ? [data.value.origin, ...['/login', '/onboarding', '/app/settings'].map(p => data.value!.origin + p), data.value.redirectUri] : []))
load()

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/telegram', { method: 'PUT', body: { ...form, clientSecret: form.clientSecret || undefined } })
    ok('Sign-in settings saved')
    await refresh()
    load()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}

const copied = ref('')
async function copy(text: string) {
  await navigator.clipboard.writeText(text)
  copied.value = text
  setTimeout(() => { if (copied.value === text) copied.value = '' }, 1500)
}
</script>

<template>
  <UDashboardPanel id="admin-sign-in">
    <template #header>
      <AdminNavbar title="Sign-in">
        <template #right>
          <UButton
            label="Save"
            :loading="saving"
            data-testid="tg-save"
            @click="save"
          />
        </template>
      </AdminNavbar>
    </template>

    <template #body>
      <div class="grid shrink-0 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <UCard :ui="{ body: 'space-y-5' }">
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon
                name="i-simple-icons-telegram"
                class="size-5 text-[#229ED9]"
              />
              <span class="font-semibold text-highlighted">Telegram Login</span>
              <UBadge
                :label="data?.active ? 'On' : 'Off'"
                :color="data?.active ? 'success' : 'neutral'"
                variant="soft"
                class="ms-auto"
                data-testid="tg-status"
              />
            </div>
          </template>

          <div class="flex flex-wrap items-center gap-4">
            <div class="min-w-0 flex-1">
              <p class="font-medium text-highlighted">
                Sign in with Telegram
              </p>
              <p class="text-sm text-muted">
                Shows Telegram's login button (the widget from oauth.telegram.org) on the sign-in and sign-up pages. Students can also link Telegram in their settings.
              </p>
            </div>
            <USwitch
              v-model="form.enabled"
              label="On"
              data-testid="tg-enabled"
            />
          </div>

          <UFormField
            label="Client ID"
            help="The bot's id, shown in @BotFather → your bot → Login Widget."
          >
            <UInput
              v-model="form.clientId"
              inputmode="numeric"
              :placeholder="data?.env.clientId ? 'From TELEGRAM_CLIENT_ID' : '123456789'"
              class="w-full"
              data-testid="tg-client-id"
            />
          </UFormField>

          <UFormField
            label="Client Secret"
            help="Optional: the login widget needs only the Client ID. With the secret, a plain redirect to Telegram is used where the widget cannot load. Stored encrypted; it is never sent back to the browser."
          >
            <div class="flex gap-2">
              <UInput
                v-model="form.clientSecret"
                type="password"
                autocomplete="off"
                :placeholder="data?.secret.hasKey ? `Saved ${data.secret.hint} · type to replace` : data?.env.clientSecret ? 'From TELEGRAM_CLIENT_SECRET' : 'Paste the secret'"
                class="flex-1"
                data-testid="tg-client-secret"
              />
              <UButton
                v-if="data?.secret.hasKey"
                :icon="form.clearSecret ? 'i-lucide-undo-2' : 'i-lucide-trash-2'"
                color="neutral"
                variant="ghost"
                :aria-label="form.clearSecret ? 'Keep the saved secret' : 'Remove the saved secret'"
                @click="form.clearSecret = !form.clearSecret"
              />
            </div>
            <p
              v-if="form.clearSecret"
              class="mt-1 text-xs text-warning"
            >
              The saved secret will be removed when you save.
            </p>
            <p
              v-else-if="data?.secret.readable === false"
              class="mt-1 text-xs text-error"
            >
              The saved secret can no longer be read (the server secret changed). Enter it again.
            </p>
          </UFormField>

          <div class="flex flex-wrap items-center gap-4 border-t border-default pt-4">
            <div class="min-w-0 flex-1">
              <p class="font-medium text-highlighted">
                Ask for the phone number
              </p>
              <p class="text-sm text-muted">
                Telegram asks the student to share it. A number from Uzbekistan that already has an account opens that account; a new account keeps the number.
              </p>
            </div>
            <USwitch
              v-model="form.requestPhone"
              label="Ask"
              data-testid="tg-phone"
            />
          </div>
        </UCard>

        <div class="space-y-4">
          <UCard :ui="{ body: 'space-y-3' }">
            <p class="font-semibold text-highlighted">
              Set up in @BotFather
            </p>
            <ol class="list-decimal space-y-2 ps-5 text-sm text-muted">
              <li>Open @BotFather's mini app, choose the bot students should see (its name and picture appear when they sign in), then <span class="font-medium text-default">Login Widget</span>.</li>
              <li>Add the addresses below to <span class="font-medium text-default">Allowed URLs</span>: the site, the pages that show the button, and the redirect address.</li>
              <li>Copy the Client ID here (or set TELEGRAM_CLIENT_ID) and save; the Client Secret is optional. Sign-in is on once the Client ID is set.</li>
            </ol>
            <div
              v-for="u in allowed"
              :key="u"
              class="flex items-center gap-2 rounded-md bg-elevated px-3 py-2"
            >
              <code
                class="min-w-0 flex-1 break-all text-xs"
                :title="u"
              >{{ u }}</code>
              <UButton
                :icon="copied === u ? 'i-lucide-check' : 'i-lucide-copy'"
                size="xs"
                color="neutral"
                variant="ghost"
                :aria-label="`Copy ${u}`"
                @click="copy(u!)"
              />
            </div>
            <p class="text-xs text-muted">
              The addresses come from NUXT_PUBLIC_SITE_URL. Telegram only sends students back to addresses on this list.
            </p>
          </UCard>
          <UCard>
            <p class="text-sm text-muted">
              Accounts linked to Telegram
            </p>
            <p
              class="text-2xl font-semibold text-highlighted tabular"
              data-testid="tg-linked"
            >
              {{ data?.linked ?? 0 }}
            </p>
          </UCard>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
