/**
 * Text as the website writes it: **bold**, $formulas$ and pictures. Plain text is an ordinary Text;
 * a passage with formulas is drawn by the native formula renderer (react-native-enriched-markdown),
 * so nothing here needs a web view.
 */
import { memo, useMemo } from 'react'
import { View } from 'react-native'
import { EnrichedMarkdownText } from 'react-native-enriched-markdown'
import { mathTextToDoc, type RichInline } from '@site/shared/utils/rich-text'
import { Text } from '@/components/ui/text'
import { Picture } from '@/components/picture'
import { useInk } from '@/lib/ink'

const FONT = { regular: 'Onest_400Regular', semibold: 'Onest_600SemiBold', bold: 'Onest_700Bold' }
const FONT_CLASS = { regular: 'font-body', semibold: 'font-body-semibold', bold: 'font-body-bold' }
const TONE = { text: 'text-foreground', muted: 'text-muted-foreground', success: 'text-success-strong', danger: 'text-destructive' }

export interface MathTextProps {
  text: string
  size?: number
  weight?: keyof typeof FONT
  tone?: keyof typeof TONE
  center?: boolean
  testID?: string
}

type Line = RichInline[]
type Part = { kind: 'text' | 'math', lines: Line[] } | { kind: 'image', src: string, alt: string }

/** Runs of lines, cut where a picture stands. */
function cut(text: string): Part[] {
  const parts: Part[] = []
  let lines: Line[] = []
  const flush = () => {
    while (lines.length && !lines[0]!.length) lines.shift()
    while (lines.length && !lines[lines.length - 1]!.length) lines.pop()
    if (lines.length) parts.push({ kind: lines.some(l => l.some(n => n.type === 'math')) ? 'math' : 'text', lines })
    lines = []
  }
  for (const p of mathTextToDoc(text.trim()).content) {
    let line: Line = []
    for (const n of p.content ?? []) {
      if (n.type !== 'image') { line.push(n); continue }
      if (line.length) lines.push(line)
      line = []
      flush()
      parts.push({ kind: 'image', src: n.attrs.src, alt: n.attrs.alt })
    }
    lines.push(line)
  }
  flush()
  return parts
}

/** Everything that means something in Markdown is taken literally: teachers write plain text. */
const literal = (s: string) => s.replace(/[!-/:-@[-`{-~]/g, '\\$&')
const isBold = (n: RichInline) => !!n.marks?.length

export function toMarkdown(lines: Line[]): string {
  let out = ''
  lines.forEach((line, i) => {
    if (!line.length) { out += '\n\n'; return }
    let on = false
    let md = ''
    for (const n of line) {
      if (isBold(n) !== on) { md += '**'; on = !on }
      if (n.type === 'text') md += literal(n.text)
      else if (n.type === 'math') md += n.attrs.display ? `${on ? '**' : ''}\n\n$$${n.attrs.latex.trim()}$$\n\n${on ? '**' : ''}` : `$\\displaystyle ${n.attrs.latex.trim()}$`
    }
    if (on) md += '**'
    out += md.replace(/^ +/, '')
    if (lines[i + 1]?.length && !out.endsWith('\n')) out += '\\\n'
  })
  return out.trim()
}

export const MathText = memo(function MathText({ text, size = 17, weight = 'regular', tone = 'text', center, testID }: MathTextProps) {
  const ink = useInk()
  const parts = useMemo(() => cut(text), [text])
  const color = ink[tone]
  const lineHeight = Math.round(size * 1.45)
  const style = useMemo(() => ({
    paragraph: { fontSize: size, lineHeight, fontFamily: FONT[weight], color, marginTop: 0, marginBottom: 0, textAlign: center ? 'center' as const : 'left' as const },
    strong: { fontFamily: FONT.bold, fontWeight: 'normal' as const, color },
    inlineMath: { color },
    math: { fontSize: size + 3, color, backgroundColor: 'transparent', padding: 0, marginTop: 6, marginBottom: 6, textAlign: 'center' as const },
  }), [size, lineHeight, weight, color, center])

  const nodes = parts.map((p, i) => {
    if (p.kind === 'image') return <Picture key={i} src={p.src} alt={p.alt} />
    if (p.kind === 'math') {
      const markdown = toMarkdown(p.lines)
      return <EnrichedMarkdownText key={i} markdown={markdown} markdownStyle={style} flavor={markdown.includes('$$') ? 'github' : 'commonmark'} selectable={false} />
    }
    return (
      <Text key={i} className={`${FONT_CLASS[weight]} ${TONE[tone]} ${center ? 'text-center' : ''}`} style={{ fontSize: size, lineHeight }}>
        {p.lines.map((line, k) => [
          k ? '\n' : '',
          ...line.map((n, j) => (n.type !== 'text' ? null : isBold(n) ? <Text key={`${k}-${j}`} className={`font-body-bold ${TONE[tone]}`} style={{ fontSize: size, lineHeight }}>{n.text}</Text> : n.text)),
        ])}
      </Text>
    )
  })
  return <View testID={testID} className="gap-3">{nodes}</View>
})
