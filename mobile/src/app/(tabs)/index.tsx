/** The path: the learner's course as a trail of blocks, opened at what to play next. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState, type FlatList, Pressable, useColorScheme, useWindowDimensions, View } from 'react-native'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronDown, Flame, RotateCcw } from 'lucide-react-native'
import { PATH_WIDTH, pathRows, stepY, unitHeight, type PathRow } from '@site/shared/look'
import { whenText } from '@site/shared/utils/when'
import type { PathLesson, PathUnit, PathView } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { CourseSign } from '@/components/flag'
import { Mascot } from '@/components/mascot'
import { Sheet } from '@/components/sheet'
import { Failed, Loading } from '@/components/state'
import { Chest } from '@/components/map/chest'
import { Ring } from '@/components/map/ring'
import { Unit } from '@/components/map/unit'
import { CourseSheet } from '@/components/map/course-sheet'
import { StepSheet } from '@/components/map/step-sheet'
import { usePopup } from '@/components/popup'
import { StoriesBar, STORIES_HEIGHT, useStories } from '@/components/stories/bar'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cheer, oops } from '@/lib/haptics'
import { onProgress } from '@/lib/progress'
import { useI18n } from '@/lib/i18n'
import { useApi } from '@/lib/use-api'

export default function LearnMap() {
  const { t, locale } = useI18n()
  const { me, refreshMe } = useAuth()
  const { width: screen, height } = useWindowDimensions()
  const { top } = useSafeAreaInsets()
  const dark = useColorScheme() === 'dark'
  const width = Math.min(screen, PATH_WIDTH)
  const { data, error, loading, refreshing, reload } = useApi<PathView>('/api/path', { lang: locale, who: me?.id })
  const [picking, setPicking] = useState(false)
  const [step, setStep] = useState<PathLesson | null>(null)
  const [note, setNote] = useState<{ title: string, text: string, chest?: PathUnit['chest'] } | null>(null)

  const stories = useStories()
  const row = stories.list.length ? STORIES_HEIGHT : 0
  // The stories lie over the top of the trail: they go up with it as the learner goes down, and come back on the way up.
  const away = useSharedValue(0)
  const last = useSharedValue<number | null>(null)
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const y = e.contentOffset.y
      const before = last.get()
      last.set(y)
      // The first word is the list finding its place.
      if (before === null) return
      away.set(y <= 0 ? 0 : Math.max(0, Math.min(row, away.get() + y - before)))
    },
  }, [row])
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: -away.get() }] }))

  // News, once the path stands and whenever the app is opened again; the server knows how often a learner may get it.
  const popup = usePopup()
  const here = useRef(false)
  useFocusEffect(useCallback(() => {
    here.current = true
    return () => { here.current = false }
  }, []))
  const free = useRef(true)
  useEffect(() => { free.current = stories.open === null && !picking && !step && !note })
  const ready = !!data
  useEffect(() => {
    if (!ready) return
    const idle = () => here.current && free.current
    void popup('home', idle)
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active' && idle()) void popup('home', idle) })
    return () => sub.remove()
  }, [ready, popup])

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
  const next = data?.next ?? null
  // Each unit with where it starts, so the list can open at the step to play next.
  const { rows, at, unitAt } = useMemo(() => {
    const rows: (PathRow & { offset: number, height: number })[] = []
    for (const r of pathRows(units ?? [], next)) {
      const above = rows.at(-1)
      rows.push({ ...r, offset: above ? above.offset + above.height : 0, height: unitHeight(r.unit.lessons.length, r.next) })
    }
    const unitAt = rows.findIndex(r => r.next >= 0)
    const row = rows[unitAt]
    return { rows, unitAt, at: row ? row.offset + stepY(row.next, row.next) : 0 }
  }, [units, next])

  // The path opens at the learner's place in it, however long it is: from the first frame, and once more when its rows stand.
  const list = useRef<FlatList<(typeof rows)[number]>>(null)
  const placed = useRef<number | null>(null)
  const start = Math.max(0, row + at - height * 0.4)

  const onStep = useCallback((l: PathLesson) => {
    if (l.premium || l.state === 'locked') {
      oops()
      return setNote({ title: l.title, text: l.premium ? t('map.premium') : l.why === 'date' && l.opensAt ? t('hub.opens', { at: whenText(l.opensAt, locale) }) : t('map.locked') })
    }
    // A lesson has a screen of its own; a review of nothing but practice starts at once, else its sheet says what it holds.
    if (l.kind === 'lesson') return router.push({ pathname: '/lesson/[id]', params: { id: String(l.id) } })
    if (!l.parts.games || l.parts.problems) return setStep(l)
    router.push({ pathname: '/play/[id]', params: { id: String(l.id) } })
  }, [t, locale])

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

  async function show(courseId: number) {
    setPicking(false)
    if (courseId === data?.course.id) return
    await api('/api/path/course', { method: 'PUT', body: { courseId } }).catch(() => {})
    reload(true)
  }

  // A link to one course (news, a story): the path opens on it.
  const { course } = useLocalSearchParams<{ course?: string }>()
  const showRef = useRef(show)
  useEffect(() => { showRef.current = show })
  useEffect(() => {
    if (!course || !data) return
    router.setParams({ course: undefined })
    if (data.courses.some(c => c.id === Number(course))) void showRef.current(Number(course))
  }, [course, data])

  const percent = data ? Math.round((data.course.done / Math.max(1, data.course.lessons)) * 100) : 0

  return (
    <View className="flex-1 bg-background">
      <View className="z-10 border-b-2 border-border bg-background" style={{ paddingTop: top }}>
        <View className="h-16 w-full max-w-xl flex-row items-center gap-2 self-center px-4">
          <Pressable onPress={() => setPicking(true)} disabled={!data} accessibilityRole="button" accessibilityLabel={`${t('map.courses')} ${data?.course.title ?? ''}`} testID="pick-course" className="h-12 shrink flex-row items-center gap-2 active:opacity-70">
            {data && <CourseSign emoji={data.course.emoji} />}
            <Text numberOfLines={1} className="shrink font-heading text-lg text-foreground">{data?.course.title}</Text>
            <ChevronDown size={20} color="#6b6880" />
          </Pressable>
          {data && (
            <Pressable onPress={() => router.push('/courses')} accessibilityRole="button" accessibilityLabel={`${t('hub.courses')}, ${percent}%`} testID="course-percent" className="h-12 w-12 items-center justify-center active:opacity-70"><Ring percent={percent} size={40} plain /></Pressable>
          )}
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

      {(loading && !data) || stories.loading
        ? <Loading />
        : !data
            ? <Failed code={error ?? 'failed'} onRetry={reload} />
            : (
                <View className="flex-1 overflow-hidden">
                  <Animated.FlatList
                    ref={list}
                    key={data.course.id}
                    onContentSizeChange={() => {
                      if (placed.current === data.course.id) return
                      placed.current = data.course.id
                      list.current?.scrollToOffset({ offset: start, animated: false })
                    }}
                    data={rows}
                    keyExtractor={r => String(r.unit.id)}
                    style={{ width, alignSelf: 'center' }}
                    contentContainerStyle={{ paddingTop: row, paddingBottom: 60 }}
                    showsVerticalScrollIndicator={false}
                    getItemLayout={(_, i) => ({ length: rows[i]!.height, offset: row + rows[i]!.offset, index: i })}
                    contentOffset={{ x: 0, y: start }}
                    initialNumToRender={Math.max(0, unitAt) + 2}
                    windowSize={5}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    onRefresh={reload}
                    refreshing={refreshing}
                    progressViewOffset={row}
                    ListEmptyComponent={<Text className="py-16 text-center text-muted-foreground">{t('map.empty')}</Text>}
                    renderItem={({ item: r }) => <Unit unit={r.unit} order={r.order} first={r.first} next={r.next} width={width} dark={dark} onStep={onStep} onChest={onChest} />}
                  />
                  {!!row && <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0 }, slide]}><StoriesBar {...stories} /></Animated.View>}
                </View>
              )}

      {!!data?.due && (
        <View className="absolute bottom-4 left-0 right-0 items-center" pointerEvents="box-none">
          <Button onPress={() => router.push({ pathname: '/play/[id]', params: { id: 'review', course: String(data.course.id) } })} testID="due">
            <RotateCcw size={18} color="white" />
            <ButtonText>{t('map.due', { n: data.due })}</ButtonText>
          </Button>
        </View>
      )}

      <CourseSheet open={picking} onClose={() => setPicking(false)} courses={data?.courses ?? []} current={data?.course.id ?? null} onPick={c => show(c.id)} />
      <StepSheet step={step} onClose={() => setStep(null)} />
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
