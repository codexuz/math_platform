/** Sky over the sea, behind the games that play out in the open. */
import { useState } from 'react'
import { useColorScheme, View } from 'react-native'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

const Cloud = ({ x, y, s, fill }: { x: number, y: number, s: number, fill: string }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}><Circle cx={0} cy={0} r={12} fill={fill} /><Circle cx={16} cy={-7} r={16} fill={fill} /><Circle cx={34} cy={0} r={12} fill={fill} /><Rect x={-10} y={0} width={54} height={12} rx={6} fill={fill} /></G>
)

export function Backdrop({ sea = 64 }: { sea?: number }) {
  const [{ w, h }, setBox] = useState({ w: 0, h: 0 })
  const dark = useColorScheme() === 'dark'
  const cloud = dark ? '#24506f' : '#e6f9f9'
  const waves = (y: number) => {
    let d = `M0 ${y}`
    for (let x = 0; x < w; x += 44) d += `q11 -9 22 0t22 0`
    return `${d}V${h}H0z`
  }
  return (
    <View className="absolute inset-0" pointerEvents="none" onLayout={e => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 && (
        <Svg width={w} height={h}>
          <Circle cx={w - 46} cy={44} r={22} fill={dark ? '#f1e4b0' : '#ffd95e'} />
          <Cloud x={34} y={52} s={1} fill={cloud} />
          <Cloud x={w * 0.55} y={h * 0.4} s={0.75} fill={cloud} />
          <Path d={waves(h - sea)} fill={dark ? '#1d4a6b' : '#8fd3e8'} />
          <Path d={waves(h - sea * 0.6)} fill={dark ? '#16384f' : '#6dc1dd'} transform={`translate(-14 0)`} />
          <Rect x={w - 14} y={h - sea * 0.6} width={14} height={sea} fill={dark ? '#16384f' : '#6dc1dd'} />
        </Svg>
      )}
    </View>
  )
}
