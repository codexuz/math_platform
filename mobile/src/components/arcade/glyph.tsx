/** A game's sign, white on its colour, and the tile it stands on. */
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'
import { ARCADE_LOOK } from '@site/shared/look'
import type { ArcadeKind } from '@site/shared/utils/arcade'

const W = '#ffffff'
const round = { strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function drawing(game: ArcadeKind, ink: string): ReactNode {
  switch (game) {
    // A rope pulled taut, its flag in the middle.
    case 'tug': return (
      <>
        <Path d="M2.5 12.6c3-1.4 6-1.4 9.5 0s6.5 1.4 9.5 0" stroke={W} strokeWidth={2.4} {...round} />
        <Rect x={1} y={9.6} width={4.2} height={6.2} rx={2.1} fill={W} />
        <Rect x={18.8} y={9.6} width={4.2} height={6.2} rx={2.1} fill={W} />
        <Path d="M12 12.4V4.6l5 2.1-5 2.1" fill={ink} stroke={W} strokeWidth={1.4} {...round} />
      </>
    )
    // Two cards fanned: one ticked, one crossed.
    case 'swipe': return (
      <>
        <Rect x={2.5} y={5.5} width={11} height={14} rx={2.6} fill={W} opacity={0.7} transform="rotate(-10 8 12.5)" />
        <Rect x={10.5} y={4.5} width={11} height={14} rx={2.6} fill={W} transform="rotate(8 16 11.5)" />
        <Path d="M13.4 11.6l2 2 3.6-3.8" stroke={ink} strokeWidth={2} {...round} />
        <Path d="M5.4 10.4l3.4 3.4M8.8 10.4l-3.4 3.4" stroke={ink} strokeWidth={1.8} opacity={0.8} {...round} />
      </>
    )
    // Blocks being put in their order.
    case 'order':
    case 'steps': return (
      <>
        <Rect x={2.5} y={4} width={9} height={4.4} rx={2.2} fill={W} />
        <Rect x={2.5} y={10} width={13} height={4.4} rx={2.2} fill={W} opacity={0.85} />
        <Rect x={2.5} y={16} width={6.5} height={4.4} rx={2.2} fill={W} opacity={0.7} />
        <Path d="M19 5.5v12m0 0l-2.6-2.6M19 17.5l2.6-2.6" stroke={W} strokeWidth={2} {...round} />
        {game === 'steps' && [6.2, 12.2, 18.2].map(y => <Circle key={y} cx={4.9} cy={y} r={1.1} fill={ink} />)}
      </>
    )
    // A cloud and what falls from it.
    case 'rain': return (
      <>
        <Path d="M7 13.5a4.2 4.2 0 0 1-.4-8.38A5.5 5.5 0 0 1 17.2 6.6 3.5 3.5 0 0 1 17.5 13.5z" fill={W} />
        <Rect x={6} y={15.6} width={2.2} height={5} rx={1.1} fill={W} opacity={0.85} />
        <Rect x={11} y={15.6} width={2.2} height={6.4} rx={1.1} fill={W} />
        <Rect x={16} y={15.6} width={2.2} height={4} rx={1.1} fill={W} opacity={0.7} />
      </>
    )
    // A stopwatch with a bolt in it.
    case 'speed': return (
      <>
        <Rect x={9.6} y={1.6} width={4.8} height={2.4} rx={1.2} fill={W} />
        <Circle cx={12} cy={13.4} r={8.4} fill={W} />
        <Path d="M13 7.6l-4.2 6.4h3.2l-1 5 4.3-6.6h-3.2z" fill={ink} />
      </>
    )
    // Plus, minus, times and equals on keys.
    case 'sprint': return (
      <>
        <Rect x={2.5} y={2.5} width={8.5} height={8.5} rx={2.4} fill={W} />
        <Rect x={13} y={2.5} width={8.5} height={8.5} rx={2.4} fill={W} opacity={0.85} />
        <Rect x={2.5} y={13} width={8.5} height={8.5} rx={2.4} fill={W} opacity={0.85} />
        <Rect x={13} y={13} width={8.5} height={8.5} rx={2.4} fill={W} />
        <Path d="M6.75 4.6v4.3M4.6 6.75h4.3M15.1 6.75h4.3M4.9 15.4l3.7 3.7M8.6 15.4l-3.7 3.7M15.1 16h4.3M15.1 18.5h4.3" stroke={ink} strokeWidth={1.7} {...round} />
      </>
    )
  }
}

/** `light`: on a strip of the same colour. */
export function GameTile({ game, size = 46, light }: { game: ArcadeKind, size?: number, light?: boolean }) {
  const { from, to, ink } = ARCADE_LOOK[game]
  const box = { width: size, height: size, borderRadius: size * 0.28, alignItems: 'center', justifyContent: 'center' } as const
  const sign = <Svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none"><G>{drawing(game, ink)}</G></Svg>
  return light
    ? <View style={[box, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>{sign}</View>
    : <LinearGradient colors={[from, to]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={box}>{sign}</LinearGradient>
}
