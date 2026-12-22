/** The picture of a word: the uploaded one, else its emoji, else nothing. */
import { Image } from 'expo-image'
import { Text } from '@/components/ui/text'
import { API_URL } from '@/lib/api'

export function WordPicture({ image, emoji, size, radius = 12 }: { image?: string, emoji?: string, size: number, radius?: number }) {
  if (image) return <Image source={{ uri: image.startsWith('/') ? `${API_URL}${image}` : image }} style={{ width: size, height: size, borderRadius: radius }} contentFit="contain" accessibilityIgnoresInvertColors />
  return emoji ? <Text style={{ fontSize: size * 0.72, lineHeight: size * 0.9 }}>{emoji}</Text> : null
}
