/** Profile: the learner and their totals, the language, what they said about themselves, and the account: Apple on iPhones, else phone, Telegram and Google, signing out and deleting it. */
import { useState, type ReactNode } from 'react'
import { ActivityIndicator, Linking, Pressable, View } from 'react-native'
import { router } from 'expo-router'
import Constants from 'expo-constants'
import { Apple, Cake, ChevronRight, ExternalLink, FileLock, GraduationCap, LogOut, Map, MapPin, Pencil, Phone, School, Send, Trash2, UserRound, type LucideIcon } from 'lucide-react-native'
import { isAnswered, shortDate, type About, type AboutStep } from '@site/shared/utils/about'
import { regionByCode } from '@site/shared/utils/regions'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { GoogleMark } from '@/components/google-mark'
import { AboutQuestion } from '@/components/about-question'
import { LanguageSwitch } from '@/components/language-switch'
import { LogoutSheet } from '@/components/logout-sheet'
import { ProfileForm, type ProfileFields } from '@/components/profile-form'
import { Screen } from '@/components/screen'
import { Sheet } from '@/components/sheet'
import { api, API_URL, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { pick, useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { useApi } from '@/lib/use-api'
import { withApple } from '@/lib/apple'
import { APPLE_ONLY } from '@/lib/ways'

const ROWS: [AboutStep, LucideIcon][] = [['gender', UserRound], ['birth', Cake], ['region', MapPin], ['district', Map], ['school', School], ['grade', GraduationCap]]

export default function Profile() {
  const { t, locale } = useI18n()
  const ink = useInk()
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
      await api('/api/me', { method: 'PATCH', body: { name: form.name.trim(), avatar: form.avatar } })
      await refreshMe()
      setForm(null)
    } catch {
      setError(t('err.generic'))
    } finally {
      setBusy(false)
    }
  }

  // On an iPhone, an account made elsewhere gets Apple here, or it could not sign in again.
  const [linking, setLinking] = useState(false)
  const [linkError, setLinkError] = useState<string | null>(null)
  async function linkApple() {
    if (linking) return
    setLinking(true)
    setLinkError(null)
    try {
      if (await withApple(true)) await refreshMe()
    } catch (e) {
      const code = e instanceof ApiError ? e.code : ''
      setLinkError(code === 'offline' ? t('common.offline') : code === 'apple_taken' ? t('err.apple_taken') : t('login.appleFailed'))
    } finally {
      setLinking(false)
    }
  }

  // ---------- About me: each row opens its question ----------
  const mine: About = { gender: me?.gender ?? null, birthDate: me?.birthDate ?? null, region: me?.region ?? null, district: me?.district ?? null, school: me?.school ?? null, grade: me?.grade ?? null }
  const [ask, setAsk] = useState<{ step: AboutStep, about: About } | null>(null)
  function valueOf(step: AboutStep): string | null {
    switch (step) {
      case 'gender': return mine.gender && t(`start.${mine.gender}`)
      case 'birth': return shortDate(mine.birthDate)
      case 'region': {
        const region = regionByCode(mine.region)
        return region ? pick(region.name, locale) : null
      }
      case 'grade': return mine.grade ? t('start.gradeN', { n: mine.grade }) : null
      default: return mine[step]
    }
  }
  const openAsk = (step: AboutStep) => {
    setError(null)
    // A district is one of a region.
    setAsk({ step: step === 'district' && !mine.region ? 'region' : step, about: mine })
  }
  async function answer() {
    if (!ask || busy || !isAnswered(ask.step, ask.about)) return
    const { step, about: { gender, birthDate, region, district, school, grade } } = ask
    if (step === 'region' && !district) return setAsk({ ...ask, step: 'district' })
    setBusy(true)
    setError(null)
    try {
      await api('/api/me', { method: 'PATCH', body: { gender: { gender }, birth: { birthDate }, region: { region, district }, district: { region, district }, school: { school }, grade: { grade } }[step] })
      await refreshMe()
      setAsk(null)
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
        <View className="h-16 w-16 items-center justify-center rounded-full bg-secondary"><Text style={{ fontSize: 36, lineHeight: 46 }}>{me?.avatar ?? '🙂'}</Text></View>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} role="heading" testID="name" className="font-heading text-xl leading-tight text-foreground">{me?.name}</Text>
          {me?.grade && <Text className="text-base text-muted-foreground">{t('onb.gradeN', { n: me.grade })}</Text>}
        </View>
        <Pressable onPress={() => me && setForm({ name: me.name, avatar: me.avatar ?? '🦊' })} accessibilityRole="button" accessibilityLabel={t('profile.edit')} testID="edit-profile" className="h-12 w-12 items-center justify-center rounded-full bg-muted active:opacity-70"><Pencil size={20} color="#7c3aed" /></Pressable>
      </View>

      <View className="flex-row">
        {totals.map(([v, label], i) => (
          <View key={label} className={`flex-1 items-center px-1 ${i ? 'border-l border-border' : ''}`}>
            <Text className="font-heading text-2xl text-foreground">{v ?? '–'}</Text>
            <Text className="text-center text-sm text-muted-foreground">{label}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row items-center justify-between rounded-2xl border-2 border-border bg-card px-4 py-1">
        <Text className="font-body-bold text-base text-foreground">{t('profile.language')}</Text>
        <LanguageSwitch save />
      </View>

      <View className="gap-3">
        <Heading size="lg">{t('profile.aboutMe')}</Heading>
        <View className="overflow-hidden rounded-2xl border-2 border-border bg-card">
          {ROWS.map(([step, Icon], i) => {
            const v = valueOf(step)
            return (
              <Pressable key={step} onPress={() => openAsk(step)} accessibilityRole="button" accessibilityLabel={`${t(`profile.${step}`)}: ${v ?? t('profile.empty')}`} testID={`about-${step}`} className={`min-h-12 flex-row items-center gap-3 px-4 py-2 active:bg-muted ${i ? 'border-t border-border' : ''}`}>
                <Icon size={20} color={ink.primary} />
                {/* A date has nowhere to break, so there the label gives way. */}
                <Text className={`font-body-bold text-base text-foreground ${step === 'birth' ? 'min-w-0 flex-1 leading-snug' : 'shrink-0'}`}>{t(`profile.${step}`)}</Text>
                <Text numberOfLines={2} className={`text-right text-base leading-snug text-muted-foreground ${step === 'birth' ? 'shrink-0' : 'min-w-0 flex-1'}`}>{v ?? t('profile.empty')}</Text>
                <ChevronRight size={20} color={ink.muted} />
              </Pressable>
            )
          })}
        </View>
        <Text className="text-sm text-muted-foreground">{t('profile.seen')}</Text>
      </View>

      <View className="gap-3">
        <Heading size="lg">{t('profile.account')}</Heading>
        <View className="overflow-hidden rounded-2xl border-2 border-border bg-card">
          {APPLE_ONLY && (me?.apple
            ? <Row icon={<Apple size={20} color={ink.text} />} label="Apple" value="✓" />
            : (
                <Pressable onPress={linkApple} disabled={linking} accessibilityRole="button" testID="link-apple" className="min-h-12 flex-row items-center gap-3 px-4 active:bg-muted">
                  <Apple size={20} color={ink.text} />
                  <Text className="flex-1 font-body-bold text-base text-foreground">{t('set.appleLink')}</Text>
                  {linking ? <ActivityIndicator color="#7c3aed" /> : <ChevronRight size={20} color="#6b6880" />}
                </Pressable>
              ))}
          {(!APPLE_ONLY || me?.phone) && <Row icon={<Phone size={20} color="#7c3aed" />} label={t('profile.phone')} value={me?.phone ? formatPhone(me.phone) : t('set.noPhone')} border={APPLE_ONLY} />}
          {!APPLE_ONLY && <Row icon={<Send size={20} color="#7c3aed" />} label={t('profile.telegram')} value={!me?.telegram ? t('set.telegramNotLinked') : me.telegram.username ? `@${me.telegram.username}` : '✓'} border />}
          {!APPLE_ONLY && me?.google && <Row icon={<GoogleMark size={20} />} label="Google" value={me.google.email ?? '✓'} border />}
          {/* Adding a number, linking Telegram and linking Google are on the website. */}
          {!APPLE_ONLY && <LinkRow icon={<ExternalLink size={20} color="#7c3aed" />} label={t('profile.website')} to="/app/profile" id="website" />}
          <LinkRow icon={<FileLock size={20} color="#7c3aed" />} label={t('priv.title')} to="/privacy" id="privacy" />
        </View>
        {APPLE_ONLY && !!me && !me.apple && <Text className="text-sm text-muted-foreground">{t('set.appleWhy')}</Text>}
        {linkError && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive" testID="link-error">{linkError}</Text>}
        <Pressable onPress={() => setLeaving(true)} accessibilityRole="button" testID="logout" className="min-h-12 flex-row items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-1.5 active:bg-muted">
          <LogOut size={20} color="#7c3aed" />
          <Text className="flex-1 font-body-bold text-base text-foreground">{t('profile.logout')}</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/delete-account')} accessibilityRole="button" testID="delete-account" className="min-h-12 flex-row items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-1.5 active:bg-muted">
          <Trash2 size={20} color="#e11d48" />
          <Text className="flex-1 font-body-bold text-base text-destructive">{t('del.button')}</Text>
          <ChevronRight size={20} color="#6b6880" />
        </Pressable>
      </View>
      <Text className="text-center text-sm text-muted-foreground">{t('profile.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Text>

      <LogoutSheet open={leaving} onClose={() => setLeaving(false)} />
      <Sheet open={!!ask} onClose={() => setAsk(null)} page={ask?.step}>
        {ask && (
          <>
            <Heading size="xl">{t(`start.${ask.step}`)}</Heading>
            <AboutQuestion key={ask.step} step={ask.step} value={ask.about} onChange={v => setAsk({ ...ask, about: v })} onEnter={answer} />
            {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}
            <Button size="lg" onPress={answer} isDisabled={busy || !isAnswered(ask.step, ask.about)} testID="save-about">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{ask.step === 'region' && !ask.about.district ? t('onb.next') : t('profile.save')}</ButtonText>}</Button>
          </>
        )}
      </Sheet>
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
    <View className={`min-h-12 flex-row items-center gap-3 px-4 ${border ? 'border-t border-border' : ''}`}>
      {icon}
      <Text className="font-body-bold text-base text-foreground">{label}</Text>
      <Text className="min-w-0 flex-1 text-right text-base text-muted-foreground" numberOfLines={1}>{value}</Text>
    </View>
  )
}

function LinkRow({ icon, label, to, id }: { icon: ReactNode, label: string, to: string, id: string }) {
  return (
    <Pressable onPress={() => { void Linking.openURL(`${API_URL}${to}`) }} accessibilityRole="link" testID={id} className="min-h-12 flex-row items-center gap-3 border-t border-border px-4 active:bg-muted">
      {icon}
      <Text className="flex-1 font-body-bold text-base text-foreground">{label}</Text>
      <ChevronRight size={20} color="#6b6880" />
    </Pressable>
  )
}
