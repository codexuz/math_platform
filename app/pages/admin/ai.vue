<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'AI · Admin', robots: 'noindex' })
const { ok, fail } = useAdminToast()

type Provider = 'openai' | 'gemini'
interface KeyState { hasKey: boolean, hint: string | null, readable: boolean | null }
interface Usage { feature: string, provider: Provider | SpeechService, calls: number, failed: number, input: number, output: number, avgMs: number }
interface Recent { id: number, provider: Provider | SpeechService, model: string, feature: string, inputTokens: number, outputTokens: number, ms: number, ok: boolean, error: string | null, createdAt: string }
interface State {
  provider: Provider | null
  openai: KeyState & { baseUrl: string, model: string }
  gemini: KeyState & { model: string }
  explain: { enabled: boolean, dailyLimit: number }
  tutor: { enabled: boolean, dailyLimit: number }
  usage: Usage[]
  recent: Recent[]
}
const { data, refresh } = await useFetch<State>('/api/admin/ai')

const form = reactive({
  provider: 'off' as Provider | 'off',
  openai: { apiKey: '', clearKey: false, baseUrl: '', model: '' },
  gemini: { apiKey: '', clearKey: false, model: '' },
  explain: { enabled: false, dailyLimit: 5 },
  tutor: { enabled: false, dailyLimit: 30 }
})
function load() {
  if (!data.value) return
  form.provider = data.value.provider ?? 'off'
  Object.assign(form.openai, { apiKey: '', clearKey: false, baseUrl: data.value.openai.baseUrl, model: data.value.openai.model })
  Object.assign(form.gemini, { apiKey: '', clearKey: false, model: data.value.gemini.model })
  Object.assign(form.explain, data.value.explain)
  Object.assign(form.tutor, data.value.tutor)
}
load()

const PROVIDERS: { id: Provider, name: string, icon: string, keyHelp: string }[] = [
  { id: 'openai', name: 'OpenAI', icon: 'i-simple-icons-openai', keyHelp: 'From platform.openai.com → API keys. With a base URL, the key of that service.' },
  { id: 'gemini', name: 'Google Gemini', icon: 'i-simple-icons-googlegemini', keyHelp: 'From aistudio.google.com → Get API key.' }
]
const providerItems = [{ label: 'Off', value: 'off', description: 'No AI features' }, { label: 'OpenAI', value: 'openai' }, { label: 'Google Gemini', value: 'gemini' }]

const models = reactive<Record<Provider, string[]>>({ openai: [], gemini: [] })
const loadingModels = ref<Provider | null>(null)
async function loadModels(p: Provider) {
  loadingModels.value = p
  try {
    const f = form[p]
    const r = await $fetch<{ models: string[] }>('/api/admin/ai/models', { method: 'POST', body: { provider: p, apiKey: f.apiKey || undefined, baseUrl: p === 'openai' ? form.openai.baseUrl || undefined : undefined } })
    models[p] = r.models
    if (!r.models.length) fail({ data: { statusMessage: 'The provider returned no chat models.' } })
    else ok(`${r.models.length} models`)
  } catch (e) {
    fail(e)
  } finally {
    loadingModels.value = null
  }
}
const modelItems = (p: Provider) => {
  const list = [...models[p]]
  if (form[p].model && !list.includes(form[p].model)) list.unshift(form[p].model)
  return list
}

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/ai', {
      method: 'PUT',
      body: {
        provider: form.provider === 'off' ? null : form.provider,
        openai: { ...form.openai, apiKey: form.openai.apiKey || undefined },
        gemini: { ...form.gemini, apiKey: form.gemini.apiKey || undefined },
        explain: form.explain,
        tutor: form.tutor
      }
    })
    ok('AI settings saved')
    await refresh()
    load()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}

const testing = ref<Provider | null>(null)
const testResult = reactive<Partial<Record<Provider, string>>>({})
async function test(p: Provider) {
  testing.value = p
  testResult[p] = ''
  try {
    const r = await $fetch<{ ok: boolean, ms: number }>('/api/admin/ai/test', { method: 'POST', body: { provider: p } })
    testResult[p] = r.ok ? `Works · answered in ${(r.ms / 1000).toFixed(1)} s` : 'Answered, but wrongly (7 × 8). Try another model.'
    await refresh()
  } catch (e) {
    testResult[p] = (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Failed'
  } finally {
    testing.value = null
  }
}

const FEATURES: Record<string, string> = { translate: 'Translate', solution: 'Write solution', generate: 'Generate questions', course: 'Course builder', explain: 'Student explanations', tutor: 'AI tutor', mark: 'Marking written answers', speech: 'Word recordings', test: 'Test' }
const fmt = (n: number) => n.toLocaleString('en')
const totals = computed(() => (data.value?.usage ?? []).reduce((a, u) => ({ calls: a.calls + u.calls, tokens: a.tokens + u.input + u.output, failed: a.failed + u.failed }), { calls: 0, tokens: 0, failed: 0 }))
</script>

<template>
  <UDashboardPanel id="admin-ai">
    <template #header>
      <AdminNavbar title="AI">
        <template #right>
          <UButton
            label="Save"
            :loading="saving"
            data-testid="ai-save"
            @click="save"
          />
        </template>
      </AdminNavbar>
    </template>

    <template #body>
      <UCard class="shrink-0">
        <div class="flex flex-wrap items-center gap-6">
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">
              Provider in use
            </p>
            <p class="text-sm text-muted">
              Translating and writing solutions in the question editor, generating questions (Jobs) and, if you allow it, explaining mistakes to students.
            </p>
          </div>
          <URadioGroup
            v-model="form.provider"
            :items="providerItems"
            orientation="horizontal"
            data-testid="ai-provider"
          />
        </div>
      </UCard>

      <div class="grid shrink-0 gap-4 lg:grid-cols-2">
        <UCard
          v-for="p in PROVIDERS"
          :key="p.id"
          :ui="{ body: 'space-y-4' }"
          :data-testid="`ai-${p.id}`"
        >
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon
                :name="p.icon"
                class="size-5"
              />
              <span class="font-semibold text-highlighted">{{ p.name }}</span>
              <UBadge
                v-if="form.provider === p.id"
                label="In use"
                color="success"
                variant="soft"
                class="ms-auto"
              />
            </div>
          </template>
          <UFormField
            label="API key"
            :help="p.keyHelp"
          >
            <div class="flex gap-2">
              <UInput
                v-model="form[p.id].apiKey"
                type="password"
                autocomplete="off"
                :placeholder="data?.[p.id].hasKey ? `Saved ${data[p.id].hint} · type to replace` : 'Paste the key'"
                class="flex-1"
                :data-testid="`ai-${p.id}-key`"
              />
              <UButton
                v-if="data?.[p.id].hasKey"
                :icon="form[p.id].clearKey ? 'i-lucide-undo-2' : 'i-lucide-trash-2'"
                color="neutral"
                variant="ghost"
                :aria-label="form[p.id].clearKey ? 'Keep the saved key' : 'Remove the saved key'"
                @click="form[p.id].clearKey = !form[p.id].clearKey"
              />
            </div>
            <p
              v-if="form[p.id].clearKey"
              class="mt-1 text-xs text-warning"
            >
              The saved key will be removed when you save.
            </p>
            <p
              v-else-if="data?.[p.id].readable === false"
              class="mt-1 text-xs text-error"
            >
              The saved key can no longer be read (the server secret changed). Enter it again.
            </p>
          </UFormField>
          <UFormField
            v-if="p.id === 'openai'"
            label="Base URL"
            hint="Optional"
            help="Leave empty for OpenAI. Any service with the same chat API works (OpenRouter, Azure OpenAI, a local gateway)."
          >
            <UInput
              v-model="form.openai.baseUrl"
              placeholder="https://api.openai.com/v1"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Model">
            <div class="flex gap-2">
              <USelectMenu
                v-model="form[p.id].model"
                :items="modelItems(p.id)"
                :create-item="{ when: 'always' }"
                placeholder="Load the list or type a model name"
                class="flex-1"
                :data-testid="`ai-${p.id}-model`"
                @create="(v: string) => { form[p.id].model = v }"
              />
              <UButton
                label="Load models"
                icon="i-lucide-refresh-cw"
                color="neutral"
                variant="outline"
                :loading="loadingModels === p.id"
                :disabled="!form[p.id].apiKey && !data?.[p.id].hasKey"
                :data-testid="`ai-${p.id}-load`"
                @click="loadModels(p.id)"
              />
            </div>
          </UFormField>
          <div class="flex items-center gap-3 border-t border-default pt-4">
            <UButton
              label="Test"
              icon="i-lucide-flask-conical"
              color="neutral"
              variant="soft"
              :loading="testing === p.id"
              :disabled="!data?.[p.id].hasKey || !data?.[p.id].model"
              :data-testid="`ai-${p.id}-test`"
              @click="test(p.id)"
            />
            <span
              class="text-sm"
              :class="testResult[p.id]?.startsWith('Works') ? 'text-success' : 'text-muted'"
            >{{ testResult[p.id] || (data?.[p.id].hasKey && data?.[p.id].model ? `Saved: ${data[p.id].model}` : 'Save a key and a model to test') }}</span>
          </div>
        </UCard>
      </div>

      <UCard class="shrink-0">
        <div class="flex flex-wrap items-center gap-6">
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">
              Explain mistakes to students
            </p>
            <p class="text-sm text-muted">
              Adds "Explain with AI" under wrong answers on the results page. Each explanation is one AI call.
            </p>
          </div>
          <USwitch
            v-model="form.explain.enabled"
            label="On"
            data-testid="ai-explain"
          />
          <UFormField
            label="Per student per day"
            class="w-40"
          >
            <UInputNumber
              v-model="form.explain.dailyLimit"
              :min="1"
              :max="100"
            />
          </UFormField>
        </div>
      </UCard>

      <UCard class="shrink-0">
        <div class="flex flex-wrap items-center gap-6">
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">
              AI tutor for students
            </p>
            <p class="text-sm text-muted">
              A chat in lessons, in practice and on the AI ustoz page that knows the lesson or question on screen and reads photos. It gives hints, not answers, until the student has answered. Each message is one AI call.
            </p>
          </div>
          <USwitch
            v-model="form.tutor.enabled"
            label="On"
            data-testid="ai-tutor"
          />
          <UFormField
            label="Messages per student per day"
            class="w-52"
          >
            <UInputNumber
              v-model="form.tutor.dailyLimit"
              :min="1"
              :max="500"
              data-testid="ai-tutor-limit"
            />
          </UFormField>
        </div>
      </UCard>

      <AdminVoices />

      <UCard
        class="shrink-0"
        :ui="{ body: 'p-0 sm:p-0' }"
      >
        <template #header>
          <div class="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span class="font-semibold text-highlighted">Use in the last 30 days</span>
            <span class="text-sm text-muted">{{ fmt(totals.calls) }} calls · {{ fmt(totals.tokens) }} tokens<template v-if="totals.failed"> · {{ totals.failed }} failed</template></span>
            <ULink
              to="/admin/stats"
              class="ms-auto text-sm"
            >
              All statistics
            </ULink>
          </div>
        </template>
        <table
          v-if="data?.usage.length"
          class="w-full text-sm"
        >
          <thead class="text-xs text-muted">
            <tr class="border-b border-default">
              <th class="px-4 py-2 text-start font-medium sm:px-6">
                Feature
              </th>
              <th class="px-2 py-2 text-start font-medium">
                Provider
              </th>
              <th class="px-2 py-2 text-end font-medium">
                Calls
              </th>
              <th class="px-2 py-2 text-end font-medium">
                Tokens in / out
              </th>
              <th class="px-4 py-2 text-end font-medium sm:px-6">
                Avg time
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="u in data.usage"
              :key="u.feature + u.provider"
              class="border-b border-default last:border-0"
            >
              <td class="px-4 py-2 sm:px-6">
                {{ FEATURES[u.feature] ?? u.feature }}
              </td>
              <td class="px-2 py-2 text-muted">
                {{ u.provider === 'gemini' ? 'Gemini' : SERVICE_NAMES[u.provider] }}
              </td>
              <td class="px-2 py-2 text-end tabular">
                {{ fmt(u.calls) }}<span
                  v-if="u.failed"
                  class="text-error"
                > ({{ u.failed }} failed)</span>
              </td>
              <td class="px-2 py-2 text-end tabular">
                {{ fmt(u.input) }} / {{ fmt(u.output) }}
              </td>
              <td class="px-4 py-2 text-end tabular sm:px-6">
                {{ (u.avgMs / 1000).toFixed(1) }} s
              </td>
            </tr>
          </tbody>
        </table>
        <UEmpty
          v-else
          icon="i-lucide-sparkles"
          title="No AI calls yet"
          variant="naked"
          class="py-8"
        />
        <div
          v-if="data?.recent.some(r => !r.ok)"
          class="space-y-1 border-t border-default px-4 py-3 sm:px-6"
        >
          <p class="text-xs font-medium text-muted">
            Recent errors
          </p>
          <p
            v-for="r in data.recent.filter(x => !x.ok).slice(0, 5)"
            :key="r.id"
            class="truncate text-xs text-error"
          >
            {{ new Date(r.createdAt).toLocaleString('en-GB') }} · {{ FEATURES[r.feature] ?? r.feature }} · {{ r.model }}: {{ r.error }}
          </p>
        </div>
      </UCard>
    </template>
  </UDashboardPanel>
</template>
