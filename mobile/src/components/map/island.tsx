/**
 * One unit as an island in the sea: sand, grass, the path and its levels, with a chest at the end.
 * An island nobody has reached yet is grey; its colours come with the first open level.
 */
import { memo } from 'react'
import { Pressable, View } from 'react-native'
import Svg, { Path, Rect, G } from 'react-native-svg'
import type { PathLevel, PathUnit } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { blob, GAP, islandHeight, NODE, nodeAt, trail } from './layout'
import { LevelNode } from './level-node'
import { Scenery, type Greens } from './scenery'

interface Land extends Greens { foam: string, sand: string, sandDark: string, grass: string, grassLight: string, path: string, dash: string }
const LANDS: Record<'light' | 'dark' | 'greyLight' | 'greyDark', Land> = {
  light: { foam: '#c9f0f0', sandDark: '#e9c986', sand: '#fbe3b0', grass: '#5bc873', grassLight: '#7ad98b', path: '#fbe3b0', dash: '#e9c986', leaf: '#2fa556', leafDark: '#1f8445', trunk: '#8a5a34', rock: '#9aa7b5', rockLight: '#c3ccd6', pop: '#f4617f', popLight: '#ffb347', shadow: 'rgba(18,61,32,0.18)' },
  dark: { foam: '#1f4a68', sandDark: '#6b5836', sand: '#8d7548', grass: '#2b7a4b', grassLight: '#338a57', path: '#8d7548', dash: '#6b5836', leaf: '#1f9150', leafDark: '#176b3c', trunk: '#5e3f27', rock: '#5c6877', rockLight: '#7a8796', pop: '#d24c69', popLight: '#d9943a', shadow: 'rgba(0,0,0,0.25)' },
  greyLight: { foam: '#d3eaf0', sandDark: '#c3cbd3', sand: '#dfe4e8', grass: '#c0cad2', grassLight: '#cbd4da', path: '#dfe4e8', dash: '#b9c3cb', leaf: '#a6b3bd', leafDark: '#95a3ae', trunk: '#8e9aa5', rock: '#a3adb7', rockLight: '#bcc5cd', pop: '#aab5bf', popLight: '#b9c3cb', shadow: 'rgba(40,60,80,0.12)' },
  greyDark: { foam: '#1d3c55', sandDark: '#2c3a48', sand: '#3a4a59', grass: '#33424f', grassLight: '#394a58', path: '#46586a', dash: '#33424f', leaf: '#425464', leafDark: '#3a4a59', trunk: '#2c3a48', rock: '#46586a', rockLight: '#52667a', pop: '#46586a', popLight: '#52667a', shadow: 'rgba(0,0,0,0.2)' }
}

export const Island = memo(function Island({ unit, index, width, dark, currentId, startLabel, subtitle, chestLabel, onLevel, onChest }: {
  unit: PathUnit, index: number, width: number, dark: boolean, currentId: number | null, startLabel: string, subtitle: string, chestLabel: string
  onLevel: (l: PathLevel) => void, onChest: (u: PathUnit) => void
}) {
  const n = unit.levels.length
  const height = islandHeight(n)
  const reached = unit.levels.some(l => l.state !== 'locked')
  const c = LANDS[reached ? (dark ? 'dark' : 'light') : dark ? 'greyDark' : 'greyLight']
  const ink = dark ? '#ffffff' : reached ? '#123d20' : '#4a5763'
  const chest = nodeAt(n, index, width)
  return (
    <View style={{ width, height: height + GAP }}>
      <Svg width={width} height={height} style={{ position: 'absolute' }}>
        <Path d={blob(width, height, index, 0)} fill={c.foam} />
        <G transform="translate(0 7)"><Path d={blob(width, height - 7, index, 9)} fill={c.sandDark} /></G>
        <Path d={blob(width, height - 7, index, 9)} fill={c.sand} />
        <Path d={blob(width, height - 7, index, 23)} fill={c.grass} />
        <Path d={blob(width, height - 14, index, 34)} fill={c.grassLight} opacity={0.55} />
        <Path d={trail(n + 1, index, width)} stroke={c.dash} strokeWidth={24} strokeLinecap="round" fill="none" />
        <Path d={trail(n + 1, index, width)} stroke={c.path} strokeWidth={19} strokeLinecap="round" fill="none" />
        {Array.from({ length: n + 1 }, (_, i) => {
          const { x, y } = nodeAt(i, index, width)
          const left = x > width / 2
          // Opposite the node, clear of its name.
          const room = left ? x - 75 : width - x - 75
          return room > 74 && (i + index) % 4 !== 3
            ? <Scenery key={i} kind={i + index * 2} x={left ? Math.max(62, room / 2 + 14) : width - Math.max(62, room / 2 + 14)} y={y + 4} c={c} flip={i % 2 === 0} />
            : null
        })}
      </Svg>

      <View style={{ position: 'absolute', top: 34, left: 0, right: 0 }} className="items-center px-14" accessible accessibilityRole="header">
        <View className="flex-row items-center gap-2">
          <Text style={{ fontSize: 30, lineHeight: 38, opacity: reached ? 1 : 0.55 }}>{unit.emoji}</Text>
          <Text numberOfLines={2} className="shrink font-heading text-xl leading-tight" style={{ color: ink }}>{unit.title}</Text>
        </View>
        <Text className="font-body-semibold text-sm" style={{ color: ink, opacity: 0.8 }}>{subtitle}</Text>
      </View>

      {unit.levels.map((l, i) => {
        const p = nodeAt(i, index, width)
        return (
          <View key={l.id} style={{ position: 'absolute', left: p.x - 75, top: p.y - NODE / 2, zIndex: l.id === currentId ? 2 : 1 }}>
            <LevelNode level={l} current={l.id === currentId} dark={dark} startLabel={startLabel} onPress={onLevel} />
          </View>
        )
      })}

      <Pressable
        onPress={() => onChest(unit)}
        accessibilityRole="button"
        accessibilityLabel={chestLabel}
        accessibilityState={{ disabled: unit.chest !== 'ready' }}
        testID={`chest-${unit.id}`}
        style={{ position: 'absolute', left: chest.x - 42, top: chest.y - 36 }}
        className="active:opacity-80"
      >
        <Chest state={unit.chest} />
      </Pressable>
    </View>
  )
})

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
