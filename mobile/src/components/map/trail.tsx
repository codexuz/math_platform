/**
 * The path as one list, made to scroll smoothly however long the course is: the units near the screen are
 * drawn one at a time, well before they are needed.
 */
import { type ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, useColorScheme } from 'react-native'
import { pathRows, stepY, unitHeight, type PathRow } from '@site/shared/look'
import type { PathLesson, PathUnit } from '@site/shared/utils/path'
import { Text } from '@/components/ui/text'
import { useI18n } from '@/lib/i18n'
import { Unit } from './unit'

/** A unit and where it starts. */
type Row = PathRow & { offset: number, height: number }

/** Give it a new `key` for another course: it opens anew at the learner's place there. */
export function Trail({ units, next, width, height, above, bar, onStep, onChest, onRefresh, refreshing }: {
  units: PathUnit[]
  /** The step to play next. */
  next: number | null
  width: number
  /** Of the window. */
  height: number
  /** What stands above the first unit and scrolls with the trail, and its height. */
  bar: ReactElement | null
  above: number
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

  const renderItem = useCallback(({ item: r }: { item: Row }) => <Unit unit={r.unit} order={r.order} first={r.first} next={r.next} width={width} dark={dark} onStep={onStep} onChest={onChest} />, [width, dark, onStep, onChest])

  return (
    <FlatList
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
      ListHeaderComponent={bar ?? undefined}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
      onScroll={() => { if (!scrolled) setScrolled(true) }}
      scrollEventThrottle={100}
      onRefresh={onRefresh}
      refreshing={refreshing}
      ListEmptyComponent={<Text className="py-16 text-center text-muted-foreground">{t('map.empty')}</Text>}
    />
  )
}
