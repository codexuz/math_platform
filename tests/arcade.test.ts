import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ARCADE_GAMES, ARCADE_LIVES, ARCADE_SECONDS, arcadeItems, arcadeScore, botMoves, comboOf, fallTime, gamesOf, gradeMaths, isHit, onlyPairs, sentencesFrom, TUG_SECONDS, tugKnot, tugPossible, tugQuestions, tugRight, wordPairs, type ArcadeItem, type ArcadeMove, type ArcadeSource } from '../shared/utils/arcade'
import { WORDS } from './words'

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}
const ctx = { lang: 'en', own: 'uz' as const, pool: WORDS }
const SENTENCES = [
  { text: 'I have a red pen.', meaning: { uz: 'Menda qizil ruchka bor.' } },
  { text: 'The dog is in the house.', meaning: { uz: 'It uyda.' } },
  { text: 'She reads a book', meaning: { uz: 'U kitob o‘qiyapti.' } },
  { text: 'Hello!', meaning: { uz: 'Salom!' } }
]
const words: ArcadeSource = { maths: [], grade: 2, pairs: wordPairs(WORDS.slice(0, 12), ctx), sentences: sentencesFrom(SENTENCES, [], ctx) }
const maths = (grade: number): ArcadeSource => ({ maths: gradeMaths(grade), grade, pairs: [], sentences: [] })

/** The move that is right. */
function solve(x: ArcadeItem): ArcadeMove {
  if (x.kind === 'claim') return Number(x.right)
  if (x.kind === 'pick') return x.right
  if (x.kind === 'sum') return x.answer
  const used = new Set<number>()
  return x.answer.map((a) => {
    const i = x.tiles.findIndex((t, k) => t === a && !used.has(k))
    used.add(i)
    return i
  })
}
/** What "7 + 8", "24 ÷ 6" or "2 × 3 + 4 − 1" comes to. */
function value(text: string): number {
  const parts = text.split(' ')
  const flat: (string | number)[] = [Number(parts[0])]
  for (let i = 1; i < parts.length; i += 2) {
    const n = Number(parts[i + 1])
    if (parts[i] === '×') flat.push((flat.pop() as number) * n)
    else if (parts[i] === '÷') flat.push((flat.pop() as number) / n)
    else flat.push(parts[i]!, n)
  }
  return flat.reduce<number>((sum, x, i) => (i % 2 ? sum : i === 0 ? x as number : flat[i - 1] === '+' ? sum + (x as number) : sum - (x as number)), 0)
}

test('a course offers the games it has enough for', () => {
  assert.deepEqual(gamesOf(words), ['swipe', 'order', 'rain', 'speed'])
  assert.deepEqual(gamesOf(maths(3)), ['sprint', 'swipe', 'steps'])
  assert.deepEqual(gamesOf({ ...words, sentences: [] }), ['swipe', 'rain', 'speed'])
  assert.deepEqual(gamesOf({ ...words, pairs: words.pairs.slice(0, 3), sentences: [] }), [])
  assert.deepEqual(arcadeItems('order', { ...words, sentences: [] }, seeded(1)), [])
})

test('every round can be won, and a right answer is only right once', () => {
  for (let seed = 1; seed <= 60; seed++) {
    for (const source of [words, maths(1), maths(2), maths(3), maths(5)]) {
      const r = seeded(seed)
      for (const game of gamesOf(source)) {
        const items = arcadeItems(game, source, r)
        assert.ok(items.length >= (game === 'order' ? 3 : 8), game)
        assert.ok(items.every(x => isHit(x, solve(x))), game)
        for (const x of items) {
          if (x.kind === 'pick') {
            assert.equal(x.options.length, 4)
            assert.equal(new Set(x.options.map(o => o.label)).size, 4)
          }
          if (x.kind === 'sum') assert.match(x.answer, /^\d+$/, 'the keypad has digits only')
          if (x.kind === 'order') {
            assert.notEqual(x.tiles.join('|'), x.answer.join('|'), 'nothing to put in order')
            assert.ok(!isHit(x, x.tiles.map((_, i) => i)))
          }
        }
        for (let i = 1; i < items.length; i++) {
          const show = (x: ArcadeItem) => ('show' in x ? x.show : `${x.text}|${x.sub}`)
          if (game !== 'swipe') assert.notEqual(show(items[i]!), show(items[i - 1]!), `${game}: the same question twice in a row`)
        }
      }
    }
  }
})

test('the steps of a sum follow from one another and end in its value', () => {
  for (let seed = 1; seed <= 80; seed++) {
    for (const grade of [1, 2, 3, 4]) {
      for (const x of arcadeItems('steps', maths(grade), seeded(seed))) {
        assert.ok(x.kind === 'order' && x.stack)
        for (const line of x.answer) {
          const [left, right] = line.split(' = ')
          assert.equal(value(left!), Number(right), line)
          assert.ok(Number(right) >= 0)
        }
        assert.equal(new Set(x.answer).size, x.answer.length, `${x.show}: the same step twice`)
        assert.equal(value(x.show), Number(x.answer.at(-1)!.split(' = ')[1]), x.show)
      }
    }
  }
})

test('a wrong sentence differs from the right one, and not in its first word', () => {
  let wrong = 0
  for (let seed = 1; seed <= 20; seed++) {
    for (const x of arcadeItems('swipe', words, seeded(seed))) {
      if (x.kind !== 'claim' || !x.text.includes(' ') || x.right) continue
      if (x.fix.includes(' — ')) continue
      wrong++
      assert.notEqual(x.text, x.fix)
      assert.equal(x.text.split(' ')[0], x.fix.split(' ')[0])
    }
  }
  assert.ok(wrong > 20)
})

test('words with the same meaning are not both used, and short sentences are left out', () => {
  assert.deepEqual(onlyPairs([{ term: 'big', meaning: 'katta' }, { term: 'large', meaning: 'Katta' }, { term: 'Big', meaning: 'ulkan' }, { term: 'cat', meaning: '' }]), [{ term: 'big', meaning: 'katta' }])
  assert.deepEqual(words.sentences.map(s => s.words.length), [5, 6, 4])
  assert.equal(sentencesFrom([{ text: '我 喜欢 茶 。', meaning: { uz: 'Men choyni yoqtiraman.' } }], [], { ...ctx, lang: 'zh' })[0]!.join, '')
})

test('scores: runs multiply, lives run out, and time left counts once all is done', () => {
  const claim: ArcadeItem = { kind: 'claim', text: 'a', right: true, fix: 'a' }
  const claims = Array.from({ length: 8 }, () => claim)
  assert.deepEqual([0, 2, 3, 6, 9, 30].map(comboOf), [1, 1, 2, 3, 4, 4])
  assert.equal(arcadeScore('swipe', claims, [1, 1, 1, 1]).score, 50)
  assert.deepEqual(arcadeScore('swipe', claims, [1, 1, 1, 0, 1]), { score: 40, correct: 4, answered: 5, run: 1 })
  const one: ArcadeItem = { kind: 'pick', show: 'a', options: [{ label: 'x' }, { label: 'y' }], right: 0 }
  const rain = Array.from({ length: 10 }, () => one)
  assert.deepEqual(arcadeScore('rain', rain, [0, -1, 0, 1, -1, 0, 0]), { score: 2, correct: 2, answered: 5, run: 0 }, `nothing counts after ${ARCADE_LIVES} misses`)
  const sum: ArcadeItem = { kind: 'sum', show: '1 + 1 = ?', answer: '2', fix: '1 + 1 = 2' }
  assert.equal(arcadeScore('sprint', [sum, sum, sum], ['2', '2', '']).score, 22)
  const order: ArcadeItem = { kind: 'order', show: '', tiles: ['b', 'a'], answer: ['a', 'b'], join: ' ' }
  assert.equal(arcadeScore('order', [order, order], [[1, 0]], 40).score, 10)
  assert.equal(arcadeScore('order', [order, order], [[1, 0], [0, 1]], 40).score, 50)
  assert.equal(arcadeScore('order', [order], [[1, 0]], 999).score, 10 + ARCADE_SECONDS.order)
  assert.equal(arcadeScore('order', [order], [null], 40).score, 0)
  assert.ok(!isHit(order, [1, 1]) && !isHit(order, [1]) && !isHit(sum, null))
  assert.ok(fallTime(0) === 7000 && fallTime(100) === 2500)
  assert.ok(ARCADE_GAMES.every(g => ARCADE_SECONDS[g] >= 0))
})

test('tug of war: two answers to a question, a bot that loses to a quick learner', () => {
  for (const source of [words, maths(1), maths(4)]) {
    const q = tugQuestions(source, seeded(3))
    assert.ok(q.length >= 60)
    assert.ok(q.every(x => x.options.length === 2 && x.options[0]!.label !== x.options[1]!.label))
    const bot = botMoves(q, seeded(4))
    assert.ok(bot.every(([at], i) => at <= TUG_SECONDS * 1000 && (!i || at > bot[i - 1]![0])))
    const right = tugRight(q, bot.map(b => b[1]))
    assert.ok(right > 8 && right < 40, String(right))
    assert.equal(tugRight(q, q.map(x => x.right)), q.length)
  }
  assert.deepEqual(tugQuestions({ ...words, pairs: [] }, seeded(1)), [])
  assert.equal(tugKnot(0, 0), 0.5)
  assert.ok(tugKnot(24, 19) < 0.5)
  assert.ok(tugPossible(-500) === 0 && tugPossible(700) === 3)
})

test('a sum does not come back within a few questions', () => {
  for (const grade of [1, 2, 3, 4]) {
    for (let seed = 1; seed <= 20; seed++) {
      const shown = tugQuestions(maths(grade), seeded(seed)).map(q => q.show)
      shown.forEach((show, i) => assert.ok(!shown.slice(Math.max(0, i - 3), i).includes(show), `${show} at ${i}`))
    }
  }
})
