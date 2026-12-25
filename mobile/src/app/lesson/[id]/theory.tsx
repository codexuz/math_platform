/**
 * A lesson's lecture: its videos, notes, pictures, recordings and files one under another, then on
 * to the words or the exercises. Coming to the end marks it gone through.
 */
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, View, type ScrollViewInstance } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Directory, File, Paths } from 'expo-file-system'
import { shareAsync } from 'expo-sharing'
import { openBrowserAsync } from 'expo-web-browser'
import { Download, ExternalLink, FileText } from 'lucide-react-native'
import type { LessonBlockView, LessonView } from '@site/shared/utils/lessons'
import { AudioPlayer } from '@/components/audio-player'
import { Fold } from '@/components/fold'
import { LessonVideo, type VideoHandle } from '@/components/lesson-video'
import { MathText } from '@/components/math-text'
import { Picture } from '@/components/picture'
import { Empty, Failed, Loading, Notice } from '@/components/state'
import { Foot, TopBar } from '@/components/top-bar'
import { TutorFab } from '@/components/tutor-fab'
import { Heading } from '@/components/ui/heading'
import { Text } from '@/components/ui/text'
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button'
import { api, asset, authHeaders } from '@/lib/api'
import { problem } from '@/lib/attempts'
import { oops } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { goBack, goTo } from '@/lib/nav'
import { onMoment } from '@/lib/tutor'
import { useApi } from '@/lib/use-api'

export default function Theory() {
  const { t, locale } = useI18n()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data, error, reload } = useApi<LessonView>(`/api/lessons/${id}`, { lang: locale })
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const scroll = useRef<ScrollViewInstance>(null)
  const players = useRef(new Map<number, VideoHandle>())
  const tops = useRef(new Map<number, number>())
  const seen = useRef<Promise<unknown> | null>(null)
  const view = useRef({ height: 0, content: 0, y: 0 })

  const markSeen = () => (seen.current ??= api(`/api/lessons/${id}/progress`, { body: { done: true } }).catch((e) => { seen.current = null; throw e }))
  function look(change: Partial<{ height: number, content: number, y: number }>) {
    Object.assign(view.current, change)
    const { height, content, y } = view.current
    if (height && content && y + height >= content - 60 && data?.blocks.length) markSeen().catch(() => {})
  }

  // The tutor points at a moment: the video with that mark plays from there, else the first one.
  useEffect(() => onMoment((at) => {
    const videos = data?.blocks.flatMap(b => (b.kind === 'video' ? [b] : [])) ?? []
    const hit = videos.find(b => b.video.markers.some(m => Math.abs(m.at - at) < 1.5)) ?? videos[0]
    if (!hit) return
    scroll.current?.scrollTo({ y: Math.max(0, (tops.current.get(hit.id) ?? 0) - 12), animated: true })
    players.current.get(hit.id)?.seek(at)
  }), [data])

  const back = () => goBack({ pathname: '/lesson/[id]', params: { id } })
  const next = data?.words ? 'words' : data?.exercises ? 'exercises' : 'done'
  async function onward() {
    setBusy(true)
    setFailed(null)
    try {
      await markSeen()
      if (next === 'done') goTo({ pathname: '/lesson/[id]', params: { id } })
      else router.replace({ pathname: next === 'words' ? '/lesson/[id]/vocabulary' : '/lesson/[id]/exercises', params: { id } })
    } catch (e) {
      oops()
      setFailed(problem(e, t))
    } finally {
      setBusy(false)
    }
  }

  const blocks = data?.blocks ?? []
  const videos = blocks.some(b => b.kind === 'video')
  return (
    <View className="flex-1 bg-background">
      <TopBar title={data?.title ?? ''} onBack={back} />
      {!data
        ? error ? <Failed code={error} onRetry={reload} /> : <Loading />
        : (
            <>
              <View className="flex-1">
                <ScrollView
                  ref={scroll}
                  contentContainerClassName="w-full max-w-xl gap-7 self-center px-5 pb-24 pt-5"
                  scrollEventThrottle={100}
                  onScroll={e => look({ y: e.nativeEvent.contentOffset.y })}
                  onLayout={e => look({ height: e.nativeEvent.layout.height })}
                  onContentSizeChange={(_, content) => look({ content })}
                  testID="lecture"
                >
                  {(data.draft || !!data.summary) && (
                    <View className="gap-2">
                      {data.draft && <Text className="font-body-bold text-sm text-flame-strong">{t('les.draft')}</Text>}
                      {!!data.summary && <MathText text={data.summary} />}
                    </View>
                  )}
                  {blocks.map(b => (
                    <View key={b.id} onLayout={e => tops.current.set(b.id, e.nativeEvent.layout.y)} testID={`block-${b.kind}`}>
                      <Block
                        block={b}
                        lessonId={id}
                        start={data.positions[b.id] ?? 0}
                        onPlayer={(h) => { if (h) players.current.set(b.id, h); else players.current.delete(b.id) }}
                      />
                    </View>
                  ))}
                  {!blocks.length && <Empty text={t('les.soonDesc')} />}
                </ScrollView>
                {!!blocks.length && <TutorFab place={{ ctx: 'lesson', lessonId: Number(id) }} moments={videos} />}
              </View>
              {!!blocks.length && (
                <Foot>
                  <Notice text={failed} />
                  <Button size="lg" onPress={onward} isDisabled={busy} testID="lecture-next">{busy ? <ButtonSpinner color="white" /> : <ButtonText>{t(`les.after.${next}`)}</ButtonText>}</Button>
                </Foot>
              )}
            </>
          )}
    </View>
  )
}

function Block({ block: b, lessonId, start, onPlayer }: { block: LessonBlockView, lessonId: string, start: number, onPlayer: (h: VideoHandle | null) => void }) {
  const { t } = useI18n()
  const [save] = useState(() => (at: number) => { void api(`/api/lessons/${lessonId}/progress`, { body: { blockId: b.id, at } }).catch(() => {}) })
  if (b.kind === 'text') return <MathText text={b.body} />
  if (b.kind === 'video') {
    return (
      <View className="gap-3">
        {!!b.title && <Heading size="lg" className="leading-tight">{b.title}</Heading>}
        <LessonVideo ref={onPlayer} video={b.video} title={b.title ?? t('les.video')} start={start} onProgress={save} />
      </View>
    )
  }
  if (b.kind === 'image') {
    return (
      <View className="gap-2">
        <Picture src={b.url} alt={b.caption ?? undefined} />
        {!!b.caption && <Text className="text-center text-sm text-muted-foreground">{b.caption}</Text>}
      </View>
    )
  }
  if (b.kind === 'audio') {
    return (
      <View className="gap-1">
        <AudioPlayer url={b.url} label={b.title ?? t('les.step.audio')} />
        {!!b.transcript && <Fold label={t('les.transcript')}><Text className="text-base leading-7 text-foreground">{b.transcript}</Text></Fold>}
      </View>
    )
  }
  if (b.kind === 'embed') return <Row icon={ExternalLink} title={b.title ?? t('les.step.embed')} sub={new URL(b.url).hostname} role="link" onPress={() => openBrowserAsync(b.url)} testID={`embed-${b.id}`} />
  if (b.kind === 'file') return <Handout file={b} />
  return null
}

function Row({ icon: Icon, end: End, title, sub, role, busy, onPress, testID }: { icon: typeof FileText, end?: typeof FileText, title: string, sub: string, role: 'link' | 'button', busy?: boolean, onPress: () => void, testID: string }) {
  const ink = useInk()
  return (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole={role} testID={testID} className="min-h-14 flex-row items-center gap-3 rounded-2xl border-2 border-b-4 border-border bg-card px-3.5 py-2 active:opacity-80">
      <Icon size={22} color={ink.primary} />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-body-bold text-base leading-snug text-foreground">{title}</Text>
        <Text numberOfLines={1} className="text-sm text-muted-foreground">{sub}</Text>
      </View>
      {End && <End size={20} color={busy ? 'transparent' : ink.muted} />}
    </Pressable>
  )
}

/** A handout: fetched to the phone, then shown, or passed to an app that can. */
function Handout({ file: f }: { file: Extract<LessonBlockView, { kind: 'file' }> }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  async function open() {
    if (!f.url) return
    setBusy(true)
    setFailed(null)
    try {
      const url = asset(f.url)
      if (process.env.EXPO_OS === 'web') { await openBrowserAsync(url); return }
      const folder = new Directory(Paths.cache, 'files', String(f.id))
      folder.create({ intermediates: true, idempotent: true })
      const file = new File(folder, f.name.replace(/[\\/:]/g, '-'))
      if (!file.exists) await File.downloadFileAsync(url, file, { headers: authHeaders(url) })
      if (await File.canPreview(file)) await file.preview()
      else await shareAsync(file.uri, { mimeType: f.mime, dialogTitle: f.name })
    } catch (e) {
      setFailed(problem(e, t))
    } finally {
      setBusy(false)
    }
  }
  const size = f.size > 1_048_576 ? `${(f.size / 1_048_576).toFixed(1)} MB` : f.size ? `${Math.max(1, Math.round(f.size / 1024))} KB` : ''
  return (
    <View className="gap-2">
      <Row icon={FileText} end={Download} title={f.title || f.name} sub={[f.name === f.title ? '' : f.name, size].filter(Boolean).join(', ')} role="button" busy={busy} onPress={open} testID={`file-${f.id}`} />
      <Notice text={failed} />
    </View>
  )
}
