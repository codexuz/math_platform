/** The map: the learner's course as islands in the sea, with what to play next in view. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, Pressable, useColorScheme, useWindowDimensions, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronDown, Flame, RotateCcw } from 'lucide-react-native'
import type { PathCourse, PathLevel, PathUnit, PathView } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { Mascot } from '@/components/mascot'
import { Sheet } from '@/components/sheet'
import { Failed, Loading } from '@/components/state'
import { Chest, Island } from '@/components/map/island'
import { GAP, islandHeight, rowY } from '@/components/map/layout'
import { CourseSheet, SUBJECT_EMOJI } from '@/components/map/course-sheet'
import { TopicSheet } from '@/components/map/topic-sheet'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cheer, oops } from '@/lib/haptics'
import { onProgress } from '@/lib/progress'
import { useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

const HEAD = 24

export default function LearnMap() {
  const { t, locale } = useI18n()
  const { me, refreshMe } = useAuth()
  const { width: screen, height } = useWindowDimensions()
  const { top } = useSafeAreaInsets()
  const dark = useColorScheme() === 'dark'
  const width = Math.min(screen, 560)
  const { data, error, loading, refreshing, reload } = useApi<PathView>('/api/path', { lang: locale, who: me?.id })
  const [picking, setPicking] = useState(false)
  const [topic, setTopic] = useState<PathLevel | null>(null)
  const [note, setNote] = useState<{ title: string, text: string, chest?: PathUnit['chest'] } | null>(null)

  const seen = useRef(false)
  useFocusEffect(useCallback(() => {
    if (seen.current) {
      reload(true)
      void refreshMe()
    }
    seen.current = true
  }, [reload, refreshMe]))

  useEffect(() => onProgress(() => reload(true)), [reload])

  const units = data?.units
  const offsets = useMemo(() => {
    const out: number[] = []
    for (const i of (units ?? []).keys()) out.push(i ? out[i - 1]! + islandHeight(units![i - 1]!.levels.length) + GAP : HEAD)
    return out
  }, [units])
  // The level to play next, and how far down it is.
  const next = useMemo(() => {
    for (const [ui, u] of (units ?? []).entries()) {
      const li = u.levels.findIndex(l => l.state === 'open' && !l.premium)
      if (li >= 0) return { id: u.levels[li]!.id, ui, y: offsets[ui]! + rowY(li) }
    }
    return null
  }, [units, offsets])

  const onLevel = useCallback((l: PathLevel) => {
    if (l.premium || l.state === 'locked') {
      oops()
      return setNote({ title: l.title, text: t(l.premium ? 'map.premium' : 'map.locked') })
    }
    if (l.kind === 'topic') return setTopic(l)
    router.push({ pathname: '/play/[id]', params: { id: String(l.id) } })
  }, [t])

  const onChest = useCallback(async (u: PathUnit) => {
    if (u.chest !== 'ready') return setNote({ title: t('map.chest'), text: u.chest === 'taken' ? t('missions.taken') : t('map.chestLocked'), chest: u.chest })
    try {
      const { coins } = await api<{ coins: number }>('/api/path/chest', { method: 'POST', body: { unitId: u.id } })
      cheer()
      setNote({ title: t('map.chestGot', { n: coins }), text: t('map.chest'), chest: 'taken' })
      void refreshMe()
    } catch {
      setNote({ title: t('map.chest'), text: t('err.generic') })
    }
    reload(true)
  }, [t, reload, refreshMe])

  async function pick(c: PathCourse) {
    setPicking(false)
    if (c.id === data?.course.id) return
    await api('/api/path/course', { method: 'PUT', body: { courseId: c.id } }).catch(() => {})
    reload(true)
  }

  return (
    <View className="flex-1 bg-sea">
      <View className="z-10 bg-card" style={{ paddingTop: top, boxShadow: '0 2px 8px rgba(22, 48, 74, 0.18)' }}>
        <View className="h-16 w-full max-w-xl flex-row items-center gap-2 self-center px-4">
          <Pressable onPress={() => setPicking(true)} disabled={!data} accessibilityRole="button" accessibilityLabel={`${t('map.courses')} ${data?.course.title ?? ''}`} testID="pick-course" className="h-12 shrink flex-row items-center gap-2 active:opacity-70">
            {data && <Text style={{ fontSize: 26, lineHeight: 34 }}>{SUBJECT_EMOJI[data.course.subject]}</Text>}
            <Text numberOfLines={1} className="shrink font-heading text-lg text-foreground">{data?.course.title}</Text>
            <ChevronDown size={20} color="#6b6880" />
          </Pressable>
          <View className="flex-1" />
          <View className="flex-row items-center gap-1" accessible accessibilityLabel={t('play.streak', { n: me?.streak ?? 0 })}>
            <Flame size={22} color={me?.streak ? '#f97316' : '#a8a3be'} fill={me?.streak ? '#f97316' : 'transparent'} />
            <Text className="font-heading text-base text-foreground">{me?.streak ?? 0}</Text>
          </View>
          <View className="ml-2 flex-row items-center gap-1" accessible testID="coins">
            <Mascot name="coin" size={22} />
            <Text className="font-heading text-base text-foreground">{me?.coins ?? 0}</Text>
          </View>
        </View>
      </View>

      {loading && !data
        ? <Loading />
        : !data
            ? <View className="m-5 rounded-3xl bg-card"><Failed code={error ?? 'failed'} onRetry={reload} /></View>
            : (
                <FlatList
                  key={data.course.id}
                  data={data.units}
                  keyExtractor={u => String(u.id)}
                  style={{ width, alignSelf: 'center' }}
                  contentContainerStyle={{ paddingTop: HEAD, paddingBottom: 40 }}
                  showsVerticalScrollIndicator={false}
                  getItemLayout={(_, i) => ({ length: islandHeight(data.units[i]!.levels.length) + GAP, offset: offsets[i]!, index: i })}
                  contentOffset={{ x: 0, y: Math.max(0, (next?.y ?? 0) - height * 0.42) }}
                  initialNumToRender={(next?.ui ?? 0) + 2}
                  windowSize={5}
                  onRefresh={reload}
                  refreshing={refreshing}
                  ListEmptyComponent={<Text className="py-16 text-center text-foreground">{t('map.empty')}</Text>}
                  renderItem={({ item: u, index }) => (
                    <Island
                      unit={u} index={index} width={width} dark={dark} currentId={next?.id ?? null}
                      startLabel={t('map.start')}
                      subtitle={`${data.course.subject === 'exam' ? '' : `${t('map.grade', { n: u.grade })}, `}${t('map.levels', { done: u.levels.filter(l => l.state === 'done').length, total: u.levels.length })}`}
                      chestLabel={t('map.chest')}
                      onLevel={onLevel} onChest={onChest}
                    />
                  )}
                />
              )}

      {!!data?.due && (
        <View className="absolute bottom-4 left-0 right-0 items-center" pointerEvents="box-none">
          <Button onPress={() => router.push({ pathname: '/play/[id]', params: { id: 'review', course: String(data.course.id) } })} testID="due">
            <RotateCcw size={18} color="white" />
            <ButtonText>{t('map.due', { n: data.due })}</ButtonText>
          </Button>
        </View>
      )}

      <CourseSheet open={picking} onClose={() => setPicking(false)} courses={data?.courses ?? []} current={data?.course.id ?? null} onPick={pick} />
      <TopicSheet level={topic} onClose={() => setTopic(null)} />
      <Sheet open={!!note} onClose={() => setNote(null)} testID="note">
        <View className="items-center gap-3 py-2">
          {note?.chest ? <Chest state={note.chest} size={130} /> : <Mascot name="think" size={110} />}
          <Heading size="xl" className="text-center">{note?.title}</Heading>
          <Text className="text-center text-base text-muted-foreground">{note?.text}</Text>
        </View>
        <Button size="lg" onPress={() => setNote(null)} testID="note-ok"><ButtonText>{t('play.got')}</ButtonText></Button>
      </Sheet>
    </View>
  )
}
