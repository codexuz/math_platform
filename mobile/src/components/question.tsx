/**
 * One question and its answer field, native: the same kinds as on the website (QuestionView.vue).
 * It stands straight on the page, without a card around it: the instruction, the question, its
 * recording or picture, then the answer. After marking, `reveal` colours what was right.
 */
import { useState, type ReactNode } from 'react'
import { Pressable, TextInput, View } from 'react-native'
import { Check, ChevronDown, ChevronUp, Delete, X } from 'lucide-react-native'
import type { PublicQuestion } from '@site/shared/utils/bank'
import type { Given } from '@site/shared/utils/math-check'
import { shortBy, wordCount } from '@site/shared/utils/exercises'
import { ESSAY_CHARS, LETTERS, TRUTH } from '@site/shared/utils/given'
import { hasTextImage } from '@site/shared/utils/rich-text'
import { AudioPlayer } from '@/components/audio-player'
import { MathText } from '@/components/math-text'
import { Figure } from '@/components/picture'
import { Text } from '@/components/ui/text'
import { Button, ButtonText } from '@/components/ui/button'
import { tick } from '@/lib/haptics'
import { useI18n } from '@/lib/i18n'
import { useInk } from '@/lib/ink'

export interface Reveal { key?: string | string[] | Record<string, string> | null, parts?: Record<string, boolean>, correct?: boolean }
interface Props {
  question: PublicQuestion
  value: Given | null
  onChange?: (v: Given | null) => void
  disabled?: boolean
  reveal?: Reveal | null
  /** Without the "Choose the right answer" line: when looking back at what was answered. */
  bare?: boolean
}
type Mark = 'idle' | 'picked' | 'right' | 'wrong' | 'missed'
const BOX: Record<Mark, string> = {
  idle: 'border-border bg-card',
  picked: 'border-primary bg-secondary',
  right: 'border-success-strong bg-success-soft',
  wrong: 'border-destructive bg-destructive/10',
  missed: 'border-dashed border-success-strong bg-card',
}
const FIELD = 'rounded-xl border-2 bg-card font-body-semibold text-foreground web:outline-none'

export function Question(p: Props) {
  const { t } = useI18n()
  const { question: q } = p
  return (
    <View className="gap-4" testID="question">
      <View className="gap-2">
        {!p.bare && <Text className="font-body-semibold text-sm text-muted-foreground">{t(`qv.ask.${q.type}`)}</Text>}
        {q.type === 'blanks' ? <Blanks {...p} /> : <MathText text={q.stem} size={19} weight="semibold" />}
      </View>
      {!!q.audio && <AudioPlayer url={q.audio} label={t('qv.listen')} />}
      {!!q.figure && <Figure figure={q.figure} />}
      {(q.type === 'single' || q.type === 'multi' || q.type === 'true_false') && <Options {...p} />}
      {(q.type === 'number' || q.type === 'expression' || q.type === 'text') && <Short {...p} />}
      {q.type === 'order' && <Order {...p} />}
      {q.type === 'essay' && <Essay {...p} />}
      {q.type === 'two_part' && <TwoPart {...p} />}
      {q.type === 'matching' && <Matching {...p} />}
    </View>
  )
}

const parts = (v: Given | null) => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, string> : {})
const list = (v: Given | null) => (Array.isArray(v) ? v : [])
const words = (v: Given | null) => (typeof v === 'string' ? v : '')

function Options({ question: q, value, onChange, disabled, reveal }: Props) {
  const { locale } = useI18n()
  const multi = q.type === 'multi'
  const choices = q.type === 'true_false'
    ? (['T', 'F'] as const).map(letter => ({ letter: letter as string, text: TRUTH[locale][letter] }))
    : (q.options ?? []).map((text, i) => ({ letter: LETTERS[i]!, text }))
  const pictures = choices.some(c => hasTextImage(c.text))
  const chosen = (l: string) => (multi ? list(value).includes(l) : value === l)
  const right = typeof reveal?.key === 'string' ? [reveal.key] : Array.isArray(reveal?.key) ? reveal.key : []
  const markOf = (l: string): Mark => {
    if (!right.length) return chosen(l) ? 'picked' : 'idle'
    if (right.includes(l)) return chosen(l) || !multi ? 'right' : 'missed'
    return chosen(l) ? 'wrong' : 'idle'
  }
  function press(l: string) {
    tick()
    if (!multi) return onChange?.(l)
    const now = list(value)
    onChange?.(LETTERS.filter(x => (x === l ? !now.includes(l) : now.includes(x))))
  }
  return (
    <View className={pictures ? 'flex-row flex-wrap justify-between gap-y-2.5' : 'gap-2.5'} accessibilityRole={multi ? undefined : 'radiogroup'} testID="options">
      {choices.map(({ letter, text }) => {
        const mark = markOf(letter)
        const good = mark === 'right' || mark === 'missed'
        return (
          <Pressable
            key={letter}
            onPress={() => press(letter)}
            disabled={disabled}
            accessibilityRole={multi ? 'checkbox' : 'radio'}
            accessibilityState={{ checked: chosen(letter), disabled }}
            style={pictures ? { width: '48.4%' } : undefined}
            className={`min-h-13 flex-row items-center gap-3 rounded-xl border-2 px-3.5 py-2 ${mark === 'missed' ? '' : 'border-b-4'} ${BOX[mark]} ${disabled ? '' : 'active:opacity-80'}`}
            testID={`option-${letter}`}
          >
            {(multi || good || mark === 'wrong') && (
              <View className={`h-7 w-7 items-center justify-center border-2 ${multi ? 'rounded-lg' : 'rounded-full'} ${good ? 'border-success-strong bg-success-deep' : mark === 'wrong' ? 'border-destructive bg-destructive' : mark === 'picked' ? 'border-primary bg-primary' : 'border-muted-foreground/40'}`}>
                {mark !== 'idle' && (mark === 'wrong' ? <X size={16} color="white" strokeWidth={3.5} /> : <Check size={16} color="white" strokeWidth={3.5} />)}
              </View>
            )}
            <View className="min-w-0 flex-1"><MathText text={text} weight="semibold" /></View>
          </Pressable>
        )
      })}
    </View>
  )
}

/** One line to type in, with the unit after it. */
function Field({ value, onChange, disabled, mark, label, unit, testID, sentence }: { value: string, onChange?: (v: string) => void, disabled?: boolean, mark?: boolean, label: string, unit?: string, testID: string, sentence?: boolean }) {
  const ink = useInk()
  const [focused, setFocused] = useState(false)
  return (
    <View className={`h-13 flex-row items-center gap-3 px-3.5 ${FIELD} ${mark === true ? BOX.right : mark === false ? BOX.wrong : focused ? 'border-primary' : 'border-border'}`}>
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        placeholder={label}
        placeholderTextColor={ink.muted}
        accessibilityLabel={label}
        maxLength={200}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        spellCheck={false}
        inputMode="text"
        keyboardType={sentence ? 'default' : 'numbers-and-punctuation'}
        returnKeyType="done"
        testID={testID}
        className="h-full min-w-0 flex-1 font-body-semibold text-lg text-foreground web:outline-none"
      />
      {!!unit && <Text className="font-body-semibold text-base text-muted-foreground">{unit}</Text>}
    </View>
  )
}

function Short({ question: q, value, onChange, disabled, reveal }: Props) {
  const { t } = useI18n()
  const hint = q.type === 'expression' ? t('q.exprHint') : q.type === 'number' ? t('q.numHint') : ''
  return (
    <View className="gap-2">
      <Field value={words(value)} onChange={onChange} disabled={disabled} mark={reveal ? !!reveal.correct : undefined} label={t('q.placeholder')} unit={q.unit} testID="answer-input" sentence={q.type !== 'number'} />
      {!!hint && !disabled && <Text className="text-sm text-muted-foreground">{hint}</Text>}
    </View>
  )
}

/** Every piece of the sentence is this high, so its lines stand evenly apart, with a box in them or not. */
const LINE = { fontSize: 19, lineHeight: 40 }
/** A place to fill in: a light box on a line, quieter than an answer field. */
const SLOT: Record<Mark, string> = {
  idle: 'border-muted-foreground/60 bg-muted',
  picked: 'border-primary bg-secondary',
  right: 'border-success-strong bg-success-soft',
  wrong: 'border-destructive bg-destructive/10',
  missed: '',
}
const KEY = 'h-13 items-center justify-center rounded-xl border-2 border-b-4 border-border active:opacity-70'

/** The stem with boxes inside it, and a row of the keys the question offers. */
function Blanks({ question: q, value, onChange, disabled, reveal }: Props) {
  const { t } = useI18n()
  const ink = useInk()
  const given = parts(value)
  const [at, setAt] = useState<string | null>(null)
  const put = (k: string, v: string) => onChange?.({ ...given, [k]: v })
  const target = at ?? q.blanks?.[0]
  // A few short keys share one full row.
  const row = !!q.keys && q.keys.length < 6 && q.keys.every(k => k.length < 4)
  const press = (key: string | null) => {
    if (!target) return
    tick()
    const now = given[target] ?? ''
    put(target, key === null ? now.slice(0, -1) : now + key)
  }
  return (
    <View className="gap-7">
      <View className="gap-1">
        {q.stem.split('\n').map((line, i) => (
          <View key={i} className="flex-row flex-wrap items-center gap-y-1.5">
            {line.split(/(\{\{\d+\}\}|\$\$[^$]+\$\$|\$[^$]+\$|\*\*[^*]+\*\*)/).flatMap((s, k, all) => {
              // A box or a formula keeps the comma after it on its own line, and stands apart from the next word.
              const [, tail = '', space] = /^([^\s\w]*)(\s|$)?/.exec(all[k + 1] ?? '') ?? []
              const gap = space === undefined ? 0 : 6
              const joined = (box: ReactNode) => [<View key={k} className="flex-row items-center" style={{ marginRight: gap }}>{box}{!!tail && <Text className="font-body-semibold text-foreground" style={LINE}>{tail}</Text>}</View>]
              const blank = /^\{\{(\d+)\}\}$/.exec(s)?.[1]
              if (blank) {
                const mark = reveal?.parts?.[blank]
                return joined(
                  <TextInput
                    value={given[blank] ?? ''}
                    onChangeText={v => put(blank, v)}
                    onFocus={() => setAt(blank)}
                    editable={!disabled}
                    showSoftInputOnFocus={!q.keys?.length}
                    accessibilityLabel={t('qv.blank', { n: blank })}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={100}
                    testID={`blank-${blank}`}
                    style={{ width: Math.min(260, Math.max(64, 32 + (given[blank] ?? '').length * 12)) }}
                    className={`h-10 rounded-lg border-b-2 px-2 text-center font-body-bold text-lg text-foreground web:outline-none ${SLOT[mark === true ? 'right' : mark === false ? 'wrong' : target === blank && !disabled ? 'picked' : 'idle']}`}
                  />,
                )
              }
              if (/^(\$|\*\*)/.test(s)) return joined(<MathText text={s} size={19} weight="semibold" />)
              // Word by word, so the sentence breaks into lines around its boxes.
              return ((k ? s.replace(/^[^\s\w]+/, '') : s).match(/\S+\s*/g) ?? []).map((w, n) => <Text key={`${k}-${n}`} className="font-body-semibold text-foreground" style={{ ...LINE, marginRight: /\s$/.test(w) ? 6 : 0 }}>{w.trimEnd()}</Text>)
            })}
          </View>
        ))}
      </View>
      {!!q.keys?.length && !disabled && (
        <View className={`flex-row gap-2.5 ${row ? '' : 'flex-wrap'}`} testID="keys">
          {q.keys.map(k => <Pressable key={k} onPress={() => press(k)} accessibilityRole="button" className={`${KEY} bg-card ${row ? 'flex-1' : 'min-w-13 px-3'}`}><Text className="font-body-bold text-lg text-foreground">{k}</Text></Pressable>)}
          <Pressable onPress={() => press(null)} accessibilityRole="button" accessibilityLabel={t('qv.backspace')} className={`${KEY} bg-muted ${row ? 'flex-1' : 'w-14'}`}><Delete size={22} color={ink.text} /></Pressable>
        </View>
      )}
    </View>
  )
}

function Order({ question: q, value, onChange, disabled, reveal }: Props) {
  const { t } = useI18n()
  const ink = useInk()
  const all = LETTERS.slice(0, q.items?.length ?? 0)
  const now = list(value).length === all.length ? list(value) : all
  const key = Array.isArray(reveal?.key) ? reveal.key : null
  function shift(at: number, by: -1 | 1) {
    tick()
    const next = [...now]
    next.splice(at + by, 0, ...next.splice(at, 1))
    onChange?.(next)
  }
  return (
    <View className="gap-2.5" testID="order">
      {now.map((l, i) => (
        <View key={l} className={`min-h-13 flex-row items-center gap-2.5 rounded-xl border-2 py-0.5 pl-3.5 pr-1 ${key ? BOX[key[i] === l ? 'right' : 'wrong'] : BOX[reveal ? (reveal.correct ? 'right' : 'wrong') : 'idle']}`} testID={`order-${l}`}>
          <Text className="w-5 font-heading text-lg text-secondary-foreground">{i + 1}</Text>
          <View className="min-w-0 flex-1"><MathText text={q.items?.[LETTERS.indexOf(l)] ?? ''} weight="semibold" /></View>
          {!disabled && (
            <View className="flex-row">
              <Pressable onPress={() => shift(i, -1)} disabled={!i} accessibilityRole="button" accessibilityLabel={t('qv.up', { n: i + 1 })} className={`h-11 w-11 items-center justify-center rounded-xl active:bg-muted ${i ? '' : 'opacity-25'}`} testID={`up-${i}`}><ChevronUp size={24} color={ink.text} /></Pressable>
              <Pressable onPress={() => shift(i, 1)} disabled={i === now.length - 1} accessibilityRole="button" accessibilityLabel={t('qv.down', { n: i + 1 })} className={`h-11 w-11 items-center justify-center rounded-xl active:bg-muted ${i < now.length - 1 ? '' : 'opacity-25'}`} testID={`down-${i}`}><ChevronDown size={24} color={ink.text} /></Pressable>
            </View>
          )}
        </View>
      ))}
      {!disabled && !list(value).length && <Button variant="secondary" onPress={() => onChange?.([...now])} className="self-start" testID="order-keep"><ButtonText>{t('qv.asIs')}</ButtonText></Button>}
    </View>
  )
}

function Essay({ question: q, value, onChange, disabled }: Props) {
  const { t } = useI18n()
  const ink = useInk()
  const [focused, setFocused] = useState(false)
  const text = words(value)
  const n = wordCount(text)
  const { min, max } = q.words ?? {}
  return (
    <View className="gap-2">
      <TextInput
        value={text}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        multiline
        maxLength={ESSAY_CHARS}
        placeholder={t('qv.writeHere')}
        placeholderTextColor={ink.muted}
        accessibilityLabel={t('qv.writeHere')}
        textAlignVertical="top"
        testID="answer-essay"
        style={{ minHeight: 116 }}
        className={`px-3.5 py-3 text-base leading-6 ${FIELD} font-body ${focused && !disabled ? 'border-primary' : 'border-border'}`}
      />
      <Text className={`font-body-semibold text-sm ${shortBy(q, text) ? 'text-muted-foreground' : 'text-success-strong'}`}>
        {t(min && max ? 'qv.wordsRange' : min ? 'qv.wordsMin' : max ? 'qv.wordsMax' : 'qv.words', { n, min: min ?? 0, max: max ?? 0 })}
      </Text>
    </View>
  )
}

function TwoPart({ question: q, value, onChange, disabled, reveal }: Props) {
  const { t } = useI18n()
  const given = parts(value)
  return (
    <View className="gap-5">
      {q.parts?.map(p => (
        <View key={p.key} className="gap-2">
          <View className="flex-row gap-2">
            <Text className="font-heading text-secondary-foreground" style={{ fontSize: 17, lineHeight: 25 }}>{p.key})</Text>
            <View className="min-w-0 flex-1"><MathText text={p.label} /></View>
          </View>
          <Field value={given[p.key] ?? ''} onChange={v => onChange?.({ ...given, [p.key]: v })} disabled={disabled} mark={reveal?.parts ? !!reveal.parts[p.key] : undefined} label={t('q.placeholder')} testID={`part-${p.key}`} sentence />
        </View>
      ))}
    </View>
  )
}

/** The lettered answers first, then a row of letters under each item. */
function Matching({ question: q, value, onChange, disabled, reveal }: Props) {
  const { t } = useI18n()
  const given = parts(value)
  const letters = (q.right ?? []).map((_, i) => LETTERS[i]!)
  const key = reveal?.key && typeof reveal.key === 'object' && !Array.isArray(reveal.key) ? reveal.key : null
  return (
    <View className="gap-5">
      <View className="gap-1.5 rounded-xl bg-muted px-3.5 py-3">
        {q.right?.map((r, i) => (
          <View key={i} className="flex-row gap-3">
            <Text className="w-5 font-heading text-secondary-foreground" style={{ fontSize: 17, lineHeight: 25 }}>{LETTERS[i]}</Text>
            <View className="min-w-0 flex-1"><MathText text={r} /></View>
          </View>
        ))}
      </View>
      {q.left?.map((item, i) => {
        const n = String(i + 1)
        return (
          <View key={n} className="gap-2.5" testID={`match-${n}`}>
            <View className="flex-row gap-2">
              <Text className="font-heading text-foreground" style={{ fontSize: 17, lineHeight: 25 }}>{n}.</Text>
              <View className="min-w-0 flex-1"><MathText text={item} weight="semibold" /></View>
            </View>
            <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
              {letters.map((l) => {
                const on = given[n] === l
                const mark: Mark = key ? (key[n] === l ? 'right' : on ? 'wrong' : 'idle') : on ? 'picked' : 'idle'
                return (
                  <Pressable key={l} onPress={() => { tick(); onChange?.({ ...given, [n]: l }) }} disabled={disabled} accessibilityRole="radio" accessibilityState={{ checked: on, disabled }} accessibilityLabel={`${n}: ${l}`} testID={`match-${n}-${l}`} className={`h-11 w-11 items-center justify-center rounded-xl border-2 border-b-4 active:opacity-80 ${BOX[mark]}`}>
                    <Text className="font-body-bold text-lg text-foreground">{l}</Text>
                  </Pressable>
                )
              })}
            </View>
            {key && given[n] !== key[n] && <Text className="text-sm text-muted-foreground">{t('q.right')}: <Text className="font-body-bold text-sm text-success-strong">{key[n]}</Text></Text>}
          </View>
        )
      })}
    </View>
  )
}
