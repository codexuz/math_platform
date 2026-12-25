/**
 * One unit of the path: a card with its number, name and progress (larger on the unit being played,
 * with a lock while none of its steps is open), then its steps, each with its name beside it, and a chest.
 */
import { memo, useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { ArrowLeftRight, BookOpen, ChartPie, ClipboardCheck, Crown, Divide, Hash, Headphones, Languages, Lock, MessageCircle, Minus, PencilLine, Play, Plus, Table2, Trophy, X, type LucideIcon } from 'lucide-react-native'
import { BLOCK, column, columnX, headHeight, isShut, isUnitShut, PAD, stepSays, stepY, toneOf, unitHeight, unitPaint } from '@site/shared/look'
import type { PathLesson, PathUnit, StepIcon } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { Mascot } from '@/components/mascot'
import { Star } from '@/components/star'
import { useI18n } from '@/lib/i18n'
import { Block } from './block'
import { Chest } from './chest'
import { Ring } from './ring'

const ICONS: Record<StepIcon, LucideIcon> = {
  numbers: Hash, add: Plus, subtract: Minus, multiply: X, divide: Divide, fractions: ChartPie, pairs: ArrowLeftRight, sort: Table2,
  mix: Trophy, words: Languages, talk: MessageCircle, topic: BookOpen, test: ClipboardCheck, quiz: PencilLine, reading: BookOpen, listening: Headphones
}

export const Unit = memo(function Unit({ unit, order, first, width, dark, next, level, onStep, onChest }: {
  unit: PathUnit
  /** Its number in the level. */
  order: number
  /** Steps in the units before this one: the path and its numbers run on. */
  first: number
  width: number
  dark: boolean
  /** Index of the step to play next, or -1 when it is in another unit. */
  next: number
  /** The course's level, when it has several. */
  level: string | null
  onStep: (l: PathLesson) => void
  onChest: (u: PathUnit) => void
}) {
  const { t } = useI18n()
  const total = unit.lessons.length
  const done = unit.lessons.filter(l => l.state === 'done').length
  const current = next >= 0
  const shut = isUnitShut(unit)
  const [face, edge] = unitPaint(unit, order)
  const at = (i: number) => ({ col: column(first + i), y: stepY(i, next) })
  return (
    <View style={{ width, height: unitHeight(total, next) }}>
      <View style={{ height: headHeight(current), paddingHorizontal: PAD }} className="justify-center">
        <View className={`flex-row items-center gap-3 rounded-2xl border-b-4 pl-5 pr-3 ${current ? 'py-4' : 'py-3'}`} style={{ backgroundColor: face, borderBottomColor: edge }} accessible accessibilityRole="header" testID={current ? 'unit-card' : `unit-card-${unit.id}`}>
          <View className="flex-1 gap-0.5">
            <Text numberOfLines={1} className="font-body-semibold text-sm text-white/85">{[t('map.unitN', { n: order }), current ? level : null].filter(Boolean).join(' · ')}</Text>
            <Text numberOfLines={current ? 2 : 1} className={`font-heading leading-tight text-white ${current ? 'text-xl' : 'text-lg'}`}>{unit.emoji} {unit.title}</Text>
            <Text className="font-body-semibold text-sm text-white/85">{t('hub.lessonsOf', { done, total })}</Text>
          </View>
          {current && <Mascot name="flag" size={84} />}
          {shut
            ? <View className="h-13 w-13 items-center justify-center rounded-full bg-white/20" accessible accessibilityLabel={t('map.shut')}><Lock size={24} color="white" /></View>
            : <Ring percent={total ? Math.round((done / total) * 100) : 0} size={current ? 68 : 52} />}
        </View>
      </View>

      {unit.lessons.map((l, i) => <Step key={l.id} step={l} n={first + i + 1} {...at(i)} width={width} dark={dark} current={i === next} onPress={onStep} />)}

      <Pressable
        onPress={() => onChest(unit)}
        accessibilityRole="button"
        accessibilityLabel={t('map.chest')}
        accessibilityState={{ disabled: unit.chest !== 'ready' }}
        testID={`chest-${unit.id}`}
        style={{ position: 'absolute', left: columnX(at(total).col, width), top: at(total).y + 6, width: BLOCK, alignItems: 'center' }}
        className="active:opacity-80"
      >
        <Chest state={unit.chest} size={88} />
      </Pressable>
      <Beside col={at(total).col} y={at(total).y} width={width}>
        {right => <Text className={`font-body-bold text-base leading-tight ${unit.chest === 'ready' ? 'text-foreground' : 'text-muted-foreground'} ${right ? '' : 'text-right'}`}>{t(unit.chest === 'taken' ? 'missions.taken' : 'map.chest')}</Text>}
      </Beside>
    </View>
  )
})

/** The free side of a block. */
function Beside({ col, y, width, children }: { col: number, y: number, width: number, children: (right: boolean) => React.ReactNode }) {
  const right = col < 2
  const x = columnX(col, width)
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: y + 8, height: 68, justifyContent: 'center', ...(right ? { left: x + BLOCK + 6, right: PAD } : { left: PAD, right: width - x + 6 }) }}
    >
      {children(right)}
    </View>
  )
}

const Step = memo(function Step({ step: l, n, col, y, width, dark, current, onPress }: { step: PathLesson, n: number, col: number, y: number, width: number, dark: boolean, current: boolean, onPress: (l: PathLesson) => void }) {
  const { t } = useI18n()
  const shut = isShut(l)
  const Icon = shut && l.kind === 'lesson' ? Lock : ICONS[l.icon]
  const says = stepSays(l, current)
  const lit = says === 'continue' || says === 'start'
  const Mark = says === 'locked' ? Lock : says === 'premium' ? Crown : Play
  const kind = l.kind === 'lesson' ? t('map.lessonN', { n }) : t(`map.${l.kind}`)
  return (
    <>
      <Pressable
        onPress={() => onPress(l)}
        accessibilityRole="button"
        accessibilityLabel={`${n}. ${l.title}`}
        accessibilityHint={current ? t('map.start') : undefined}
        accessibilityState={{ disabled: shut }}
        testID={`step-${l.id}`}
        style={{ position: 'absolute', left: columnX(col, width), top: y }}
      >
        {({ pressed }) => (
          <>
            <Block tone={toneOf(l)} icon={Icon} dark={dark} pressed={pressed} />
            {l.premium && <View className="absolute right-1 top-1 h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-flame"><Crown size={14} color="white" fill="white" /></View>}
          </>
        )}
      </Pressable>
      {current && <Bubble x={columnX(col, width)} y={y} label={t(l.percent ? 'map.continue' : 'map.start')} />}
      <Beside col={col} y={y} width={width}>
        {right => (
          <View style={{ alignItems: right ? 'flex-start' : 'flex-end' }}>
            {kind !== l.title && <Text className="font-body-semibold text-sm leading-tight text-muted-foreground">{kind}</Text>}
            <Text numberOfLines={2} className={`font-body-bold text-base leading-tight ${shut ? 'text-muted-foreground' : 'text-foreground'} ${right ? '' : 'text-right'}`}>{l.title}</Text>
            {l.state === 'done' && (
              <View className="mt-0.5 flex-row" accessible accessibilityLabel={`${l.stars}/3`}>{[1, 2, 3].map(k => <Star key={k} size={18} on={k <= l.stars} empty={dark ? '#443e5c' : '#dcd8e8'} />)}</View>
            )}
            {says && (
              <View className={`mt-1 flex-row items-center gap-1 rounded-full px-2 py-0.5 ${lit ? 'bg-secondary' : 'bg-muted'}`}>
                <Mark size={11} color={lit ? '#7c3aed' : '#6b6880'} />
                <Text className={`font-body-bold text-xs ${lit ? 'text-primary' : 'text-muted-foreground'}`}>{t({ locked: 'map.shut', premium: 'map.premiumShort', continue: 'map.continue', start: 'map.start' }[says])}{says === 'continue' ? ` · ${l.percent}%` : ''}</Text>
              </View>
            )}
          </View>
        )}
      </Beside>
    </>
  )
})

/** "Start" over the step to play next; it bobs gently, the only thing here that moves by itself. */
function Bubble({ x, y, label }: { x: number, y: number, label: string }) {
  const still = useReducedMotion()
  const dy = useSharedValue(0)
  useEffect(() => {
    if (!still) dy.set(withDelay(400, withRepeat(withSequence(withTiming(-5, { duration: 700 }), withTiming(0, { duration: 700 })), -1)))
  }, [still, dy])
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: dy.get() }] }))
  return (
    <Animated.View style={[{ position: 'absolute', left: x - 20, width: BLOCK + 40, top: y - 38, alignItems: 'center', zIndex: 2 }, style]} pointerEvents="none">
      <View className="rounded-xl border-2 border-border bg-card px-4 py-1.5"><Text className="font-heading text-base leading-tight text-primary">{label}</Text></View>
      <View className="border-b-2 border-r-2 border-border bg-card" style={{ width: 11, height: 11, marginTop: -7, transform: [{ rotate: '45deg' }] }} />
    </Animated.View>
  )
}
