/**
 * The path as one list, made to scroll smoothly however long the course is: the units near the screen are
 * drawn one at a time, well before they are needed, and what moves with the finger is moved by the phone
 * itself (native driver), not by this code.
 */
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, type FlatList, useColorScheme, View } from 'react-native'
import { pathRows, stepY, unitHeight, type PathRow } from '@site/shared/look'
import type { PathLesson, PathUnit } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { Unit } from './unit'

/** A unit and where it starts. */
type Row = PathRow & { offset: number, height: number }

/** Longer than any path, for a line that goes on as it is. */
const FAR = 1e6

/** Give it a new `key` for another course: it opens anew at the learner's place there. */
export function Trail({ units, next, width, height, above, bar, onStep, onChest, onRefresh, refreshing }: {
  units: PathUnit[]
  /** The step to play next. */
  next: number | null
  width: number
  /** Of the window. */
  height: number
  /** Room kept at the top for `bar`, which lies over the trail. */
  above: number
  bar: ReactNode
  onStep: (l: PathLesson) => void
  onChest: (u: PathUnit) => void
  onRefresh: () => void
  refreshing: boolean
}) {
  const { t } = useI18n()
  const dark = useColorScheme() === 'dark'
  const rows = useMemo(() => {
    const rows: Row[] = []
    for (const r of pathRows(units, next)) {
      const last = rows.at(-1)
      rows.push({ ...r, offset: last ? last.offset + last.height : 0, height: unitHeight(r.unit.lessons.length, r.next) })
    }
    return rows
  }, [units, next])
  const row = rows.find(r => r.next >= 0)
  const place = row ? Math.max(0, above + row.offset + stepY(row.next, row.next) - height * 0.4) : 0

  // Where it opens, kept for good: a changing `contentOffset` would pull the trail from under the finger.
  const [start] = useState(place)
  const [offset] = useState(() => ({ x: 0, y: start }))
  const [first] = useState(() => Math.max(0, rows.findIndex(r => above + r.offset + r.height > start)))
  // Given only until the first scroll: after it the list goes by where it is.
  const [scrolled, setScrolled] = useState(false)
  const list = useRef<FlatList<Row>>(null)
  const placed = useRef(false)
  // A step was finished meanwhile: the trail goes on to the next one.
  const was = useRef(next)
  useEffect(() => {
    if (was.current === next) return
    was.current = next
    list.current?.scrollToOffset({ offset: place, animated: true })
  }, [next, place])

  // The bar goes up with the trail as the learner goes down it, and comes back on the way up. Counted from where
  // the trail opened, so that the bar is there at first; pulling the list down past its top does not count.
  const [scroll] = useState(() => {
    const y = new Animated.Value(start)
    const from = y.interpolate({ inputRange: [0, FAR], outputRange: [-start, FAR - start], extrapolateLeft: 'clamp' })
    return {
      up: Animated.multiply(Animated.diffClamp(from, 0, Math.max(1, above)), -1),
      onScroll: Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: true, listener: () => setScrolled(true) })
    }
  })

  const renderItem = useCallback(({ item: r }: { item: Row }) => <Unit unit={r.unit} order={r.order} first={r.first} next={r.next} width={width} dark={dark} onStep={onStep} onChest={onChest} />, [width, dark, onStep, onChest])

  return (
    <View className="flex-1 overflow-hidden">
      <Animated.FlatList
        ref={list}
        onContentSizeChange={() => {
          if (placed.current) return
          placed.current = true
          list.current?.scrollToOffset({ offset: start, animated: false })
        }}
        data={rows}
        keyExtractor={r => String(r.unit.id)}
        renderItem={renderItem}
        getItemLayout={(_, i) => ({ length: rows[i]!.height, offset: above + rows[i]!.offset, index: i })}
        contentOffset={offset}
        initialScrollIndex={scrolled || !rows.length ? undefined : first}
        initialNumToRender={2}
        maxToRenderPerBatch={1}
        updateCellsBatchingPeriod={30}
        windowSize={9}
        style={{ width, alignSelf: 'center' }}
        contentContainerStyle={{ paddingTop: above, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
        onScroll={scroll.onScroll}
        scrollEventThrottle={16}
        onRefresh={onRefresh}
        refreshing={refreshing}
        progressViewOffset={above}
        ListEmptyComponent={<Text className="py-16 text-center text-muted-foreground">{t('map.empty')}</Text>}
      />
      {bar && <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, transform: [{ translateY: scroll.up }] }}>{bar}</Animated.View>}
    </View>
  )
}
