/**
 * One step of the path: a flat block seen from a corner, with its icon on top. Its colour
 * says what it is (violet to play, green done, amber a checkpoint, grey locked) and it sinks when
 * pressed.
 */
import { View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import type { LucideIcon } from 'lucide-react-native'
import { BLOCK, PAINT, PAINT_DARK, type Tone } from '@site/shared/look'

export function Block({ tone, icon: Icon, dark, pressed }: { tone: Tone, icon: LucideIcon, dark: boolean, pressed: boolean }) {
  const c = (dark && PAINT_DARK[tone]) || PAINT[tone]
  const id = `block-${tone}`
  const sink = pressed ? 7 : 0
  return (
    <View style={{ width: BLOCK, height: BLOCK }}>
      <Svg width={BLOCK} height={BLOCK} viewBox="0 0 104 104">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0"><Stop offset="0.46" stopColor={c.left} /><Stop offset="0.54" stopColor={c.right} /></LinearGradient>
        </Defs>
        <Path d="M52 44L95 69L52 94L9 69z" fill="#16112b" stroke="#16112b" strokeWidth={12} strokeLinejoin="round" opacity={dark ? 0.35 : 0.07} />
        <Path d="M11 36L52 60L93 36V62L52 86L11 62z" fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth={14} strokeLinejoin="round" />
        <Path d="M52 12L93 36L52 60L11 36z" fill={c.top} stroke={c.top} strokeWidth={14} strokeLinejoin="round" transform={`translate(0 ${sink})`} />
        <Path d="M52 15L87 36L52 57L17 36z" fill={c.shine} stroke={c.shine} strokeWidth={8} strokeLinejoin="round" transform={`translate(0 ${sink})`} />
      </Svg>
      <View style={{ position: 'absolute', left: 32, top: 16 + sink, width: 40, height: 40, alignItems: 'center', justifyContent: 'center', transform: [{ scaleY: 0.8 }] }}>
        <Icon size={36} color={c.icon} strokeWidth={2.8} />
      </View>
    </View>
  )
}
