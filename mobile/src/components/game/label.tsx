/** A word, a sentence with a gap, or an expression: fractions are drawn as fractions, the gap as a box. */
import { View } from 'react-native'
import { labelParts, type LabelPart } from '@site/shared/look'
import { Text } from '@/components/ui/text'

interface Props {
  label: string
  /** What belongs in the gap, once it is known. */
  fill?: string | null
  size?: number
  font?: string
  color?: string
  center?: boolean
}

export function Label({ label, fill, size = 18, font = 'font-body-semibold', color = 'text-foreground', center }: Props) {
  const parts = labelParts(label)
  const text = `${font} ${color}`
  const line = { fontSize: size, lineHeight: Math.round(size * 1.35) }
  if (parts.every(p => 'text' in p)) return <Text className={`${text} ${center ? 'text-center' : ''}`} style={line}>{label}</Text>
  // Word by word, so a long sentence breaks into lines around its gap.
  const pieces = parts.flatMap((p, i): { p: LabelPart, apart: boolean }[] => {
    const before = parts[i - 1]
    const apart = !!before && 'text' in before && /\s$/.test(before.text)
    if (!('text' in p)) return [{ p, apart }]
    return p.text.split(/\s+/).flatMap((w, k) => (w ? [{ p: { text: w }, apart: k > 0 }] : []))
  })
  return (
    <View className={`flex-row flex-wrap items-center ${center ? 'justify-center' : ''}`} style={{ rowGap: 4 }} accessible accessibilityLabel={label.replace(/_{4}/g, fill ?? '…')}>
      {pieces.map(({ p, apart }, i) => {
        const space = { marginLeft: apart ? size * 0.28 : 0 }
        if ('text' in p) return <Text key={i} className={text} style={{ ...line, ...space }}>{p.text}</Text>
        if ('hole' in p) {
          return (
            <View key={i} className={`items-center rounded-lg border-2 ${fill ? 'border-success bg-success-soft' : 'border-dashed border-primary/50 bg-secondary'}`} style={[space, { minWidth: size * 2.2, paddingHorizontal: size * 0.3 }]}>
              <Text className={`${font} text-success-strong`} style={line}>{fill || ' '}</Text>
            </View>
          )
        }
        const tight = { fontSize: size, lineHeight: Math.round(size * 1.14) }
        return (
          <View key={i} className="items-center" style={[space, { minWidth: size }]}>
            <Text className={text} style={tight}>{p.over}</Text>
            <View className="w-full rounded-full bg-foreground" style={{ height: 2 }} />
            <Text className={text} style={tight}>{p.under}</Text>
          </View>
        )
      })}
    </View>
  )
}
