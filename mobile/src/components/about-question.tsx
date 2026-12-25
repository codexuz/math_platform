/** One question about the learner (shared/utils/about.ts): the same field at the start and in the profile. */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { Check } from 'lucide-react-native'
import { birthYears, dateOf, daysIn, GENDERS, partsOf, SCHOOL_MAX, withRegion, type About, type AboutStep } from '@site/shared/utils/about'
import { GRADES } from '@site/shared/utils/audience'
import { regionByCode, REGIONS } from '@site/shared/utils/regions'
import { Text } from '@/components/ui/text'
import { Input, InputField } from '@/components/ui/input'
import { Choice } from '@/components/choice'
import { pick, pickText, useI18n } from '@/lib/i18n'
import { tick } from '@/lib/haptics'

export function AboutQuestion({ step, value, onChange, onEnter }: { step: AboutStep, value: About, onChange: (v: About) => void, onEnter: () => void }) {
  const { t, locale } = useI18n()
  if (step === 'birth') return <Birth value={value.birthDate} onChange={birthDate => onChange({ ...value, birthDate })} />
  if (step === 'school') {
    return (
      <Input className="min-h-16">
        <InputField value={value.school ?? ''} onChangeText={school => onChange({ ...value, school })} onSubmitEditing={onEnter} placeholder={t('start.schoolPh')} maxLength={SCHOOL_MAX} autoComplete="off" autoCorrect={false} returnKeyType="next" testID="school" accessibilityLabel={t('start.school')} className="text-lg" />
      </Input>
    )
  }
  const choices: { value: string | number, label: string }[] = step === 'gender'
    ? GENDERS.map(g => ({ value: g, label: t(`start.${g}`) }))
    : step === 'region'
      ? REGIONS.map(r => ({ value: r.code, label: pick(r.name, locale) }))
      : step === 'district'
        ? (regionByCode(value.region)?.districts ?? []).map(d => ({ value: d, label: d }))
        : GRADES.map(n => ({ value: n, label: t('start.gradeN', { n }) }))
  return (
    <View className="gap-2.5" accessibilityRole="radiogroup" accessibilityLabel={t(`start.${step}`)}>
      {choices.map((c) => {
        const on = value[step] === c.value
        return (
          <Choice key={c.value} selected={on} onPress={() => { tick(); onChange(step === 'region' ? withRegion(value, String(c.value)) : { ...value, [step]: c.value }) }} className="min-h-14 flex-row items-center gap-3 px-4 py-2.5" testID={`${step}-${c.value}`}>
            <Text className="flex-1 font-body-semibold text-lg text-foreground">{c.label}</Text>
            <View className={`h-6 w-6 items-center justify-center rounded-full border-2 ${on ? 'border-primary bg-primary' : 'border-border'}`}>{on && <Check size={15} color="white" strokeWidth={3.5} />}</View>
          </Choice>
        )
      })}
    </View>
  )
}

type Part = 'day' | 'month' | 'year'
const PARTS: Part[] = ['day', 'month', 'year']
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

/** A day, a month and a year: each is picked from a board under the three fields, and the next empty one opens. */
function Birth({ value, onChange }: { value: string | null, onChange: (v: string | null) => void }) {
  const { t, locale } = useI18n()
  const [date, setDate] = useState(() => partsOf(value))
  const [open, setOpen] = useState<Part | null>(() => PARTS.find(p => !date[p]) ?? null)
  const items = open === 'day' ? range(daysIn(date.year, date.month)) : open === 'month' ? range(12) : open === 'year' ? birthYears() : []
  const says = (p: Part, n: number) => (p === 'month' ? pickText(locale, 'months', n - 1) : String(n))

  function choose(n: number) {
    if (!open) return
    tick()
    const d = { ...date, [open]: n }
    if (d.day) d.day = Math.min(d.day, daysIn(d.year, d.month))
    setDate(d)
    setOpen(PARTS.find(p => !d[p]) ?? null)
    onChange(d.year && d.month && d.day ? dateOf(d.year, d.month, d.day) : null)
  }
  return (
    <View className="gap-4">
      <View className="flex-row gap-2.5">
        {PARTS.map(p => (
          <View key={p} className="gap-1.5" style={{ flex: p === 'month' ? 1.4 : 1 }}>
            <Text className="font-body-semibold text-sm text-muted-foreground">{t(`start.${p}`)}</Text>
            <Choice selected={open === p} onPress={() => setOpen(open === p ? null : p)} className="h-16 items-center justify-center px-2" testID={`birth-${p}`}>
              <Text className={`font-body-semibold text-lg ${date[p] ? 'text-foreground' : 'text-muted-foreground'}`} numberOfLines={1}>{date[p] ? says(p, date[p]) : '–'}</Text>
            </Choice>
          </View>
        ))}
      </View>
      {!!open && (
        <View className="flex-row flex-wrap rounded-2xl bg-muted p-1.5" accessibilityRole="radiogroup" accessibilityLabel={t(`start.${open}`)}>
          {items.map(n => (
            <View key={n} className="p-1" style={{ width: open === 'day' ? '14.28%' : open === 'month' ? '33.33%' : '25%' }}>
              <Pressable onPress={() => choose(n)} accessibilityRole="radio" accessibilityState={{ checked: date[open] === n }} testID={`${open}-${n}`} className={`h-11 items-center justify-center rounded-xl active:opacity-70 ${date[open] === n ? 'bg-primary' : 'bg-card'}`}>
                <Text className={`font-body-semibold text-base ${date[open] === n ? 'text-white' : 'text-foreground'}`} numberOfLines={1}>{says(open, n)}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}
