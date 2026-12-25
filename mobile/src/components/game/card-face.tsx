/** What a card shows: a picture, a word with its reading, a number, or an expression. */
import { View } from 'react-native'
import type { Face } from '@site/shared/utils/rounds'
import { Text } from '@/components/ui/text'
import { WordPicture } from '@/components/word-picture'
import { Label } from './label'

const SIZES = { sm: { text: 16, emoji: 'text-2xl', picture: 52 }, lg: { text: 30, emoji: 'text-5xl', picture: 128 } } as const

export function CardFace({ face, size = 'sm', fill }: { face: Face, size?: keyof typeof SIZES, fill?: string | null }) {
  const s = SIZES[size]
  return (
    <View className="max-w-full items-center justify-center">
      {face.image ? <WordPicture image={face.image} size={s.picture} /> : !!face.emoji && <Text className={`${s.emoji} leading-tight`} aria-hidden>{face.emoji}</Text>}
      {!!face.label && <Label label={face.label} fill={fill} size={size === 'lg' && face.label.length > 28 ? 20 : s.text} font="font-body-bold" center />}
      {!!face.sub && <Text className={`text-center text-muted-foreground ${size === 'lg' ? 'mt-1 text-lg' : 'text-sm'}`}>{face.sub}</Text>}
    </View>
  )
}
