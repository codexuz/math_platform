/** A finished test, mock test or exercise: the score, then a list of its questions, each opening as it was answered. */
import { useEffect, useState } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Check, CheckCheck, ChevronDown, ChevronUp, EyeOff, Hourglass, Minus, X, type LucideIcon } from 'lucide-react-native'
import { triesPath, type AttemptResult, type ResultItem } from '@site/shared/utils/attempts'
import type { ExerciseView } from '@site/shared/utils/exercises'
import { gist } from '@site/shared/utils/rich-text'
import { whenText } from '@site/shared/utils/when'
import { Fold } from '@/components/fold'
import { Ring } from '@/components/map/ring'
import { Material } from '@/components/material'
import { MathText } from '@/components/math-text'
import { Question } from '@/components/question'
import { Report } from '@/components/report'
import { Empty, Failed, Loading, Notice } from '@/components/state'
import { Foot, TopBar } from '@/components/top-bar'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { problem, startAttempt, startMock } from '@/lib/attempts'
import { cheer, tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack, goHome, goTo } from '@/lib/nav'
import { useApi } from '@/lib/use-api'

type Filter = 'all' | 'wrong' | 'blank'
const isWrong = (i: ResultItem) => !i.correct && !i.blank && !i.waiting

export function ResultScreen({ mock = false }: { mock?: boolean }) {
  const { t, locale } = useI18n()
  const { id, fresh } = useLocalSearchParams<{ id: string, fresh?: string }>()
  const { data, error, reload } = useApi<AttemptResult>(`${triesPath(mock)}/${id}/result`, { lang: locale })
  const [filter, setFilter] = useState<Filter>('all')
  const x = data?.exercise ?? null
  const good = !!data && (x ? x.passed : data.percent >= 70)
  useEffect(() => { if (fresh && good) cheer() }, [fresh, good])
  const back = () => goBack(x ? { pathname: '/exercise/[id]', params: { id: String(x.id) } } : data?.mock ? { pathname: '/mocks/[id]', params: { id: String(data.mock.id) } } : mock ? '/practice' : '/')

  if (!data) {
    return (
      <View className="flex-1 bg-background">
        <TopBar title={t('res.title')} onBack={back} />
        {error ? <Failed code={error} onRetry={reload} /> : <Loading />}
      </View>
    )
  }
  const counts = { all: data.items.length, wrong: data.items.filter(isWrong).length, blank: data.items.filter(i => i.blank).length }
  const shown = data.items.filter(i => filter === 'all' || (filter === 'blank' ? i.blank : isWrong(i)))
  return (
    <View className="flex-1 bg-background">
      <TopBar title={data.title || t('res.title')} onBack={back} />
      <FlatList
        data={shown}
        keyExtractor={i => String(i.question.id)}
        renderItem={({ item, index }) => <Item item={item} first={!index} hidden={!!x && !x.answers} mock={mock} />}
        initialNumToRender={12}
        windowSize={7}
        contentContainerClassName="w-full max-w-xl self-center px-5 pb-10 pt-6"
        ListHeaderComponent={(
          <View className="gap-7 pb-1">
            <Score data={data} />
            {!!x?.feedback && <View className="gap-1 rounded-2xl bg-secondary p-4" testID="feedback-all"><Text className="font-body-bold text-base text-foreground">{t('task.feedback')}</Text><Text className="text-base leading-6 text-foreground">{x.feedback}</Text></View>}
            {!!x && !x.answers && <View className="flex-row items-center gap-3" testID="answers-hidden"><EyeOff size={22} color="#8b87a0" /><Text className="flex-1 text-base text-foreground">{x.opensAt ? t('task.hiddenDue', { at: whenText(x.opensAt, locale) }) : t('task.hiddenNever')}</Text></View>}
            {!!x?.material && (x.material.passage ? <Fold label={t('qv.showText')} labelOpen={t('qv.hideText')}><Material material={x.material} /></Fold> : <Material material={x.material} />)}
            <View className="gap-3">
              <Heading size="xl">{t('res.review')}</Heading>
              {(counts.wrong > 0 || counts.blank > 0) && (
                <View className="flex-row gap-1 rounded-xl bg-muted p-1" accessibilityRole="tablist">
                  {(['all', 'wrong', 'blank'] as const).filter(f => counts[f]).map(f => (
                    <Pressable key={f} onPress={() => { tick(); setFilter(f) }} accessibilityRole="tab" accessibilityState={{ selected: filter === f }} testID={`filter-${f}`} className={`h-10 grow items-center justify-center rounded-lg px-1.5 active:opacity-70 ${filter === f ? 'bg-card' : ''}`}>
                      <Text numberOfLines={1} className={`font-body-bold text-sm ${filter === f ? 'text-secondary-foreground' : 'text-muted-foreground'}`}>{t(`res.${f}`)} {counts[f]}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={<Empty text={t('res.nothing')} />}
        testID="review"
      />
      <Onward data={data} />
    </View>
  )
}

function Score({ data }: { data: AttemptResult }) {
  const { t } = useI18n()
  const ink = useInk()
  const x = data.exercise
  const head = x ? t(x.waiting ? 'task.waitingTitle' : x.passed ? 'task.passed' : 'task.failed') : t(`res.mood.${data.percent >= 70 ? 'great' : data.percent >= 40 ? 'good' : 'low'}`)
  const mins = Math.max(1, Math.round(data.seconds / 60))
  const facts = [
    [`${data.correct} / ${data.total}`, t('res.correct')],
    [`${mins} ${t('res.min')}`, t('res.time')],
    [`+${data.xp}`, 'XP'],
  ] as const
  return (
    <View className="gap-6" testID="score">
      <View className="items-center gap-3">
        {x?.waiting ? <View className="h-20 w-20 items-center justify-center rounded-full bg-secondary"><Hourglass size={34} color={ink.primary} /></View> : <Ring percent={data.percent} size={80} plain />}
        <View className="items-center gap-1">
          <Heading size="xl" className="text-center leading-tight">{head}</Heading>
          {(x?.waiting || (x && !x.passed)) && <Text className="text-center text-base text-muted-foreground">{x.waiting ? t('task.waitingSub') : t('task.need', { n: x.pass })}</Text>}
          {x?.late && <Text className="text-center font-body-bold text-sm text-flame-strong">{t('task.late')}</Text>}
        </View>
      </View>
      <View className="flex-row">
        {facts.map(([value, label], i) => (
          <View key={label} accessible accessibilityLabel={`${label}: ${value}`} className={`flex-1 items-center px-1 ${i ? 'border-l border-border' : ''}`}>
            <Text numberOfLines={1} className="font-heading text-lg text-foreground">{value}</Text>
            <Text numberOfLines={1} className="text-sm text-muted-foreground">{label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

/** One line per question; a tap opens it as it was answered, with the right answer and the solution. */
function Item({ item: i, first, hidden, mock }: { item: ResultItem, first: boolean, hidden: boolean, mock: boolean }) {
  const { t } = useI18n()
  const ink = useInk()
  const [open, setOpen] = useState(false)
  const essay = i.question.type === 'essay'
  const [Icon, tone, word]: [LucideIcon, string, string] = i.waiting ? [Hourglass, 'bg-primary', 'task.checking'] : i.correct ? [Check, 'bg-success-deep', 'res.correct'] : i.blank ? [Minus, 'bg-muted-foreground', 'res.blank'] : i.share > 0 ? [CheckCheck, 'bg-flame', 'prac.partly'] : [X, 'bg-destructive', 'res.wrong']
  // Typed answers cannot show the right one in place, so it is written out.
  const spell = !i.key && !!i.answer && !essay && !i.correct
  const about = i.waiting ? t('task.checking') : essay ? t('task.share', { n: Math.round(i.share * 100) }) : i.question.points > 1 ? t('res.points', { n: Math.round(i.share * i.question.points * 10) / 10, max: i.question.points }) : ''
  const Chevron = open ? ChevronUp : ChevronDown
  return (
    <View className={first ? '' : 'border-t border-border'} testID={`item-${i.n}`}>
      <Pressable onPress={() => { tick(); setOpen(!open) }} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${t('ex.question', { n: i.n })}. ${t(word)}`} testID={`open-${i.n}`} className="min-h-15 flex-row items-center gap-3 py-2 active:opacity-60">
        <View className={`h-7 w-7 items-center justify-center rounded-full ${tone}`}><Icon size={16} color="white" strokeWidth={3} /></View>
        <View className="min-w-0 flex-1">
          <Text className="font-body-bold text-base text-foreground">{t('ex.question', { n: i.n })}</Text>
          {!open && <Text numberOfLines={1} className="text-sm text-muted-foreground">{about || gist(i.question.stem)}</Text>}
        </View>
        <Chevron size={20} color={ink.muted} />
      </Pressable>
      {open && (
        <View className="gap-4 pb-6 pt-1">
          {!!about && <Text className="font-body-semibold text-sm text-muted-foreground">{about}</Text>}
          {!!i.question.passage && <Fold label={t('qv.showText')} labelOpen={t('qv.hideText')}><MathText text={i.question.passage} /></Fold>}
          <Question question={i.question} value={i.givenRaw} disabled bare reveal={i.waiting || hidden ? null : { key: i.key, correct: i.correct }} />
          {i.blank && !i.waiting && <Text className="font-body-semibold text-base text-muted-foreground">{t('res.noAnswer')}</Text>}
          {spell && <View className="gap-0.5"><Text className="text-sm text-muted-foreground">{t('res.right')}</Text><MathText text={i.answer} size={18} weight="bold" tone="success" /></View>}
          {!!i.feedback && <View className="gap-1 rounded-2xl bg-secondary p-4"><Text className="font-body-bold text-base text-foreground">{t('task.comment')}</Text><Text className="text-base leading-6 text-foreground">{i.feedback}</Text></View>}
          <View className="flex-row items-start gap-3">
            <View className="min-w-0 flex-1">{!!i.solution && <Fold label={t('prac.solution')} testID={`solution-${i.n}`}><MathText text={i.solution} /></Fold>}</View>
            {!mock && <Report questionId={i.question.id} />}
          </View>
        </View>
      )}
    </View>
  )
}

/** The one thing to do next: try again, the next exercise, or back. */
function Onward({ data }: { data: AttemptResult }) {
  const { t, locale } = useI18n()
  const x = data.exercise
  const { data: about, loading } = useApi<ExerciseView>(x ? `/api/exercises/${x.id}` : null, { lang: locale })
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const mock = data.mock?.id
  if (!x && !mock) return <Foot><Button size="lg" onPress={goHome} testID="results-next"><ButtonText>{t('play.next')}</ButtonText></Button></Foot>
  if (x && loading) return null
  const more = !mock && !!about && (about.tries === null || about.used < about.tries)
  async function again() {
    setBusy(true)
    setFailed(null)
    try {
      if (mock) await startMock(mock, true)
      else await startAttempt({ mode: 'exercise', exerciseId: x!.id }, true)
    } catch (e) {
      setFailed(problem(e, t))
      setBusy(false)
    }
  }
  if (mock || !x) {
    return (
      <Foot>
        <Notice text={failed} />
        <Button size="lg" onPress={() => goTo('/practice')} testID="all-mocks"><ButtonText>{t('mock.all')}</ButtonText></Button>
        <Button size="lg" variant="ghost" onPress={again} isDisabled={busy} testID="again">{busy ? <ButtonSpinner color="#7c3aed" /> : <ButtonText>{t('task.retry')}</ButtonText>}</Button>
      </Foot>
    )
  }
  return (
    <Foot>
      <Notice text={failed} />
      {!x.passed && !x.waiting && more
        ? <Button size="lg" onPress={again} isDisabled={busy} testID="again">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('task.retry')}</ButtonText>}</Button>
        : about?.next
          ? <Button size="lg" onPress={() => goTo({ pathname: '/exercise/[id]', params: { id: String(about.next) } })} testID="next-exercise"><ButtonText>{t('task.next')}</ButtonText></Button>
          : <Button size="lg" onPress={() => goTo({ pathname: '/lesson/[id]', params: { id: String(about?.lesson.id ?? data.lesson?.id) } })} testID="back-to-lesson"><ButtonText>{t('les.backToLesson')}</ButtonText></Button>}
    </Foot>
  )
}
