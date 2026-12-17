<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui'

definePageMeta({ layout: 'student', middleware: 'auth' })
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('app.mistakes'), robots: 'noindex' })

interface Mistake { question: PublicQuestion, topic: string, wrong: number, lastWrongAt: string, answer: string, solution: string }
const page = ref(1)
const { data } = await useFetch<{ total: number, page: number, pageSize: number, items: Mistake[] }>('/api/mistakes', { query: { lang: locale, page } })
const { start, busy } = useStart()
const items = computed<(AccordionItem & { m: Mistake })[]>(() => (data.value?.items ?? []).map(m => ({ label: m.topic, value: String(m.question.id), m })))
</script>

<template>
  <UDashboardPanel id="mistakes">
    <template #header>
      <StudentNavbar :title="t('app.mistakes')" />
    </template>

    <template #body>
      <div class="mx-auto w-full max-w-4xl space-y-4">
        <UPageCard
          :title="t('mis.title', { n: data?.total ?? 0 })"
          :description="t('mis.desc')"
          icon="i-lucide-rotate-ccw"
          variant="subtle"
          orientation="horizontal"
        >
          <div class="flex sm:justify-end">
            <UButton
              :label="t('mis.drill')"
              icon="i-lucide-play"
              size="lg"
              :disabled="!data?.total"
              :loading="busy === 'mistakes'"
              data-testid="drill"
              @click="start({ mode: 'mistakes' })"
            />
          </div>
        </UPageCard>

        <UEmpty
          v-if="data && !data.total"
          :avatar="{ src: '/img/mascot-cheer.webp', size: '3xl' }"
          :title="t('mis.none')"
          :description="t('mis.noneDesc')"
          :actions="[{ label: t('app.topics'), to: '/app/topics', trailingIcon: 'i-lucide-arrow-right' }]"
        />

        <UCard
          v-else
          :ui="{ body: 'p-0 sm:p-0' }"
        >
          <UAccordion
            :items="items"
            type="multiple"
            :ui="{ item: 'px-4 sm:px-6' }"
          >
            <template #default="{ item }">
              <div class="flex min-w-0 flex-1 flex-col items-start gap-1 text-start">
                <MathText
                  :text="item.m.question.stem"
                  class="line-clamp-1 text-sm text-highlighted"
                />
                <div class="flex flex-wrap gap-1.5">
                  <UBadge
                    :label="item.m.topic"
                    color="neutral"
                    variant="subtle"
                    size="sm"
                  />
                  <UBadge
                    :label="t('mis.wrongN', { n: item.m.wrong })"
                    color="error"
                    variant="soft"
                    size="sm"
                  />
                  <UBadge
                    :label="shortDate(item.m.lastWrongAt, locale)"
                    color="neutral"
                    variant="outline"
                    size="sm"
                  />
                </div>
              </div>
            </template>
            <template #body="{ item }">
              <div class="space-y-3 pb-2">
                <QuestionView
                  :question="item.m.question"
                  disabled
                />
                <UAlert
                  :title="t('res.right')"
                  color="success"
                  variant="subtle"
                >
                  <template #description>
                    <MathText
                      :text="item.m.answer"
                      inline
                    />
                  </template>
                </UAlert>
                <UCard
                  v-if="item.m.solution"
                  variant="soft"
                >
                  <span class="text-sm font-semibold text-highlighted">{{ t('prac.solution') }}</span>
                  <MathText
                    :text="item.m.solution"
                    class="pt-1 text-sm"
                  />
                </UCard>
              </div>
            </template>
          </UAccordion>
        </UCard>

        <div
          v-if="(data?.total ?? 0) > (data?.pageSize ?? 20)"
          class="flex justify-center"
        >
          <UPagination
            v-model:page="page"
            :total="data?.total ?? 0"
            :items-per-page="data?.pageSize ?? 20"
          />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
