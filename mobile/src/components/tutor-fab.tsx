/**
 * The AI tutor's round button, floating over the corner of a lecture or a question. Put it beside the
 * page's ScrollView, whose content needs `pb-24` so its end can be scrolled clear of the button.
 */
import { Pressable } from 'react-native'
import { router } from 'expo-router'
import { Sparkles } from 'lucide-react-native'
import type { TutorPlace } from '@site/shared/utils/tutor'
import { tutorQuery } from '@site/shared/utils/tutor'
import { useI18n } from '@/lib/i18n'
import { useTyping } from '@/lib/keyboard'
import { useTutorOn } from '@/lib/tutor'

export function TutorFab({ place, moments, answered }: { place: TutorPlace, moments?: boolean, answered?: boolean }) {
  const { t } = useI18n()
  const typing = useTyping()
  const on = useTutorOn()
  // With the keyboard up there is little room left, and it would lie over the answer.
  if (!on || typing) return null
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/tutor', params: { ...tutorQuery(place), ...(moments ? { moments: '1' } : {}), ...(answered ? { answered: '1' } : {}) } })}
      accessibilityRole="button"
      accessibilityLabel={t('tutor.name')}
      testID="tutor-open"
      className="absolute bottom-4 right-4 h-14 w-14 items-center justify-center rounded-full border-b-4 border-primary-edge bg-primary shadow-lg active:mt-[3px] active:border-b"
    >
      <Sparkles size={26} color="white" />
    </Pressable>
  )
}
