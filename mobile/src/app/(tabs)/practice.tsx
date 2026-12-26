/** Practice: the mock tests of the course, level by level, each with where the learner stands in it. */
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { router } from 'expo-router'
import { Check, ChevronRight, Lock, Timer } from 'lucide-react-native'
import type { MockCard, MocksView } from '@site/shared/utils/mocks'
import { LevelTabs } from '@/components/map/level-tabs'
import { Screen } from '@/components/screen'
import { Says } from '@/components/says'
import { Empty, Failed, Loading } from '@/components/state'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { useFresh } from '@/lib/use-fresh'

export default function Practice() {
  const { t, locale } = useI18n()
  const [level, setLevel] = useState<number>()
  const { data, error, refreshing, reload } = useFresh<MocksView>('/api/mocks', { level, lang: locale })
  const tests = data?.tests
  return (
    <Screen onRefresh={() => reload()} refreshing={refreshing}>
      <View className="gap-1">
        <Heading size="2xl">{t('mock.title')}</Heading>
        {!!data && data.levels.length > 1 && <View className="-mx-5"><LevelTabs levels={data.levels} current={data.level ?? 0} onPick={l => setLevel(l.id)} /></View>}
      </View>
      {error && !tests
        ? (error === 'no_courses' ? <Empty text={t('mock.empty')} /> : <Failed code={error} onRetry={reload} />)
        : !tests
            ? <Loading />
            : !tests.length
                ? <Empty text={t('mock.empty')} />
                : (
                    <>
                      <Says text={t('mock.say')} pose="pencil" />
                      <View className="gap-2.5">{tests.map(m => <Row key={m.id} m={m} />)}</View>
                    </>
                  )}
    </Screen>
  )
}

function Row({ m }: { m: MockCard }) {
  const { t } = useI18n()
  const ink = useInk()
  const done = m.state === 'done'
  const Icon = m.locked ? Lock : done ? Check : Timer
  return (
    <Pressable onPress={() => router.push({ pathname: '/mocks/[id]', params: { id: String(m.id) } })} accessibilityRole="button" testID={`mock-${m.id}`} className="min-h-15 flex-row items-center gap-3 rounded-2xl border-2 border-b-4 border-border bg-card px-3 py-2 active:mt-0.5 active:border-b-2">
      <View className={`h-10 w-10 items-center justify-center rounded-xl ${done ? 'bg-success-soft' : 'bg-secondary'}`}><Icon size={22} color={done ? ink.success : ink.primary} /></View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text numberOfLines={1} className="font-heading text-base leading-tight text-foreground">{m.title}</Text>
        {m.state === 'new'
          ? <Text numberOfLines={1} className="text-sm leading-tight text-muted-foreground">{t('les.nQuestions', { n: m.questions })}, {t('hub.minutes', { n: m.minutes })}</Text>
          : <Text numberOfLines={1} className={`font-body-bold text-sm leading-tight ${done ? 'text-muted-foreground' : 'text-secondary-foreground'}`}>{done ? t('mock.best', { n: m.best ?? 0 }) : t('mock.going')}</Text>}
      </View>
      <ChevronRight size={20} color={ink.muted} />
    </Pressable>
  )
}
