<script setup lang="ts">
/** Nickname, animal and grade: the same fields for the first profile, a new child and changes. */
const v = defineModel<{ name: string, avatar: string, grade: number }>({ required: true })
defineEmits<{ enter: [] }>()
const { t } = useI18n()
const id = useId()
const pick = 'tile grid place-items-center focus-visible:outline-2 focus-visible:outline-primary'
</script>

<template>
  <div class="space-y-5">
    <div class="space-y-2">
      <p
        :id="`${id}-a`"
        class="font-bold text-highlighted"
      >
        {{ t('g.family.animal') }}
      </p>
      <div
        class="flex flex-wrap gap-2"
        role="radiogroup"
        :aria-labelledby="`${id}-a`"
      >
        <button
          v-for="a in AVATARS"
          :key="a"
          type="button"
          role="radio"
          :aria-checked="v.avatar === a"
          class="size-14 text-3xl leading-none"
          :class="[pick, v.avatar === a ? 'tile-on' : '']"
          :data-testid="`avatar-${a}`"
          @click="v = { ...v, avatar: a }"
        >
          {{ a }}
        </button>
      </div>
    </div>
    <UFormField
      :label="t('g.family.nick')"
      :help="t('g.family.nickHint')"
      :ui="{ label: 'font-bold text-base text-highlighted', help: 'text-sm' }"
    >
      <UInput
        :model-value="v.name"
        :placeholder="t('g.family.nickPh')"
        maxlength="20"
        size="xl"
        autocomplete="off"
        class="w-full"
        data-testid="nick"
        @update:model-value="x => { v = { ...v, name: String(x) } }"
        @keydown.enter.prevent="$emit('enter')"
      />
    </UFormField>
    <div class="space-y-2">
      <p
        :id="`${id}-g`"
        class="font-bold text-highlighted"
      >
        {{ t('g.family.grade') }}
      </p>
      <div
        class="flex flex-wrap gap-2"
        role="radiogroup"
        :aria-labelledby="`${id}-g`"
      >
        <button
          v-for="g in GRADES"
          :key="g"
          type="button"
          role="radio"
          :aria-checked="v.grade === g"
          :aria-label="t('onb.gradeN', { n: g })"
          class="size-12 text-lg font-bold"
          :class="[pick, v.grade === g ? 'tile-on text-primary' : 'text-highlighted']"
          :data-testid="`grade-${g}`"
          @click="v = { ...v, grade: g }"
        >
          {{ g }}
        </button>
      </div>
    </div>
  </div>
</template>
