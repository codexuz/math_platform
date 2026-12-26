/** Tug of war: a rival (any learner of the course, a friend with a code, or the bot) gets the same questions for a minute. */
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, Pressable, ScrollView, Share, useWindowDimensions, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { Bot, ChevronRight, CircleCheck, CircleX, Plus, RotateCcw, Send, Swords, Timer, Users } from 'lucide-react-native'
import { ARCADE_LOOK, ARCADE_PAUSE } from '@site/shared/look'
import { Player, Pullers, Rope } from '@/components/arcade/match'
import { Pick, type Done } from '@/components/arcade/pick'
import { Fold } from '@/components/fold'
import { Mascot } from '@/components/mascot'
import { Sheet } from '@/components/sheet'
import { Notice } from '@/components/state'
import { CloseButton } from '@/components/top-bar'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { Heading } from '@/components/ui/heading'
import { Input, InputField } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { gameSound } from '@/lib/game-sound'
import { cheer, oops, thud } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack } from '@/lib/nav'
import { progressed } from '@/lib/progress'
import { useTug } from '@/lib/tug'

type Mode = 'random' | 'friend' | 'join' | 'bot'
const LOBBY = [['random', Swords], ['friend', Users], ['bot', Bot]] as const
const leave = () => goBack('/missions')

export default function TugOfWar() {
  const { t, locale } = useI18n()
  const { refreshMe } = useAuth()
  const { bottom } = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const ink = useInk()
  const [busy, setBusy] = useState<Mode | 'rematch' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [friend, setFriend] = useState(false)
  const [code, setCode] = useState('')
  const [asking, setAsking] = useState(false)
  const [done, setDone] = useState<Done>(null)
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined)
  const tug = useTug({
    over: () => {
      setDone(null)
      setAsking(false)
      gameSound('game_end')
      cheer()
      progressed()
      void refreshMe()
    },
    gone: () => {
      tug.open(null)
      setError(t('tug.noRoom'))
    },
  })
  const { phase, view, questions, answers } = tug
  const fighting = phase === 'ready' || phase === 'match'
  useEffect(() => () => clearTimeout(pause.current), [])

  const close = () => {
    if (fighting) setAsking(true)
    else if (phase === 'lobby') leave()
    else tug.quit()
  }
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'lobby') return false
      if (phase === 'ready' || phase === 'match') setAsking(true)
      else tug.quit()
      return true
    })
    return () => sub.remove()
  }, [phase, tug])

  const message = (e: unknown) => (e instanceof ApiError && e.status === 409 ? t('games.few') : e instanceof ApiError && e.status === 404 ? t('tug.noRoom') : e instanceof ApiError && e.code === 'offline' ? t('common.offline') : t('games.failed'))
  async function start(mode: Mode) {
    if (busy) return
    setBusy(mode)
    setError(null)
    try {
      const r = await api<{ id: number }>('/api/games/tug', { body: { mode, lang: locale, ...(mode === 'join' ? { code } : {}) } })
      setFriend(false)
      setCode('')
      setDone(null)
      tug.open(r.id)
    } catch (e) {
      setError(message(e))
    }
    setBusy(null)
  }
  async function press(what: 'bot' | 'rematch') {
    setBusy(what)
    setError(null)
    await tug.press(what).catch(e => setError(message(e)))
    setBusy(null)
  }
  function answer(i: number) {
    if (done || phase !== 'match' || !question) return
    const right = question.right === i
    tug.answer(i)
    setDone({ move: i, right })
    gameSound(right ? 'correct' : 'wrong')
    if (right) thud()
    else oops()
    pause.current = setTimeout(() => setDone(null), ARCADE_PAUSE.tug[right ? 'right' : 'wrong'])
  }

  const at = answers.length - (done ? 1 : 0)
  const question = questions[at]
  const rival = view?.rival?.bot ? t('tug.botName') : view?.rival?.name || t('tug.rival')
  const { from, to } = ARCADE_LOOK.tug
  const wide = Math.min(width, 576)
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background" testID={`tug-phase-${phase}`}>
      <View className="w-full max-w-xl flex-1 self-center">
        <View className="h-14 flex-row items-center gap-3 px-5">
          <CloseButton onPress={close} label={t('games.close')} testID="tug-close" />
          <Text numberOfLines={1} className="min-w-0 flex-1 font-heading text-lg text-foreground">{t('games.tug')}</Text>
          {phase === 'match' && (
            <View className={`flex-row items-center gap-1 rounded-full px-3 py-1 ${tug.left <= 10 ? 'bg-destructive/10' : 'bg-muted'}`} accessible accessibilityLabel={t('games.seconds', { n: tug.left })}>
              <Timer size={18} color={tug.left <= 10 ? ink.danger : ink.text} />
              <Text className={`font-heading text-base leading-tight ${tug.left <= 10 ? 'text-destructive' : 'text-foreground'}`} testID="clock">{tug.left}</Text>
            </View>
          )}
        </View>
        {tug.lost && <View className="mx-5 mb-2 rounded-xl bg-destructive/10 px-4 py-2" accessibilityLiveRegion="polite"><Text className="text-sm text-destructive">{t('tug.offline')}</Text></View>}

        {phase === 'lobby' && (
          <ScrollView contentContainerClassName="gap-4 px-5 pb-8" alwaysBounceVertical={false}>
            <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 18 }}>
              <View className="items-center"><Pullers width={Math.min(270, wide - 90)} /></View>
              <Text className="mt-3 text-base leading-snug text-white">{t('tug.lead')}</Text>
            </LinearGradient>
            <View className="gap-2.5">
              {LOBBY.map(([mode, Icon]) => (
                <Option key={mode} title={t(`tug.${mode}`)} hint={t(`tug.${mode}Hint`)} icon={busy === mode ? <ActivityIndicator color={ink.primary} /> : <Icon size={22} color={ink.primary} />} onPress={() => { setError(null); if (mode === 'friend') setFriend(true); else void start(mode) }} testID={`tug-${mode}`} />
              ))}
            </View>
            {!friend && <Notice text={error} testID="tug-error" />}
          </ScrollView>
        )}

        {(phase === 'searching' || phase === 'hosting') && (
          <View className="flex-1 px-5" style={{ paddingBottom: Math.max(bottom, 16) }}>
            <View className="flex-1 items-center justify-center gap-3.5">
              <Mascot name="think" size={132} />
              {phase === 'searching'
                ? <><Heading size="xl" className="text-center">{t('tug.searching')}</Heading><Text className="text-center text-base text-muted-foreground">{t('tug.botSoon', { n: Math.ceil((view?.botIn ?? 0) / 1000) })}</Text></>
                : view?.code && !view.rival
                  ? (
                      <>
                        <Heading size="xl" className="text-center">{t('tug.tell')}</Heading>
                        <View className="flex-row gap-2.5" accessible accessibilityLabel={view.code.split('').join(' ')} testID="code">
                          {view.code.split('').map((d, i) => <View key={i} className="h-17 w-14 items-center justify-center rounded-2xl border-2 border-primary/30 bg-secondary"><Text className="font-heading text-primary" style={{ fontSize: 34, lineHeight: 42 }}>{d}</Text></View>)}
                        </View>
                        <View className="flex-row items-center gap-2"><ActivityIndicator size="small" color={ink.muted} /><Text className="shrink text-base text-muted-foreground">{t('tug.waiting')}</Text></View>
                      </>
                    )
                  : <><Heading size="xl" className="text-center">{t('tug.joined')}</Heading><Text className="text-center text-base text-muted-foreground">{t('tug.away')}</Text></>}
              <Notice text={error} />
            </View>
            <View className="gap-2.5">
              {phase === 'searching' && <Button size="lg" onPress={() => press('bot')} isDisabled={!!busy} testID="bot-now">{busy === 'bot' ? <ButtonSpinner color="white" /> : <ButtonText>{t('tug.botNow')}</ButtonText>}</Button>}
              {!!view?.code && !view.rival && <Button size="lg" onPress={() => { void Share.share({ message: t('tug.shareText', { code: view.code! }) }).catch(() => {}) }} testID="share"><Send size={19} color="white" /><ButtonText>{t('tug.share')}</ButtonText></Button>}
              <Button size="lg" variant="outline" onPress={tug.quit} testID="cancel"><ButtonText>{t('tug.cancel')}</ButtonText></Button>
            </View>
          </View>
        )}

        {(fighting || phase === 'counting') && !!view && (
          <View className="flex-1 gap-3 px-5" style={{ paddingBottom: Math.max(bottom, 16) }}>
            <View className="flex-row justify-between">
              <Player player={view.me} name={t('tug.you')} score={tug.mine} side="left" />
              <Player player={view.rival} name={rival} score={view.theirs} side="right" />
            </View>
            <Rope mine={tug.mine} theirs={view.theirs} />
            {phase === 'match' && question
              ? <Animated.View key={at} entering={FadeIn.duration(160)} className="flex-1"><Pick item={question} done={done} onMove={answer} /></Animated.View>
              : (
                  <View className="flex-1 items-center justify-center gap-2" accessibilityLiveRegion="polite">
                    {phase === 'ready'
                      ? <><Heading size="xl">{t('tug.ready')}</Heading><Animated.View key={tug.count} entering={ZoomIn.duration(220)}><Text className="font-heading text-primary" style={{ fontSize: 84, lineHeight: 100 }}>{tug.count}</Text></Animated.View></>
                      : <><ActivityIndicator size="large" color={ink.primary} /><Text className="text-base text-muted-foreground">{t('tug.counting')}</Text></>}
                  </View>
                )}
          </View>
        )}

        {phase === 'over' && !!view && <Over tug={tug} rival={rival} busy={busy} error={error} onRematch={() => press('rematch')} onNew={() => { tug.quit(); void start('random') }} />}
        {phase === 'loading' && <View className="flex-1 items-center justify-center"><ActivityIndicator size="large" color={ink.primary} /></View>}
      </View>

      <Sheet open={friend} onClose={() => { setFriend(false); setError(null) }}>
        <Heading size="xl">{t('tug.friend')}</Heading>
        <Option title={t('tug.create')} hint={t('tug.createHint')} icon={busy === 'friend' ? <ActivityIndicator color={ink.primary} /> : <Plus size={22} color={ink.primary} />} onPress={() => start('friend')} testID="create-room" />
        <View className="gap-3 rounded-2xl border-2 border-border p-3.5">
          <View><Text className="font-heading text-base text-foreground">{t('tug.joinGame')}</Text><Text className="text-sm text-muted-foreground">{t('tug.joinHint')}</Text></View>
          <View className="flex-row gap-2.5">
            <Input className="min-w-0 flex-1" isInvalid={!!error}><InputField value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, '').slice(0, 4)); setError(null) }} keyboardType="number-pad" maxLength={4} accessibilityLabel={t('tug.codeLabel')} className="min-w-0 text-center font-heading text-xl" testID="join-code" /></Input>
            <Button onPress={() => start('join')} isDisabled={code.length !== 4 || !!busy} testID="join">{busy === 'join' ? <ButtonSpinner color="white" /> : <ButtonText>{t('tug.join')}</ButtonText>}</Button>
          </View>
          <Notice text={error} testID="tug-error" />
        </View>
      </Sheet>
      <Sheet open={asking && fighting} onClose={() => setAsking(false)}>
        <View className="items-center gap-2"><Mascot name="think" size={100} /><Heading size="xl">{t('tug.leave')}</Heading><Text className="text-muted-foreground">{t('tug.leaveSub')}</Text></View>
        <Button size="lg" onPress={() => setAsking(false)}><ButtonText>{t('play.stay')}</ButtonText></Button>
        <Button size="lg" variant="ghost" onPress={() => { setAsking(false); tug.quit() }} testID="tug-quit"><ButtonText>{t('play.quit')}</ButtonText></Button>
      </Sheet>
    </SafeAreaView>
  )
}

function Option({ title, hint, icon, onPress, testID }: { title: string, hint: string, icon: React.ReactNode, onPress: () => void, testID: string }) {
  const ink = useInk()
  return (
    <Pressable onPress={onPress} accessibilityRole="button" testID={testID} className="min-h-15 flex-row items-center gap-3 rounded-2xl border-2 border-b-4 border-border bg-card px-3 py-2 active:mt-0.5 active:border-b-2">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-secondary">{icon}</View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text numberOfLines={1} className="font-heading text-base leading-tight text-foreground">{title}</Text>
        <Text numberOfLines={1} className="text-sm leading-tight text-muted-foreground">{hint}</Text>
      </View>
      <ChevronRight size={20} color={ink.muted} />
    </Pressable>
  )
}

function Over({ tug, rival, busy, error, onRematch, onNew }: { tug: ReturnType<typeof useTug>, rival: string, busy: string | null, error: string | null, onRematch: () => void, onNew: () => void }) {
  const { t } = useI18n()
  const ink = useInk()
  const { bottom } = useSafeAreaInsets()
  const view = tug.view!
  const by = Math.abs(view.mine - view.theirs)
  const outcome = view.left || view.mine > view.theirs ? 'won' : view.mine < view.theirs ? 'lost' : 'draw'
  const given = tug.answers.flatMap((a, i) => (tug.questions[i] ? [{ q: tug.questions[i], right: tug.questions[i].right === a }] : []))
  const right = given.filter(g => g.right).length
  const facts = [['XP', `+${view.paid?.xp ?? 0}`], [t('tug.accuracy'), `${given.length ? Math.round((right / given.length) * 100) : 0}%`], [t('tug.mistakes'), String(given.length - right)]]
  return (
    <View className="flex-1" testID={`outcome-${outcome}`}>
      <ScrollView className="flex-1" contentContainerClassName="gap-4 px-5 pb-4" alwaysBounceVertical={false}>
        <View className="items-center gap-1.5">
          <Mascot name={outcome === 'won' ? 'results' : outcome === 'lost' ? 'oops' : 'cheer'} size={104} />
          <Heading size="2xl">{t(`tug.${outcome}`)}</Heading>
          <Text className="text-center text-base text-muted-foreground">{view.left ? t('tug.left') : outcome === 'won' ? t('tug.ahead', { n: by }) : outcome === 'lost' ? t('tug.behind', { n: by }) : t('tug.even')}</Text>
        </View>
        <View className="flex-row items-center justify-center gap-3">
          <Player player={view.me} name={t('tug.you')} side="left" />
          <Text className="font-heading text-foreground" style={{ fontSize: 32, lineHeight: 40 }}>{view.mine} : {view.theirs}</Text>
          <Player player={view.rival} name={rival} side="right" />
        </View>
        <View className="flex-row gap-2">
          {facts.map(([label, value]) => (
            <View key={label} className="min-w-0 flex-1 items-center rounded-2xl bg-muted px-1.5 py-2.5"><Text numberOfLines={1} className="text-sm text-muted-foreground">{label}</Text><Text className="font-heading text-lg leading-tight text-foreground">{value}</Text></View>
          ))}
        </View>
        {view.paid?.capped && <Text className="text-center text-sm text-muted-foreground">{t('games.capped')}</Text>}
        {!!given.length && (
          <Fold label={t('tug.review')} testID="tug-review">
            {given.map((g, i) => (
              <View key={i} className="flex-row items-center gap-2.5 py-1.5">
                {g.right ? <CircleCheck size={19} color={ink.success} /> : <CircleX size={19} color={ink.danger} />}
                <Text numberOfLines={1} className="min-w-0 flex-1 font-body-semibold text-base text-foreground">{g.q.show}</Text>
                <Text numberOfLines={1} className="max-w-[50%] text-base text-muted-foreground">{g.q.options[g.q.right]!.label}</Text>
              </View>
            ))}
          </Fold>
        )}
      </ScrollView>
      <View className="gap-2.5 px-5 pt-2" style={{ paddingBottom: Math.max(bottom, 16) }}>
        {view.rematch !== 'none' && <View accessibilityLiveRegion="polite" testID="rematch-state"><Text className={`text-center font-body-semibold text-base ${view.rematch === 'asked' ? 'text-primary' : 'text-muted-foreground'}`}>{t(`tug.${view.rematch === 'waiting' ? 'asking' : view.rematch}`)}</Text></View>}
        <Notice text={error} />
        {view.rematch !== 'declined' && <Button size="lg" onPress={onRematch} isDisabled={!!busy || view.rematch === 'waiting'} testID="rematch"><RotateCcw size={19} color="white" /><ButtonText>{t('tug.rematch')}</ButtonText></Button>}
        <Button size="lg" variant={view.rematch === 'declined' ? 'default' : 'outline'} onPress={onNew} isDisabled={!!busy} testID="new-rival"><ButtonText>{t('tug.newRival')}</ButtonText></Button>
      </View>
    </View>
  )
}
