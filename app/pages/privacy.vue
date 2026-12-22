<script setup lang="ts">
/** The public privacy policy, the address given to Google Play and the App Store. */
import { PRIVACY, PRIVACY_UPDATED } from '~/content/privacy'

definePageMeta({ layout: 'default' })
const { t, locale } = useI18n()
const { user } = useUserSession()
const { operatorName, contactEmail } = useRuntimeConfig().public
const policy = computed(() => PRIVACY[locale.value as 'uz' | 'ru' | 'en'] ?? PRIVACY.uz)
useSeoMeta({ title: () => t('priv.title'), description: () => policy.value.intro })
/** Day.month.year, the same on the server and in every browser. */
const updated = PRIVACY_UPDATED.split('-').reverse().join('.')
const contents = computed(() => [...policy.value.sections.map(s => ({ id: s.id, title: s.title })), ...(operatorName || contactEmail ? [{ id: 'contact', title: t('priv.contact') }] : [])])
</script>

<template>
  <UContainer class="py-10 lg:py-16">
    <div class="mx-auto grid max-w-5xl gap-x-14 gap-y-8 lg:grid-cols-[1fr_15rem]">
      <article class="max-w-[68ch] space-y-10">
        <header class="space-y-3">
          <h1 class="text-3xl font-bold text-balance text-highlighted sm:text-4xl">
            {{ t('priv.title') }}
          </h1>
          <p class="text-sm text-muted">
            {{ t('priv.updated', { date: updated }) }}
          </p>
          <p class="text-lg text-toned">
            {{ policy.intro }}
          </p>
          <UAlert
            v-if="user?.role === 'admin' && !contactEmail"
            color="warning"
            variant="soft"
            icon="i-lucide-triangle-alert"
            title="Only admins see this"
            description="App stores expect a contact on this page. Set NUXT_PUBLIC_OPERATOR_NAME and NUXT_PUBLIC_CONTACT_EMAIL."
          />
        </header>
        <section
          v-for="s in policy.sections"
          :id="s.id"
          :key="s.id"
          class="scroll-mt-24 space-y-3"
        >
          <h2 class="text-xl font-bold text-highlighted">
            {{ s.title }}
          </h2>
          <p
            v-if="s.text"
            class="text-toned"
          >
            {{ s.text }}
          </p>
          <ul
            v-if="s.items"
            class="list-disc space-y-2 ps-5 text-toned marker:text-primary"
          >
            <li
              v-for="i in s.items"
              :key="i"
            >
              {{ i }}
            </li>
          </ul>
          <UButton
            v-if="s.id === 'keep'"
            :label="t('del.pageTitle')"
            to="/account/delete"
            color="neutral"
            variant="outline"
            icon="i-lucide-trash-2"
          />
        </section>
        <section
          v-if="operatorName || contactEmail"
          id="contact"
          class="scroll-mt-24 space-y-3"
        >
          <h2 class="text-xl font-bold text-highlighted">
            {{ t('priv.contact') }}
          </h2>
          <p
            v-if="contactEmail"
            class="text-toned"
          >
            {{ t('priv.write') }}
          </p>
          <p class="text-toned">
            {{ operatorName }}<br v-if="operatorName && contactEmail"><a
              v-if="contactEmail"
              :href="`mailto:${contactEmail}`"
              class="font-medium text-primary underline underline-offset-2"
            >{{ contactEmail }}</a>
          </p>
        </section>
      </article>
      <nav
        class="max-lg:hidden"
        :aria-label="t('priv.contents')"
      >
        <ul class="sticky top-24 space-y-2.5 text-sm">
          <li
            v-for="s in contents"
            :key="s.id"
          >
            <a
              :href="`#${s.id}`"
              class="text-muted hover:text-primary"
            >{{ s.title }}</a>
          </li>
        </ul>
      </nav>
    </div>
  </UContainer>
</template>
