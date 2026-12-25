/**
 * A date of birth on three wheels: day, month and year. What stands in the middle is chosen. Each
 * wheel starts on its own name, so nothing is chosen until it is turned.
 */
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Platform, Pressable, View, type ScrollViewInstance } from 'react-native'
import { birthYears, DATE_PARTS, daysIn, partsOf, wholeDate, withPart, type DatePart } from '@site/shared/utils/about'
import { Text } from '@/components/ui/text'
import { pickText, useI18n } from '@/lib/i18n'
import { tick } from '@/lib/haptics'

const ROW = 44
/** Rows to be seen above and below the middle. */
const AROUND = 2
const NATIVE = Platform.OS !== 'web'
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const WIDTH: Record<DatePart, number> = { day: 1, month: 1.5, year: 1.1 }

export function DateSelect({ value, onChange, label }: { value: string | null, onChange: (v: string | null) => void, label: string }) {
  const { t, locale } = useI18n()
  const [date, setDate] = useState(() => partsOf(value))
  const items: Record<DatePart, number[]> = { day: range(daysIn(date.year, date.month)), month: range(12), year: birthYears() }
  function set(part: DatePart, n: number | null) {
    const d = withPart(date, part, n)
    setDate(d)
    onChange(wholeDate(d))
  }
  return (
    <View className="rounded-2xl border-2 border-b-4 border-border bg-card p-1.5" accessibilityLabel={label}>
      <View className="absolute left-1.5 right-1.5 rounded-xl bg-primary/10" style={{ height: ROW + 4, top: 6 + AROUND * ROW - 2 }} />
      <View className="flex-row">
        {DATE_PARTS.map(p => (
          <View key={p} style={{ flex: WIDTH[p] }}>
            <Wheel name={t(`start.${p}`)} values={items[p]} say={n => (p === 'month' ? pickText(locale, 'months', n - 1) : String(n))} index={date[p] === null ? 0 : items[p].indexOf(date[p]) + 1} onPick={i => set(p, i ? items[p][i - 1] : null)} testID={`birth-${p}`} />
          </View>
        ))}
      </View>
    </View>
  )
}

/** One wheel. Row 0 is its name: while that is in the middle, nothing is chosen. */
function Wheel({ name, values, say, index, onPick, testID }: { name: string, values: number[], say: (n: number) => string, index: number, onPick: (i: number) => void, testID: string }) {
  const rows = [name, ...values.map(say)]
  const list = useRef<ScrollViewInstance>(null)
  const [y] = useState(() => new Animated.Value(index * ROW))
  const [near, setNear] = useState(index)
  const seen = useRef(index)
  /** The row it has stopped on, or is sent to. */
  const goal = useRef(index)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pick = useRef(onPick)
  const last = useRef(values.length)
  useEffect(() => { pick.current = onPick; last.current = values.length })

  function goTo(i: number, animated = true) {
    goal.current = Math.min(Math.max(i, 0), last.current)
    list.current?.scrollTo({ y: goal.current * ROW, animated })
  }
  // Set from outside, as a 31 that becomes 29 in February.
  useEffect(() => {
    if (index === goal.current) return
    goal.current = index
    list.current?.scrollTo({ y: index * ROW, animated: true })
  }, [index])

  useEffect(() => {
    const id = y.addListener(({ value }) => {
      const i = Math.min(Math.max(Math.round(value / ROW), 0), last.current)
      if (i !== seen.current) { seen.current = i; setNear(i); tick() }
      // Only a wheel that stands still has chosen: rows that merely pass by are not answers.
      clearTimeout(timer.current)
      timer.current = setTimeout(() => { goal.current = i; pick.current(i) }, 100)
    })
    return () => { y.removeListener(id); clearTimeout(timer.current) }
  }, [y])
  const [onScroll] = useState(() => Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: NATIVE }))

  return (
    <View
      style={{ height: ROW * (AROUND * 2 + 1) }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={name}
      accessibilityValue={{ text: index ? rows[index] : '–' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => goTo(goal.current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
      testID={testID}
    >
      <Animated.ScrollView
        ref={list}
        onScroll={onScroll}
        onLayout={() => list.current?.scrollTo({ y: goal.current * ROW, animated: false })}
        contentOffset={{ x: 0, y: index * ROW }}
        contentContainerStyle={{ paddingVertical: AROUND * ROW }}
        scrollEventThrottle={16}
        snapToInterval={ROW}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        overScrollMode="never"
      >
        {rows.map((r, i) => <Row key={i ? r : 'name'} i={i} y={y} label={r} on={near === i} onPress={() => goTo(i)} testID={i ? `${testID}-${values[i - 1]}` : undefined} />)}
      </Animated.ScrollView>
    </View>
  )
}

/** Rows turn away from the middle, as on a drum. */
const Row = memo(function Row({ i, y, label, on, onPress, testID }: { i: number, y: Animated.Value, label: string, on: boolean, onPress: () => void, testID?: string }) {
  const style = useMemo(() => {
    const inputRange = [-3, 0, 3].map(d => (i + d) * ROW)
    return {
      height: ROW,
      opacity: y.interpolate({ inputRange, outputRange: [0.1, 1, 0.1], extrapolate: 'clamp' }),
      transform: [
        { perspective: 400 },
        { rotateX: y.interpolate({ inputRange, outputRange: ['-60deg', '0deg', '60deg'], extrapolate: 'clamp' }) },
        { scale: y.interpolate({ inputRange, outputRange: [0.85, 1, 0.85], extrapolate: 'clamp' }) }
      ]
    }
  }, [i, y])
  return (
    <Animated.View style={style}>
      <Pressable onPress={onPress} className="flex-1 items-center justify-center" testID={testID}>
        <Text className={`text-xl ${i === 0 ? 'font-body-semibold text-muted-foreground' : on ? 'font-heading text-primary' : 'font-body-semibold text-foreground'}`} numberOfLines={1}>{label}</Text>
      </Pressable>
    </Animated.View>
  )
}, (a, b) => a.i === b.i && a.y === b.y && a.label === b.label && a.on === b.on && a.testID === b.testID)
