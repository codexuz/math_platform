<script setup lang="ts">
/** Spend coins: a streak freeze or 15 minutes of double XP. */
definePageMeta({ layout: 'student', middleware: 'auth' })
const { t } = useI18n()
useSeoMeta({ title: () => t('nav2.shop'), robots: 'noindex' })
const { data: game } = useGame()
const toast = useToast()
const showError = useApiError()
const sfx = useSfx()
const boostLeft = useBoostLeft()
const buying = ref<ShopItem | null>(null)

const items = computed(() => [
  { key: 'freeze' as const, img: '/img/game/freeze.webp', title: t('shop.freeze'), text: t('shop.freezeText'), cost: SHOP.freeze.cost, note: t('shop.owned', { n: game.value?.freezes ?? 0, max: SHOP.freeze.max }), disabled: (game.value?.freezes ?? 0) >= SHOP.freeze.max },
  { key: 'boost' as const, img: '/img/game/mascot-fire.webp', title: t('shop.boost'), text: t('shop.boostText', { m: SHOP.boost.minutes }), cost: SHOP.boost.cost, note: boostLeft.value ? t('shop.boostOn', { m: boostLeft.value }) : '', disabled: false }
])
async function buy(item: ShopItem) {
  buying.value = item
  try {
    await $fetch('/api/shop/buy', { method: 'POST', body: { item } })
    sfx.play('coin')
    toast.add({ title: t('shop.bought'), icon: 'i-lucide-check', color: 'success' })
    await refreshGame()
  } catch (e) {
    showError(e)
  } finally {
    buying.value = null
  }
}
</script>

<template>
  <UDashboardPanel id="shop">
    <template #header>
      <StudentNavbar :title="t('nav2.shop')" />
    </template>
    <template #body>
      <div
        v-if="game"
        class="mx-auto w-full max-w-3xl"
      >
        <div class="space-y-6">
          <UCard :ui="{ root: 'bg-primary ring-0 game:ring-0 text-inverted', body: 'flex items-center gap-4 p-5 sm:p-6' }">
            <div class="flex-1 space-y-1">
              <h2 class="text-2xl">
                {{ t('shop.title') }}
              </h2>
              <p class="font-semibold opacity-85">
                {{ t('shop.sub') }}
              </p>
            </div>
            <div class="flex items-center gap-2 text-3xl font-black tabular">
              <img
                src="/img/game/coin.webp"
                alt=""
                class="size-12"
              >{{ game.coins }}
            </div>
          </UCard>

          <UCard
            v-for="it in items"
            :key="it.key"
            :ui="{ body: 'flex flex-col gap-4 sm:flex-row sm:items-center' }"
          >
            <img
              :src="it.img"
              alt=""
              class="size-24 shrink-0 self-center"
            >
            <div class="flex-1 space-y-1">
              <h3 class="text-xl text-highlighted">
                {{ it.title }}
              </h3>
              <p class="text-muted">
                {{ it.text }}
              </p>
              <UBadge
                v-if="it.note"
                :label="it.note"
                color="info"
                variant="soft"
              />
            </div>
            <UButton
              :label="it.disabled ? t('shop.full') : String(it.cost)"
              size="lg"
              :color="game.coins >= it.cost && !it.disabled ? 'primary' : 'neutral'"
              :variant="game.coins >= it.cost && !it.disabled ? 'solid' : 'outline'"
              :disabled="it.disabled || game.coins < it.cost"
              :loading="buying === it.key"
              class="justify-center sm:w-36"
              :data-testid="`buy-${it.key}`"
              @click="buy(it.key)"
            >
              <template
                v-if="!it.disabled"
                #leading
              >
                <img
                  src="/img/game/coin.webp"
                  alt=""
                  class="size-5"
                >
              </template>
            </UButton>
          </UCard>

          <UAlert
            icon="i-lucide-info"
            color="neutral"
            variant="subtle"
            :title="t('shop.earn')"
            :description="t('shop.earnText')"
          />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
