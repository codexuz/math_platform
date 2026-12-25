/** The path: a level of the learner's course as a trail of blocks, opened at what to play next. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, Pressable, useColorScheme, useWindowDimensions, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronDown, Flame, RotateCcw } from 'lucide-react-native'
import { PATH_WIDTH, pathRows, stepY, unitHeight, type PathRow } from '@site/shared/look'
import { whenText } from '@site/shared/utils/when'
import type { PathLesson, PathUnit, PathView } from '@site/shared/utils/path'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { Mascot } from '@/components/mascot'
import { Sheet } from '@/components/sheet'
import { Failed, Loading } from '@/components/state'
import { Chest } from '@/components/map/chest'
import { Ring } from '@/components/map/ring'
import { Unit } from '@/components/map/unit'
import { CourseSheet } from '@/components/map/course-sheet'
import { LevelTabs } from '@/components/map/level-tabs'
import { StepSheet } from '@/components/map/step-sheet'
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
  // Each unit with where it starts, so the list can open at the step to play next.
  const { rows, at, unitAt } = useMemo(() => {
    const rows: (PathRow & { offset: number, height: number })[] = []
    for (const r of pathRows(units ?? [])) {
      const above = rows.at(-1)
      rows.push({ ...r, offset: above ? above.offset + above.height : 0, height: unitHeight(r.unit.lessons.length, r.next) })
    }
    const unitAt = rows.findIndex(r => r.next >= 0)
    const row = rows[unitAt]
    return { rows, unitAt, at: row ? row.offset + stepY(row.next, row.next) : 0 }
  }, [units])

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

  const level = data && data.levels.length > 1 ? data.levels.find(l => l.id === data.level)?.title ?? null : null
  async function show(courseId: number, levelId?: number) {
    setPicking(false)
    if (courseId === data?.course.id && (!levelId || levelId === data.level)) return
    await api('/api/path/course', { method: 'PUT', body: { courseId, levelId } }).catch(() => {})
    reload(true)
  }

  const percent = data ? Math.round((data.course.done / Math.max(1, data.course.lessons)) * 100) : 0

  return (
    <View className="flex-1 bg-background">
      <View className="z-10 border-b-2 border-border bg-background" style={{ paddingTop: top }}>
        <View className="h-16 w-full max-w-xl flex-row items-center gap-2 self-center px-4">
          <Pressable onPress={() => setPicking(true)} disabled={!data} accessibilityRole="button" accessibilityLabel={`${t('map.courses')} ${data?.course.title ?? ''}`} testID="pick-course" className="h-12 shrink flex-row items-center gap-2 active:opacity-70">
            {data && <Text style={{ fontSize: 26, lineHeight: 34 }}>{data.course.emoji}</Text>}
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
        {data && data.levels.length > 1 && <LevelTabs levels={data.levels} current={data.level} onPick={l => show(data.course.id, l.id)} />}
      </View>

      {loading && !data
        ? <Loading />
        : !data
            ? <Failed code={error ?? 'failed'} onRetry={reload} />
            : (
                <FlatList
                  key={data.level}
                  data={rows}
                  keyExtractor={r => String(r.unit.id)}
                  style={{ width, alignSelf: 'center' }}
                  contentContainerStyle={{ paddingBottom: 60 }}
                  showsVerticalScrollIndicator={false}
                  getItemLayout={(_, i) => ({ length: rows[i]!.height, offset: rows[i]!.offset, index: i })}
                  contentOffset={{ x: 0, y: Math.max(0, at - height * 0.4) }}
                  initialNumToRender={Math.max(0, unitAt) + 2}
                  windowSize={5}
                  onRefresh={reload}
                  refreshing={refreshing}
                  ListEmptyComponent={<Text className="py-16 text-center text-muted-foreground">{t('map.empty')}</Text>}
                  renderItem={({ item: r }) => <Unit unit={r.unit} order={r.order} first={r.first} next={r.next} width={width} dark={dark} level={level} onStep={onStep} onChest={onChest} />}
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
