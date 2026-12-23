/**
 * The parents' page: children's profiles, the account (phone, Telegram, website), signing out and
 * deleting the account. The parents' PIN keeps children out, or a sum (as the stores ask of apps for
 * them) while there is no PIN.
 */
import { useEffect, useState } from 'react'
import { Linking, Pressable, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import Constants from 'expo-constants'
import { ArrowLeft, ChevronRight, ExternalLink, FileLock, Lock, LogOut, Pencil, Phone, Plus, Send, Trash2 } from 'lucide-react-native'
import { shownGrade } from '@site/shared/utils/audience'
import { CHILDREN_MAX, type Profile } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Input, InputField } from '@/components/ui/input'
import { Mascot } from '@/components/mascot'
import { LogoutSheet } from '@/components/logout-sheet'
import { ProfileForm, type ProfileFields } from '@/components/profile-form'
import { Screen } from '@/components/screen'
import { Sheet } from '@/components/sheet'
import { Failed, Loading } from '@/components/state'
import { api, API_URL, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

interface Family { account: { phone: string | null, telegram: string | null, pin: boolean, open: boolean }, profiles: Profile[] }

export default function Parents() {
  const family = useApi<Family>('/api/family')
  /** Passed the question; with a PIN the server decides, and it stays open a while after signing in. */
  const [open, setOpen] = useState<boolean | null>(null)
  /** Sent here from the profile to sign out or delete the account: that opens once the way is free. */
  const { do: what } = useLocalSearchParams<{ do?: string }>()
  const account = family.data?.account
  if (!account) return <Screen edges={['top', 'bottom']}><Back />{family.error ? <Failed code={family.error} onRetry={family.reload} /> : <Loading />}</Screen>
  if (open ?? (account.pin && account.open)) return <Account family={family} what={what} onLocked={() => setOpen(false)} />
  return account.pin ? <PinGate onPass={() => setOpen(true)} /> : <Gate onPass={() => setOpen(true)} />
}

function Back() {
  const { t } = useI18n()
  return <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} accessibilityRole="button" accessibilityLabel={t('onb.back')} className="-ml-2 h-12 w-12 items-center justify-center rounded-full active:bg-muted"><ArrowLeft size={24} color="#7c3aed" /></Pressable>
}

const sum = () => [6 + Math.floor(Math.random() * 4), 12 + Math.floor(Math.random() * 8)] as const

function Gate({ onPass }: { onPass: () => void }) {
  const { t } = useI18n()
  const [[a, b], setSum] = useState(sum)
  const [v, setV] = useState('')
  const [wrong, setWrong] = useState(false)
  function check() {
    if (Number(v) === a * b) return onPass()
    setWrong(true)
    setV('')
    setSum(sum())
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <Back />
      <View className="items-center gap-2"><Mascot name="think" size={120} /><Heading size="xl">{t('family.gate')}</Heading><Text className="text-center text-muted-foreground">{t('family.gateSub')}</Text></View>
      <Text className="text-center font-heading text-4xl text-foreground" testID="gate-sum">{a} × {b}</Text>
      <Input><InputField value={v} onChangeText={(x) => { setV(x.replace(/\D/g, '')); setWrong(false) }} keyboardType="number-pad" maxLength={4} autoFocus onSubmitEditing={check} testID="gate" accessibilityLabel={`${a} × ${b}`} /></Input>
      {wrong && <Text className="text-center text-base text-destructive">{t('family.gateNo')}</Text>}
      <Button size="lg" onPress={check} isDisabled={!v} testID="gate-go"><ButtonText>{t('family.ok')}</ButtonText></Button>
    </Screen>
  )
}

/** The PIN, checked by the server. A parent who forgot it signs in again. */
function PinGate({ onPass }: { onPass: () => void }) {
  const { t } = useI18n()
  const [v, setV] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [forgot, setForgot] = useState(false)
  const [leaving, setLeaving] = useState(false)
  async function check() {
    if (v.length !== 4 || busy) return
    setBusy(true)
    try {
      await api('/api/family/unlock', { body: { pin: v } })
      onPass()
    } catch (e) {
      setV('')
      setProblem(pinProblem(e, t))
      setBusy(false)
    }
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <Back />
      <View className="items-center gap-2"><Mascot name="think" size={120} /><Heading size="xl">{t('family.pinAsk')}</Heading><Text className="text-center text-muted-foreground">{t('family.pinSub')}</Text></View>
      <Input><InputField value={v} onChangeText={(x) => { setV(x.replace(/\D/g, '')); setProblem(null) }} keyboardType="number-pad" maxLength={4} secureTextEntry autoFocus onSubmitEditing={check} testID="pin" accessibilityLabel={t('family.pinAsk')} /></Input>
      {problem && <Text className="text-center text-base text-destructive">{problem}</Text>}
      <Button size="lg" onPress={check} isDisabled={v.length !== 4 || busy} testID="pin-go">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('family.ok')}</ButtonText>}</Button>
      {forgot
        ? (
            <>
              <Text className="text-center text-base text-muted-foreground">{t('family.pinHow')}</Text>
              <Button variant="outline" size="lg" onPress={() => setLeaving(true)} testID="pin-logout"><ButtonIcon as={LogOut} /><ButtonText>{t('profile.logout')}</ButtonText></Button>
            </>
          )
        : <Button variant="ghost" size="lg" onPress={() => setForgot(true)} testID="pin-forgot"><ButtonText>{t('family.pinForgot')}</ButtonText></Button>}
      <LogoutSheet open={leaving} onClose={() => setLeaving(false)} />
    </Screen>
  )
}

const pinProblem = (e: unknown, t: (key: string) => string) => {
  const code = e instanceof ApiError ? e.code : ''
  return code === 'offline' ? t('common.offline') : ['pin', 'pin_wrong', 'pin_wait'].includes(code) ? t(`err.${code}`) : t('err.generic')
}

function Account({ family, what, onLocked }: { family: ReturnType<typeof useApi<Family>>, what?: string, onLocked: () => void }) {
  const { t } = useI18n()
  const { me, switchProfile } = useAuth()
  const { data, error, reload, refreshing } = family
  const [form, setForm] = useState<ProfileFields & { id?: number } | null>(null)
  const [leaving, setLeaving] = useState(what === 'logout')
  const [removing, setRemoving] = useState<Profile | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [newPin, setNewPin] = useState<string | null>(null)
  // Going away closes the page for the next one (nothing to close without a PIN).
  useEffect(() => {
    if (what === 'delete') router.push('/delete-account')
    return () => { void api('/api/family/lock', { method: 'POST' }).catch(() => {}) }
  }, [what])
  const owner = data?.profiles.find(p => p.owner)
  const children = data?.profiles.filter(p => !p.owner) ?? []

  async function run(work: () => Promise<unknown>, after: () => void) {
    setBusy(true)
    setProblem(null)
    try {
      await work()
      after()
      reload(true)
    } catch (e) {
      // The PIN's ten minutes are over: it is asked again.
      if (e instanceof ApiError && e.code === 'pin') return onLocked()
      setProblem(e instanceof ApiError && e.code === 'too_many' ? t('family.full') : e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('err.generic'))
    } finally {
      setBusy(false)
    }
  }
  const save = () => {
    if (!form) return
    const { id, ...body } = { ...form, name: form.name.trim() }
    if (body.name.length < 2) return setProblem(t('start.nickNeeded'))
    void run(async () => {
      await api(id ? `/api/family/${id}` : '/api/family', { method: id ? 'PATCH' : 'POST', body })
      if (id === me?.id && id) await switchProfile(id)
    }, () => setForm(null))
  }
  const remove = () => {
    if (!removing || !owner) return
    const { id } = removing
    void run(async () => {
      // Stop playing as the child before their profile goes.
      if (me?.id === id) await switchProfile(owner.id)
      await api(`/api/family/${id}`, { method: 'DELETE' })
    }, () => setRemoving(null))
  }

  return (
    <Screen edges={['top', 'bottom']} onRefresh={reload} refreshing={refreshing}>
      <View className="flex-row items-center gap-1"><Back /><Heading size="xl">{t('family.parents')}</Heading></View>
      {!data
        ? (error ? <Failed code={error} onRetry={reload} /> : <Loading />)
        : (
            <>
              <View className="gap-3">
                <Heading size="lg">{t('family.title')}</Heading>
                {children.length > 0 && (
                  <View className="overflow-hidden rounded-2xl border-2 border-border">
                    {children.map((p, i) => (
                      <View key={p.id} className={`flex-row items-center gap-3 bg-card py-2 pl-4 pr-2 ${i ? 'border-t border-border' : ''}`} testID={`child-${p.id}`}>
                        <Text style={{ fontSize: 32, lineHeight: 42 }}>{p.avatar ?? '🙂'}</Text>
                        <View className="flex-1">
                          <Text className="font-body-bold text-base text-foreground">{p.name}</Text>
                          <Text className="text-sm text-muted-foreground">{p.grade ? `${t('onb.gradeN', { n: p.grade })}, ` : ''}{p.xp} XP</Text>
                        </View>
                        <Pressable onPress={() => setForm({ id: p.id, name: p.name, avatar: p.avatar ?? '🦊', grade: shownGrade(p.grade) })} accessibilityRole="button" accessibilityLabel={`${t('family.edit')} ${p.name}`} className="h-12 w-12 items-center justify-center rounded-full active:bg-muted"><Pencil size={20} color="#7c3aed" /></Pressable>
                        <Pressable onPress={() => setRemoving(p)} accessibilityRole="button" accessibilityLabel={`${t('family.remove')} ${p.name}`} testID={`remove-${p.id}`} className="h-12 w-12 items-center justify-center rounded-full active:bg-muted"><Trash2 size={20} color="#e11d48" /></Pressable>
                      </View>
                    ))}
                  </View>
                )}
                {children.length < CHILDREN_MAX
                  ? <Button variant="outline" size="lg" onPress={() => setForm({ name: '', avatar: '🐼', grade: 1 })} testID="add-child"><ButtonIcon as={Plus} /><ButtonText>{t('family.add')}</ButtonText></Button>
                  : <Text className="text-sm text-muted-foreground">{t('family.full')}</Text>}
              </View>

              <View className="gap-3">
                <Heading size="lg">{t('profile.account')}</Heading>
                <View className="overflow-hidden rounded-2xl border-2 border-border bg-card">
                  <Row icon={<Phone size={20} color="#7c3aed" />} label={t('profile.phone')} value={data.account.phone ? formatPhone(data.account.phone) : t('set.noPhone')} />
                  <Row icon={<Send size={20} color="#7c3aed" />} label={t('profile.telegram')} value={data.account.telegram === null ? t('set.telegramNotLinked') : data.account.telegram ? `@${data.account.telegram}` : '✓'} border />
                  <Pressable onPress={() => setNewPin('')} className="min-h-14 flex-row items-center gap-3 border-t border-border px-4 active:bg-muted" accessibilityRole="button" testID="pin-row">
                    <Lock size={20} color="#7c3aed" />
                    <Text className="flex-1 font-body-bold text-base text-foreground">{t('family.pinRow')}</Text>
                    <Text className="text-base text-muted-foreground">{t(data.account.pin ? 'family.pinOn' : 'family.pinOff')}</Text>
                    <ChevronRight size={20} color="#6b6880" />
                  </Pressable>
                  <Pressable onPress={() => Linking.openURL(`${API_URL}/app/parents`)} className="min-h-14 flex-row items-center gap-3 border-t border-border px-4 active:bg-muted" accessibilityRole="link">
                    <ExternalLink size={20} color="#7c3aed" />
                    <Text className="flex-1 font-body-bold text-base text-foreground">{t('profile.website')}</Text>
                    <ChevronRight size={20} color="#6b6880" />
                  </Pressable>
                  <Pressable onPress={() => Linking.openURL(`${API_URL}/privacy`)} className="min-h-14 flex-row items-center gap-3 border-t border-border px-4 active:bg-muted" accessibilityRole="link" testID="privacy">
                    <FileLock size={20} color="#7c3aed" />
                    <Text className="flex-1 font-body-bold text-base text-foreground">{t('priv.title')}</Text>
                    <ChevronRight size={20} color="#6b6880" />
                  </Pressable>
                </View>
                <Button variant="outline" size="lg" onPress={() => setLeaving(true)} testID="logout"><ButtonIcon as={LogOut} /><ButtonText>{t('profile.logout')}</ButtonText></Button>
              </View>

              <View className="gap-3 pt-2">
                <Heading size="lg">{t('del.title')}</Heading>
                <Text className="text-base text-muted-foreground">{t('profile.deleteHint')}</Text>
                <Button variant="destructive" className="self-start" onPress={() => router.push('/delete-account')} testID="delete-account"><ButtonIcon as={Trash2} /><ButtonText>{t('del.button')}</ButtonText></Button>
              </View>
              <Text className="text-center text-sm text-muted-foreground">{t('profile.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
            </>
          )}

      <LogoutSheet open={leaving} onClose={() => setLeaving(false)} />
      <Sheet open={newPin !== null} onClose={() => { setNewPin(null); setProblem(null) }}>
        <Heading size="xl">{t(data?.account.pin ? 'family.pinChange' : 'family.pinSet')}</Heading>
        <Text className="text-base text-muted-foreground">{t('family.pinWhy')}</Text>
        <Input><InputField value={newPin ?? ''} onChangeText={x => setNewPin(x.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={4} placeholder={t('family.pinNew')} testID="new-pin" accessibilityLabel={t('family.pinNew')} /></Input>
        {problem && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{problem}</Text>}
        <Button size="lg" onPress={() => void run(() => api('/api/family/pin', { method: 'PUT', body: { pin: newPin } }), () => setNewPin(null))} isDisabled={busy || newPin?.length !== 4} testID="save-pin">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('family.save')}</ButtonText>}</Button>
        {data?.account.pin && <Button size="lg" variant="ghost" onPress={() => void run(() => api('/api/family/pin', { method: 'DELETE' }), () => setNewPin(null))} isDisabled={busy} testID="remove-pin"><ButtonText>{t('family.pinRemove')}</ButtonText></Button>}
      </Sheet>
      <Sheet open={!!form} onClose={() => { setForm(null); setProblem(null) }}>
        <Heading size="xl">{t(form?.id ? 'family.edit' : 'family.add')}</Heading>
        {form && <ProfileForm value={form} onChange={v => setForm({ ...form, ...v })} />}
        {problem && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{problem}</Text>}
        <Button size="lg" onPress={save} isDisabled={busy} testID="save-child">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('family.save')}</ButtonText>}</Button>
      </Sheet>
      <Sheet open={!!removing} onClose={() => { setRemoving(null); setProblem(null) }}>
        <Heading size="xl">{t('family.remove')}</Heading>
        <Text className="text-base text-muted-foreground">{t('family.removeSub', { name: removing?.name ?? '' })}</Text>
        {problem && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{problem}</Text>}
        <Button size="lg" variant="destructive" onPress={remove} isDisabled={busy} testID="remove-go">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('family.remove')}</ButtonText>}</Button>
        <Button size="lg" variant="ghost" onPress={() => setRemoving(null)}><ButtonText>{t('family.cancel')}</ButtonText></Button>
      </Sheet>
    </Screen>
  )
}

/** +998901234567 → +998 90 123 45 67 */
const formatPhone = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4')

function Row({ icon, label, value, border }: { icon: React.ReactNode, label: string, value: string, border?: boolean }) {
  return (
    <View className={`min-h-14 flex-row items-center gap-3 px-4 ${border ? 'border-t border-border' : ''}`}>
      {icon}
      <Text className="flex-1 font-body-bold text-base text-foreground">{label}</Text>
      <Text className="text-base text-muted-foreground" numberOfLines={1}>{value}</Text>
    </View>
  )
}
