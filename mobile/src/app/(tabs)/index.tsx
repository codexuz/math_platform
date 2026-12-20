/**
 * Home: the greeting, streak, XP and coins, today's goal and week, the topic to carry on with,
 * today's tasks and the weekly rank — from the same endpoints as the website's home.
 */
import { Pressable, View } from 'react-native'
import { useCallback, useRef } from 'react'
import { router, useFocusEffect } from 'expo-router'
import { ChevronRight, Flame, Play, Trophy, Zap } from 'lucide-react-native'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Card } from '@/components/ui/card'
import { Progress, ProgressFilledTrack } from '@/components/ui/progress'
import { Icon } from '@/components/ui/icon'
import { Screen } from '@/components/screen'
import { Mascot } from '@/components/mascot'
import { Failed, Loading } from '@/components/state'
import { useApi } from '@/lib/use-api'
import { useAuth } from '@/lib/auth'
import { pick, useI18n } from '@/lib/i18n'
import { openWeb } from '@/lib/open-web'

interface Game {
  coins: number
  dailyGoal: number
  todayXp: number
  xp: number
  streak: number
  activeToday: boolean
  week: { day: string, active: boolean, today: boolean, future: boolean }[]
  quests: { id: number, target: number, coins: number, title: { uz: string, ru: string, en: string }, value: number, done: boolean }[]
  rank: { rank: number | null, xp: number, players: number }
}
interface Lessons { resume: { id: number, title: string, started: boolean, course: { slug: string, title: string, pct: number } } | null }

export default function Home() {
  const { t, locale } = useI18n()
  const { me } = useAuth()
  const game = useApi<Game>('/api/game')
  const lessons = useApi<Lessons>('/api/lessons', { lang: locale })
  const refresh = () => { game.reload(); lessons.reload() }
  // Back from a lesson or a test in the web view: XP, the streak and progress may have changed.
  const seen = useRef(false)
  const { reload: reloadGame } = game
  const { reload: reloadLessons } = lessons
  useFocusEffect(useCallback(() => {
    if (seen.current) { reloadGame(true); reloadLessons(true) }
    seen.current = true
  }, [reloadGame, reloadLessons]))
  const g = game.data
  const days = t('game.weekLetters').split(',')

  return (
    <Screen onRefresh={refresh} refreshing={game.refreshing}>
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Heading size="xl">{t('app.greeting', { name: me?.name?.split(' ')[0] ?? '' })}</Heading>
          <Text className="mt-0.5 text-sm text-muted-foreground">{t('app.greetSub')}</Text>
        </View>
        <Mascot name="wave" size={64} />
      </View>

      {game.loading
        ? <Loading />
        : game.error && !g
          ? <Failed code={game.error} onRetry={refresh} />
          : g && (
            <>
              <View className="flex-row gap-3">
                <Stat icon={<Icon as={Flame} className="h-5 w-5 text-flame" />} value={g.streak} label={t('home.streak')} tone="bg-flame-soft" />
                <Stat icon={<Icon as={Zap} className="h-5 w-5 text-xp" />} value={g.xp} label={t('home.xp')} tone="bg-xp-soft" />
                <Stat icon={<Mascot name="coin" size={20} />} value={g.coins} label={t('home.coins')} tone="bg-xp-soft" />
              </View>

              <Card className="gap-4 p-5">
                <View className="flex-row items-center justify-between">
                  <Text className="font-body-bold text-base text-foreground">{t('home.goal')}</Text>
                  <Text className="font-body-bold text-sm text-primary">{t('home.goalOf', { now: g.todayXp, goal: g.dailyGoal })}</Text>
                </View>
                <Progress value={Math.min(100, (g.todayXp / Math.max(1, g.dailyGoal)) * 100)}>
                  <ProgressFilledTrack />
                </Progress>
                <View className="flex-row justify-between">
                  {g.week.map((d, i) => (
                    <View key={d.day} className="items-center gap-1.5">
                      <View className={`h-8 w-8 items-center justify-center rounded-full ${d.active ? 'bg-flame' : d.today ? 'border-2 border-flame bg-flame-soft' : 'bg-muted'}`}>
                        {d.active && <Flame size={16} color="white" />}
                      </View>
                      <Text className={`text-xs ${d.today ? 'font-body-bold text-foreground' : 'text-muted-foreground'}`}>{days[i]}</Text>
                    </View>
                  ))}
                </View>
                <Text className="text-sm text-muted-foreground">{g.activeToday ? t('game.streakDone') : t('game.streakTodo')}</Text>
              </Card>

              {lessons.data?.resume && (
                <Pressable onPress={() => openWeb(`/app/lesson/${lessons.data!.resume!.id}`)} accessibilityRole="button" testID="resume">
                  <View className="overflow-hidden rounded-3xl bg-primary p-5">
                    <View className="flex-row items-center gap-4">
                      <View className="flex-1 gap-1">
                        <Text className="text-xs font-body-bold uppercase text-white/80">{lessons.data.resume.course.title}</Text>
                        <Text className="font-heading text-lg text-white" numberOfLines={2}>{lessons.data.resume.title}</Text>
                      </View>
                      <Mascot name="read" size={72} />
                    </View>
                    <View className="mt-4 flex-row items-center justify-between">
                      <View className="mr-4 h-2 flex-1 overflow-hidden rounded-full bg-white/25">
                        <View className="h-2 rounded-full bg-white" style={{ width: `${lessons.data.resume.course.pct}%` }} />
                      </View>
                      <View className="flex-row items-center gap-1 rounded-xl bg-white px-3 py-2">
                        <Play size={14} color="#7c3aed" fill="#7c3aed" />
                        <Text className="font-body-bold text-sm text-primary">{lessons.data.resume.started ? t('home.continue') : t('home.startTopic')}</Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              )}

              <Pressable onPress={() => router.navigate('/tests')} accessibilityRole="button" testID="home-tests">
                <Card className="flex-row items-center gap-4 p-5">
                  <Mascot name="flag" size={64} />
                  <View className="flex-1 gap-1">
                    <Text className="font-body-bold text-base text-foreground">{t('home.tests')}</Text>
                    <Text className="text-sm text-muted-foreground">{t('home.testsSub')}</Text>
                  </View>
                  <ChevronRight size={20} color="#6b6880" />
                </Card>
              </Pressable>

              {g.quests.length > 0 && (
                <View className="gap-3">
                  <Text className="font-heading text-lg text-foreground">{t('home.quests')}</Text>
                  <Card className="p-2">
                    {g.quests.map((q, i) => (
                      <View key={q.id} className={`flex-row items-center gap-3 p-3 ${i ? 'border-t border-border' : ''}`}>
                        <View className={`h-10 w-10 items-center justify-center rounded-xl ${q.done ? 'bg-success-soft' : 'bg-secondary'}`}>
                          <Icon as={Zap} className={`h-5 w-5 ${q.done ? 'text-success-strong' : 'text-primary'}`} />
                        </View>
                        <View className="flex-1 gap-1.5">
                          <Text className="font-body-semibold text-sm text-foreground">{pick(q.title, locale).replace('{n}', String(q.target))}</Text>
                          <Progress value={Math.min(100, (q.value / q.target) * 100)} className="h-1.5">
                            <ProgressFilledTrack className={q.done ? 'bg-success' : ''} />
                          </Progress>
                        </View>
                        <View className="flex-row items-center gap-1">
                          <Mascot name="coin" size={16} />
                          <Text className="font-body-bold text-xs text-foreground">{q.coins}</Text>
                        </View>
                      </View>
                    ))}
                  </Card>
                </View>
              )}

              <Pressable onPress={() => openWeb('/app/ranking')} accessibilityRole="button">
              <Card className="flex-row items-center gap-4 p-5">
                <View className="h-12 w-12 items-center justify-center rounded-2xl bg-xp-soft">
                  <Trophy size={24} color="#f5b400" />
                </View>
                <View className="flex-1">
                  <Text className="font-body-bold text-base text-foreground">{t('home.rank')}</Text>
                  <Text className="text-sm text-muted-foreground">{g.rank.rank ? t('ranking.youAre', { n: g.rank.players, rank: g.rank.rank, xp: g.rank.xp }) : t('ranking.join')}</Text>
                </View>
                <ChevronRight size={20} color="#6b6880" />
              </Card>
              </Pressable>
            </>
          )}
    </Screen>
  )
}

function Stat({ icon, value, label, tone }: { icon: React.ReactNode, value: number, label: string, tone: string }) {
  return (
    <View className={`flex-1 gap-1 rounded-2xl p-4 ${tone}`}>
      {icon}
      <Text className="font-heading text-2xl text-foreground">{value}</Text>
      <Text className="text-xs text-muted-foreground">{label}</Text>
    </View>
  )
}
