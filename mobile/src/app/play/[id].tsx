/**
 * Playing a game: of an exercise (`exercise`, with its id in `of`), with a lesson's words (`words`,
 * the lesson in `of`), what is due in a course (`review`), or a review step by its id. It goes one
 * round after another, checked on the spot. A round that went wrong comes back once at the end; the
 * first try is what is sent. There is no clock and nothing runs out, so every game can be finished.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, Pressable, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import Animated, { Easing, FadeIn, SlideInDown, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated'
import { Check, Flame, RotateCcw, Volume2, X, Zap } from 'lucide-react-native'
import { isRight, type Move } from '@site/shared/utils/rounds'
import { shownFace, solution } from '@site/shared/look'
import type { ExerciseView } from '@site/shared/utils/exercises'
import type { PlayResult, PlayStart } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { CardFace } from '@/components/game/card-face'
import { Game } from '@/components/game'
import { Ring } from '@/components/map/ring'
import { Mascot } from '@/components/mascot'
import { Sheet } from '@/components/sheet'
import { Star } from '@/components/star'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cheer, oops, thud } from '@/lib/haptics'
import { pickText, useI18n } from '@/lib/i18n'
import { goTo } from '@/lib/open-web'
import { progressed } from '@/lib/progress'
import { hush, speak } from '@/lib/speech'
import { useApi } from '@/lib/use-api'

const leave = () => { if (router.canGoBack()) router.back(); else router.replace('/') }

export default function Play() {
  const { t, locale } = useI18n()
  const { refreshMe } = useAuth()
  const { bottom } = useSafeAreaInsets()
  const { id, course, of } = useLocalSearchParams<{ id: string, course?: string, of?: string }>()
  const [play, setPlay] = useState<PlayStart | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [queue, setQueue] = useState<number[]>([])
  const [at, setAt] = useState(0)
  const [done, setDone] = useState<{ right: boolean } | null>(null)
  const [asking, setAsking] = useState(false)
  const [result, setResult] = useState<PlayResult | null>(null)
  const [saving, setSaving] = useState(false)
  const [notSaved, setNotSaved] = useState(false)
  const moves = useRef<Move[]>([])
  const began = useRef(0)

  // The language is the one the level was started in: changing it midway would start another play.
  const lang = useRef(locale)
  useEffect(() => {
    let live = true
    const body = { lang: lang.current, ...(id === 'exercise' ? { exerciseId: Number(of) } : id === 'words' ? { wordsOf: Number(of) } : id === 'review' ? { courseId: Number(course) } : { lessonId: Number(id) }) }
    api<PlayStart>('/api/play', { method: 'POST', body })
      .then((p) => {
        if (!live) return
        moves.current = []
        began.current = Date.now()
        setQueue(p.rounds.map((_, i) => i))
        setPlay(p)
      })
      .catch((e) => { if (live) setError(e instanceof ApiError ? e.code : 'failed') })
    return () => { live = false; hush() }
  }, [id, course, of, attempt])
  const replay = () => { setResult(null); setPlay(null); setDone(null); setAt(0); setAttempt(n => n + 1) }

  const round = play && at < queue.length ? play.rounds[queue[at]!]! : null
  const face = round && shownFace(round)
  const again = !!play && at >= play.rounds.length
  // Building a word or sentence is heard once it is built.
  useEffect(() => { if (round && round.game !== 'meet' && round.game !== 'build') speak(round.say) }, [round])

  const save = useCallback(async () => {
    if (!play) return
    setSaving(true)
    setNotSaved(false)
    try {
      setResult(await api<PlayResult>(`/api/play/${play.id}`, { method: 'POST', body: { moves: moves.current, seconds: Math.min(3600, Math.round((Date.now() - began.current) / 1000)) } }))
      cheer()
      progressed()
      void refreshMe()
    } catch {
      setNotSaved(true)
    } finally {
      setSaving(false)
    }
  }, [play, refreshMe])

  const next = useCallback(() => {
    setDone(null)
    if (at + 1 >= queue.length) void save()
    setAt(at + 1)
  }, [at, queue.length, save])

  const onMove = useCallback((move: Move) => {
    if (!round || done) return
    if (!again) moves.current[queue[at]!] = move
    if (round.game === 'meet') return next()
    const right = isRight(round, move)
    if (right) thud()
    else oops()
    if (!right && !again) setQueue([...queue, queue[at]!])
    if (right && (round.ask === 'spell' || round.ask === 'sentence')) speak(round.say)
    setDone({ right })
  }, [round, done, again, queue, at, next])

  const playing = !!play && !result
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!playing) return false
      setAsking(true)
      return true
    })
    return () => sub.remove()
  }, [playing])

  if (result && play && id === 'exercise') return <ExerciseResults result={result} id={of!} title={play.title} onAgain={replay} />
  if (result && play) return <Results result={result} review={id === 'review'} title={play.title} />

  if (error) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center gap-5 bg-background px-8">
        <Mascot name={error === 'nothing_due' ? 'cheer' : 'oops'} size={130} />
        <Text className="text-center text-lg text-foreground">{error === 'nothing_due' ? t('play.nothing') : error === 'offline' ? t('common.offline') : error === 'locked' ? t('map.locked') : error === 'premium' ? t('map.premium') : error === 'no_tries' ? t('err.no_tries') : t('err.generic')}</Text>
        <View className="w-full max-w-sm gap-3">
          {(error === 'offline' || error === 'failed') && <Button size="lg" onPress={() => { setError(null); setAttempt(n => n + 1) }}><ButtonText>{t('common.retry')}</ButtonText></Button>}
          <Button size="lg" variant="outline" onPress={leave} testID="play-back"><ButtonText>{t('player.back')}</ButtonText></Button>
        </View>
      </SafeAreaView>
    )
  }

  const answer = round && done && !done.right ? solution(round) : null
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="w-full max-w-xl flex-1 self-center px-5">
        <View className="h-14 flex-row items-center gap-3">
          <Pressable onPress={() => (playing && at > 0 ? setAsking(true) : leave())} accessibilityRole="button" accessibilityLabel={t('play.quit')} testID="play-close" className="-ml-3 h-12 w-12 items-center justify-center rounded-full active:bg-muted"><X size={26} color="#6b6880" /></Pressable>
          <Progress value={queue.length ? (at + (done ? 1 : 0)) / queue.length : 0} />
        </View>
        {round
          ? (
              <Animated.View key={at} entering={FadeIn.duration(180)} className="flex-1 gap-4 pt-2" style={{ paddingBottom: done ? 0 : Math.max(bottom, 16) }}>
                {again && !done && <View className="flex-row items-center gap-1.5"><RotateCcw size={16} color="#ea580c" /><Text className="font-body-bold text-sm text-flame">{t('play.repeat')}</Text></View>}
                <View className="flex-row items-center gap-3">
                  <Heading size="xl" className="flex-1 leading-tight">{t(`ask.${round.ask}`, round.vars)}</Heading>
                  {round.game !== 'meet' && round.say?.url && round.ask !== 'spell' && round.ask !== 'sentence' && (
                    <Pressable onPress={() => speak(round.say)} accessibilityRole="button" accessibilityLabel={t('play.listen')} className="h-12 w-12 items-center justify-center rounded-full bg-secondary active:opacity-70"><Volume2 size={24} color="#7c3aed" /></Pressable>
                  )}
                </View>
                {face && <View className="items-center"><CardFace face={face} size="lg" /></View>}
                <Game round={round} done={done} onMove={onMove} />
              </Animated.View>
            )
          : (
              <View className="flex-1 items-center justify-center gap-5">
                {notSaved
                  ? (
                      <>
                        <Mascot name="oops" size={120} />
                        <Text className="text-center text-lg text-foreground">{t('play.saveFailed')}</Text>
                        <Button size="lg" onPress={save} isDisabled={saving}>{saving ? <ButtonSpinner color="white" /> : <ButtonText>{t('common.retry')}</ButtonText>}</Button>
                      </>
                    )
                  : <ActivityIndicator size="large" color="#7c3aed" />}
              </View>
            )}
      </View>

      {done && round && (
        <Animated.View
          entering={SlideInDown.duration(240).easing(Easing.bezier(0.23, 1, 0.32, 1))}
          className={done.right ? 'bg-success-soft' : 'bg-flame-soft'}
          style={{ paddingBottom: Math.max(bottom, 16) }}
          accessibilityLiveRegion="polite"
          testID={done.right ? 'right' : 'wrong'}
        >
          <View className="w-full max-w-xl gap-3 self-center px-5 pt-4">
            <View className="flex-row items-center gap-3">
              <View className={`h-11 w-11 items-center justify-center rounded-full ${done.right ? 'bg-success' : 'bg-flame'}`}>
                {done.right ? <Check size={26} color="white" strokeWidth={3.5} /> : <RotateCcw size={22} color="white" strokeWidth={3} />}
              </View>
              <View className="flex-1">
                <Text className={`font-heading text-xl ${done.right ? 'text-success-strong' : 'text-flame'}`}>{done.right ? pickText(locale, 'right', at) : t('play.wrong')}</Text>
                {!done.right && answer && <Text className="font-body-semibold text-base text-foreground">{t('play.answer')}: {answer}</Text>}
                {!done.right && !again && <Text className="text-sm text-foreground">{t('play.wrongSub')}</Text>}
              </View>
            </View>
            <Button size="lg" variant={done.right ? 'positive' : 'default'} onPress={next} testID="next"><ButtonText>{t('play.next')}</ButtonText></Button>
          </View>
        </Animated.View>
      )}

      <Sheet open={asking} onClose={() => setAsking(false)}>
        <View className="items-center gap-2"><Mascot name="think" size={100} /><Heading size="xl">{t('play.leave')}</Heading><Text className="text-muted-foreground">{t('play.leaveSub')}</Text></View>
        <Button size="lg" onPress={() => setAsking(false)}><ButtonText>{t('play.stay')}</ButtonText></Button>
        <Button size="lg" variant="ghost" onPress={() => { setAsking(false); leave() }} testID="play-quit"><ButtonText>{t('play.quit')}</ButtonText></Button>
      </Sheet>
    </SafeAreaView>
  )
}

function Progress({ value }: { value: number }) {
  const w = useSharedValue(0)
  useEffect(() => { w.set(withTiming(value, { duration: 350, easing: Easing.bezier(0.23, 1, 0.32, 1) })) }, [value, w])
  const style = useAnimatedStyle(() => ({ width: `${w.get() * 100}%` }))
  return (
    <View className="h-4 flex-1 overflow-hidden rounded-full bg-muted" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <Animated.View style={style} className="h-full rounded-full bg-success"><View className="mx-2 mt-1 h-1 rounded-full bg-white/40" /></Animated.View>
    </View>
  )
}

function Results({ result: r, review, title }: { result: PlayResult, review: boolean, title: string }) {
  const { t } = useI18n()
  return (
    <SafeAreaView className="flex-1 bg-background" testID="results">
      <View className="w-full max-w-xl flex-1 self-center px-6 pb-4">
        <View className="flex-1 items-center justify-center gap-5">
          <View className="h-24 flex-row items-end justify-center">
            {[1, 2, 3].map(n => <Earned key={n} n={n} on={n <= r.stars} />)}
          </View>
          <Mascot name={r.stars === 3 ? 'trophy' : 'cheer'} size={170} />
          <View className="items-center gap-1">
            <Heading size="2xl" className="text-center">{r.correct === r.total ? t('play.perfect') : t('play.done')}</Heading>
            <Text className="text-center text-base text-muted-foreground">{review ? t('play.review') : title}</Text>
            <Text className="text-center text-base text-muted-foreground">{t('play.of', { n: r.correct, m: r.total })}</Text>
          </View>
          <View className="flex-row flex-wrap justify-center gap-x-7 gap-y-2">
            <View className="flex-row items-center gap-1.5"><Zap size={26} color="#f5b400" fill="#f5b400" /><Text className="font-heading text-2xl text-foreground">+{r.xp} XP</Text></View>
            {r.coins > 0 && <View className="flex-row items-center gap-1.5"><Mascot name="coin" size={28} /><Text className="font-heading text-2xl text-foreground">+{r.coins}</Text></View>}
          </View>
          {r.streakUp && <View className="flex-row items-center gap-2 rounded-2xl bg-flame-soft px-4 py-2.5"><Flame size={24} color="#f97316" fill="#f97316" /><Text className="font-body-bold text-base text-foreground">{t('play.streak', { n: r.streak })}</Text></View>}
          {r.chest && <Text className="text-center font-body-bold text-base text-primary">{t('play.chest')}</Text>}
        </View>
        <Button size="lg" onPress={leave} testID="results-next"><ButtonText>{t('play.next')}</ButtonText></Button>
      </View>
    </SafeAreaView>
  )
}

/** How a game that is an exercise went: passed or not, and what to do next. */
function ExerciseResults({ result: r, id, title, onAgain }: { result: PlayResult, id: string, title: string, onAgain: () => void }) {
  const { t, locale } = useI18n()
  const { data } = useApi<ExerciseView>(`/api/exercises/${id}`, { lang: locale })
  const next = data?.next ?? null
  const more = !!data && (data.tries === null || data.used < data.tries)
  const retry = !r.passed && more
  const main = retry || !!next
  return (
    <SafeAreaView className="flex-1 bg-background" testID="results">
      <View className="w-full max-w-xl flex-1 self-center px-6 pb-4">
        <View className="flex-1 items-center justify-center gap-5">
          <Mascot name={r.passed ? 'cheer' : 'flag'} size={160} />
          <View className="items-center gap-1">
            <Heading size="2xl" className="text-center">{t(r.passed ? 'task.passed' : 'task.failed')}</Heading>
            <Text className="text-center text-base text-muted-foreground">{r.passed || !data ? title : t('task.need', { n: data.pass })}</Text>
          </View>
          <Ring percent={r.percent} size={112} plain />
          <View className="flex-row flex-wrap justify-center gap-x-7 gap-y-2">
            <View className="flex-row items-center gap-1.5"><Check size={26} color="#0bc270" strokeWidth={3} /><Text className="font-heading text-2xl text-foreground">{r.correct}/{r.total}</Text></View>
            <View className="flex-row items-center gap-1.5"><Zap size={26} color="#f5b400" fill="#f5b400" /><Text className="font-heading text-2xl text-foreground">+{r.xp} XP</Text></View>
            {r.coins > 0 && <View className="flex-row items-center gap-1.5"><Mascot name="coin" size={28} /><Text className="font-heading text-2xl text-foreground">+{r.coins}</Text></View>}
          </View>
          {r.streakUp && <View className="flex-row items-center gap-2 rounded-2xl bg-flame-soft px-4 py-2.5"><Flame size={24} color="#f97316" fill="#f97316" /><Text className="font-body-bold text-base text-foreground">{t('play.streak', { n: r.streak })}</Text></View>}
        </View>
        <View className="gap-3">
          {retry
            ? <Button size="lg" onPress={onAgain} testID="again"><ButtonText>{t('task.retry')}</ButtonText></Button>
            : !!next && <Button size="lg" onPress={() => goTo({ pathname: '/exercise/[id]', params: { id: String(next) } })} testID="next-exercise"><ButtonText>{t('task.next')}</ButtonText></Button>}
          <Button size="lg" variant={main ? 'outline' : 'default'} onPress={() => (data ? goTo({ pathname: '/lesson/[id]', params: { id: String(data.lesson.id) } }) : leave())} testID="back-to-lesson"><ButtonText>{t('les.backToLesson')}</ButtonText></Button>
        </View>
      </View>
    </SafeAreaView>
  )
}

/** A star that pops in, one after another. */
function Earned({ n, on }: { n: number, on: boolean }) {
  const s = useSharedValue(on ? 0 : 1)
  useEffect(() => { if (on) s.set(withDelay(150 + n * 220, withSpring(1, { duration: 500, dampingRatio: 0.55 }))) }, [on, n, s])
  const style = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }))
  return <Animated.View style={[{ marginBottom: n === 2 ? 18 : 0 }, style]}><Star size={n === 2 ? 76 : 60} on={on} /></Animated.View>
}
