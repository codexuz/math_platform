/**
 * A lesson: its name and how much of it is done, then its parts one under another (the lecture, the
 * words, the exercises) with Böta saying what comes next. When the last part is done it celebrates.
 */
import { useEffect, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { router, useIsFocused, useLocalSearchParams } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BookOpen, CalendarClock, Check, ChevronRight, Clock3, Languages, PencilLine, Play, type LucideIcon } from 'lucide-react-native'
import type { LessonHub } from '@site/shared/utils/exercises'
import { whenText } from '@site/shared/utils/when'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { Mascot } from '@/components/mascot'
import { Ring } from '@/components/map/ring'
import { Says } from '@/components/says'
import { Sheet } from '@/components/sheet'
import { Empty, Failed, Loading } from '@/components/state'
import { CloseButton, Foot, TopBar } from '@/components/top-bar'
import { cheer as buzz } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack, goHome } from '@/lib/nav'
import { useFresh } from '@/lib/use-fresh'

type PartKey = 'theory' | 'vocabulary' | 'exercises'
interface Part { key: PartKey, icon: LucideIcon, done: boolean, sub: string, note: string | null, share?: number }

export default function Lesson() {
  const { t, locale } = useI18n()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: got, error, refreshing, reload } = useFresh<LessonHub>(`/api/lessons/${id}/hub`, { lang: locale })
  const data = got?.id === Number(id) ? got : null
  // Finished since it was last seen: that is worth a celebration, whichever screen finished it.
  const [seen, setSeen] = useState<{ id: number, done: boolean } | null>(null)
  const [won, setWon] = useState(false)
  // A screen above this one may finish the lesson: the party waits until the learner is back here.
  const focused = useIsFocused()
  if (data && (seen?.id !== data.id || seen.done !== data.done)) {
    setSeen({ id: data.id, done: data.done })
    if (seen?.id === data.id && data.done) setWon(true)
  }
  useEffect(() => { if (won && focused) buzz() }, [won, focused])
  const back = () => goBack('/')

  if (!data) {
    return (
      <View className="flex-1 bg-background">
        <TopBar title="" onBack={back} />
        {error ? <Problem code={error} onRetry={reload} /> : <Loading />}
      </View>
    )
  }

  const passed = data.exercises.filter(x => x.state === 'passed').length
  const all = data.exercises.length
  const { theory, vocabulary } = data
  const parts: Part[] = [
    ...(theory ? [{ key: 'theory' as const, icon: theory.videos ? Play : BookOpen, done: theory.seen, sub: [theory.videos ? t('les.nVideos', { n: theory.videos }) : '', theory.notes ? t('hub.notes') : '', theory.files ? t('hub.nFiles', { n: theory.files }) : ''].filter(Boolean).join(', '), note: theory.seen ? t('hub.seen') : null }] : []),
    ...(vocabulary ? [{ key: 'vocabulary' as const, icon: Languages, done: vocabulary.seen, sub: t('hub.nWords', { n: vocabulary.words }), note: vocabulary.seen ? t('hub.learned') : null }] : []),
    ...(all ? [{ key: 'exercises' as const, icon: PencilLine, done: passed === all, sub: t('les.doneOf', { done: passed, total: all }), note: null, share: passed / all }] : []),
  ]
  const now = data.done ? null : parts.find(p => !p.done)?.key ?? null
  const say = data.done ? 'done' : now === 'vocabulary' ? 'words' : now === 'exercises' ? (passed ? 'more' : 'exercises') : 'theory'

  function open(p: PartKey) {
    router.push({ pathname: p === 'theory' ? '/lesson/[id]/theory' : p === 'vocabulary' ? '/lesson/[id]/vocabulary' : '/lesson/[id]/exercises', params: { id } })
  }
  function onward() {
    setWon(false)
    if (data?.next?.kind === 'lesson') router.replace({ pathname: '/lesson/[id]', params: { id: String(data.next.id) } })
    else goHome()
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <ScrollView contentContainerClassName="pb-10" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => reload()} tintColor="#7c3aed" />}>
        <Head data={data} onBack={back} />
        <View className="w-full max-w-xl gap-5 self-center px-5 pt-5">
          {!parts.length
            ? <Empty text={t('hub.empty')} />
            : (
                <>
                  <Says text={t(`hub.say.${say}`)} pose={data.done ? 'cheer' : 'mascot'} />
                  <View testID="parts">{parts.map((p, i) => <PartRow key={p.key} part={p} now={p.key === now} last={i === parts.length - 1} onPress={() => open(p.key)} />)}</View>
                </>
              )}
        </View>
      </ScrollView>
      {data.done && (
        <Foot>
          <Button size="lg" onPress={onward} testID="next-step"><ButtonText numberOfLines={1} className="shrink">{data.next?.kind === 'lesson' ? data.next.title : t('hub.path')}</ButtonText></Button>
        </Foot>
      )}
      <Sheet open={won && focused} onClose={() => setWon(false)} testID="lesson-done">
        <View className="items-center gap-3 py-2">
          <Mascot name="trophy" size={170} />
          <Heading size="2xl" className="text-center">{t('hub.done')}</Heading>
          {data.coins > 0 && <View className="flex-row items-center gap-2"><Mascot name="coin" size={28} /><Text className="font-body-bold text-lg text-foreground">{t('hub.doneCoins', { n: data.coins })}</Text></View>}
        </View>
        <Button size="lg" onPress={onward} testID="lesson-done-next"><ButtonText>{data.next?.kind === 'lesson' ? t('hub.next') : t('hub.path')}</ButtonText></Button>
      </Sheet>
    </View>
  )
}

/** Why a lesson cannot be shown. */
function Problem({ code, onRetry }: { code: string, onRetry: () => void }) {
  const { t } = useI18n()
  if (code !== 'locked' && code !== 'premium') return <Failed code={code} onRetry={onRetry} />
  return (
    <View className="items-center gap-4 px-8 py-12">
      <Mascot name="think" size={120} />
      <Text className="text-center text-lg text-foreground">{t(`map.${code}`)}</Text>
      <Button variant="outline" onPress={goHome}><ButtonText>{t('hub.path')}</ButtonText></Button>
    </View>
  )
}

function Head({ data, onBack }: { data: LessonHub, onBack: () => void }) {
  const { t, locale } = useI18n()
  const { top } = useSafeAreaInsets()
  // The moment the page was opened is near enough for "late".
  const [now] = useState(() => Date.now())
  const late = !!data.dueAt && !data.done && new Date(data.dueAt).getTime() < now
  const fact = (Icon: LucideIcon, text: string) => <View className="flex-row items-center gap-1.5"><Icon size={18} color="white" /><Text className="shrink font-body-semibold text-sm text-white">{text}</Text></View>
  return (
    <View style={{ backgroundColor: '#7c3aed', paddingTop: top }}>
      <View className="w-full max-w-xl self-center px-2 pb-6">
        <View className="h-14 justify-center px-2"><CloseButton onPress={onBack} light /></View>
        <View className="flex-row items-start gap-4 px-3">
          <View className="flex-1 gap-1.5">
            <Text className="font-body-semibold text-base text-white/85">{[data.number ? t('map.lessonN', { n: data.number }) : '', data.unit].filter(Boolean).join(', ')}</Text>
            <Heading size="2xl" className="leading-tight text-white">{data.title}</Heading>
            {!!data.summary && <Text numberOfLines={2} className="text-base leading-snug text-white/85">{data.summary}</Text>}
            <View className="mt-1.5 flex-row flex-wrap gap-x-4 gap-y-1.5">
              {!!data.minutes && fact(Clock3, t('hub.minutes', { n: data.minutes }))}
              {data.coins > 0 && !data.done && <View className="flex-row items-center gap-1.5"><Mascot name="coin" size={20} /><Text className="font-body-semibold text-sm text-white">{t('hub.coins', { n: data.coins })}</Text></View>}
              {!!data.dueAt && fact(CalendarClock, late ? t('hub.late') : t('hub.due', { at: whenText(data.dueAt, locale) }))}
            </View>
          </View>
          <Ring percent={data.done ? 100 : data.percent} size={64} />
        </View>
      </View>
    </View>
  )
}

function PartRow({ part: p, now, last, onPress }: { part: Part, now: boolean, last: boolean, onPress: () => void }) {
  const { t } = useI18n()
  const ink = useInk()
  const Icon = p.done ? Check : p.icon
  const line = p.sub ? p.sub[0]!.toUpperCase() + p.sub.slice(1) : ''
  return (
    <View className={`flex-row items-center gap-3 ${last ? '' : 'pb-3.5'}`}>
      {/* The line down to the next part, green once this one is done. */}
      {!last && <View className={`absolute bottom-0 w-1.5 rounded-full ${p.done ? 'bg-success' : 'bg-border'}`} style={{ left: 21, top: 44 }} />}
      <View
        className={`items-center justify-center rounded-full border-b-4 ${p.done || now ? '' : 'border-border bg-muted'}`}
        style={[{ width: 48, height: 48 }, p.done ? { backgroundColor: '#12a868', borderBottomColor: '#0a7d4c' } : now ? { backgroundColor: '#7c3aed', borderBottomColor: '#5b21b6' } : null]}
      >
        <Icon size={22} color={p.done || now ? 'white' : ink.muted} strokeWidth={p.done ? 3 : 2} />
      </View>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={[t(`hub.${p.key}`), p.sub, p.note].filter(Boolean).join(', ')}
        testID={`part-${p.key}`}
        className={`min-h-15 min-w-0 flex-1 flex-row items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-2 active:opacity-80 ${now ? 'border-primary bg-secondary' : 'border-border bg-card'}`}
      >
        <View className="min-w-0 flex-1 gap-0.5">
          <Text numberOfLines={1} className="font-heading text-base leading-tight text-foreground">{t(`hub.${p.key}`)}</Text>
          <Text numberOfLines={1} className="text-sm leading-tight text-muted-foreground">{line}</Text>
          {p.share !== undefined && !p.done && <View className="mt-1 h-1.5 overflow-hidden rounded-full bg-border"><View className="h-full rounded-full bg-success" style={{ width: `${p.share * 100}%` }} /></View>}
        </View>
        <ChevronRight size={20} color={ink.muted} />
      </Pressable>
    </View>
  )
}
