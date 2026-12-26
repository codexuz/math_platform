/**
 * One unit of the path: a card with its name, number and progress (a lock while none of its steps
 * is open), then its steps, each with its name beside it, and a chest.
 */
import { memo, useEffect, useState } from 'react'
import { Animated, Image, Pressable, StyleSheet, Text as PlainText, View, type ViewStyle } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { Crown, Lock } from 'lucide-react-native'
import { BLOCK, column, columnX, HEAD, isShut, isUnitShut, PAD, stepSays, stepY, toneOf, unitHeight, unitPaint } from '@site/shared/look'
import type { PathUnit, PathLesson, StepIcon } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { Block } from './block'
import { Chest } from './chest'
import { MARKS, STARS, STARS_DARK, type IconName } from './pictures'
import { Ring } from './ring'
import { WordPicture } from '@/components/word-picture'

const STEP_ICONS: Record<StepIcon, IconName> = {
  numbers: 'hash', add: 'plus', subtract: 'minus', multiply: 'x', divide: 'divide', fractions: 'chart-pie', pairs: 'arrow-left-right', sort: 'table-2',
  mix: 'trophy', words: 'languages', talk: 'message-circle', topic: 'book-open', test: 'clipboard-check', quiz: 'pencil-line', reading: 'book-open', listening: 'headphones'
}

export const Unit = memo(function Unit({ unit, order, first, width, dark, next, onStep, onChest }: {
  unit: PathUnit
  /** Its number in the course. */
  order: number
  /** Steps in the units before this one: the path and its numbers run on. */
  first: number
  width: number
  dark: boolean
  /** Index of the step to play next, or -1 when it is in another unit. */
  next: number
  onStep: (l: PathLesson) => void
  onChest: (u: PathUnit) => void
}) {
  const { t } = useI18n()
  const total = unit.lessons.length
  const done = unit.lessons.filter(l => l.state === 'done').length
  const [face, edge] = unitPaint(unit, order)
  const end = { col: column(first + total), y: stepY(total, next) }
  return (
    <View style={{ width, height: unitHeight(total, next) }}>
      <View style={{ height: HEAD, paddingHorizontal: PAD }} className="justify-center">
        <View className="flex-row items-center gap-3 rounded-2xl border-b-4 px-4 py-2.5" style={{ backgroundColor: face, borderBottomColor: edge }} accessible accessibilityRole="header" testID={next >= 0 ? 'unit-card' : `unit-card-${unit.id}`}>
          {!!unit.image && (
            <View className="h-12 w-12 items-center justify-center rounded-xl bg-white">
              <WordPicture image={unit.image} size={42} />
            </View>
          )}
          <View className="min-w-0 flex-1 gap-0.5">
            <Text numberOfLines={1} className="font-heading text-lg leading-tight text-white">{unit.image || !unit.emoji ? unit.title : `${unit.emoji} ${unit.title}`}</Text>
            <Text numberOfLines={1} className="font-body-semibold text-sm text-white/85">{t('map.unitN', { n: order })}, {t('hub.lessonsOf', { done, total })}</Text>
          </View>
          {isUnitShut(unit)
            ? <View className="h-12 w-12 items-center justify-center rounded-full bg-white/20" accessible accessibilityLabel={t('map.shut')}><Lock size={22} color="white" /></View>
            : <Ring percent={total ? Math.round((done / total) * 100) : 0} size={48} />}
        </View>
      </View>

      {unit.lessons.map((l, i) => <Step key={l.id} step={l} n={first + i + 1} col={column(first + i)} y={stepY(i, next)} width={width} dark={dark} current={i === next} onPress={onStep} />)}

      <Pressable
        onPress={() => onChest(unit)}
        accessibilityRole="button"
        accessibilityLabel={t('map.chest')}
        accessibilityState={{ disabled: unit.chest !== 'ready' }}
        testID={`chest-${unit.id}`}
        style={{ position: 'absolute', left: columnX(end.col, width), top: end.y + 6, width: BLOCK, alignItems: 'center' }}
        className="active:opacity-80"
      >
        <Chest state={unit.chest} size={88} />
      </Pressable>
      <View pointerEvents="none" style={beside(end.col, end.y, width)}>
        <PlainText style={[styles.title, unit.chest === 'ready' ? (dark ? DARK : LIGHT).text : (dark ? DARK : LIGHT).quiet, end.col > 1 && styles.end]}>{t(unit.chest === 'taken' ? 'missions.taken' : 'map.chest')}</PlainText>
      </View>
    </View>
  )
})

/** The free side of a block. */
const beside = (col: number, y: number, width: number): ViewStyle => {
  const x = columnX(col, width)
  return { position: 'absolute', top: y + 8, height: 68, justifyContent: 'center', ...(col < 2 ? { alignItems: 'flex-start', left: x + BLOCK + 6, right: PAD } : { alignItems: 'flex-end', left: PAD, right: width - x + 6 }) }
}

/**
 * A step. Children scroll past dozens of these at a flick, so it is kept to a handful of plain views with ready
 * styles: no classes, no drawings, nothing that is worked out again for a step that has not changed.
 */
const Step = memo(function Step({ step: l, n, col, y, width, dark, current, onPress }: { step: PathLesson, n: number, col: number, y: number, width: number, dark: boolean, current: boolean, onPress: (l: PathLesson) => void }) {
  const { t } = useI18n()
  const c = dark ? DARK : LIGHT
  const shut = isShut(l)
  const says = stepSays(l, current)
  const lit = says === 'continue' || says === 'start'
  const kind = l.kind === 'lesson' ? t('map.lessonN', { n }) : t(`map.${l.kind}`)
  const x = columnX(col, width)
  return (
    <>
      <Pressable
        onPress={() => onPress(l)}
        accessibilityRole="button"
        accessibilityLabel={`${n}. ${l.title}`}
        accessibilityHint={current ? t('map.start') : undefined}
        accessibilityState={{ disabled: shut }}
        testID={`step-${l.id}`}
        style={{ position: 'absolute', left: x, top: y }}
      >
        {({ pressed }) => <Block tone={toneOf(l)} icon={shut && l.kind === 'lesson' ? 'lock' : STEP_ICONS[l.icon]} dark={dark} pressed={pressed} />}
      </Pressable>
      {l.premium && <View pointerEvents="none" style={[styles.crown, c.crown, { left: x + BLOCK - 32, top: y + 4 }]}><Crown size={14} color="white" fill="white" /></View>}
      {current && <Bubble x={x} y={y} label={t(l.percent ? 'map.continue' : 'map.start')} />}
      <View pointerEvents="none" style={beside(col, y, width)}>
        {kind !== l.title && <PlainText style={[styles.kind, c.quiet]}>{kind}</PlainText>}
        <PlainText numberOfLines={2} style={[styles.title, shut ? c.quiet : c.text, col > 1 && styles.end]}>{l.title}</PlainText>
        {l.state === 'done'
          ? <Image source={(dark ? STARS_DARK : STARS)[Math.min(3, l.stars)]} style={styles.stars} fadeDuration={0} accessible accessibilityLabel={`${l.stars}/3`} accessibilityIgnoresInvertColors />
          : says && (
            <View style={[styles.tag, lit ? c.litTag : c.quietTag]}>
              <Image source={MARKS[says]} style={styles.mark} fadeDuration={0} accessibilityIgnoresInvertColors />
              <PlainText style={[styles.says, lit ? c.lit : c.quiet]}>{t({ locked: 'map.shut', premium: 'map.premiumShort', continue: 'map.continue', start: 'map.start' }[says])}{says === 'continue' ? ` · ${l.percent}%` : ''}</PlainText>
            </View>
          )}
      </View>
    </>
  )
})

const styles = StyleSheet.create({
  kind: { fontFamily: 'Onest_600SemiBold', fontSize: 14, lineHeight: 17.5 },
  title: { fontFamily: 'Onest_700Bold', fontSize: 16, lineHeight: 20 },
  end: { textAlign: 'right' },
  stars: { width: 54, height: 18, marginTop: 2 },
  tag: { marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  mark: { width: 11, height: 11 },
  says: { fontFamily: 'Onest_700Bold', fontSize: 12, lineHeight: 16 },
  crown: { position: 'absolute', width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f97316' }
})
/** The colours of global.css. */
const LIGHT = StyleSheet.create({ text: { color: '#16112b' }, quiet: { color: '#6b6880' }, lit: { color: '#7c3aed' }, litTag: { backgroundColor: '#f5f3ff' }, quietTag: { backgroundColor: '#f4f4f7' }, crown: { borderColor: '#ffffff' } })
const DARK: typeof LIGHT = StyleSheet.create({ text: { color: '#fafafc' }, quiet: { color: '#a8a3be' }, lit: { color: '#8b5cf6' }, litTag: { backgroundColor: '#2e1e5a' }, quietTag: { backgroundColor: '#262236' }, crown: { borderColor: '#120f1e' } })

/**
 * "Start" over the step to play next; it bobs gently, the only thing here that moves by itself. Driven by
 * the phone itself (native driver): it goes on while the path scrolls, and must cost nothing then.
 */
function Bubble({ x, y, label }: { x: number, y: number, label: string }) {
  const still = useReducedMotion()
  const [dy] = useState(() => new Animated.Value(0))
  useEffect(() => {
    if (still) return
    const to = (toValue: number) => Animated.timing(dy, { toValue, duration: 700, useNativeDriver: true, isInteraction: false })
    const bob = Animated.loop(Animated.sequence([to(-5), to(0)]))
    bob.start()
    return () => bob.stop()
  }, [still, dy])
  return (
    <Animated.View style={{ position: 'absolute', left: x - 20, width: BLOCK + 40, top: y - 38, alignItems: 'center', zIndex: 2, transform: [{ translateY: dy }] }} pointerEvents="none">
      <View className="rounded-xl border-2 border-border bg-card px-4 py-1.5"><Text className="font-heading text-base leading-tight text-primary">{label}</Text></View>
      <View className="border-b-2 border-r-2 border-border bg-card" style={{ width: 11, height: 11, marginTop: -7, transform: [{ rotate: '45deg' }] }} />
    </Animated.View>
  )
}
