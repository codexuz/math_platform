/**
 * A round of a game: what it is, the round against the clock (or until the lives are gone), and the
 * result. Each answer is shown right or wrong at once; the server scores the moves again at the end.
 */
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { Flame, Heart, Timer, Trophy, Zap } from 'lucide-react-native'
import { ARCADE_LIVES, ARCADE_SECONDS, arcadeScore, comboOf, fallTime, isHit, type ArcadeGame, type ArcadeMove, type ArcadeResult, type ArcadeRound, type ArcadeView } from '@site/shared/utils/arcade'
import { ARCADE_LOOK, ARCADE_PAUSE } from '@site/shared/look'
import { Claim } from '@/components/arcade/claim'
import { GameTile } from '@/components/arcade/glyph'
import { Order } from '@/components/arcade/order'
import { Pick, type Done } from '@/components/arcade/pick'
import { Sum } from '@/components/arcade/sum'
import { Mascot } from '@/components/mascot'
import { Sheet } from '@/components/sheet'
import { Notice } from '@/components/state'
import { CloseButton } from '@/components/top-bar'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { gameSound } from '@/lib/game-sound'
import { cheer, oops, thud } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack } from '@/lib/nav'
import { progressed } from '@/lib/progress'
import { useApi } from '@/lib/use-api'

const leave = () => goBack('/missions')

export default function Arcade() {
  const { t, locale } = useI18n()
  const { refreshMe } = useAuth()
  const { bottom } = useSafeAreaInsets()
  const ink = useInk()
  const game = useLocalSearchParams<{ game: ArcadeGame }>().game
  const { data } = useApi<ArcadeView>('/api/games', { lang: locale })
  const best = data?.games.find(g => g.game === game)?.best ?? 0
  const [round, setRound] = useState<ArcadeRound | null>(null)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** What was played, until the server has it. */
  const [played, setPlayed] = useState<{ moves: ArcadeMove[], left: number } | null>(null)
  const [notSaved, setNotSaved] = useState(false)
  const [result, setResult] = useState<ArcadeResult | null>(null)

  async function start() {
    setStarting(true)
    setError(null)
    try {
      const r = await api<ArcadeRound>('/api/games', { body: { game, lang: locale } })
      setResult(null)
      setPlayed(null)
      setRound(r)
    } catch (e) {
      setError(e instanceof ApiError && e.status === 409 ? t('games.few') : e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('games.failed'))
    }
    setStarting(false)
  }
  async function save(p: { moves: ArcadeMove[], left: number }) {
    setPlayed(p)
    setNotSaved(false)
    try {
      setResult(await api<ArcadeResult>(`/api/games/${round!.id}`, { body: p }))
      gameSound('game_end')
      cheer()
      progressed()
      void refreshMe()
    } catch {
      setNotSaved(true)
    }
  }

  if (round && !played) return <Playing key={round.id} round={round} onEnd={save} />
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="w-full max-w-xl flex-1 self-center px-5" style={{ paddingBottom: Math.max(bottom, 16) }}>
        <View className="h-14 justify-center"><CloseButton onPress={leave} label={t('games.close')} testID="game-close" /></View>
        {!round
          ? (
              <View className="flex-1" testID="intro">
                <View className="flex-1 items-center justify-center gap-3.5">
                  <GameTile game={game} size={88} />
                  <Heading size="2xl" className="text-center">{t(`games.${game}`)}</Heading>
                  <Text className="text-center text-base text-muted-foreground">{t(`games.about.${game}`)}</Text>
                  {best > 0 && <Best n={best} />}
                  <Notice text={error} />
                </View>
                <Button size="lg" onPress={start} isDisabled={starting} testID="start">{starting ? <ButtonSpinner color="white" /> : <ButtonText>{t('games.start')}</ButtonText>}</Button>
              </View>
            )
          : result
            ? (
                <View className="flex-1 gap-3" testID="result">
                  <View className="flex-1 items-center justify-center gap-3.5">
                    <Mascot name={result.record && result.correct ? 'results' : result.correct ? 'cheer' : 'oops'} size={124} />
                    <Heading size="2xl" className="text-center">{result.record && result.correct ? t('games.newBest') : t('games.over')}</Heading>
                    <View className="items-center gap-1">
                      <Text className="font-heading text-primary" style={{ fontSize: 56, lineHeight: 64 }} testID="final">{result.score}</Text>
                      <Text className="text-base text-muted-foreground">{t(`games.${game === 'order' || game === 'steps' ? 'built' : 'correct'}`, { n: result.correct })}</Text>
                    </View>
                    <View className="flex-row flex-wrap justify-center gap-2">
                      {result.best > 0 && <Best n={result.best} />}
                      {result.xp > 0 && <View className="flex-row items-center gap-1.5 rounded-full bg-muted px-3 py-1.5" testID="xp"><Zap size={17} color="#f5b400" fill="#f5b400" /><Text className="font-body-bold text-base text-foreground">+{result.xp} XP</Text></View>}
                      {result.streakUp && <View className="flex-row items-center gap-1.5 rounded-full bg-flame-soft px-3 py-1.5"><Flame size={17} color="#f97316" fill="#f97316" /><Text className="font-body-bold text-base text-foreground">{t('play.streak', { n: result.streak })}</Text></View>}
                    </View>
                    {result.capped && <Text className="text-center text-sm text-muted-foreground">{t('games.capped')}</Text>}
                    <Notice text={error} />
                  </View>
                  <View className="gap-2.5">
                    <Button size="lg" onPress={start} isDisabled={starting} testID="again">{starting ? <ButtonSpinner color="white" /> : <ButtonText>{t('games.again')}</ButtonText>}</Button>
                    <Button size="lg" variant="outline" onPress={leave} testID="done"><ButtonText>{t('games.close')}</ButtonText></Button>
                  </View>
                </View>
              )
            : (
                <View className="flex-1 items-center justify-center gap-5">
                  {notSaved
                    ? (
                        <>
                          <Mascot name="oops" size={120} />
                          <Text className="text-center text-lg text-foreground">{t('play.saveFailed')}</Text>
                          <Button size="lg" onPress={() => save(played!)}><ButtonText>{t('common.retry')}</ButtonText></Button>
                        </>
                      )
                    : <ActivityIndicator size="large" color={ink.primary} />}
                </View>
              )}
      </View>
    </SafeAreaView>
  )
}

function Best({ n }: { n: number }) {
  const { t } = useI18n()
  const ink = useInk()
  return <View className="flex-row items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5"><Trophy size={16} color={ink.primary} /><Text className="font-body-bold text-base text-secondary-foreground">{t('games.best', { n })}</Text></View>
}

function Playing({ round: { game, items }, onEnd }: { round: ArcadeRound, onEnd: (p: { moves: ArcadeMove[], left: number }) => void }) {
  const { t } = useI18n()
  const ink = useInk()
  const { bottom } = useSafeAreaInsets()
  const seconds = ARCADE_SECONDS[game]
  const [left, setLeft] = useState(seconds)
  const [moves, setMoves] = useState<ArcadeMove[]>([])
  const [at, setAt] = useState(0)
  const [done, setDone] = useState<Done>(null)
  const [asking, setAsking] = useState(false)
  /** For the clock, which runs apart from what is drawn. */
  const now = useRef<{ moves: ArcadeMove[], deadline: number, left: number | null, over: boolean }>({ moves: [], deadline: 0, left: null, over: false })
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined)
  const end = useRef(onEnd)
  useEffect(() => { end.current = onEnd })

  function finish() {
    const n = now.current
    if (n.over) return
    n.over = true
    clearTimeout(pause.current)
    end.current({ moves: n.moves, left: n.left ?? 0 })
  }
  useEffect(() => {
    if (!seconds) return
    const n = now.current
    n.deadline = Date.now() + seconds * 1000
    const clock = setInterval(() => {
      // Everything is in order: the seconds left count from there, not from after the pause.
      if (n.over || n.left !== null) return
      const s = Math.max(0, (n.deadline - Date.now()) / 1000)
      setLeft(s)
      if (s) return
      n.over = true
      clearTimeout(pause.current)
      end.current({ moves: n.moves, left: 0 })
    }, 200)
    return () => clearInterval(clock)
  }, [seconds])
  useEffect(() => () => clearTimeout(pause.current), [])
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setAsking(true); return true })
    return () => sub.remove()
  }, [])

  const item = items[at]!
  const score = arcadeScore(game, items, moves)
  const lives = ARCADE_LIVES - (score.answered - score.correct)
  function onMove(move: ArcadeMove) {
    const n = now.current
    if (done || n.over) return
    const right = isHit(item, move)
    n.moves = [...moves, move]
    setMoves(n.moves)
    setDone({ move, right })
    gameSound(right ? 'correct' : 'wrong')
    if (right) thud()
    else oops()
    const last = at === items.length - 1 || (game === 'rain' && !right && lives <= 1)
    if (last && seconds) n.left = Math.max(0, (n.deadline - Date.now()) / 1000)
    pause.current = setTimeout(() => {
      if (last) return finish()
      setDone(null)
      setAt(at + 1)
    }, ARCADE_PAUSE[game][right ? 'right' : 'wrong'])
  }

  const urgent = seconds ? left <= 10 : lives <= 1
  const Icon = seconds ? Timer : Heart
  const combo = comboOf(score.run)
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="w-full max-w-xl flex-1 self-center px-5" style={{ paddingBottom: Math.max(bottom, 16) }}>
        <View className="h-14 flex-row items-center gap-3">
          <CloseButton onPress={() => (moves.length ? setAsking(true) : leave())} label={t('games.close')} testID="game-close" />
          <View className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted" accessibilityRole="progressbar" accessibilityLabel={seconds ? t('games.seconds', { n: Math.ceil(left) }) : t('games.lives', { n: lives })}>
            <View className={`h-full rounded-full ${urgent ? 'bg-destructive' : ''}`} style={{ width: `${(seconds ? left / seconds : lives / ARCADE_LIVES) * 100}%`, ...(urgent ? {} : { backgroundColor: ARCADE_LOOK[game].from }) }} />
          </View>
          <View className="min-w-12 flex-row items-center justify-end gap-1">
            <Icon size={19} color={urgent ? ink.danger : ink.text} />
            <Text className={`font-heading text-base ${urgent ? 'text-destructive' : 'text-foreground'}`} testID="left">{seconds ? Math.ceil(left) : lives}</Text>
          </View>
        </View>
        <View className="min-h-9 flex-row items-center justify-between gap-3">
          <Text numberOfLines={2} className="min-w-0 flex-1 text-sm leading-tight text-muted-foreground">{item.kind === 'claim' && item.sub ? t('games.ask.means') : t(`games.ask.${game}`)}</Text>
          {(game === 'swipe' ? combo > 1 : score.run >= 3) && (
            <Animated.View key={score.run} entering={ZoomIn.duration(180)} className="flex-row items-center gap-1 rounded-full bg-flame-soft px-2.5 py-1" testID="run"><Flame size={15} color={ink.flame} /><Text className="font-body-bold text-sm text-flame-strong">{game === 'swipe' ? `×${combo}` : score.run}</Text></Animated.View>
          )}
          <View className="rounded-full bg-muted px-3 py-1" accessible accessibilityLabel={t('games.points', { n: score.score })}><Text className="font-heading text-base leading-tight text-foreground" testID="score">{score.score}</Text></View>
        </View>
        <Animated.View key={at} entering={FadeIn.duration(180)} className="flex-1 pt-3" testID={`at-${at}`}>
          {item.kind === 'claim'
            ? <Claim item={item} done={done} onMove={onMove} />
            : item.kind === 'order'
              ? <Order item={item} done={done} onMove={onMove} />
              : item.kind === 'pick'
                ? <Pick item={item} done={done} fall={game === 'rain' ? fallTime(score.correct - (done?.right ? 1 : 0)) : undefined} onMove={onMove} />
                : <Sum item={item} done={done} onMove={onMove} />}
        </Animated.View>
      </View>
      <Sheet open={asking} onClose={() => setAsking(false)}>
        <View className="items-center gap-2"><Mascot name="think" size={100} /><Heading size="xl">{t('play.leave')}</Heading><Text className="text-muted-foreground">{t('play.leaveSub')}</Text></View>
        <Button size="lg" onPress={() => setAsking(false)}><ButtonText>{t('play.stay')}</ButtonText></Button>
        <Button size="lg" variant="ghost" onPress={() => { setAsking(false); leave() }} testID="game-quit"><ButtonText>{t('play.quit')}</ButtonText></Button>
      </Sheet>
    </SafeAreaView>
  )
}
