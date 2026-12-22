/** What a card shows: a picture, a word with its reading, a number, or a fraction drawn as one. */
import { View } from 'react-native'
import type { Face } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { WordPicture } from '@/components/word-picture'

const PICTURES = { sm: 52, md: 76, lg: 140 } as const
const SIZES = { sm: ['text-base', 'text-2xl', 20], md: ['text-xl', 'text-4xl', 26], lg: ['text-3xl', 'text-6xl', 38] } as const

export function CardFace({ face, size = 'md', color = 'text-foreground' }: { face: Face, size?: keyof typeof SIZES, color?: string }) {
  const [text, emoji, bar] = SIZES[size]
  const m = /^(.*?)(\d+)\/(\d+)$/.exec(face.label)
  return (
    <View className="items-center justify-center" accessible accessibilityLabel={face.label || face.emoji}>
      {face.image ? <WordPicture image={face.image} size={PICTURES[size]} /> : !!face.emoji && <Text className={`${emoji} leading-tight`}>{face.emoji}</Text>}
      {m
        ? (
            <View className="flex-row items-center gap-1">
              {!!m[1] && <Text className={`font-heading ${text} ${color}`}>{m[1]}</Text>}
              <View className="items-center">
                <Text className={`font-heading ${text} leading-tight ${color}`}>{m[2]}</Text>
                <View className="h-0.5 rounded-full bg-current" style={{ width: bar }}><View className="h-0.5 rounded-full bg-foreground" /></View>
                <Text className={`font-heading ${text} leading-tight ${color}`}>{m[3]}</Text>
              </View>
            </View>
          )
        : !!face.label && <Text className={`text-center font-heading ${text} ${color}`}>{face.label}</Text>}
      {face.sub && <Text className="text-center text-sm text-muted-foreground">{face.sub}</Text>}
    </View>
  )
}
