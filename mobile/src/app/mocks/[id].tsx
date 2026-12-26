/** A mock test before it starts: what it covers, its time, the earlier tries, and the button that starts or goes on with one. */
import { useState } from 'react'
import { Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Clock3, ListChecks, RotateCcw, Route, type LucideIcon } from 'lucide-react-native'
import { unitsText, type MockState, type MockView } from '@site/shared/utils/mocks'
import { whenText } from '@site/shared/utils/when'
import { Mascot, type Art } from '@/components/mascot'
import { Failed, Loading, Notice } from '@/components/state'
import { Foot, TopBar } from '@/components/top-bar'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { problem, startMock } from '@/lib/attempts'
import { oops } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack, goTo } from '@/lib/nav'
import { useFresh } from '@/lib/use-fresh'

const POSES: Record<MockState, Art> = { new: 'pencil', going: 'mascot', done: 'flag' }

export default function Mock() {
  const { t, locale } = useI18n()
  const ink = useInk()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data, error, refreshing, reload } = useFresh<MockView>(`/api/mocks/${id}`, { lang: locale })
  const m = data?.id === Number(id) ? data : null
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  async function start() {
    if (!m || busy) return
    setBusy(true)
    setFailed(null)
    try {
      await startMock(m.id)
    } catch (e) {
      oops()
      setFailed(problem(e, t))
    } finally {
      setBusy(false)
    }
  }

  const back = () => goBack('/tests')
  if (!m) {
    return (
      <View className="flex-1 bg-background">
        <TopBar title="" onBack={back} />
        {error ? <Failed code={error} onRetry={reload} /> : <Loading />}
      </View>
    )
  }
  const closed = m.locked ? t('mock.locked') : m.questions ? '' : t('mock.notReady')
  const facts: [LucideIcon, string][] = [
    ...(m.units ? [[Route, t(...unitsText(m.units))] as [LucideIcon, string]] : []),
    [ListChecks, t('les.nQuestions', { n: m.questions })],
    [Clock3, t('hub.minutes', { n: m.minutes })],
    [RotateCcw, t('task.triesAny')],
  ]
  return (
    <View className="flex-1 bg-background">
      <TopBar title={m.course} onBack={back} />
      <ScrollView contentContainerClassName="w-full max-w-xl gap-5 self-center px-5 pb-8 pt-4" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => reload()} tintColor="#7c3aed" />}>
        <View className="items-center gap-2">
          <Mascot name={POSES[m.state]} size={104} />
          <Heading size="2xl" className="text-center leading-tight">{m.title}</Heading>
          <Text className="text-center font-body-bold text-base text-secondary-foreground" testID="mock-state">{closed || t(m.state === 'done' ? 'mock.done' : `task.say.${m.state}`)}</Text>
          {!!m.summary && <Text className="text-center text-base text-foreground">{m.summary}</Text>}
        </View>
        <View className="gap-2">
          {facts.map(([Icon, label]) => (
            <View key={label} className="min-h-12 flex-row items-center gap-3 rounded-xl border-2 border-border bg-card px-3.5">
              <Icon size={20} color={ink.primary} />
              <Text numberOfLines={1} className="min-w-0 flex-1 font-body-semibold text-base text-foreground">{label}</Text>
            </View>
          ))}
        </View>
        <View className="gap-1.5">
          <Text className="text-sm text-muted-foreground">{t('mock.clock')}</Text>
          <Text className="text-sm text-muted-foreground">{t('task.rule.end')}</Text>
        </View>
        {m.history.length > 0 && (
          <View className="gap-3" testID="history">
            <Heading size="lg">{t('task.history')}</Heading>
            <View className="overflow-hidden rounded-2xl border-2 border-border">
              {m.history.map((a, i) => (
                <Pressable key={a.id} onPress={() => router.push({ pathname: '/mocks/result/[id]', params: { id: String(a.id) } })} accessibilityRole="button" testID={`try-${a.id}`} className={`min-h-12 flex-row items-center gap-3 bg-card px-3.5 py-2 active:bg-muted ${i ? 'border-t-2 border-border' : ''}`}>
                  <Text className="w-14 font-heading text-lg text-foreground">{a.percent}%</Text>
                  <Text className="flex-1 text-sm text-muted-foreground">{whenText(a.at, locale)}</Text>
                  <Text className="font-body-bold text-sm text-secondary-foreground">{t('task.view')}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        <Notice text={failed} />
      </ScrollView>
      <Foot>
        {closed
          ? <Button size="lg" onPress={() => goTo('/tests')}><ButtonText>{t('mock.all')}</ButtonText></Button>
          : (
              <Button size="lg" onPress={start} isDisabled={busy} testID="mock-start">
                {busy ? <ButtonSpinner color="white" /> : <ButtonText>{t(m.openTry ? 'task.resume' : m.history.length ? 'task.retry' : 'task.start')}</ButtonText>}
              </Button>
            )}
      </Foot>
    </View>
  )
}
