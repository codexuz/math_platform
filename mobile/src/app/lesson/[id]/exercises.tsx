/** The exercises of a lesson as cards, each with where the learner stands in it. */
import { Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Check, ChevronRight } from 'lucide-react-native'
import type { LessonHub } from '@site/shared/utils/exercises'
import { Text } from '@/components/ui/text'
import { Says } from '@/components/says'
import { Star } from '@/components/star'
import { Empty, Failed, Loading } from '@/components/state'
import { TopBar } from '@/components/top-bar'
import { FORM_ICON, STATE_TEXT, standing } from '@/lib/exercise'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack } from '@/lib/open-web'
import { useFresh } from '@/lib/use-fresh'

export default function Exercises() {
  const { t, locale } = useI18n()
  const ink = useInk()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: got, error, refreshing, reload } = useFresh<LessonHub>(`/api/lessons/${id}/hub`, { lang: locale })
  const list = got?.id === Number(id) ? got.exercises : null
  const done = list?.filter(x => x.state === 'passed').length ?? 0
  const mood = done && done === list?.length ? 'all' : done ? 'some' : 'none'
  return (
    <View className="flex-1 bg-background">
      <TopBar title={t('hub.exercises')} onBack={() => goBack({ pathname: '/lesson/[id]', params: { id } })} />
      <ScrollView contentContainerClassName="w-full max-w-xl gap-3.5 self-center px-5 pb-10 pt-5" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => reload()} tintColor="#7c3aed" />}>
        {!list
          ? (error ? <Failed code={error} onRetry={reload} /> : <Loading />)
          : !list.length
              ? <Empty text={t('hub.empty')} />
              : (
                  <>
                    <View className="pb-2"><Says text={t(`task.say.${mood}`, { done, left: list.length - done })} pose={mood === 'all' ? 'cheer' : 'pencil'} /></View>
                    {list.map((x) => {
                      const Icon = x.state === 'passed' ? Check : FORM_ICON[x.form]
                      return (
                        <Pressable key={x.id} onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: String(x.id) } })} accessibilityRole="button" testID={`exercise-${x.id}`} className="flex-row items-center gap-4 rounded-2xl border-2 border-b-4 border-border bg-card px-4 py-3.5 active:mt-0.5 active:border-b-2">
                          <View className={`h-14 w-14 items-center justify-center rounded-2xl ${x.state === 'passed' ? 'bg-success-soft' : 'bg-secondary'}`}><Icon size={28} color={x.state === 'passed' ? ink.success : ink.primary} /></View>
                          <View className="flex-1 gap-0.5">
                            <Text className="font-heading text-lg leading-tight text-foreground">{x.title}</Text>
                            {x.form !== 'game' && <Text className="text-sm text-muted-foreground">{[t('les.nQuestions', { n: x.questions }), x.minutes ? t('hub.minutes', { n: x.minutes }) : ''].filter(Boolean).join(', ')}</Text>}
                            {x.state !== 'new' && <Text className={`font-body-bold text-sm ${STATE_TEXT[x.state]}`}>{standing(x, t)}</Text>}
                          </View>
                          {x.stars > 0
                            ? <View className="flex-row" accessible accessibilityLabel={`${x.stars}/3`}>{[1, 2, 3].map(n => <Star key={n} size={18} on={n <= x.stars} />)}</View>
                            : <ChevronRight size={22} color={ink.muted} />}
                        </Pressable>
                      )
                    })}
                  </>
                )}
      </ScrollView>
    </View>
  )
}
