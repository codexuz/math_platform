/** One question about the learner (shared/utils/about.ts): the same field at the start and in the profile. */
import { View } from 'react-native'
import { Check } from 'lucide-react-native'
import { GENDERS, gradeOf, isAnswered, SCHOOL_MAX, withRegion, type About, type AboutStep } from '@site/shared/utils/about'
import { MAX_GRADE } from '@site/shared/utils/audience'
import { regionByCode, REGIONS } from '@site/shared/utils/regions'
import { Text } from '@/components/ui/text'
import { Input, InputField } from '@/components/ui/input'
import { Choice } from '@/components/choice'
import { DateSelect } from '@/components/date-select'
import { pick, useI18n } from '@/lib/i18n'
import { tick } from '@/lib/haptics'

export function AboutQuestion({ step, value, onChange, onEnter }: { step: AboutStep, value: About, onChange: (v: About) => void, onEnter: () => void }) {
  const { t, locale } = useI18n()
  if (step === 'birth') return <DateSelect label={t('start.birth')} value={value.birthDate} onChange={birthDate => onChange({ ...value, birthDate })} />
  if (step === 'school') {
    return (
      <Input>
        <InputField value={value.school ?? ''} onChangeText={school => onChange({ ...value, school })} onSubmitEditing={onEnter} placeholder={t('start.schoolPh')} maxLength={SCHOOL_MAX} autoComplete="off" autoCorrect={false} returnKeyType="next" testID="school" accessibilityLabel={t('start.school')} />
      </Input>
    )
  }
  if (step === 'grade') {
    const off = value.grade !== null && !isAnswered('grade', value)
    return (
      <View className="gap-2">
        <Input>
          <InputField value={value.grade === null ? '' : String(value.grade)} onChangeText={v => onChange({ ...value, grade: gradeOf(v) })} onSubmitEditing={onEnter} placeholder={t('start.gradePh')} inputMode="numeric" maxLength={2} selectTextOnFocus autoComplete="off" returnKeyType="done" testID="grade" accessibilityLabel={t('start.grade')} accessibilityHint={t('start.gradeHint', { n: MAX_GRADE })} />
        </Input>
        <Text className={`text-sm ${off ? 'text-destructive' : 'text-muted-foreground'}`} testID="grade-hint">{t('start.gradeHint', { n: MAX_GRADE })}</Text>
      </View>
    )
  }
  const choices: { value: string | number, label: string }[] = step === 'gender'
    ? GENDERS.map(g => ({ value: g, label: t(`start.${g}`) }))
    : step === 'region'
      ? REGIONS.map(r => ({ value: r.code, label: pick(r.name, locale) }))
      : (regionByCode(value.region)?.districts ?? []).map(d => ({ value: d, label: d }))
  return (
    <View className="gap-2" accessibilityRole="radiogroup" accessibilityLabel={t(`start.${step}`)}>
      {choices.map((c) => {
        const on = value[step] === c.value
        return (
          <Choice key={c.value} selected={on} onPress={() => { tick(); onChange(step === 'region' ? withRegion(value, String(c.value)) : { ...value, [step]: c.value }) }} className="min-h-12 flex-row items-center gap-3 px-3.5 py-1.5" testID={`${step}-${c.value}`}>
            <Text numberOfLines={1} className="min-w-0 flex-1 font-body-semibold text-base text-foreground">{c.label}</Text>
            <View className={`h-6 w-6 items-center justify-center rounded-full border-2 ${on ? 'border-primary bg-primary' : 'border-border'}`}>{on && <Check size={15} color="white" strokeWidth={3.5} />}</View>
          </Choice>
        )
      })}
    </View>
  )
}
