/** An uploaded picture at its own shape, as wide as there is room for, and the drawing or picture of a question. */
import { useState } from 'react'
import { useWindowDimensions, View } from 'react-native'
import { Image } from 'expo-image'
import { SvgXml } from 'react-native-svg'
import { asset } from '@/lib/api'

export function Picture({ src, alt, max }: { src: string, alt?: string, /** The tallest it may be. */ max?: number }) {
  const { height } = useWindowDimensions()
  const [size, setSize] = useState<{ width: number, height: number } | null>(null)
  const ratio = size ? size.width / size.height : 16 / 10
  const tallest = max ?? Math.round(height * 0.42)
  return (
    <Image
      source={{ uri: asset(src) }}
      onLoad={e => setSize({ width: e.source.width, height: e.source.height })}
      style={{ width: '100%', maxWidth: tallest * ratio, aspectRatio: ratio, alignSelf: 'center', borderRadius: 12 }}
      contentFit="contain"
      accessibilityLabel={alt || undefined}
      accessibilityIgnoresInvertColors
    />
  )
}

/** Drawings are black on nothing, so they stand on white in the dark too. */
export function Figure({ figure }: { figure: string }) {
  if (!figure.trimStart().startsWith('<svg')) return <Picture src={figure} />
  const box = /viewBox="[\d.\-\s]*?([\d.]+)\s+([\d.]+)"/.exec(figure)
  const ratio = box ? Number(box[1]) / Number(box[2]) : 1.6
  return (
    <View className="items-center rounded-2xl border-2 border-border bg-white p-3" testID="figure">
      <View style={{ width: '100%', maxWidth: 260 * ratio, aspectRatio: ratio }}>
        <SvgXml xml={figure} width="100%" height="100%" color="#16112b" />
      </View>
    </View>
  )
}
