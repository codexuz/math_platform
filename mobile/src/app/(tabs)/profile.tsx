/** Profile: who is playing, their totals, switching to another child, and the way to the parents' page. */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { ChevronRight, LogOut, Pencil, ShieldCheck, Trash2 } from 'lucide-react-native'
import type { Profile as Player } from '@site/shared/utils/path'
import { shownGrade } from '@site/shared/utils/audience'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { LanguageSwitch } from '@/components/language-switch'
import { LogoutSheet } from '@/components/logout-sheet'
import { ProfileForm, type ProfileFields } from '@/components/profile-form'
import { Screen } from '@/components/screen'
import { Sheet } from '@/components/sheet'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

export default function Profile() {
  const { t } = useI18n()
  const { me, refreshMe, switchProfile } = useAuth()
  const stats = useApi<{ xp: number, streak: number, bestStreak: number, lessons: number }>('/api/profile', { who: me?.id, xp: me?.xp })
  const family = useApi<{ profiles: Player[] }>('/api/family', { who: me?.id, name: me?.name, avatar: me?.avatar ?? undefined })
  const [form, setForm] = useState<ProfileFields | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save() {
    if (!form) return
    if (form.name.trim().length < 2) return setError(t('start.nickNeeded'))
    setBusy(true)
    setError(null)
    try {
      await api('/api/me', { method: 'PATCH', body: { name: form.name.trim(), avatar: form.avatar, grade: form.grade } })
      await refreshMe()
      setForm(null)
    } catch {
      setError(t('err.generic'))
    } finally {
      setBusy(false)
    }
  }

  const totals = [[stats.data?.xp, 'XP'], [stats.data?.bestStreak, t('profile.bestStreak')], [stats.data?.lessons, t('profile.levels')]] as const
  const players = family.data?.profiles ?? []
  return (
    <Screen onRefresh={() => { void refreshMe(); stats.reload(); family.reload(true) }} refreshing={stats.refreshing}>
      <View className="flex-row items-center gap-4">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-secondary"><Text style={{ fontSize: 56, lineHeight: 72 }}>{me?.avatar ?? '🙂'}</Text></View>
        <View className="flex-1">
          <Heading size="2xl" className="leading-tight">{me?.name}</Heading>
          {me?.grade && <Text className="text-base text-muted-foreground">{t('onb.gradeN', { n: me.grade })}</Text>}
        </View>
        <Pressable onPress={() => me && setForm({ name: me.name, avatar: me.avatar ?? '🦊', grade: shownGrade(me.grade) })} accessibilityRole="button" accessibilityLabel={t('family.edit')} testID="edit-profile" className="h-12 w-12 items-center justify-center rounded-full bg-muted active:opacity-70"><Pencil size={20} color="#7c3aed" /></Pressable>
      </View>

      <View className="flex-row">
        {totals.map(([v, label], i) => (
          <View key={label} className={`flex-1 items-center px-1 ${i ? 'border-l border-border' : ''}`}>
            <Text className="font-heading text-2xl text-foreground">{v ?? '–'}</Text>
            <Text className="text-center text-sm text-muted-foreground">{label}</Text>
          </View>
        ))}
      </View>

      {players.length > 1 && (
        <View className="gap-3">
          <Heading size="lg">{t('family.who')}</Heading>
          <View className="flex-row flex-wrap gap-3">
            {players.map(p => (
              <Pressable key={p.id} onPress={() => { tick(); void switchProfile(p.id); if (!p.owner) void api('/api/family/lock', { method: 'POST' }).catch(() => {}) }} accessibilityRole="radio" accessibilityState={{ selected: p.id === me?.id }} testID={`player-${p.id}`} className={`w-24 items-center gap-1 rounded-2xl border-2 px-1 py-3 active:opacity-70 ${p.id === me?.id ? 'border-primary bg-secondary' : 'border-border bg-card'}`}>
                <Text style={{ fontSize: 34, lineHeight: 44 }}>{p.avatar ?? '🙂'}</Text>
                <Text numberOfLines={1} className="font-body-bold text-sm text-foreground">{p.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View className="flex-row items-center justify-between rounded-2xl border-2 border-border bg-card px-4 py-3">
        <Text className="font-body-bold text-base text-foreground">{t('profile.language')}</Text>
        <LanguageSwitch save />
      </View>
      <Pressable onPress={() => router.push('/parents')} accessibilityRole="button" testID="parents" className="min-h-14 flex-row items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 active:bg-muted">
        <ShieldCheck size={24} color="#7c3aed" />
        <Text className="flex-1 font-body-bold text-base text-foreground">{t('family.parents')}</Text>
        <ChevronRight size={20} color="#6b6880" />
      </Pressable>

      {/* Leaving the account asks an adult first when a child is playing; deleting it always does. */}
      <View className="gap-3">
        <Heading size="lg">{t('profile.account')}</Heading>
        <Pressable onPress={() => (me?.child ? router.push('/parents?do=logout') : setLeaving(true))} accessibilityRole="button" testID="logout" className="min-h-14 flex-row items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 active:bg-muted">
          <LogOut size={24} color="#7c3aed" />
          <Text className="flex-1 font-body-bold text-base text-foreground">{t('profile.logout')}</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/parents?do=delete')} accessibilityRole="button" testID="delete-account" className="min-h-14 flex-row items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 active:bg-muted">
          <Trash2 size={24} color="#e11d48" />
          <Text className="flex-1 font-body-bold text-base text-destructive">{t('del.button')}</Text>
          <ChevronRight size={20} color="#6b6880" />
        </Pressable>
      </View>

      <LogoutSheet open={leaving} onClose={() => setLeaving(false)} />
      <Sheet open={!!form} onClose={() => setForm(null)}>
        <Heading size="xl">{t('family.edit')}</Heading>
        {form && <ProfileForm value={form} onChange={setForm} />}
        {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}
        <Button size="lg" onPress={save} isDisabled={busy} testID="save-profile">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('family.save')}</ButtonText>}</Button>
      </Sheet>
    </Screen>
  )
}
