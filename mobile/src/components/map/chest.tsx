/** The chest at the end of a unit: closed and grey, ready, or opened. */
import Svg, { G, Path, Rect } from 'react-native-svg'
import type { PathUnit } from '@site/shared/utils/path'

export function Chest({ state, size = 84 }: { state: PathUnit['chest'], size?: number }) {
  const [wood, woodDark, band, lock] = state === 'locked' ? ['#a9b4be', '#8d99a5', '#c9d1d8', '#7b8695'] : ['#b8672c', '#8a4618', '#f5b400', '#ffe08a']
  return (
    <Svg width={size} height={size * 0.88} viewBox="0 0 84 74">
      {state === 'taken'
        ? (
            <G>
              <Path d="M12 32L18 8q1-5 7-5h34q6 0 7 5l6 24z" fill={woodDark} /><Path d="M18 30l5-20h38l5 20z" fill="#5b2c0c" />
            </G>
          )
        : (
            <G>
              <Path d="M10 36V26Q10 8 28 8h28q18 0 18 18v10z" fill={wood} /><Path d="M22 36V10h8v26zM54 36V10h8v26z" fill={band} />
            </G>
          )}
      <Rect x={8} y={34} width={68} height={34} rx={6} fill={woodDark} /><Rect x={8} y={34} width={68} height={27} rx={5} fill={wood} />
      <Path d="M22 34h8v34h-8zM54 34h8v34h-8z" fill={band} />
      <Rect x={35} y={29} width={14} height={19} rx={4} fill={lock} /><Rect x={40} y={35} width={4} height={8} rx={2} fill={woodDark} />
      {state === 'ready' && <Path d="M6 6l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM76 0l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f5b400" />}
    </Svg>
  )
}
