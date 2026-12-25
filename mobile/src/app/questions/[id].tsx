/**
 * Questions answered one after another, each marked on the spot: a review's problems, and exercises
 * whose answers show after every question. Each answer is saved as it is given, so it can be left
 * and gone on with later.
 */
import { useEffect, useRef, useState } from 'react'
import { BackHandler, KeyboardAvoidingView, ScrollView, View, type ScrollViewInstance } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import Animated, { FadeIn } from 'react-native-reanimated'
import type { AttemptView, Finished, Marked } from '@site/shared/utils/attempts'
import type { Given } from '@site/shared/utils/math-check'
import { isBlank } from '@site/shared/utils/given'
import { AnswerPanel } from '@/components/answer-panel'
import { Material, Sides, type Side } from '@/components/material'
import { MathText } from '@/components/math-text'
import { Outcome } from '@/components/outcome'
import { Question } from '@/components/question'
import { Sheet } from '@/components/sheet'
import { Failed, Loading, Notice } from '@/components/state'
import { Foot, TopBar } from '@/components/top-bar'
import { TutorFab } from '@/components/tutor-fab'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { api } from '@/lib/api'
import { problem, startAttempt } from '@/lib/attempts'
import { useAuth } from '@/lib/auth'
import { cheer, oops, thud, tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { goBack } from '@/lib/nav'
import { progressed } from '@/lib/progress'
import { useApi } from '@/lib/use-api'

export default function Questions() {
  const { locale } = useI18n()
  const { id } = useLocalSearchParams<{ id: string }>()
  // The language is the one it was opened in: another one would load it anew under the answers.
  const [lang] = useState(locale)
  const { data, error, reload } = useApi<AttemptView>(`/api/attempts/${id}`, { lang })
  const over = !!data?.finished
  useEffect(() => { if (over) router.replace({ pathname: '/results/[id]', params: { id } }) }, [over, id])
  if (data && !over) return <Player key={data.id} data={data} />
  return (
    <View className="flex-1 bg-background">
      <TopBar title={data?.title ?? ''} onBack={() => goBack('/')} />
      {error ? <Failed code={error} onRetry={reload} /> : <Loading />}
    </View>
  )
}

function Player({ data }: { data: AttemptView }) {
  const { t, locale } = useI18n()
  const { refreshMe } = useAuth()
  const questions = data.questions
  const [results, setResults] = useState<Record<number, Marked>>(() => Object.fromEntries(data.answers.flatMap(a => (a.correct === undefined ? [] : [[a.questionId, { correct: a.correct, share: a.share ?? 0, parts: a.parts, xp: 0, answer: a.answer ?? '', solution: a.solution ?? '', key: a.key ?? null, waiting: a.waiting }]]))))
  const [givens, setGivens] = useState<Record<number, Given | null>>(() => Object.fromEntries(data.answers.map(a => [a.questionId, a.given])))
  const [at, setAt] = useState(() => { const i = questions.findIndex(q => !results[q.id]); return i < 0 ? questions.length - 1 : i })
  const [side, setSide] = useState<Side>(data.answers.length ? 'questions' : 'text')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  const [summary, setSummary] = useState<Finished | null>(null)
  const shownAt = useRef(0)
  const scroll = useRef<ScrollViewInstance>(null)
  useEffect(() => { shownAt.current = Date.now(); scroll.current?.scrollTo({ y: 0, animated: false }) }, [at])

  const x = data.exercise
  const q = questions[at]
  const result = q ? results[q.id] : undefined
  const given = q ? givens[q.id] ?? null : null
  const done = Object.keys(results).length
  const text = x?.material?.passage ? x.material : null
  const reading = !!text && side === 'text'
  const leave = () => goBack(x ? { pathname: '/exercise/[id]', params: { id: String(x.id) } } : '/')
  const asks = done > 0 && !summary
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (asks) setAsking(true); return asks })
    return () => sub.remove()
  }, [asks])

  async function check() {
    if (!q || isBlank(given) || busy) return
    setBusy(true)
    setFailed(null)
    try {
      const r = await api<Marked>(`/api/attempts/${data.id}/answer`, { body: { questionId: q.id, given, timeMs: Math.min(Date.now() - shownAt.current, 3_600_000), lang: locale } })
      setResults(all => ({ ...all, [q.id]: r }))
      if (r.waiting) tick()
      else if (r.correct) thud()
      else oops()
    } catch (e) {
      setFailed(problem(e, t))
    } finally {
      setBusy(false)
    }
  }
  async function next() {
    if (at < questions.length - 1) { setAt(at + 1); return }
    setBusy(true)
    setFailed(null)
    try {
      const r = await api<Finished>(`/api/attempts/${data.id}/finish`, { method: 'POST' })
      setSummary(r)
      if (r.passed) cheer()
      progressed()
      void refreshMe()
    } catch (e) {
      setFailed(problem(e, t))
    } finally {
      setBusy(false)
    }
  }
  async function again() {
    if (!x) return
    setBusy(true)
    setFailed(null)
    try {
      await startAttempt({ mode: 'exercise', exerciseId: x.id }, true)
    } catch (e) {
      setFailed(problem(e, t))
      setBusy(false)
    }
  }

  if (summary) return <Outcome exercise={x ? String(x.id) : null} title={data.title} result={summary} onAgain={again} busy={busy} failed={failed} onAnswers={() => router.push({ pathname: '/results/[id]', params: { id: String(data.id) } })} />

  const n = at + (result ? 1 : 0)
  return (
    <View className="flex-1 bg-background">
      <TopBar title={data.title || t('player.exercise')} onBack={() => (asks ? setAsking(true) : leave())} />
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <View className="w-full max-w-xl gap-3 self-center px-5 pb-1 pt-4">
          <View className="flex-row items-center gap-3">
            <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: questions.length, now: n }}><View className="h-full rounded-full bg-success" style={{ width: `${(n / Math.max(1, questions.length)) * 100}%` }} /></View>
            <Text className="font-body-bold text-sm text-muted-foreground">{at + 1} / {questions.length}</Text>
          </View>
          {text && <Sides side={side} onChange={setSide} />}
        </View>
        <View className="flex-1">
          <ScrollView ref={scroll} contentContainerClassName="w-full max-w-xl gap-5 self-center px-5 pb-24 pt-3" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            {x?.material && !text && <Material material={x.material} attempt={data.id} />}
            {reading
              ? <Material material={text} attempt={data.id} />
              : q && (
                  <Animated.View key={q.id} entering={FadeIn.duration(160)} className="gap-5">
                    {!!q.passage && <MathText text={q.passage} />}
                    <Question question={q} value={given} onChange={v => setGivens(all => ({ ...all, [q.id]: v }))} disabled={!!result || busy} reveal={result && !result.waiting ? result : null} />
                  </Animated.View>
                )}
            <Notice text={failed} testID="failed" />
          </ScrollView>
          {q && <TutorFab key={q.id} place={{ ctx: 'question', attemptId: data.id, questionId: q.id }} answered={!!result} />}
        </View>
        {reading
          ? <Foot><Button size="lg" onPress={() => setSide('questions')} testID="to-questions"><ButtonText>{t('task.questions')}</ButtonText></Button></Foot>
          : result && q
            ? <AnswerPanel key={q.id} result={result} question={q} last={at === questions.length - 1} busy={busy} onNext={next} />
            : <Foot><Button size="lg" onPress={check} isDisabled={isBlank(given) || busy} testID="check">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('player.submit')}</ButtonText>}</Button></Foot>}
      </KeyboardAvoidingView>
      <Sheet open={asking} onClose={() => setAsking(false)} testID="leave">
        <View className="gap-1.5 pb-1"><Heading size="xl">{t('prac.exitTitle')}</Heading><Text className="text-base text-muted-foreground">{t('prac.exitDesc')}</Text></View>
        <Button size="lg" onPress={() => setAsking(false)}><ButtonText>{t('prac.stay')}</ButtonText></Button>
        <Button size="lg" variant="ghost" onPress={() => { setAsking(false); leave() }} testID="leave-yes"><ButtonText>{t('prac.leave')}</ButtonText></Button>
      </Sheet>
    </View>
  )
}
