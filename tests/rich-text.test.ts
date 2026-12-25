import { test } from 'node:test'
import assert from 'node:assert/strict'
import { docToMathText, gist, mathTextToDoc } from '../shared/utils/rich-text'
import { renderMathText } from '../shared/utils/math-text'

const SAMPLES = [
  '',
  'Hisoblang: $\\frac{2}{3} + \\frac{6}{9}$',
  '**Eslatma:** to‘g‘ri to‘rtburchak yuzi $S = a \\cdot b$, perimetri $P = 2(a+b)$.',
  'Birinchi qator\nIkkinchi qator\n\nTo‘rtinchi',
  'Rasm: ![uchburchak](/media/2026/ab12.webp) va formula $$x^2 + y^2 = r^2$$ oxiri',
  '**qalin $x$ formula bilan**',
  'Narxi 5$ edi',
  'ochiq ** yulduzlar',
  'oxirida qator\n',
  '![](/img/prep/a.webp)'
]

test('text survives the editor unchanged', () => {
  for (const s of SAMPLES) assert.equal(docToMathText(mathTextToDoc(s)), s, s)
})

test('what the student sees never changes', () => {
  // Two bold runs side by side may come back as one; on screen that is the same.
  const seen = (s: string) => renderMathText(s).replaceAll('</strong><strong>', '')
  for (const s of ['**a****b**', 'x **$y$** z', '$$a$$$b$']) {
    assert.equal(seen(docToMathText(mathTextToDoc(s))), seen(s), s)
  }
})

test('the document has one paragraph per line, formulas and pictures as nodes', () => {
  const d = mathTextToDoc('**A:** $x^2$\n![p](/media/p.webp)')
  assert.equal(d.content.length, 2)
  assert.deepEqual(d.content[0]!.content, [
    { type: 'text', text: 'A:', marks: [{ type: 'bold' }] },
    { type: 'text', text: ' ' },
    { type: 'math', attrs: { latex: 'x^2', display: false } }
  ])
  assert.deepEqual(d.content[1]!.content, [{ type: 'image', attrs: { src: '/media/p.webp', alt: 'p' } }])
})

test('the editor writes bold around formulas and line breaks', () => {
  const doc = {
    type: 'doc' as const,
    content: [{
      type: 'paragraph' as const,
      content: [
        { type: 'text' as const, text: 'Javob ', marks: [{ type: 'bold' as const }] },
        { type: 'math' as const, attrs: { latex: '\\sqrt{2}', display: false }, marks: [{ type: 'bold' as const }] },
        { type: 'hardBreak' as const },
        { type: 'math' as const, attrs: { latex: 'a', display: true } }
      ]
    }]
  }
  assert.equal(docToMathText(doc), '**Javob $\\sqrt{2}$**\n$$a$$')
})

test('a question in one line for a list', () => {
  assert.equal(gist('Hisoblang: $\\frac{2}{3} + \\frac{1}{2}$'), 'Hisoblang: …')
  assert.equal(gist('Rim raqamlarida: 9 bu {{1}}, 14 esa $10 + 4$, ya’ni {{2}}.'), 'Rim raqamlarida: 9 bu …, 14 esa …, ya’ni …')
  assert.equal(gist('Qaysi sonlar **juft**?\nBarchasini belgilang'), 'Qaysi sonlar juft? Barchasini belgilang')
  assert.equal(gist('$x$ $y$'), '…')
  assert.equal(gist(null), '')
})
