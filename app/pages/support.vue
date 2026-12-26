<script setup lang="ts">
/** Help and how to reach us: the support address given to the App Store and Google Play. */
import { SUPPORT } from '~/content/support'

definePageMeta({ layout: 'default' })
const { t, locale } = useI18n()
const { user } = useUserSession()
const { operatorName, contactEmail } = useRuntimeConfig().public
const help = computed(() => SUPPORT[locale.value as 'uz' | 'ru' | 'en'] ?? SUPPORT.uz)
useSeoMeta({ title: () => t('sup.title'), description: () => help.value.intro })
</script>

<template>
  <UContainer class="py-10 lg:py-16">
    <article class="mx-auto max-w-[68ch] space-y-10">
      <header class="space-y-3">
        <h1 class="text-3xl font-bold text-balance text-highlighted sm:text-4xl">
          {{ t('sup.title') }}
        </h1>
        <p class="text-lg text-toned">
          {{ help.intro }}
        </p>
        <UAlert
          v-if="user?.role === 'admin' && !contactEmail"
          color="warning"
          variant="soft"
          icon="i-lucide-triangle-alert"
          title="Only admins see this"
          description="The App Store expects a contact on this page. Set NUXT_PUBLIC_OPERATOR_NAME and NUXT_PUBLIC_CONTACT_EMAIL."
        />
      </header>
      <section
        v-for="s in help.topics"
        :id="s.id"
        :key="s.id"
        class="scroll-mt-24 space-y-3"
      >
        <h2 class="text-xl font-bold text-highlighted">
          {{ s.title }}
        </h2>
        <p
          v-for="i in s.items"
          :key="i"
          class="text-toned"
        >
          {{ i }}
        </p>
        <UButton
          v-if="s.id === 'delete'"
          :label="t('del.pageTitle')"
          to="/account/delete"
          color="neutral"
          variant="outline"
          icon="i-lucide-trash-2"
        />
      </section>
      <section
        v-if="contactEmail"
        id="contact"
        class="scroll-mt-24 space-y-3"
      >
        <h2 class="text-xl font-bold text-highlighted">
          {{ t('priv.contact') }}
        </h2>
        <p class="text-toned">
          {{ t('sup.write') }}
        </p>
        <p class="text-toned">
          {{ operatorName }}<br v-if="operatorName"><a
            :href="`mailto:${contactEmail}`"
            class="font-medium text-primary underline underline-offset-2"
          >{{ contactEmail }}</a>
        </p>
      </section>
    </article>
  </UContainer>
</template>
