/** Profile: the learner and their totals, the language, and the account: phone, Telegram, signing out and deleting it. */
import { useState, type ReactNode } from 'react'
import { Linking, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import Constants from 'expo-constants'
import { ChevronRight, ExternalLink, FileLock, LogOut, Pencil, Phone, Send, Trash2 } from 'lucide-react-native'
import { shownGrade } from '@site/shared/utils/audience'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { LanguageSwitch } from '@/components/language-switch'
import { LogoutSheet } from '@/components/logout-sheet'
import { ProfileForm, type ProfileFields } from '@/components/profile-form'
import { Screen } from '@/components/screen'
import { Sheet } from '@/components/sheet'
import { api, API_URL } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

export default function Profile() {
  const { t } = useI18n()
  const { me, refreshMe } = useAuth()
  const stats = useApi<{ xp: number, streak: number, bestStreak: number, lessons: number }>('/api/profile', { who: me?.id, xp: me?.xp })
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
  return (
    <Screen onRefresh={() => { void refreshMe(); stats.reload(); }} refreshing={stats.refreshing}>
      <View className="flex-row items-center gap-4">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-secondary"><Text style={{ fontSize: 56, lineHeight: 72 }}>{me?.avatar ?? '🙂'}</Text></View>
        <View className="flex-1">
          <Heading size="2xl" className="leading-tight">{me?.name}</Heading>
          {me?.grade && <Text className="text-base text-muted-foreground">{t('onb.gradeN', { n: me.grade })}</Text>}
        </View>
        <Pressable onPress={() => me && setForm({ name: me.name, avatar: me.avatar ?? '🦊', grade: shownGrade(me.grade) })} accessibilityRole="button" accessibilityLabel={t('profile.edit')} testID="edit-profile" className="h-12 w-12 items-center justify-center rounded-full bg-muted active:opacity-70"><Pencil size={20} color="#7c3aed" /></Pressable>
      </View>

      <View className="flex-row">
        {totals.map(([v, label], i) => (
          <View key={label} className={`flex-1 items-center px-1 ${i ? 'border-l border-border' : ''}`}>
            <Text className="font-heading text-2xl text-foreground">{v ?? '–'}</Text>
            <Text className="text-center text-sm text-muted-foreground">{label}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row items-center justify-between rounded-2xl border-2 border-border bg-card px-4 py-3">
        <Text className="font-body-bold text-base text-foreground">{t('profile.language')}</Text>
        <LanguageSwitch save />
      </View>

      <View className="gap-3">
        <Heading size="lg">{t('profile.account')}</Heading>
        <View className="overflow-hidden rounded-2xl border-2 border-border bg-card">
          <Row icon={<Phone size={20} color="#7c3aed" />} label={t('profile.phone')} value={me?.phone ? formatPhone(me.phone) : t('set.noPhone')} />
          <Row icon={<Send size={20} color="#7c3aed" />} label={t('profile.telegram')} value={!me?.telegram ? t('set.telegramNotLinked') : me.telegram.username ? `@${me.telegram.username}` : '✓'} border />
          {/* Adding a number and linking Telegram are on the website. */}
          <LinkRow icon={<ExternalLink size={20} color="#7c3aed" />} label={t('profile.website')} to="/app/profile" id="website" />
          <LinkRow icon={<FileLock size={20} color="#7c3aed" />} label={t('priv.title')} to="/privacy" id="privacy" />
        </View>
        <Pressable onPress={() => setLeaving(true)} accessibilityRole="button" testID="logout" className="min-h-14 flex-row items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 active:bg-muted">
          <LogOut size={24} color="#7c3aed" />
          <Text className="flex-1 font-body-bold text-base text-foreground">{t('profile.logout')}</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/delete-account')} accessibilityRole="button" testID="delete-account" className="min-h-14 flex-row items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 active:bg-muted">
          <Trash2 size={24} color="#e11d48" />
          <Text className="flex-1 font-body-bold text-base text-destructive">{t('del.button')}</Text>
          <ChevronRight size={20} color="#6b6880" />
        </Pressable>
      </View>
      <Text className="text-center text-sm text-muted-foreground">{t('profile.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Text>

      <LogoutSheet open={leaving} onClose={() => setLeaving(false)} />
      <Sheet open={!!form} onClose={() => setForm(null)}>
        <Heading size="xl">{t('profile.edit')}</Heading>
        {form && <ProfileForm value={form} onChange={setForm} />}
        {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}
        <Button size="lg" onPress={save} isDisabled={busy} testID="save-profile">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('profile.save')}</ButtonText>}</Button>
      </Sheet>
    </Screen>
  )
}

/** +998901234567 → +998 90 123 45 67 */
const formatPhone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')

function Row({ icon, label, value, border }: { icon: ReactNode, label: string, value: string, border?: boolean }) {
  return (
    <View className={`min-h-14 flex-row items-center gap-3 px-4 ${border ? 'border-t border-border' : ''}`}>
      {icon}
      <Text className="flex-1 font-body-bold text-base text-foreground">{label}</Text>
      <Text className="text-base text-muted-foreground" numberOfLines={1}>{value}</Text>
    </View>
  )
}

function LinkRow({ icon, label, to, id }: { icon: ReactNode, label: string, to: string, id: string }) {
  return (
    <Pressable onPress={() => { void Linking.openURL(`${API_URL}${to}`) }} accessibilityRole="link" testID={id} className="min-h-14 flex-row items-center gap-3 border-t border-border px-4 active:bg-muted">
      {icon}
      <Text className="flex-1 font-body-bold text-base text-foreground">{label}</Text>
      <ChevronRight size={20} color="#6b6880" />
    </Pressable>
  )
}
