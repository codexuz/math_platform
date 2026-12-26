<script setup lang="ts">
/** Google sign-in on admin → Sign-in: the client from Google Cloud Console, and how to make one. */
const { ok, fail } = useAdminToast()
interface State {
  enabled: boolean
  clientId: string
  secret: { hasKey: boolean, hint: string | null, readable: boolean | null }
  env: { clientId: boolean, clientSecret: boolean }
  redirectUri: string
  active: boolean
  linked: number
}
const { data, refresh } = await useFetch<State>('/api/admin/google')
const form = reactive({ enabled: true, clientId: '', clientSecret: '', clearSecret: false })
function load() {
  if (data.value) Object.assign(form, { enabled: data.value.enabled, clientId: data.value.clientId, clientSecret: '', clearSecret: false })
}
load()

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/google', { method: 'PUT', body: { ...form, clientSecret: form.clientSecret || undefined } })
    ok('Google settings saved')
    await refresh()
    load()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
const copied = ref(false)
async function copy() {
  await navigator.clipboard.writeText(data.value!.redirectUri)
  copied.value = true
  setTimeout(() => { copied.value = false }, 1500)
}
</script>

<template>
  <UCard
    v-if="data"
    :ui="{ body: 'space-y-5' }"
    data-testid="google-settings"
  >
    <template #header>
      <div class="flex items-center gap-2">
        <GoogleMark class="size-5" />
        <span class="font-semibold text-highlighted">Google</span>
        <UBadge
          :label="data.active ? 'On' : 'Off'"
          :color="data.active ? 'success' : 'neutral'"
          variant="soft"
          class="ms-auto"
          data-testid="google-status"
        />
      </div>
    </template>

    <div class="flex flex-wrap items-center gap-4">
      <div class="min-w-0 flex-1">
        <p class="font-medium text-highlighted">
          Sign in with Google
        </p>
        <p class="text-sm text-muted">
          Shows “Continue with Google” on the website and in the Android app once both fields below are filled in. {{ plural(data.linked, 'account') }} linked so far.
        </p>
      </div>
      <USwitch
        v-model="form.enabled"
        label="On"
        data-testid="google-enabled"
      />
    </div>

    <ol class="list-decimal space-y-2 ps-5 text-sm text-muted">
      <li>
        In <ULink
          to="https://console.cloud.google.com/auth/clients"
          target="_blank"
          class="font-medium text-primary hover:underline"
        >Google Cloud Console</ULink>, make a client of the type <span class="font-medium text-default">Web application</span>.
      </li>
      <li>Add the address below to its <span class="font-medium text-default">Authorized redirect URIs</span>.</li>
      <li>Copy its Client ID and Client secret here and save.</li>
      <li>Under Audience, press <span class="font-medium text-default">Publish app</span>. Until then only test users can sign in.</li>
    </ol>
    <div class="flex items-center gap-2 rounded-md bg-elevated px-3 py-2">
      <code class="min-w-0 flex-1 break-all text-xs">{{ data.redirectUri }}</code>
      <UButton
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        size="xs"
        color="neutral"
        variant="ghost"
        aria-label="Copy the redirect address"
        @click="copy"
      />
    </div>

    <UFormField label="Client ID">
      <UInput
        v-model="form.clientId"
        :placeholder="data.env.clientId ? 'From GOOGLE_CLIENT_ID' : '1234567890-abc.apps.googleusercontent.com'"
        class="w-full"
        data-testid="google-client-id"
      />
    </UFormField>
    <UFormField
      label="Client secret"
      help="Stored encrypted; it is never sent back to the browser."
    >
      <div class="flex gap-2">
        <UInput
          v-model="form.clientSecret"
          type="password"
          autocomplete="off"
          :placeholder="data.secret.hasKey ? `Saved ${data.secret.hint} · type to replace` : data.env.clientSecret ? 'From GOOGLE_CLIENT_SECRET' : 'Paste the secret'"
          class="flex-1"
          data-testid="google-client-secret"
        />
        <UButton
          v-if="data.secret.hasKey"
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
        v-else-if="data.secret.readable === false"
        class="mt-1 text-xs text-error"
      >
        The saved secret can no longer be read (the server secret changed). Enter it again.
      </p>
    </UFormField>
    <div class="flex justify-end">
      <UButton
        label="Save Google"
        :loading="saving"
        data-testid="google-save"
        @click="save"
      />
    </div>
  </UCard>
</template>
