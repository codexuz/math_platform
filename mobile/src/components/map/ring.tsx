/** How much of a unit is done, as a white ring with the percent inside, for the units' cards. */
import { View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { Check } from 'lucide-react-native'
import { Text } from '@/components/ui/text'

const R = 20
const TURN = 2 * Math.PI * R

export function Ring({ percent, size }: { percent: number, size: number }) {
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center" accessible accessibilityLabel={`${percent}%`}>
      <Svg width={size} height={size} viewBox="0 0 48 48" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={24} cy={24} r={R} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={6} />
        {percent > 0 && <Circle cx={24} cy={24} r={R} fill="none" stroke="white" strokeWidth={6} strokeLinecap="round" strokeDasharray={`${TURN}`} strokeDashoffset={TURN * (1 - Math.min(100, percent) / 100)} />}
      </Svg>
      {percent >= 100 ? <Check size={size / 2} color="white" /> : <Text className="font-heading text-white" style={{ fontSize: Math.round(size * 0.24), lineHeight: Math.round(size * 0.32) }}>{percent}%</Text>}
    </View>
  )
}
