/** What a round asks about, over its answers: a recording to play, or a card with a word, a sentence or an expression. */
import { Pressable, View } from 'react-native'
import { Volume2 } from 'lucide-react-native'
import { holeAnswer } from '@site/shared/look'
import type { Round } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'
import { speak, usePlaying } from '@/lib/speech'
import { CardFace } from './card-face'

const BARS = [9, 16, 26, 14, 30, 20, 34, 18, 28, 12, 24, 32, 15, 22, 10, 27, 17, 8]

export function Prompt({ round, done }: { round: Round, done: { right: boolean } | null }) {
  const { t } = useI18n()
  const ink = useInk()
  const playing = usePlaying()
  if ('audio' in round && round.audio) {
    return (
      <View className="flex-row items-center gap-4 rounded-2xl border border-border bg-muted/60 p-3" testID="audio">
        <Pressable onPress={() => speak(round.say)} accessibilityRole="button" accessibilityLabel={t('play.listen')} testID="listen" className="h-14 w-14 items-center justify-center rounded-xl bg-primary active:opacity-80"><Volume2 size={28} color="white" /></Pressable>
        <View className="h-9 flex-1 flex-row items-center gap-1 overflow-hidden" aria-hidden>
          {BARS.map((h, i) => <View key={i} className={`w-1 rounded-full ${playing ? 'bg-primary' : 'bg-border'}`} style={{ height: h }} />)}
        </View>
        <Pressable onPress={() => speak(round.say, 0.7)} accessibilityRole="button" testID="listen-slow" className="h-11 items-center justify-center rounded-xl border-2 border-border bg-card px-3 active:opacity-70"><Text className="font-body-bold text-sm text-foreground">{t('play.slow')}</Text></Pressable>
      </View>
    )
  }
  if (!round.show) return null
  // A word that would give the answer away is heard only once it is answered.
  const heard = round.say?.url ? round.say : done && round.said?.url ? round.said : null
  return (
    <View className={`min-h-28 items-center justify-center rounded-2xl border border-border bg-muted/60 py-5 ${heard ? 'px-16' : 'px-5'}`} testID="prompt">
      <CardFace face={round.show} fill={done ? holeAnswer(round) : null} size="lg" />
      {heard && <Pressable onPress={() => speak(heard)} accessibilityRole="button" accessibilityLabel={t('play.listen')} className="absolute left-3 top-3 h-11 w-11 items-center justify-center rounded-xl bg-secondary active:opacity-70"><Volume2 size={22} color={ink.primary} /></Pressable>}
    </View>
  )
}
