/** New words, one card at a time: see the picture, hear the word, read what it means. */
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { Volume2 } from 'lucide-react-native'
import type { MeetRound } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { WordPicture } from '@/components/word-picture'
import { Button, ButtonText } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { speak } from '@/lib/speech'
import type { GameProps } from './types'

export function MeetGame({ round, onMove }: GameProps<MeetRound>) {
  const { t } = useI18n()
  const [i, setI] = useState(0)
  const card = round.cards[i]!
  useEffect(() => { speak(card.say) }, [card])
  return (
    <View className="flex-1 justify-between">
      <Animated.View key={i} entering={FadeIn.duration(200)} className="flex-1 items-center justify-center">
        <Pressable
          disabled={!card.say.url}
          onPress={() => speak(card.say)}
          accessibilityRole={card.say.url ? 'button' : 'text'}
          accessibilityLabel={card.say.url ? `${t('play.listen')}: ${card.label}` : undefined}
          className="w-full max-w-80 items-center gap-2 rounded-3xl border-2 border-b-8 border-border bg-card px-6 py-8 active:mt-1 active:border-b-4"
        >
          <WordPicture image={card.image} emoji={card.emoji} size={card.image ? 176 : 140} />
          <Text className="text-center font-heading text-4xl leading-tight text-foreground">{card.label}</Text>
          {card.sub && <Text className="text-lg text-primary">{card.sub}</Text>}
          <Text className="text-lg text-muted-foreground">{card.meaning}</Text>
          {card.say.url && <View className="mt-3 h-12 w-12 items-center justify-center rounded-full bg-secondary"><Volume2 size={24} color="#7c3aed" /></View>}
        </Pressable>
      </Animated.View>
      <View className="gap-4 pb-2">
        <View className="flex-row justify-center gap-1.5">
          {round.cards.map((_, k) => <View key={k} className={`h-2 rounded-full ${k === i ? 'w-6 bg-primary' : 'w-2 bg-border'}`} />)}
        </View>
        <Button size="lg" onPress={() => (i + 1 < round.cards.length ? setI(i + 1) : onMove([]))} testID="meet-next"><ButtonText>{t('play.got')}</ButtonText></Button>
      </View>
    </View>
  )
}
