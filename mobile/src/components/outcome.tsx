/** How an exercise went, whichever way it was played: passed or not, the numbers, and what to do next. */
import { ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Check, Flame, Zap } from 'lucide-react-native'
import type { ExerciseView } from '@site/shared/utils/exercises'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Ring } from '@/components/map/ring'
import { Mascot } from '@/components/mascot'
import { useI18n } from '@/lib/i18n'
import { goHome, goTo } from '@/lib/nav'
import { useApi } from '@/lib/use-api'

interface Props {
  /** The exercise; none for a review's problems. */
  exercise: string | null
  title: string
  result: { passed: boolean, waiting?: boolean, percent: number, correct: number, total: number, xp: number, coins: number, streakUp?: boolean, streak?: number }
  onAgain?: () => void
  /** Another try is being opened. */
  busy?: boolean
  failed?: string | null
  /** Opens the answers. */
  onAnswers?: () => void
}

export function Outcome({ exercise, title, result: r, onAgain, busy, failed, onAnswers }: Props) {
  const { t, locale } = useI18n()
  const { data } = useApi<ExerciseView>(exercise ? `/api/exercises/${exercise}` : null, { lang: locale })
  const next = data?.next ?? null
  const more = !!data && (data.tries === null || data.used < data.tries)
  const retry = !r.passed && !r.waiting && more && !!onAgain
  const share = r.total ? r.correct / r.total : 0
  const head = r.waiting ? t('task.waitingTitle') : exercise ? t(r.passed ? 'task.passed' : 'task.failed') : t(share >= 0.8 ? 'prac.great' : share >= 0.5 ? 'prac.good' : 'prac.keepGoing')
  const sub = r.waiting ? t('task.waitingSub') : r.passed || !data ? title : t('task.need', { n: data.pass })
  return (
    <SafeAreaView className="flex-1 bg-background" testID="results">
      <View className="w-full max-w-xl flex-1 self-center px-6 pb-4">
        <ScrollView className="flex-1" contentContainerClassName="grow items-center justify-center gap-5 py-6" alwaysBounceVertical={false}>
          <Mascot name={r.waiting ? 'think' : r.passed ? 'cheer' : 'flag'} size={160} />
          <View className="items-center gap-1">
            <Heading size="2xl" className="text-center leading-tight">{head}</Heading>
            <Text className="text-center text-base text-muted-foreground">{sub}</Text>
          </View>
          {!r.waiting && <Ring percent={r.percent} size={112} plain />}
          <View className="flex-row flex-wrap justify-center gap-x-7 gap-y-2">
            {!r.waiting && <View className="flex-row items-center gap-1.5"><Check size={26} color="#0bc270" strokeWidth={3} /><Text className="font-heading text-2xl text-foreground">{r.correct}/{r.total}</Text></View>}
            <View className="flex-row items-center gap-1.5"><Zap size={26} color="#f5b400" fill="#f5b400" /><Text className="font-heading text-2xl text-foreground">+{r.xp} XP</Text></View>
            {r.coins > 0 && <View className="flex-row items-center gap-1.5"><Mascot name="coin" size={28} /><Text className="font-heading text-2xl text-foreground">+{r.coins}</Text></View>}
          </View>
          {r.streakUp && <View className="flex-row items-center gap-2 rounded-2xl bg-flame-soft px-4 py-2.5"><Flame size={24} color="#f97316" fill="#f97316" /><Text className="font-body-bold text-base text-foreground">{t('play.streak', { n: r.streak ?? 0 })}</Text></View>}
        </ScrollView>
        <View className="gap-3">
          {!!failed && <Text className="text-center text-sm text-destructive">{failed}</Text>}
          {retry
            ? <Button size="lg" onPress={onAgain} isDisabled={busy} testID="again">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('task.retry')}</ButtonText>}</Button>
            : !!next && <Button size="lg" onPress={() => goTo({ pathname: '/exercise/[id]', params: { id: String(next) } })} testID="next-exercise"><ButtonText>{t('task.next')}</ButtonText></Button>}
          {onAnswers && <Button size="lg" variant="outline" onPress={onAnswers} testID="see-answers"><ButtonText>{t('res.review')}</ButtonText></Button>}
          <Button size="lg" variant={retry || next ? 'ghost' : 'default'} onPress={() => (data ? goTo({ pathname: '/lesson/[id]', params: { id: String(data.lesson.id) } }) : goHome())} testID="back-to-lesson"><ButtonText>{exercise ? t('les.backToLesson') : t('play.next')}</ButtonText></Button>
        </View>
      </View>
    </SafeAreaView>
  )
}
