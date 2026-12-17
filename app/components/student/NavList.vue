<script setup lang="ts">
const emit = defineEmits<{ navigate: [] }>()
const props = withDefaults(defineProps<{ dark?: boolean }>(), { dark: true })
const { t } = useI18n()
const nav = useStudentNav()
const route = useRoute()
const active = (to: string) => to === '/app' ? route.path === '/app' : route.path.startsWith(to)
</script>

<template>
  <nav
    class="space-y-5"
    aria-label="App"
  >
    <div
      v-for="(g, i) in nav"
      :key="i"
    >
      <p
        v-if="g.title"
        class="mb-1.5 px-3 text-[0.7rem] font-extrabold uppercase tracking-wider"
        :class="props.dark ? 'text-white/60' : 'text-slate-400'"
      >
        {{ g.title }}
      </p>
      <ul class="space-y-0.5">
        <li
          v-for="it in g.items"
          :key="it.to"
        >
          <NuxtLink
            :to="it.to"
            class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.95rem] font-bold transition-colors"
            :class="active(it.to)
              ? (props.dark ? 'bg-white text-dodger-700 shadow-sm' : 'bg-dodger-50 text-dodger-700')
              : (props.dark ? 'text-white/90 hover:bg-white/10' : 'text-ink hover:bg-slate-50')"
            @click="emit('navigate')"
          >
            <UIcon
              :name="it.icon"
              class="size-5 shrink-0"
            />
            <span class="flex-1 truncate">{{ it.label }}</span>
            <span
              v-if="'soon' in it && it.soon"
              class="rounded-full px-1.5 py-0.5 text-[0.65rem] font-extrabold"
              :class="props.dark ? 'bg-sun-400 text-ink' : 'bg-dodger-100 text-dodger-700'"
            >{{ t('feat.soon') }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
