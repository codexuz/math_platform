import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isTutorImage, tutorPieces, tutorQuery, tutorThread, TUTOR_IMAGE_MAX } from '../shared/utils/tutor'
import { renderMathText } from '../shared/utils/math-text'

test('tutor chats: one per lesson, per question of a paper, and one on its own page', () => {
  assert.equal(tutorThread({ ctx: 'lesson', lessonId: 21 }), 'lesson:21')
  assert.equal(tutorThread({ ctx: 'question', attemptId: 7, questionId: 1724 }), 'q:7:1724')
  assert.equal(tutorThread({ ctx: 'general' }), 'general')
  assert.deepEqual(tutorQuery({ ctx: 'question', attemptId: 7, questionId: 9 }), { ctx: 'question', attemptId: '7', questionId: '9' })
})

test('tutor photos: base64 JPEG, PNG or WebP data URLs within the size limit only', () => {
  assert.ok(isTutorImage('data:image/jpeg;base64,/9j/4AAQSkZJRg=='))
  assert.ok(isTutorImage('data:image/png;base64,iVBORw0KGgo='))
  assert.ok(isTutorImage('data:image/webp;base64,UklGRg=='))
  assert.ok(!isTutorImage('data:image/gif;base64,R0lGOD=='))
  assert.ok(!isTutorImage('data:image/svg+xml;base64,PHN2Zz4='))
  assert.ok(!isTutorImage('https://example.com/a.jpg'))
  assert.ok(!isTutorImage('data:image/png;base64,abc def'))
  assert.ok(!isTutorImage(`data:image/png;base64,${'A'.repeat(TUTOR_IMAGE_MAX)}`))
  assert.ok(!isTutorImage(null))
})

test('tutor replies: [m:ss] moments become video moments, other brackets stay text', () => {
  assert.deepEqual(tutorPieces('Qarang [0:22] va [1:02:03].'), [
    { text: 'Qarang ' }, { at: 22, label: '0:22' }, { text: ' va ' }, { at: 3723, label: '1:02:03' }, { text: '.' }
  ])
  assert.deepEqual(tutorPieces('[3:15–3:40] shu yerda'), [{ at: 195, label: '3:15' }, { text: ' shu yerda' }])
  assert.deepEqual(tutorPieces('[A] variant, [1] va [12:5]'), [{ text: '[A] variant, [1] va [12:5]' }])
})

test('bold may wrap a formula', () => {
  const html = renderMathText('Demak, **javob $11/12$**.')
  assert.match(html, /<strong>javob <span class="katex">/)
  assert.doesNotMatch(html, /\*\*/)
  assert.doesNotMatch(renderMathText('a \uE000 0 \uE000 b'), /\uE000/)
})
