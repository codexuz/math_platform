/** Choosing the course the map shows. */
import { Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { Check, LayoutGrid } from 'lucide-react-native'
import type { PathCourse } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button'
import { CourseSign } from '@/components/flag'
import { Sheet } from '@/components/sheet'
import { useI18n } from '@/lib/i18n'

export function CourseSheet({ open, onClose, courses, current, onPick }: { open: boolean, onClose: () => void, courses: PathCourse[], current: number | null, onPick: (c: PathCourse) => void }) {
  const { t } = useI18n()
  return (
    <Sheet open={open} onClose={onClose} testID="courses">
      <Heading size="xl">{t('map.courses')}</Heading>
      <View className="gap-2" accessibilityRole="radiogroup">{courses.map(c => <CourseRow key={c.id} course={c} on={c.id === current} onPress={() => onPick(c)} />)}</View>
      <Button variant="ghost" onPress={() => { onClose(); router.push('/courses') }} testID="all-courses"><ButtonIcon as={LayoutGrid} /><ButtonText>{t('hub.allCourses')}</ButtonText></Button>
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
      className={`min-h-13 flex-row items-center gap-3 rounded-xl border-2 px-3.5 py-1.5 active:opacity-80 ${on ? 'border-primary bg-secondary' : 'border-border bg-card'}`}
    >
      <CourseSign emoji={c.emoji} />
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={1} className="font-body-bold text-base leading-tight text-foreground">{c.title}</Text>
        {c.done > 0 && <View className="h-1.5 overflow-hidden rounded-full bg-border"><View className="h-full rounded-full bg-success" style={{ width: `${Math.round((c.done / Math.max(1, c.lessons)) * 100)}%` }} /></View>}
      </View>
      {on && <Check size={22} color="#7c3aed" strokeWidth={3} />}
    </Pressable>
  )
}
