/** The three best on a violet podium (shared/look.ts), drawn in SVG as three blocks with their tops in sight. */
import { View } from 'react-native'
import Animated, { ZoomIn } from 'react-native-reanimated'
import Svg, { Defs, Ellipse, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg'
import { Crown } from 'lucide-react-native'
import { PODIUM, PODIUM_STEPS } from '@site/shared/look'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'

export interface Ranked { userId: number, name: string, avatar: string | null, grade: number | null, xp: number, rank: number, me: boolean }

/** Room above the blocks for the winner with a crown. */
const PEOPLE = 126

export function Podium({ top, width }: { /** Up to three, best first. */ top: Ranked[], width: number }) {
  const { t } = useI18n()
  const k = width / PODIUM.width
  const high = PODIUM.height * k
  return (
    <View style={{ width, height: high + PEOPLE }} testID="podium">
      <Svg width={width} height={high} viewBox={`0 0 ${PODIUM.width} ${PODIUM.height}`} style={{ position: 'absolute', bottom: 0 }}>
        <Defs>
          {PODIUM_STEPS.map(s => [
            <LinearGradient key={`t${s.rank}`} id={`podium-top-${s.rank}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={s.topPaint[0]} /><Stop offset="1" stopColor={s.topPaint[1]} /></LinearGradient>,
            <LinearGradient key={`f${s.rank}`} id={`podium-front-${s.rank}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={s.frontPaint[0]} /><Stop offset="1" stopColor={s.frontPaint[1]} /></LinearGradient>,
          ])}
        </Defs>
        <Ellipse cx={PODIUM.width / 2} cy={180} rx={PODIUM.width / 2} ry={10} fill="#2e1065" opacity={0.18} />
        {PODIUM_STEPS.map(s => [
          <Path key={`t${s.rank}`} d={s.top} fill={`url(#podium-top-${s.rank})`} />,
          <Path key={`f${s.rank}`} d={s.front} fill={`url(#podium-front-${s.rank})`} />,
          <Rect key={`l${s.rank}`} x={s.x} y={s.y} width={s.w} height={3} fill="white" opacity={0.4} />,
          <SvgText key={`d${s.rank}`} x={s.x + s.w / 2} y={s.y + 53} fontSize={44} fontFamily="Onest_800ExtraBold" fontWeight="800" textAnchor="middle" fill="#2e1065" opacity={0.45}>{s.rank}</SvgText>,
          <SvgText key={`n${s.rank}`} x={s.x + s.w / 2} y={s.y + 50} fontSize={44} fontFamily="Onest_800ExtraBold" fontWeight="800" textAnchor="middle" fill="white">{s.rank}</SvgText>,
        ])}
      </Svg>
      {PODIUM_STEPS.map((s) => {
        const p = top[s.rank - 1]
        if (!p) return null
        const first = s.rank === 1
        const size = first ? 64 : 52
        return (
          <Animated.View key={`${s.rank}-${p.userId}`} entering={ZoomIn.duration(260).delay((3 - s.rank) * 70)} className="absolute items-center px-1" style={{ left: s.x * k, width: s.w * k, bottom: high - s.back * k + 4 }} accessible accessibilityLabel={`${s.rank}. ${p.name}, ${t('ranking.xp', { n: p.xp })}`} testID={`podium-${s.rank}`}>
            {first && <Crown size={24} color="#f5b400" fill="#f5b400" />}
            <View className={`items-center justify-center rounded-full border-4 bg-card ${p.me ? 'border-success' : 'border-primary'}`} style={{ width: size, height: size }}><Text style={{ fontSize: size * 0.48, lineHeight: size * 0.66 }}>{p.avatar ?? '🙂'}</Text></View>
            <Text numberOfLines={1} className="mt-0.5 font-body-bold text-sm leading-tight text-foreground">{p.name}</Text>
            <Text numberOfLines={1} className="font-body-semibold text-xs leading-tight text-secondary-foreground">{t('ranking.xp', { n: p.xp })}</Text>
          </Animated.View>
        )
      })}
    </View>
  )
}
