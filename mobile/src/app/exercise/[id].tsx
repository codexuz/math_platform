/**
 * An exercise before it starts: what it asks, its rules, the earlier tries, and the button that
 * starts or goes on with one. Practice runs here in the app; questions open the site's player.
 */
import { useState } from 'react'
import { Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Clock3, Dumbbell, Flag, Hourglass, RotateCcw, type LucideIcon } from 'lucide-react-native'
import type { ExerciseState, ExerciseView, TryRow } from '@site/shared/utils/exercises'
import { whenText } from '@site/shared/utils/when'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Mascot, type Art } from '@/components/mascot'
import { Failed, Loading } from '@/components/state'
import { Foot, TopBar } from '@/components/top-bar'
import { api, ApiError } from '@/lib/api'
import { FORM_ICON, outOfTries, STATE_TEXT } from '@/lib/exercise'
import { oops } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack, goTo, openWeb } from '@/lib/open-web'
import { useFresh } from '@/lib/use-fresh'

const POSES: Record<ExerciseState, Art> = { new: 'pencil', going: 'mascot', waiting: 'think', passed: 'cheer', again: 'flag', spent: 'think' }

export default function Exercise() {
  const { t, locale } = useI18n()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data, error, refreshing, reload } = useFresh<ExerciseView>(`/api/exercises/${id}`, { lang: locale })
  const x = data?.id === Number(id) ? data : null
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const [now] = useState(() => Date.now())

  async function start() {
    if (!x || busy) return
    if (x.form === 'game') return router.push({ pathname: '/play/[id]', params: { id: 'exercise', of: id } })
    setBusy(true)
    setFailed(null)
    try {
      const { id: attempt, player } = await api<{ id: number, player: 'test' | 'practice' }>('/api/attempts', { method: 'POST', body: { mode: 'exercise', exerciseId: x.id } })
      openWeb(`/app/${player}/${attempt}`)
    } catch (e) {
      oops()
      const code = e instanceof ApiError ? e.code : ''
      setFailed(code === 'offline' ? t('common.offline') : ['no_tries', 'no_questions', 'locked', 'premium'].includes(code) ? t(`err.${code}`) : t('err.generic'))
    } finally {
      setBusy(false)
    }
  }

  const back = () => goBack(x ? { pathname: '/lesson/[id]/exercises', params: { id: String(x.lesson.id) } } : '/')
  if (!x) {
    return (
      <View className="flex-1 bg-background">
        <TopBar title="" onBack={back} />
        {error ? <Failed code={error} onRetry={reload} /> : <Loading />}
      </View>
    )
  }
  const spent = outOfTries(x)
  const next = x.next
  /** Going on is the main thing once this one is behind the learner. */
  const onward = !!next && (x.state === 'passed' || x.state === 'waiting' || spent)
  const rules = x.form === 'game' ? [] : [t(`task.rule.${x.answers}`), ...(x.written ? [t('task.written')] : []), ...(x.dueAt ? [new Date(x.dueAt).getTime() < now ? t('hub.late') : t('hub.due', { at: whenText(x.dueAt, locale) })] : [])]
  return (
    <View className="flex-1 bg-background">
      <TopBar title={x.lesson.title} onBack={back} />
      <ScrollView contentContainerClassName="w-full max-w-xl gap-6 self-center px-5 pb-8 pt-5" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => reload()} tintColor="#7c3aed" />}>
        <View className="items-center gap-3">
          <Mascot name={x.state === 'new' && x.form === 'reading' ? 'read' : POSES[x.state]} size={144} />
          <Heading size="2xl" className="text-center leading-tight">{x.title}</Heading>
          <Text className={`text-center font-body-bold text-base ${STATE_TEXT[x.state]}`}>{t(`task.say.${x.state}`)}</Text>
          {!!x.instructions && <Text className="text-center text-base text-foreground">{x.instructions}</Text>}
        </View>
        <Facts x={x} />
        {rules.length > 0 && <View className="gap-1.5">{rules.map(r => <Text key={r} className="text-sm text-muted-foreground">{r}</Text>)}</View>}
        {x.history.length > 0 && (
          <View className="gap-3" testID="history">
            <Heading size="lg">{t('task.history')}</Heading>
            <View className="overflow-hidden rounded-2xl border-2 border-border">{x.history.map((a, i) => <Try key={a.id} row={a} pass={x.pass} first={!i} />)}</View>
          </View>
        )}
        {!!failed && <View accessibilityLiveRegion="polite" className="rounded-xl bg-destructive/10 p-3"><Text className="text-sm text-destructive">{failed}</Text></View>}
      </ScrollView>
      <Foot>
        {onward && <Button size="lg" onPress={() => goTo({ pathname: '/exercise/[id]', params: { id: String(next) } })} testID="exercise-next"><ButtonText>{t('task.next')}</ButtonText></Button>}
        {spent && !onward && <Button size="lg" onPress={() => goTo({ pathname: '/lesson/[id]', params: { id: String(x.lesson.id) } })}><ButtonText>{t('les.backToLesson')}</ButtonText></Button>}
        {!spent && (
          <Button size="lg" variant={onward ? 'outline' : 'default'} onPress={start} isDisabled={busy} testID="exercise-start">
            {busy ? <ButtonSpinner color={onward ? '#7c3aed' : 'white'} /> : <ButtonText>{t(x.openTry ? 'task.resume' : x.used ? 'task.retry' : 'task.start')}</ButtonText>}
          </Button>
        )}
      </Foot>
    </View>
  )
}

/** What to expect. */
function Facts({ x }: { x: ExerciseView }) {
  const { t } = useI18n()
  const ink = useInk()
  const facts: [LucideIcon, string][] = [
    x.form === 'game' ? [Dumbbell, t('task.game')] : [FORM_ICON[x.form], t('les.nQuestions', { n: x.questions })],
    ...(x.form === 'game' ? [] : [[Clock3, x.minutes ? t('hub.minutes', { n: x.minutes }) : t('task.noTime')] as [LucideIcon, string]]),
    [Flag, x.pass ? t('task.pass', { n: x.pass }) : t('task.passAny')],
    [RotateCcw, x.tries ? t('task.tries', { used: x.used, max: x.tries }) : t('task.triesAny')],
  ]
  return (
    <View className="flex-row flex-wrap gap-3">
      {facts.map(([Icon, label]) => (
        <View key={label} className="min-h-14 min-w-[140px] flex-1 flex-row items-center gap-2.5 rounded-2xl border-2 border-border bg-card px-3 py-2.5">
          <View className="shrink-0"><Icon size={24} color={ink.primary} /></View>
          <Text className="shrink font-body-bold text-base leading-tight text-foreground">{label}</Text>
        </View>
      ))}
    </View>
  )
}

/** An earlier try; it opens with its answers. */
function Try({ row: a, pass, first }: { row: TryRow, pass: number, first: boolean }) {
  const { t, locale } = useI18n()
  const ink = useInk()
  return (
    <Pressable onPress={() => openWeb(`/app/results/${a.id}`)} accessibilityRole="button" testID={`try-${a.id}`} className={`min-h-14 justify-center gap-1 bg-card px-4 py-3 active:bg-muted ${first ? '' : 'border-t-2 border-border'}`}>
      <View className="flex-row items-center gap-3">
        <View className="w-14">
          {a.waiting
            ? <View accessible accessibilityLabel={t('task.checking')}><Hourglass size={20} color={ink.primary} /></View>
            : <Text className={`font-heading text-lg ${a.percent >= pass ? 'text-success-strong' : 'text-flame-strong'}`}>{a.percent}%</Text>}
        </View>
        <View className="flex-1">
          <Text className="text-sm text-muted-foreground">{whenText(a.at, locale)}</Text>
          {a.late && <Text className="font-body-bold text-sm text-flame-strong">{t('task.late')}</Text>}
        </View>
        <Text className="font-body-bold text-sm text-secondary-foreground">{t('task.view')}</Text>
      </View>
      {!!a.feedback && <Text className="text-sm text-foreground">{a.feedback}</Text>}
    </Pressable>
  )
}
