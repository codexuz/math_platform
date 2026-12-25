/**
 * A recording: play, how far it is, and the time. With `plays` it may be heard only that many
 * times in a try; the count is kept on the phone, so closing the screen does not start it over.
 */
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio'
import { Pause, Play, RotateCcw } from 'lucide-react-native'
import { clock } from '@site/shared/utils/lessons'
import { Text } from '@/components/ui/text'
import { asset, authHeaders } from '@/lib/api'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { readSecret, writeSecret } from '@/lib/storage'

export function AudioPlayer({ url, label, limit }: { url: string, label?: string | null, limit?: { plays: number, key: string } }) {
  const { t } = useI18n()
  const ink = useInk()
  const uri = asset(url)
  const player = useAudioPlayer({ uri, headers: authHeaders(uri) })
  const now = useAudioPlayerStatus(player)
  const [used, setUsed] = useState<number | null>(limit ? null : 0)
  const [begun, setBegun] = useState(false)
  const [wide, setWide] = useState(0)
  const key = limit?.key

  useEffect(() => { void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {}) }, [])
  useEffect(() => { if (key) void readSecret(key).then(v => setUsed(Number(v ?? 0))) }, [key])
  // Heard to the end: the next press is another play.
  const ended = now.didJustFinish
  const [wasEnded, setWasEnded] = useState(false)
  if (ended !== wasEnded) {
    setWasEnded(ended)
    if (ended) setBegun(false)
  }

  const left = limit ? Math.max(0, limit.plays - (used ?? limit.plays)) : 1
  const spent = !!limit && !begun && !left
  function toggle() {
    if (now.playing) return player.pause()
    if (!begun) {
      if (spent) return
      setBegun(true)
      if (limit) {
        setUsed((used ?? 0) + 1)
        void writeSecret(limit.key, String((used ?? 0) + 1))
      }
      void player.seekTo(0)
    }
    player.play()
  }
  const share = now.duration ? Math.min(1, now.currentTime / now.duration) : 0
  const again = !limit && !now.playing && !begun && share > 0.98
  const Icon = now.playing ? Pause : again ? RotateCcw : Play
  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-secondary p-2.5 pr-4" testID="audio">
      <Pressable onPress={toggle} disabled={spent} accessibilityRole="button" accessibilityLabel={`${t(now.playing ? 'task.pause' : 'task.play')}${label ? `: ${label}` : ''}`} testID="audio-play" className={`h-11 w-11 items-center justify-center rounded-full active:opacity-80 ${spent ? 'bg-border' : 'bg-primary'}`}>
        <Icon size={20} color={spent ? ink.muted : 'white'} fill={spent || again ? 'none' : 'white'} />
      </Pressable>
      <View className="min-w-0 flex-1">
        <View className="flex-row items-baseline gap-3">
          <Text numberOfLines={1} className="min-w-0 flex-1 font-body-bold text-base leading-tight text-foreground">{label}</Text>
          <Text className="font-body-semibold text-sm leading-tight text-muted-foreground" style={{ fontVariant: ['tabular-nums'] }}>
            {limit ? (spent ? t('task.playsNone') : t('task.playsLeft', { n: left })) : `${clock(now.currentTime)} / ${clock(now.duration)}`}
          </Text>
        </View>
        {/* A limited recording cannot be wound back: that would be another play. */}
        <Pressable
          onPress={e => { if (!limit && wide && now.duration) void player.seekTo((e.nativeEvent.locationX / wide) * now.duration) }}
          onLayout={e => setWide(e.nativeEvent.layout.width)}
          disabled={!!limit}
          accessible={false}
          className="justify-center pb-1.5 pt-2.5"
        >
          <View className="h-2 overflow-hidden rounded-full bg-primary/20"><View className="h-full rounded-full bg-primary" style={{ width: `${share * 100}%` }} /></View>
        </Pressable>
      </View>
    </View>
  )
}
