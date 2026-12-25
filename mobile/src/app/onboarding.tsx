/**
 * After the first sign-in, one question a page: a nickname and an animal, gender, date of birth, region,
 * district, school and grade, the first course, and how much a day. Ends on the path with the first step open.
 */
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native'
import { ArrowLeft } from 'lucide-react-native'
import { ABOUT_STEPS, isAnswered, NO_ANSWERS, type About, type AboutStep } from '@site/shared/utils/about'
import { DAILY_GOALS, type PathCourse, type PathView } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Screen } from '@/components/screen'
import { Mascot, type Art } from '@/components/mascot'
import { AboutQuestion } from '@/components/about-question'
import { Choice } from '@/components/choice'
import { ProfileForm, type ProfileFields } from '@/components/profile-form'
import { Failed, Loading } from '@/components/state'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { pickText, useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

const STEPS = ['about', ...ABOUT_STEPS, 'what', 'goal'] as const
const ART: Partial<Record<typeof STEPS[number], Art>> = { about: 'wave', school: 'read', grade: 'read', goal: 'cheer' }
const isAbout = (s: string): s is AboutStep => ABOUT_STEPS.includes(s as AboutStep)
/** Asked with the word that other students do not see it. */
const PRIVATE = ['gender', 'region', 'district']

export default function Onboarding() {
  const { t, locale } = useI18n()
  const { finishOnboarding } = useAuth()
  const { data, error: failed, reload } = useApi<PathView>('/api/path', { lang: locale })
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<ProfileFields>({ name: '', avatar: '🦊' })
  const [about, setAbout] = useState<About>(NO_ANSWERS)
  const [course, setCourse] = useState<PathCourse | null>(null)
  const [goal, setGoal] = useState<number>(20)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const courses = data?.courses ?? []
  const name = STEPS[step]!
  const ready = isAbout(name) ? isAnswered(name, about) : name !== 'what' || !!course

  async function next() {
    if (!ready || busy) return
    if (step === 0 && profile.name.trim().length < 2) return setError(t('start.nickNeeded'))
    setError(null)
    if (step < STEPS.length - 1) return setStep(step + 1)
    setBusy(true)
    try {
      await api('/api/me/start', { body: { locale, profile: { ...about, ...profile, name: profile.name.trim(), courseId: course!.id, dailyGoal: goal } } })
      await finishOnboarding()
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('err.generic'))
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background">
      <View className="flex-1">
        <Screen key={step} edges={['top']} className="w-full max-w-xl self-center">
          <View className="h-12 flex-row items-center gap-3">
            {step > 0 && <Pressable onPress={() => { setError(null); setStep(step - 1) }} accessibilityRole="button" accessibilityLabel={t('onb.back')} className="-ml-3 h-12 w-12 items-center justify-center rounded-full active:bg-muted"><ArrowLeft size={24} color="#7c3aed" /></Pressable>}
            <View className="h-3 flex-1 overflow-hidden rounded-full bg-muted" accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: STEPS.length, now: step + 1 }}><View className="h-full rounded-full bg-primary" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></View>
            <Text className="font-body-semibold text-sm text-muted-foreground" aria-hidden>{step + 1}/{STEPS.length}</Text>
          </View>
          <View className="flex-row items-center gap-4">
            <Mascot name={ART[name] ?? 'think'} size={84} />
            <View className="flex-1">
              <Heading size="2xl" className="leading-tight">{t(`start.${name}`)}</Heading>
              <Text className="mt-1 text-base text-muted-foreground">{t(PRIVATE.includes(name) ? 'start.private' : `start.${name}Sub`)}</Text>
            </View>
          </View>

          {step === 0 && <ProfileForm value={profile} onChange={(v) => { setProfile(v); setError(null) }} />}
          {isAbout(name) && <AboutQuestion key={name} step={name} value={about} onChange={setAbout} onEnter={next} />}
          {name === 'what' && (!data
            ? (failed ? <Failed code={failed} onRetry={reload} /> : <Loading />)
            : (
                <View className="gap-3" accessibilityRole="radiogroup">
                  {courses.map(c => (
                    <Choice key={c.id} selected={course?.id === c.id} onPress={() => setCourse(c)} className="flex-row items-center gap-4 px-4 py-3" testID={`pick-${c.subject}`}>
                      <Text style={{ fontSize: 34, lineHeight: 44 }}>{c.emoji}</Text>
                      <Text className="flex-1 font-heading text-lg text-foreground">{c.title}</Text>
                    </Choice>
                  ))}
                </View>
              ))}
          {name === 'goal' && (
            <View className="gap-3" accessibilityRole="radiogroup">
              {DAILY_GOALS.map((g, i) => (
                <Choice key={g} selected={goal === g} onPress={() => setGoal(g)} className="min-h-16 flex-row items-center justify-between px-5 py-3" testID={`goal-${g}`}>
                  <Text className="font-heading text-lg text-foreground">{pickText(locale, 'goals', i)}</Text>
                  <Text className="text-base text-muted-foreground">{g} XP</Text>
                </Choice>
              ))}
            </View>
          )}
          {error && <Text className="rounded-xl bg-destructive/10 p-3 text-base text-destructive">{error}</Text>}
        </Screen>
        <View className="w-full max-w-xl self-center px-5 pb-8 pt-3">
          <Button size="lg" onPress={next} isDisabled={busy || !ready} testID="next">
            {busy ? <ButtonSpinner color="white" /> : <ButtonText>{step === STEPS.length - 1 ? t('start.go') : t('onb.next')}</ButtonText>}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}
