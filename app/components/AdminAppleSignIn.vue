<script setup lang="ts">
/** Sign in with Apple on admin → Sign-in: it works by itself; the key is for account deletion. */
const { ok, fail } = useAdminToast()
interface State {
  teamId: string
  keyId: string
  key: { saved: boolean, readable: boolean | null }
  env: { teamId: boolean, keyId: boolean, privateKey: boolean }
  appId: string
  ready: boolean
  linked: number
}
const { data, refresh } = await useFetch<State>('/api/admin/apple')
const form = reactive({ teamId: '', keyId: '', privateKey: '', clearKey: false })
function load() {
  if (data.value) Object.assign(form, { teamId: data.value.teamId, keyId: data.value.keyId, privateKey: '', clearKey: false })
}
load()

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/apple', { method: 'PUT', body: { ...form, privateKey: form.privateKey || undefined } })
    ok('Apple settings saved')
    await refresh()
    load()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UCard
    v-if="data"
    :ui="{ body: 'space-y-5' }"
    data-testid="apple-settings"
  >
    <template #header>
      <div class="flex items-center gap-2">
        <UIcon
          name="i-simple-icons-apple"
          class="size-5 text-highlighted"
        />
        <span class="font-semibold text-highlighted">Apple</span>
        <UBadge
          :label="data.ready ? 'Key added' : 'Key missing'"
          :color="data.ready ? 'success' : 'warning'"
          variant="soft"
          class="ms-auto"
          data-testid="apple-status"
        />
      </div>
    </template>

    <p class="text-sm text-muted">
      The only way to sign in on an iPhone; the website and Android do not show it. It works without the key below. {{ plural(data.linked, 'account') }} linked so far.
    </p>
    <p class="text-sm text-muted">
      Apple expects an app to end its access to the Apple account when a student deletes their account. That needs a key:
    </p>
    <ol class="list-decimal space-y-2 ps-5 text-sm text-muted">
      <li>
        On <ULink
          to="https://developer.apple.com/account/resources/authkeys/list"
          target="_blank"
          class="font-medium text-primary hover:underline"
        >Apple's developer site</ULink>, add a key with <span class="font-medium text-default">Sign in with Apple</span> for the app <code class="text-xs">{{ data.appId }}</code>.
      </li>
      <li>Copy the Key ID and download the .p8 file. Apple lets you download it only once.</li>
      <li>The Team ID is under Membership details.</li>
    </ol>

    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField label="Team ID">
        <UInput
          v-model="form.teamId"
          :placeholder="data.env.teamId ? 'From APPLE_TEAM_ID' : 'ABCDE12345'"
          class="w-full"
          data-testid="apple-team"
        />
      </UFormField>
      <UFormField label="Key ID">
        <UInput
          v-model="form.keyId"
          :placeholder="data.env.keyId ? 'From APPLE_KEY_ID' : 'ABCDE12345'"
          class="w-full"
          data-testid="apple-key-id"
        />
      </UFormField>
    </div>
    <UFormField
      label="Key"
      help="Stored encrypted; it is never sent back to the browser."
    >
      <div class="flex gap-2">
        <UTextarea
          v-model="form.privateKey"
          :rows="3"
          autocomplete="off"
          spellcheck="false"
          :placeholder="data.key.saved ? 'Saved · paste to replace' : data.env.privateKey ? 'From APPLE_PRIVATE_KEY' : 'The text of the .p8 file, from -----BEGIN PRIVATE KEY-----'"
          class="flex-1"
          data-testid="apple-key"
        />
        <UButton
          v-if="data.key.saved"
          :icon="form.clearKey ? 'i-lucide-undo-2' : 'i-lucide-trash-2'"
          color="neutral"
          variant="ghost"
          class="self-start"
          :aria-label="form.clearKey ? 'Keep the saved key' : 'Remove the saved key'"
          @click="form.clearKey = !form.clearKey"
        />
      </div>
      <p
        v-if="form.clearKey"
        class="mt-1 text-xs text-warning"
      >
        The saved key will be removed when you save.
      </p>
      <p
        v-else-if="data.key.readable === false"
        class="mt-1 text-xs text-error"
      >
        The saved key can no longer be read (the server secret changed). Paste it again.
      </p>
    </UFormField>
    <div class="flex justify-end">
      <UButton
        label="Save Apple"
        :loading="saving"
        data-testid="apple-save"
        @click="save"
      />
    </div>
  </UCard>
</template>
