/** Choosing the course the map shows: maths and languages first, then exam preparation. */
import { Pressable, View } from 'react-native'
import { Check } from 'lucide-react-native'
import type { PathCourse } from '@site/shared/utils/path'
import type { CourseSubject } from '@site/shared/utils/rounds'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Sheet } from '@/components/sheet'
import { useI18n } from '@/lib/i18n'

export const SUBJECT_EMOJI: Record<CourseSubject, string> = { maths: '🧮', en: '🇬🇧', de: '🇩🇪', zh: '🇨🇳', exam: '🎓' }

export function CourseSheet({ open, onClose, courses, current, onPick }: { open: boolean, onClose: () => void, courses: PathCourse[], current: number | null, onPick: (c: PathCourse) => void }) {
  const { t } = useI18n()
  const games = courses.filter(c => c.subject !== 'exam')
  const exams = courses.filter(c => c.subject === 'exam')
  return (
    <Sheet open={open} onClose={onClose} testID="courses">
      <Heading size="xl">{t('map.courses')}</Heading>
      <View className="gap-2.5" accessibilityRole="radiogroup">{games.map(c => <CourseRow key={c.id} course={c} on={c.id === current} onPress={() => onPick(c)} />)}</View>
      {exams.length > 0 && (
        <>
          <Text className="pt-2 font-body-bold text-base text-foreground">{t('map.schools')}</Text>
          <View className="gap-2.5" accessibilityRole="radiogroup">{exams.map(c => <CourseRow key={c.id} course={c} on={c.id === current} onPress={() => onPick(c)} />)}</View>
        </>
      )}
    </Sheet>
  )
}

export function CourseRow({ course: c, on, onPress }: { course: PathCourse, on: boolean, onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      testID={`course-${c.subject}-${c.id}`}
      className={`min-h-16 flex-row items-center gap-3 rounded-2xl border-2 px-4 py-2.5 active:opacity-80 ${on ? 'border-primary bg-secondary' : 'border-border bg-card'}`}
    >
      <Text style={{ fontSize: 30, lineHeight: 38 }}>{SUBJECT_EMOJI[c.subject]}</Text>
      <View className="flex-1 gap-1.5">
        <Text className="font-body-bold text-base leading-tight text-foreground">{c.title}</Text>
        {c.done > 0 && <View className="h-2 overflow-hidden rounded-full bg-border"><View className="h-full rounded-full bg-success" style={{ width: `${Math.round((c.done / Math.max(1, c.levels)) * 100)}%` }} /></View>}
      </View>
      {on && <Check size={22} color="#7c3aed" strokeWidth={3} />}
    </Pressable>
  )
}
