/**
 * After the first sign-in: the exam, who the student is and where they study, and the goal —
 * the same three steps and answers as the website's onboarding.
 */
import { useMemo, useState } from 'react'
import { KeyboardAvoidingView, Platform, View } from 'react-native'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react-native'
import { REGIONS } from '@site/shared/utils/regions'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Input, InputField } from '@/components/ui/input'
import { Screen } from '@/components/screen'
import { Mascot, type Art } from '@/components/mascot'
import { Picker } from '@/components/picker'
import { Choice } from '@/components/choice'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useI18n } from '@/lib/i18n'

const EXAMS = ['pm', 'ax', 'mu'] as const
const GRADES = [3, 4, 5, 6, 7, 8]
const TARGETS = [60, 70, 80, 90, 100]
const ART: Art[] = ['mascot', 'think', 'cheer']

export default function Onboarding() {
  const { t, locale } = useI18n()
  const { me, finishOnboarding } = useAuth()
  const [step, setStep] = useState(0)
  const [exam, setExam] = useState<typeof EXAMS[number]>('pm')
  // A phone sign-in starts with the number as the name: that is no name.
  const [name, setName] = useState(/\d{5}/.test(me?.name ?? '') ? '' : (me?.name ?? ''))
  const [grade, setGrade] = useState(4)
  const [region, setRegion] = useState<string>()
  const [district, setDistrict] = useState<string>()
  const [school, setSchool] = useState('')
  const [target, setTarget] = useState(80)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const regionItems = useMemo(() => REGIONS.map(r => ({ label: r.name[locale] ?? r.name.uz, value: r.code })), [locale])
  const districtItems = useMemo(() => (REGIONS.find(r => r.code === region)?.districts ?? []).map(d => ({ label: d, value: d })), [region])

  const problem = step === 1
    ? (name.trim().length < 2 ? t('onb.nameNeeded') : !region ? t('onb.regionNeeded') : !district ? t('onb.districtNeeded') : !school.trim() ? t('onb.schoolNeeded') : null)
    : null

  async function next() {
    if (problem) return setError(problem)
    setError(null)
    if (step < 2) return setStep(step + 1)
    setBusy(true)
    try {
      await api('/api/me/onboarding', { body: { name: name.trim(), grade, exam, examDate: null, target, region, district, school: school.trim() } })
      await api('/api/me', { method: 'PATCH', body: { locale } }).catch(() => {})
      await finishOnboarding()
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('err.generic'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-background">
      <Screen edges={['top', 'bottom']}>
        <View className="gap-2">
          <View className="flex-row justify-between">
            <Text className="font-body-bold text-sm text-primary">{t('onb.step', { n: step + 1, total: 3 })}</Text>
            <Text className="text-sm text-muted-foreground">{[t('onb.sExam'), t('onb.sAbout'), t('onb.sGoal')][step]}</Text>
          </View>
          <View className="flex-row gap-1.5" accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: 3, now: step + 1 }}>
            {[0, 1, 2].map(i => <View key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-muted'}`} />)}
          </View>
        </View>

        <View className="flex-row items-center gap-4">
          <View className="h-20 w-20 items-center justify-center rounded-3xl bg-secondary">
            <Mascot name={ART[step]!} size={64} />
          </View>
          <View className="flex-1">
            <Heading size="xl">{t(`onb.h${step}`)}</Heading>
            <Text className="mt-1 text-muted-foreground">{t(`onb.d${step}`)}</Text>
          </View>
        </View>

        {step === 0 && (
          <View className="gap-3" accessibilityRole="radiogroup">
            {EXAMS.map(e => (
              <Choice key={e} selected={exam === e} onPress={() => setExam(e)} className="flex-row items-center gap-4 p-4" testID={`exam-${e}`}>
                <View className="h-16 w-18 items-center justify-center rounded-xl bg-secondary">
                  <Mascot name={e} size={52} />
                </View>
                <View className="flex-1">
                  <Text className="font-body-bold text-base text-foreground">{t(`exams.${e}.name`)}</Text>
                  <Text className="mt-0.5 text-sm text-muted-foreground">{t(`exams.${e}.desc`)}</Text>
                </View>
                <View className={`h-6 w-6 items-center justify-center rounded-full border-2 ${exam === e ? 'border-primary bg-primary' : 'border-border'}`}>
                  {exam === e && <Check size={14} color="white" strokeWidth={3} />}
                </View>
              </Choice>
            ))}
          </View>
        )}

        {step === 1 && (
          <View className="gap-4">
            <View className="gap-2">
              <Text className="font-body-semibold text-sm text-foreground">{t('onb.name')}</Text>
              <Input><InputField value={name} onChangeText={setName} placeholder={t('onb.namePh')} autoComplete="given-name" testID="name" /></Input>
            </View>
            <View className="gap-2">
              <Text className="font-body-semibold text-sm text-foreground">{t('onb.grade')}</Text>
              <View className="flex-row flex-wrap gap-2">
                {GRADES.map(g => (
                  <Choice key={g} selected={grade === g} onPress={() => setGrade(g)} className="px-4 py-2.5">
                    <Text className={`font-body-bold ${grade === g ? 'text-primary' : 'text-foreground'}`}>{t('onb.gradeN', { n: g })}</Text>
                  </Choice>
                ))}
              </View>
            </View>
            <Picker label={t('onb.region')} placeholder={t('onb.regionPh')} value={region} items={regionItems} onChange={(v) => { setRegion(v); setDistrict(undefined) }} testID="region" />
            <Picker label={t('onb.district')} placeholder={region ? t('onb.districtPh') : t('onb.districtFirst')} value={district} items={districtItems} onChange={setDistrict} disabled={!region} testID="district" />
            <View className="gap-2">
              <Text className="font-body-semibold text-sm text-foreground">{t('onb.school')}</Text>
              <Input><InputField value={school} onChangeText={setSchool} placeholder={t('onb.schoolPh')} maxLength={120} testID="school" /></Input>
            </View>
          </View>
        )}

        {step === 2 && (
          <View className="gap-3">
            <Text className="font-body-semibold text-sm text-foreground">{t('onb.target')}</Text>
            <Text className="text-sm text-muted-foreground">{t('onb.targetDescPct')}</Text>
            <View className="flex-row flex-wrap gap-2">
              {TARGETS.map(v => (
                <Choice key={v} selected={target === v} onPress={() => setTarget(v)} className="min-w-16 items-center px-4 py-3">
                  <Text className={`font-body-bold text-base ${target === v ? 'text-primary' : 'text-foreground'}`}>{v}%</Text>
                </Choice>
              ))}
            </View>
          </View>
        )}

        {error && <Text className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</Text>}

        <View className="flex-row gap-3 pt-2">
          {step > 0 && (
            <Button variant="outline" size="lg" onPress={() => { setError(null); setStep(step - 1) }} accessibilityLabel={t('onb.back')}>
              <ButtonIcon as={ArrowLeft} />
            </Button>
          )}
          <Button size="lg" className="flex-1" onPress={next} isDisabled={busy} testID="next">
            {busy ? <ButtonSpinner color="white" /> : <ButtonText>{step === 2 ? t('onb.finish') : t('onb.next')}</ButtonText>}
            {!busy && <ButtonIcon as={step === 2 ? Check : ArrowRight} />}
          </Button>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  )
}
