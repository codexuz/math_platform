<script setup lang="ts">
/**
 * The public "delete your account" page, the address given to Google Play and the App Store: it
 * says what is deleted and how, and deletes the account once the owner has signed in.
 */
definePageMeta({ layout: 'auth' })
const { t } = useI18n()
const { loggedIn, user } = useUserSession()
useSeoMeta({ title: () => t('del.pageTitle'), description: () => t('del.pageDesc') })
const done = ref(useRoute().query.done === '1')
// The account's PIN, when it has one, is asked before anything can be deleted.
const { data: family, refresh } = await useFamily({ immediate: loggedIn.value && !done.value })
const showError = useApiError()
const passed = ref(false)
const asks = computed(() => !!family.value?.account.pin && !family.value.account.open && !passed.value)
async function failed(e: unknown) {
  showError(e)
  passed.value = false
  await refresh()
}
</script>

<template>
  <div class="w-full max-w-lg">
    <h1 class="text-3xl font-semibold tracking-tight text-highlighted">
      {{ t('del.pageTitle') }}
    </h1>
    <p class="mt-2 text-muted">
      {{ t('del.pageDesc') }}
    </p>

    <UAlert
      v-if="done"
      :title="t('del.done')"
      color="success"
      variant="soft"
      icon="i-lucide-check"
      class="mt-8"
      data-testid="delete-done"
    />
    <template v-else>
      <h2 class="mt-8 font-semibold text-highlighted">
        {{ t('del.howTitle') }}
      </h2>
      <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm text-toned">
        <li>{{ t('del.how1') }}</li>
        <li>{{ t('del.how2') }}</li>
        <li>{{ t('del.how3') }}</li>
      </ol>
      <h2 class="mt-6 font-semibold text-highlighted">
        {{ t('del.whatTitle') }}
      </h2>
      <ul class="mt-3 space-y-2 text-sm text-toned">
        <li
          v-for="k in ['progress', 'rewards', 'tutor', 'signins']"
          :key="k"
        >
          • {{ t(`del.what.${k}`) }}
        </li>
        <li>• {{ t('del.kept') }}</li>
      </ul>

      <div class="mt-8 rounded-xl border border-default p-4">
        <template v-if="loggedIn">
          <p class="mb-3 text-sm text-toned">
            {{ t('del.signedInAs', { name: user?.name }) }}
          </p>
          <ParentGate
            v-if="asks"
            pin
            @pass="passed = true"
          />
          <DeleteAccount
            v-else
            @deleted="done = true"
            @failed="failed"
          />
        </template>
        <UButton
          v-else
          :label="t('del.signInFirst')"
          to="/login?next=/account/delete"
          icon="i-lucide-log-in"
          data-testid="delete-sign-in"
        />
      </div>
    </template>
    <p class="mt-6 text-sm text-muted">
      <NuxtLink
        to="/privacy"
        class="underline underline-offset-2 hover:text-highlighted"
        data-testid="privacy"
      >{{ t('priv.title') }}</NuxtLink>
    </p>
  </div>
</template>
