/** New words, one card at a time: the word, how it sounds, what it means and a sentence with it. */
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
    <View className="flex-1 justify-between gap-5">
      <Animated.View key={i} entering={FadeIn.duration(200)}>
        <View className="overflow-hidden rounded-2xl border border-border bg-card" testID="meet-card">
          <View className="flex-row items-center gap-4 p-4">
            <View className="min-w-0 flex-1">
              <Text className="font-body-bold text-3xl leading-tight text-foreground">{card.label}</Text>
              {!!card.sub && <Text className="mt-1 text-lg text-primary">{card.sub}</Text>}
            </View>
            {!!card.say.url && <Pressable onPress={() => speak(card.say)} accessibilityRole="button" accessibilityLabel={`${t('play.listen')}: ${card.label}`} className="h-13 w-13 items-center justify-center rounded-xl bg-primary active:opacity-80"><Volume2 size={24} color="white" /></Pressable>}
          </View>
          <View className="flex-row items-center gap-4 border-t border-border bg-muted/50 p-4">
            {!!(card.image || card.emoji) && <WordPicture image={card.image} emoji={card.emoji} size={card.image ? 88 : 64} />}
            <View className="min-w-0 flex-1">
              <Text className="text-sm text-muted-foreground">{t('play.meaning')}</Text>
              <Text className="font-body-semibold text-xl text-foreground">{card.meaning}</Text>
            </View>
          </View>
          {!!card.hint && (
            <View className="border-t border-border bg-secondary p-4" testID="meet-hint">
              <Text className="font-body-semibold text-sm text-secondary-foreground">{t('hub.hint')}</Text>
              <Text className="text-lg text-foreground">{card.hint}</Text>
            </View>
          )}
          {!!card.example && (
            <View className="border-t border-border p-4">
              <Text className="text-sm text-muted-foreground">{t('play.example')}</Text>
              <Text className="font-body-semibold text-lg text-foreground">{card.example}</Text>
              {!!card.exampleMeaning && <Text className="text-base text-muted-foreground">{card.exampleMeaning}</Text>}
            </View>
          )}
        </View>
      </Animated.View>
      <View className="gap-3">
        <Text className="text-center text-sm text-muted-foreground">{i + 1} / {round.cards.length}</Text>
        <Button size="lg" onPress={() => (i + 1 < round.cards.length ? setI(i + 1) : onMove([]))} testID="meet-next"><ButtonText>{t('play.got')}</ButtonText></Button>
      </View>
    </View>
  )
}
