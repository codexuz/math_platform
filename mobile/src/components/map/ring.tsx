/** How much is done, as a ring with the percent inside: white on the violet cards, else green. */
import { View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { Check } from 'lucide-react-native'
import { Text } from '@/components/ui/text'
import { useInk } from '@/lib/ink'

const R = 20
const TURN = 2 * Math.PI * R

export function Ring({ percent, size, plain }: { percent: number, size: number, /** On the page itself, not on violet. */ plain?: boolean }) {
  const ink = useInk()
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center" accessible accessibilityLabel={`${percent}%`}>
      <Svg width={size} height={size} viewBox="0 0 48 48" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={24} cy={24} r={R} fill="none" stroke={plain ? 'rgba(128,122,150,0.25)' : 'rgba(255,255,255,0.25)'} strokeWidth={6} />
        {percent > 0 && <Circle cx={24} cy={24} r={R} fill="none" stroke={plain ? '#0bc270' : 'white'} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${TURN}`} strokeDashoffset={TURN * (1 - Math.min(100, percent) / 100)} />}
      </Svg>
      {percent >= 100 ? <Check size={size / 2} color={plain ? ink.success : 'white'} /> : <Text className={`font-heading ${plain ? 'text-foreground' : 'text-white'}`} style={{ fontSize: Math.round(size * 0.24), lineHeight: Math.round(size * 0.32) }}>{percent}%</Text>}
    </View>
  )
}
