/** A drawn flag, as on the website: of a language or of a country. A hairline keeps white stripes visible. */
import { View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { FLAGS } from '@site/shared/flags'
import { flagOf, languageOf } from '@site/shared/utils/languages'
import { Text } from '@/components/ui/text'

export function Flag({ code, country = languageOf(code ?? '').flag, height = 16 }: { code?: string, country?: string, height?: number }) {
  const box = { width: height * 1.5, height, borderRadius: height * 0.19 }
  const xml = FLAGS[country]
  return (
    <View className="shrink-0 overflow-hidden" style={box} aria-hidden>
      {!!xml && <SvgXml xml={xml} width={box.width} height={height} preserveAspectRatio="xMidYMid slice" />}
      <View className="absolute inset-0 border border-black/15" style={{ borderRadius: box.borderRadius }} />
    </View>
  )
}

/** The picture of a course: a drawn flag for a language, an emoji for anything else. Both take the same width, so names line up. */
export function CourseSign({ emoji, height = 22 }: { emoji: string, height?: number }) {
  const country = flagOf(emoji)
  return country
    ? <Flag country={country} height={height} />
    : <Text className="shrink-0 text-center" style={{ fontSize: height * 1.18, lineHeight: height * 1.55, width: height * 1.5 }} aria-hidden>{emoji}</Text>
}
