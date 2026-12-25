/**
 * A lecture's video with the phone's own player: it goes on from where it was left, and its marked
 * moments are buttons under it. YouTube and Vimeo have no player for apps other than a web page,
 * so theirs is a picture that opens the video in the browser or their app.
 */
import { useCallback, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Pressable, View } from 'react-native'
import { useEventListener } from 'expo'
import { useFocusEffect } from 'expo-router'
import { Image } from 'expo-image'
import { openBrowserAsync } from 'expo-web-browser'
import { useVideoPlayer, VideoView } from 'expo-video'
import { ExternalLink, Play } from 'lucide-react-native'
import { clock, type PlayableVideo } from '@site/shared/utils/lessons'
import { Text } from '@/components/ui/text'
import { asset, authHeaders } from '@/lib/api'
import { useI18n } from '@/lib/i18n'

export interface VideoHandle { seek: (at: number) => void }
interface Props { video: PlayableVideo, title: string, start: number, onProgress: (at: number) => void, ref?: Ref<VideoHandle> }

export function LessonVideo(p: Props) {
  const { t } = useI18n()
  if (p.video.source === 'upload' && p.video.url) return <Uploaded {...p} url={asset(p.video.url)} />
  if (p.video.source !== 'upload' && p.video.videoId) return <Elsewhere {...p} />
  return <View className="aspect-video items-center justify-center rounded-2xl bg-muted"><Text className="text-base text-muted-foreground">{t('les.noVideo')}</Text></View>
}

function Uploaded({ video, url, title, start, onProgress, ref }: Props & { url: string }) {
  const { t } = useI18n()
  // Watched to the end: it starts over.
  const from = video.durationSec && start > video.durationSec - 5 ? 0 : start
  const player = useVideoPlayer({ uri: url, headers: authHeaders(url), metadata: { title } }, (v) => {
    v.timeUpdateEventInterval = 1
    v.currentTime = from
  })
  const [begun, setBegun] = useState(false)
  const at = useRef(from)
  const saved = useRef(from)
  const save = useCallback(() => {
    if (Math.abs(at.current - saved.current) < 1) return
    saved.current = at.current
    onProgress(at.current)
  }, [onProgress])

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (!begun) return
    at.current = currentTime
    if (Math.abs(currentTime - saved.current) >= 10) save()
  })
  useEventListener(player, 'playingChange', ({ isPlaying }) => {
    if (isPlaying) setBegun(true)
    else save()
  })
  useFocusEffect(useCallback(() => () => {
    save()
    // Gone together with the screen: then there is nothing left to pause.
    try { player.pause() } catch { /* released */ }
  }, [player, save]))

  function seek(to: number) {
    setBegun(true)
    player.seekBy(to - player.currentTime)
    player.play()
  }
  useImperativeHandle(ref, () => ({ seek }))
  return (
    <View className="gap-3">
      <View className="aspect-video overflow-hidden rounded-2xl bg-black">
        <VideoView player={player} style={{ width: '100%', height: '100%' }} nativeControls={begun} contentFit="contain" />
        {!begun && (
          <Pressable onPress={() => seek(from)} accessibilityRole="button" accessibilityLabel={`${t('player.watchVideo')}: ${title}`} testID="video-play" className="absolute inset-0 items-center justify-center active:opacity-80">
            {!!video.posterUrl && <Image source={{ uri: asset(video.posterUrl) }} style={{ position: 'absolute', inset: 0 }} contentFit="cover" />}
            <PlayMark />
            {from > 0 && <Text className="absolute bottom-3 left-3 rounded-lg bg-black/70 px-2 py-1 font-body-bold text-sm text-white">{clock(from)}</Text>}
          </Pressable>
        )}
      </View>
      <Moments video={video} onPress={seek} />
    </View>
  )
}

function Elsewhere({ video, title, ref }: Props) {
  const { t } = useI18n()
  const youtube = video.source === 'youtube'
  const poster = video.posterUrl ? asset(video.posterUrl) : youtube ? `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg` : null
  const seek = (at: number) => void openBrowserAsync(youtube ? `https://www.youtube.com/watch?v=${video.videoId}${at ? `&t=${Math.floor(at)}s` : ''}` : `https://vimeo.com/${video.videoId}${at ? `#t=${Math.floor(at)}s` : ''}`)
  useImperativeHandle(ref, () => ({ seek }))
  return (
    <View className="gap-3">
      <Pressable onPress={() => seek(0)} accessibilityRole="link" accessibilityLabel={`${t('player.watchVideo')}: ${title}`} testID="video-open" className="aspect-video items-center justify-center overflow-hidden rounded-2xl bg-black active:opacity-80">
        {!!poster && <Image source={{ uri: poster }} style={{ position: 'absolute', inset: 0 }} contentFit="cover" />}
        <PlayMark />
        <View className="absolute bottom-3 left-3 flex-row items-center gap-1.5 rounded-lg bg-black/70 px-2 py-1">
          <ExternalLink size={14} color="white" />
          <Text className="font-body-bold text-sm text-white">{youtube ? 'YouTube' : 'Vimeo'}</Text>
        </View>
      </Pressable>
      <Moments video={video} onPress={seek} />
    </View>
  )
}

const PlayMark = () => <View className="h-16 w-16 items-center justify-center rounded-full bg-primary pl-1"><Play size={30} color="white" fill="white" /></View>

function Moments({ video, onPress }: { video: PlayableVideo, onPress: (at: number) => void }) {
  if (!video.markers.length) return null
  return (
    <View className="flex-row flex-wrap gap-2" testID="moments">
      {video.markers.map(m => (
        <Pressable key={`${m.at}-${m.label}`} onPress={() => onPress(m.at)} accessibilityRole="button" accessibilityLabel={`${m.label}, ${clock(m.at)}`} testID={`moment-${m.at}`} className="min-h-11 flex-row items-center gap-2 rounded-xl bg-secondary px-3.5 active:opacity-70">
          <Text className="shrink font-body-semibold text-base text-foreground">{m.label}</Text>
          <Text className="font-body-bold text-sm text-secondary-foreground">{clock(m.at)}</Text>
        </Pressable>
      ))}
    </View>
  )
}
