/** Darslar: the courses for the student's school with progress; a course opens its topics. */
import { Pressable, View } from 'react-native'
import { BookOpen, Lock } from 'lucide-react-native'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Card } from '@/components/ui/card'
import { Badge, BadgeText } from '@/components/ui/badge'
import { Progress, ProgressFilledTrack } from '@/components/ui/progress'
import { Screen } from '@/components/screen'
import { Mascot } from '@/components/mascot'
import { Empty, Failed, Loading } from '@/components/state'
import { useApi } from '@/lib/use-api'
import { useI18n } from '@/lib/i18n'
import { openWeb } from '@/lib/open-web'

interface Course { id: number, slug: string, title: string, description: string | null, premium: boolean, lessons: number, videos: number, graded: number, done: number }

export default function Lessons() {
  const { t, locale } = useI18n()
  const { data, error, loading, refreshing, reload } = useApi<{ courses: Course[] }>('/api/lessons', { lang: locale })
  return (
    <Screen onRefresh={reload} refreshing={refreshing}>
      <View className="flex-row items-center gap-4 rounded-3xl bg-secondary p-5">
        <View className="flex-1 gap-1">
          <Heading size="xl">{t('lessons.title')}</Heading>
          <Text className="text-sm text-secondary-foreground">{t('lessons.sub')}</Text>
        </View>
        <Mascot name="read" size={84} />
      </View>
      {loading
        ? <Loading />
        : error && !data
          ? <Failed code={error} onRetry={reload} />
          : !data?.courses.length
              ? <Empty text={t('lessons.empty')} />
              : data.courses.map(c => (
                  <Pressable key={c.id} onPress={() => openWeb(`/app/lessons/${c.slug}`)} accessibilityRole="button" testID={`course-${c.slug}`}>
                    <Card className="gap-3 p-5">
                      <View className="flex-row items-start gap-3">
                        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-secondary">
                          <BookOpen size={22} color="#7c3aed" />
                        </View>
                        <View className="flex-1 gap-1">
                          <Text className="font-body-bold text-base text-foreground">{c.title}</Text>
                          {c.description && <Text className="text-sm text-muted-foreground" numberOfLines={2}>{c.description}</Text>}
                        </View>
                        {c.premium && (
                          <Badge variant="xp"><Lock size={12} color="#16112b" /><BadgeText>{t('lessons.premium')}</BadgeText></Badge>
                        )}
                      </View>
                      <View className="flex-row items-center gap-3">
                        <Progress value={c.graded ? (c.done / c.graded) * 100 : 0} className="flex-1"><ProgressFilledTrack /></Progress>
                        <Text className="text-xs text-muted-foreground">{t('lessons.topics', { n: c.lessons })}</Text>
                      </View>
                    </Card>
                  </Pressable>
                ))}
    </Screen>
  )
}
