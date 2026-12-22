/**
 * After the first sign-in: who will play, a nickname, animal and grade, the first course, and how
 * much a day. Ends on the map with the first level open.
 */
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native'
import { ArrowLeft } from 'lucide-react-native'
import { DAILY_GOALS, type PathCourse, type PathView } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Screen } from '@/components/screen'
import { Mascot, type Art } from '@/components/mascot'
import { Choice } from '@/components/choice'
import { ProfileForm, type ProfileFields } from '@/components/profile-form'
import { SUBJECT_EMOJI } from '@/components/map/course-sheet'
import { Failed, Loading } from '@/components/state'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { pickText, useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

const EXAMS = ['pm', 'ax', 'mu'] as const
const STEPS = ['who', 'about', 'what', 'goal'] as const
const ART: Art[] = ['wave', 'mascot', 'think', 'cheer']

export default function Onboarding() {
  const { t, locale } = useI18n()
  const { finishOnboarding } = useAuth()
  const { data, error: failed, reload } = useApi<PathView>('/api/path', { lang: locale })
  const [step, setStep] = useState(0)
  const [who, setWho] = useState<'me' | 'child' | null>(null)
  const [profile, setProfile] = useState<ProfileFields>({ name: '', avatar: '🦊', grade: 1 })
  // Exam preparation is one choice here; the map switches between its courses.
  const [course, setCourse] = useState<PathCourse | null>(null)
  const [exam, setExam] = useState<typeof EXAMS[number]>('pm')
  const [goal, setGoal] = useState<number>(20)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const courses = data ? [...data.courses.filter(c => c.subject !== 'exam'), ...data.courses.filter(c => c.subject === 'exam').slice(0, 1)] : []

  async function next() {
    if (step === 1 && profile.name.trim().length < 2) return setError(t('start.nickNeeded'))
    setError(null)
    if (step < STEPS.length - 1) return setStep(step + 1)
    setBusy(true)
    try {
      const { profileId } = await api<{ profileId: number }>('/api/me/start', { body: { who, profile: { ...profile, name: profile.name.trim(), courseId: course!.id, dailyGoal: goal, ...(course!.subject === 'exam' ? { exam } : {}) } } })
      await finishOnboarding(profileId)
      await api('/api/me', { method: 'PATCH', body: { locale } }).catch(() => {})
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('err.generic'))
      setBusy(false)
    }
  }
  const ready = step === 0 ? !!who : step === 2 ? !!course : true

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background">
      <View className="flex-1">
        <Screen edges={['top']} className="w-full max-w-xl self-center">
          <View className="h-12 flex-row items-center gap-3">
            {step > 0 && <Pressable onPress={() => { setError(null); setStep(step - 1) }} accessibilityRole="button" accessibilityLabel={t('onb.back')} className="-ml-3 h-12 w-12 items-center justify-center rounded-full active:bg-muted"><ArrowLeft size={24} color="#7c3aed" /></Pressable>}
            <View className="h-3 flex-1 overflow-hidden rounded-full bg-muted" accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: STEPS.length, now: step + 1 }}><View className="h-full rounded-full bg-primary" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></View>
          </View>
          <View className="flex-row items-center gap-4">
            <Mascot name={ART[step]!} size={84} />
            <View className="flex-1">
              <Heading size="2xl" className="leading-tight">{t(`start.${STEPS[step]}`)}</Heading>
              <Text className="mt-1 text-base text-muted-foreground">{t(`start.${STEPS[step]}Sub`)}</Text>
            </View>
          </View>

          {step === 0 && (
            <View className="gap-3" accessibilityRole="radiogroup">
              {(['child', 'me'] as const).map(w => (
                <Choice key={w} selected={who === w} onPress={() => setWho(w)} className="flex-row items-center gap-4 p-4" testID={`who-${w}`}>
                  <Text style={{ fontSize: 40, lineHeight: 52 }}>{w === 'child' ? '🧒' : '🙋'}</Text>
                  <View className="flex-1">
                    <Text className="font-heading text-lg text-foreground">{t(w === 'child' ? 'start.child' : 'start.mine')}</Text>
                    <Text className="text-base text-muted-foreground">{t(w === 'child' ? 'start.childSub' : 'start.mineSub')}</Text>
                  </View>
                </Choice>
              ))}
            </View>
          )}
          {step === 1 && <ProfileForm value={profile} onChange={(v) => { setProfile(v); setError(null) }} />}
          {step === 2 && (!data
            ? (failed ? <Failed code={failed} onRetry={reload} /> : <Loading />)
            : (
                <View className="gap-3" accessibilityRole="radiogroup">
                  {courses.map(c => (
                    <Choice key={c.id} selected={course?.id === c.id} onPress={() => setCourse(c)} className="flex-row items-center gap-4 px-4 py-3" testID={`pick-${c.subject}`}>
                      <Text style={{ fontSize: 34, lineHeight: 44 }}>{SUBJECT_EMOJI[c.subject]}</Text>
                      <Text className="flex-1 font-heading text-lg text-foreground">{c.subject === 'exam' ? t('map.schools') : c.title}</Text>
                    </Choice>
                  ))}
                  {course?.subject === 'exam' && (
                    <View className="gap-2 pt-2">
                      <Text className="font-body-bold text-base text-foreground">{t('start.school')}</Text>
                      {EXAMS.map(e => (
                        <Choice key={e} selected={exam === e} onPress={() => setExam(e)} className="flex-row items-center gap-3 px-3 py-2" testID={`exam-${e}`}>
                          <Mascot name={e} size={44} /><Text className="flex-1 font-body-bold text-base text-foreground">{t(`exams.${e}.name`)}</Text>
                        </Choice>
                      ))}
                    </View>
                  )}
                </View>
              ))}
          {step === 3 && (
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
            {busy ? <ButtonSpinner color="white" /> : <ButtonText>{step === 3 ? t('start.go') : t('onb.next')}</ButtonText>}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}
