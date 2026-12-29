/**
 * A test, a mock test, or an exercise marked at the end: one question at a time, in any order, with the clock in
 * the bar. Answers are saved shortly after they change, and before the screen is left; when the time
 * is up it is handed in by itself.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, AppState, BackHandler, Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { ChevronDown, Clock3, Flag } from 'lucide-react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { triesPath, type AttemptView, type Finished } from '@site/shared/utils/attempts'
import type { Given } from '@site/shared/utils/math-check'
import { isBlank } from '@site/shared/utils/given'
import { clock } from '@site/shared/utils/lessons'
import { KeyboardView } from '@/components/keyboard-view'
import { Fold } from '@/components/fold'
import { Material, Sides, type Side } from '@/components/material'
import { MathText } from '@/components/math-text'
import { usePopup } from '@/components/popup'
import { Question } from '@/components/question'
import { Sheet } from '@/components/sheet'
import { Failed, Loading, Notice } from '@/components/state'
import { Foot, TopBar } from '@/components/top-bar'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { api, ApiError } from '@/lib/api'
import { problem, showResult } from '@/lib/attempts'
import { useAuth } from '@/lib/auth'
import { oops, tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack } from '@/lib/nav'
import { progressed } from '@/lib/progress'
import { useApi } from '@/lib/use-api'

/** The clock turns red for the last five minutes, or the last fifth of something short. */
const WARN = 5 * 60_000

/** `mock`: the try is at a mock test; those are kept and numbered apart. */
export function TestScreen({ mock = false }: { mock?: boolean }) {
  const { locale } = useI18n()
  const { id } = useLocalSearchParams<{ id: string }>()
  const [lang] = useState(locale)
  const { data, error, reload } = useApi<AttemptView>(`${triesPath(mock)}/${id}`, { lang })
  const over = !!data?.finished
  useEffect(() => { if (over) showResult(mock, id) }, [over, mock, id])
  if (data && !over) return <Runner key={data.id} data={data} />
  return (
    <View className="flex-1 bg-background">
      <TopBar title={data?.title ?? ''} onBack={() => goBack(mock ? '/tests' : '/')} />
      {error ? <Failed code={error} onRetry={reload} /> : <Loading />}
    </View>
  )
}

type Answers = Record<number, { given: Given | null, flagged: boolean }>

function Runner({ data }: { data: AttemptView }) {
  const { t } = useI18n()
  const ink = useInk()
  const { refreshMe } = useAuth()
  const { questions, exercise: x } = data
  const mock = data.mock?.id
  const base = `${triesPath(!!mock)}/${data.id}`
  const [answers, setAnswers] = useState<Answers>(() => Object.fromEntries(data.answers.map(a => [a.questionId, { given: a.given, flagged: a.flagged }])))
  const [at, setAt] = useState(0)
  /** Texts the learner has hidden: they stay so for the next questions about them. */
  const [hidden, setHidden] = useState<Record<string, boolean>>({})
  const [side, setSide] = useState<Side>(data.answers.length ? 'questions' : 'text')
  const [open, setOpen] = useState<'map' | 'finish' | 'leave' | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const scroll = useRef<ScrollViewInstance>(null)

  // Saving: what changed is sent one after another, so finishing waits for answers on their way.
  const latest = useRef(answers)
  const dirty = useRef(new Set<number>())
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const line = useRef<Promise<unknown>>(Promise.resolve())
  const results = useCallback((fresh = false) => showResult(!!mock, String(data.id), fresh), [data.id, mock])
  const flush = useCallback((quiet = false) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    line.current = line.current.then(async () => {
      const ids = [...dirty.current]
      dirty.current.clear()
      for (const questionId of ids) {
        const a = latest.current[questionId]
        try {
          await api(`${base}/answer`, { body: { questionId, given: a?.given ?? null, flagged: !!a?.flagged } })
          if (!quiet) setFailed(null)
        } catch (e) {
          if (e instanceof ApiError && (e.code === 'time_up' || e.code === 'finished')) { if (!quiet) results(); return }
          dirty.current.add(questionId)
          if (!quiet) setFailed(problem(e, t))
        }
      }
    })
    return line.current
  }, [base, results, t])
  function change(id: number, to: Partial<Answers[number]>) {
    latest.current = { ...latest.current, [id]: { ...{ given: null, flagged: false }, ...latest.current[id], ...to } }
    setAnswers(latest.current)
    dirty.current.add(id)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => void flush(), 800)
  }
  const flushRef = useRef(flush)
  useEffect(() => { flushRef.current = flush }, [flush])
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') void flushRef.current() })
    return () => { sub.remove(); void flushRef.current(true) }
  }, [])

  // The server's clock decides; the phone only counts from it.
  const [offset] = useState(() => Date.parse(data.now) - Date.now())
  const deadline = data.deadline ? Date.parse(data.deadline) : null
  const [left, setLeft] = useState<number | null>(() => (deadline ? Math.max(0, deadline - Date.parse(data.now)) : null))
  const warnAt = deadline ? Math.min(WARN, (deadline - Date.parse(data.startedAt)) / 5) : 0
  const popup = usePopup()
  const finishing = useRef(false)
  const finish = useCallback(async () => {
    if (finishing.current) return
    finishing.current = true
    setBusy(true)
    setFailed(null)
    try {
      await flush()
      await api<Finished>(`${base}/finish`, { method: 'POST' })
      progressed()
      void refreshMe()
      setOpen(null)
      // News may come between a test and its result; the sheet has to be gone first.
      await new Promise(r => setTimeout(r, 300))
      await popup('interstitial')
      results(true)
    } catch (e) {
      oops()
      setFailed(problem(e, t))
      setBusy(false)
      finishing.current = false
    }
  }, [base, flush, popup, refreshMe, results, t])
  useEffect(() => {
    if (!deadline) return
    const beat = setInterval(() => {
      const ms = Math.max(0, deadline - Date.now() - offset)
      setLeft(ms)
      if (ms <= WARN && ms > WARN - 1000) AccessibilityInfo.announceForAccessibility(t('run.fiveMin'))
      if (!ms) void finish()
    }, 1000)
    return () => clearInterval(beat)
  }, [deadline, offset, finish, t])

  const leave = useCallback(async () => {
    setOpen(null)
    // The last answer goes first, but a bad connection does not hold the learner here.
    await Promise.race([flush(true), new Promise(r => setTimeout(r, 2500))])
    goBack(x ? { pathname: '/exercise/[id]', params: { id: String(x.id) } } : mock ? { pathname: '/mocks/[id]', params: { id: String(mock) } } : '/')
  }, [flush, mock, x])
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setOpen('leave'); return true })
    return () => sub.remove()
  }, [])

  function go(i: number) {
    void flush()
    setAt(i)
    setOpen(null)
    setSide('questions')
    scroll.current?.scrollTo({ y: 0, animated: false })
  }
  const q = questions[at]
  const mine = q ? answers[q.id] : undefined
  const filled = questions.filter(k => !isBlank(answers[k.id]?.given)).length
  const blank = questions.length - filled
  const text = x?.material?.passage ? x.material : null
  const reading = !!text && side === 'text'
  const soon = left !== null && left < warnAt
  const last = at === questions.length - 1
  return (
    <View className="flex-1 bg-background">
      <TopBar
        title={data.title || t('map.test')}
        onBack={() => setOpen('leave')}
        right={left !== null && (
          <View accessible accessibilityRole="timer" accessibilityLabel={`${t('ex.timeLeft')}: ${clock(left / 1000)}`} testID="clock" className={`h-10 flex-row items-center gap-1.5 rounded-xl px-3 ${soon ? 'bg-destructive/10' : 'bg-secondary'}`}>
            <Clock3 size={18} color={soon ? ink.danger : ink.primary} />
            <Text className={`font-heading text-base ${soon ? 'text-destructive' : 'text-secondary-foreground'}`} style={{ fontVariant: ['tabular-nums'] }}>{clock(left / 1000)}</Text>
          </View>
        )}
      />
      <KeyboardView>
        {/* How much is answered, as a thin line under the bar. */}
        <View className="h-1 bg-muted"><View className="h-full bg-primary" style={{ width: `${(filled / Math.max(1, questions.length)) * 100}%` }} /></View>
        <View className="w-full max-w-xl self-center px-5 pt-1">
          <View className="min-h-12 flex-row items-center justify-between">
            <Pressable onPress={() => setOpen('map')} accessibilityRole="button" accessibilityLabel={`${t('ex.question', { n: at + 1 })}. ${t('run.navigator')}: ${t('ex.answeredOf', { n: filled, total: questions.length })}`} testID="map-open" className="min-h-11 flex-row items-center gap-1.5 pr-3 active:opacity-60">
              <Text className="font-heading text-lg text-foreground">{at + 1} / {questions.length}</Text>
              <ChevronDown size={20} color={ink.muted} />
            </Pressable>
            {!!q && !reading && (
              <Pressable onPress={() => { tick(); change(q.id, { flagged: !mine?.flagged }) }} accessibilityRole="switch" accessibilityState={{ checked: !!mine?.flagged }} accessibilityLabel={t('ex.flag')} testID="flag" className={`-mr-2 h-11 w-11 items-center justify-center rounded-full active:opacity-60 ${mine?.flagged ? 'bg-flame-soft' : ''}`}>
                <Flag size={20} color={mine?.flagged ? ink.flame : ink.muted} fill={mine?.flagged ? ink.flame : 'none'} />
              </Pressable>
            )}
          </View>
          {text && <View className="pb-1 pt-1"><Sides side={side} onChange={setSide} /></View>}
        </View>
        <ScrollView ref={scroll} className="flex-1" contentContainerClassName="w-full max-w-xl gap-5 self-center px-5 pb-8 pt-2" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          {x?.material && !text && <Material material={x.material} attempt={data.id} />}
          {reading
            ? <Material material={text} attempt={data.id} />
            : q && (
                <Animated.View key={q.id} entering={FadeIn.duration(140)} className="gap-5">
                  {!!q.passage && <Fold key={q.passage} label={t('qv.showText')} labelOpen={t('qv.hideText')} open={!hidden[q.passage]} onToggle={open => setHidden({ ...hidden, [q.passage!]: !open })} testID="passage"><MathText text={q.passage} /></Fold>}
                  <Question question={q} value={mine?.given ?? null} onChange={given => change(q.id, { given })} disabled={busy} />
                </Animated.View>
              )}
          <Notice text={failed} testID="failed" />
        </ScrollView>
        <Foot>
          {reading
            ? <Button size="lg" onPress={() => setSide('questions')} testID="to-questions"><ButtonText>{t('task.questions')}</ButtonText></Button>
            : (
                <View className="gap-1">
                  <Button size="lg" onPress={() => (last ? setOpen('finish') : go(at + 1))} isDisabled={busy} testID={last ? 'finish' : 'next'}><ButtonText numberOfLines={1}>{last ? t(x ? 'task.finish' : 'ex.finish') : t('ex.next')}</ButtonText></Button>
                  {at > 0 && <Button variant="ghost" onPress={() => go(at - 1)} isDisabled={busy} testID="prev"><ButtonText>{t('run.prev')}</ButtonText></Button>}
                </View>
              )}
        </Foot>
      </KeyboardView>

      <Sheet open={!!open} onClose={() => setOpen(null)} page={open} testID={open === 'finish' ? 'finish-sheet' : open ?? undefined}>
        {open === 'map' && (
          <>
            <View className="gap-1"><Heading size="xl">{t('run.navigator')}</Heading><Text className="text-base text-muted-foreground">{t('ex.answeredOf', { n: filled, total: questions.length })}</Text></View>
            <View className="flex-row flex-wrap gap-2.5 py-1">
              {questions.map((k, i) => {
                const a = answers[k.id]
                const has = !isBlank(a?.given)
                return (
                  <Pressable key={k.id} onPress={() => go(i)} accessibilityRole="button" accessibilityLabel={[t('ex.goTo', { n: i + 1 }), t(has ? 'ex.answered' : 'ex.blank'), a?.flagged ? t('ex.flagged') : ''].filter(Boolean).join(', ')} testID={`go-${i + 1}`} className={`h-12 w-12 items-center justify-center rounded-xl border-2 active:opacity-70 ${i === at ? 'border-foreground' : has ? 'border-primary' : 'border-border'} ${has ? 'bg-primary' : 'bg-card'}`}>
                    <Text className={`font-body-bold text-base ${has ? 'text-white' : 'text-foreground'}`}>{i + 1}</Text>
                    {a?.flagged && <View className="absolute -right-1.5 -top-1.5 h-5 w-5 items-center justify-center rounded-full bg-flame"><Flag size={11} color="white" fill="white" /></View>}
                  </Pressable>
                )
              })}
            </View>
            <Button size="lg" variant="outline" onPress={() => setOpen('finish')} testID="map-finish"><ButtonText>{t(x ? 'task.finish' : 'ex.finish')}</ButtonText></Button>
          </>
        )}
        {open === 'finish' && (
          <>
            <View className="gap-1.5 pb-1">
              <Heading size="xl">{t(x ? 'task.finishTitle' : 'ex.finishTitle')}</Heading>
              <Text className="text-base text-muted-foreground">{blank ? t('ex.finishBlank', { n: blank }) : t('ex.finishAll')}</Text>
              <Notice text={failed} />
            </View>
            <Button size="lg" onPress={finish} isDisabled={busy} testID="finish-yes">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t('run.finishConfirm')}</ButtonText>}</Button>
            <Button size="lg" variant="ghost" onPress={() => setOpen(null)} isDisabled={busy}><ButtonText>{t('ex.keepGoing')}</ButtonText></Button>
          </>
        )}
        {open === 'leave' && (
          <>
            <View className="gap-1.5 pb-1"><Heading size="xl">{t('run.leaveTitle')}</Heading><Text className="text-base text-muted-foreground">{t(deadline ? 'run.leaveClock' : 'prac.exitDesc')}</Text></View>
            <Button size="lg" onPress={() => setOpen(null)}><ButtonText>{t('prac.stay')}</ButtonText></Button>
            <Button size="lg" variant="ghost" onPress={leave} testID="leave-yes"><ButtonText>{t('prac.leave')}</ButtonText></Button>
          </>
        )}
      </Sheet>
    </View>
  )
}
