<script setup lang="ts">
/** An emoji: one of a few at hand, or any typed or pasted one. */
const model = defineModel<string>({ required: true })
const HAND = ['📘', '👋', '🐾', '🍎', '👨‍👩‍👧', '🏫', '🏠', '🚌', '🌳', '⚽', '👕', '🎨', '⏰', '☀️', '🎵', '🔢', '➕', '➖', '✖️', '➗', '🍕', '📏', '📐', '🧩', '💡', '🚀', '⭐', '🏆', '🧠', '🌍']
const open = ref(false)
</script>

<template>
  <UPopover v-model:open="open">
    <UButton
      color="neutral"
      variant="outline"
      class="size-10 justify-center p-0 text-2xl leading-none"
      :aria-label="model ? `Picture ${model}, change` : 'Choose a picture'"
      data-testid="emoji"
    >
      <FlagIcon
        v-if="flagOf(model)"
        :country="flagOf(model)!"
        size="lg"
      />
      <template v-else>
        {{ model || '＋' }}
      </template>
    </UButton>
    <template #content>
      <div class="w-72 space-y-2 p-3">
        <div class="grid grid-cols-6 gap-1">
          <button
            v-for="e in HAND"
            :key="e"
            type="button"
            class="grid size-10 place-items-center rounded-lg text-xl hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
            @click="model = e; open = false"
          >
            {{ e }}
          </button>
        </div>
        <UInput
          v-model="model"
          placeholder="Or paste any emoji"
          :maxlength="16"
          class="w-full"
          data-testid="emoji-text"
        />
      </div>
    </template>
  </UPopover>
</template>
