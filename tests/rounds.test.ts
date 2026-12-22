import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cardResults, GAME_KINDS, isRight, itemResults, activitiesOf, makeRounds, specOf, MATHS_SKILLS, nextBox, SKILL_GAMES, starsFor, wordRound, wordText, type Move, type Round, type Word, type WordContext } from '../shared/utils/rounds'
import { WORDS } from '../scripts/prep/path'

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

/** Finds the right move the way a player would; undefined when the round cannot be won. */
function solve(q: Round): Move | undefined {
  switch (q.game) {
    case 'meet': return []
    case 'pairs': return q.left.map((_, i) => [i, q.right.findIndex(x => x.of === i)] as [number, number])
    case 'sort': return q.cards.map(c => c.bin)
    case 'catch': return q.drops.flatMap((d, i) => (d.ok ? [i] : []))
    case 'place': return q.value
    case 'balance': return subset(q.weights, q.leftValue - q.rightValue)
    case 'build': {
      if (q.mode === 'sum') return subset(q.tiles.map(t => t.value), q.total)
      const used = new Set<number>()
      return q.answer.map((a) => {
        const i = q.tiles.findIndex((t, k) => t === a && !used.has(k))
        used.add(i)
        return i
      })
    }
  }
}
function subset(values: number[], total: number): number[] | undefined {
  for (let bits = 1; bits < 1 << values.length; bits++) {
    const on = values.flatMap((_, i) => (bits & (1 << i) ? [i] : []))
    if (on.reduce((n, i) => n + values[i]!, 0) === total) return on
  }
}
const num = (s: string) => {
  const m = /^(\d+)(?: ?([+−×÷/]) ?(\d+))?$/.exec(s)!
  const [a, b] = [Number(m[1]), Number(m[3])]
  return m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '×' ? a * b : m[2] === '÷' || m[2] === '/' ? a / b : a
}

test('every maths round can be won, and its labels are true', () => {
  for (const skill of MATHS_SKILLS) {
    for (const game of SKILL_GAMES[skill]) {
      for (const max of [20, 100]) {
        for (let seed = 1; seed <= 60; seed++) {
          for (const q of makeRounds({ id: 5, spec: { type: 'maths', skill, games: [game], max } }, 4, seeded(seed * 7919), null)) {
            const where = `${skill} ${game} ${max} seed ${seed}: ${JSON.stringify(q)}`
            assert.equal(q.game, game, where)
            const move = solve(q)
            assert.ok(move !== undefined && isRight(q, move), where)
            if (q.game === 'catch') {
              assert.ok(q.drops.filter(d => d.ok).length >= 2 && q.drops.some(d => !d.ok), where)
              for (const d of q.drops) {
                const v = num(d.label)
                const n = num(String(q.vars!.n))
                const want = q.ask === 'catchMore' ? v > n : q.ask === 'catchMultiples' ? v % n === 0 : Math.abs(v - n) < 1e-9
                assert.equal(d.ok, want, where)
              }
            }
            if (q.game === 'place') {
              assert.ok(Math.abs(num(q.show!.label) - q.value) < 1e-9, where)
              assert.ok(q.value > q.from && q.value <= q.to, where)
              assert.ok(!isRight(q, q.value === q.from ? q.to : q.from), where)
            }
            if (q.game === 'balance') assert.equal(num(q.left), q.leftValue, where)
            if (q.game === 'build' && q.mode === 'sum') assert.ok(q.tiles.length <= 14, where)
            if (q.game === 'sort') assert.ok([0, 1].every(b => q.cards.some(c => c.bin === b)), where)
          }
        }
      }
    }
  }
})

test('word rounds can be won in every language and never show two right answers', () => {
  const animals = WORDS.filter(w => w.category === 'animals').map(w => w.key)
  for (const lang of ['en', 'de', 'zh'] as const) {
    const x: WordContext = { lang, own: 'uz', pool: WORDS }
    for (let seed = 1; seed <= 80; seed++) {
      const level = { id: 9, spec: { type: 'words' as const, words: animals, games: ['pairs', 'catch', 'build', 'sort'] as const, sortBy: (lang === 'de' ? 'article' : 'category') as 'article' | 'category' } }
      const rounds = makeRounds({ ...level, spec: { ...level.spec, games: [...level.spec.games] } }, 7, seeded(seed * 104729), x, { fresh: true })
      assert.equal(rounds[0]!.game, 'meet')
      assert.equal(rounds.length, 8)
      for (const q of rounds) {
        const move = solve(q)
        assert.ok(move !== undefined && isRight(q, move), `${lang} ${JSON.stringify(q)}`)
        assert.ok(q.items.every(i => i === '' || animals.includes(i.slice(2))), 'only the level’s own words are reviewed')
        if (q.game === 'catch') {
          const good = new Set(q.drops.filter(d => d.ok).map(d => d.label + d.emoji))
          assert.ok(q.drops.filter(d => !d.ok).every(d => !good.has(d.label + d.emoji)))
        }
      }
    }
  }
})

test('sentences are built with the language’s own spacing', () => {
  const x: WordContext = { lang: 'zh', own: 'ru', pool: WORDS }
  const [q] = makeRounds({ id: 1, spec: { type: 'sentences', items: [{ text: '我 喝 水', sub: 'wǒ hē shuǐ', meaning: { uz: 'Men suv ichaman.', ru: 'Я пью воду.' } }] } }, 3, seeded(3), x)
  assert.ok(q && q.game === 'build' && q.mode === 'order')
  assert.equal(q.show!.label, 'Я пью воду.')
  assert.equal(q.say!.text, '我喝水')
  assert.ok(isRight(q, solve(q)))
})

test('a checkpoint takes rounds from its unit', () => {
  const sib = [{ id: 1, spec: { type: 'maths' as const, skill: 'add' as const, games: ['build' as const] } }, { id: 2, spec: { type: 'maths' as const, skill: 'multiply' as const, games: ['sort' as const] } }]
  const rounds = makeRounds({ id: 3, spec: { type: 'mix' } }, 6, seeded(4), null, { siblings: sib })
  assert.equal(rounds.length, 6)
  assert.deepEqual(new Set(rounds.flatMap(q => q.items)), new Set(['l:1', 'l:2']))
  assert.deepEqual(makeRounds({ id: 3, spec: { type: 'mix' } }, 6, seeded(4), null), [])
})

test('moves are checked strictly', () => {
  const sum: Round = { game: 'build', mode: 'sum', ask: 'fill', items: ['l:1'], total: 6, label: '6', tiles: [{ label: '3', value: 3 }, { label: '2', value: 2 }, { label: '1', value: 1 }] }
  assert.ok(isRight(sum, [0, 1, 2]))
  assert.ok(!isRight(sum, [0, 0]), 'a piece is used once')
  assert.ok(!isRight(sum, [0, 1]))
  assert.ok(!isRight(sum, null))
  assert.ok(!isRight(sum, [0, 1, 9]))
  const pairs: Round = { game: 'pairs', ask: 'pairs', items: ['w:a', 'w:b'], left: [{ label: 'a' }, { label: 'b' }], right: [{ label: 'B', of: 1 }, { label: 'A', of: 0 }] }
  assert.deepEqual(cardResults(pairs, [[0, 0], [0, 1], [1, 0]]), [false, true], 'the first try counts')
  assert.deepEqual(itemResults(pairs, [[0, 0], [0, 1], [1, 0]]), [{ item: 'w:a', right: false }, { item: 'w:b', right: true }])
  const scale: Round = { game: 'balance', ask: 'balance', items: [], left: '3 + 4', leftValue: 7, right: '5', rightValue: 5, weights: [2, 1] }
  assert.ok(isRight(scale, [0]))
  assert.ok(!isRight(scale, []))
})

test('stars and review waits', () => {
  assert.deepEqual([starsFor(7, 7), starsFor(5, 7), starsFor(1, 7), starsFor(0, 0)], [3, 2, 1, 3])
  assert.deepEqual(nextBox(null, true), { box: 0, days: 1 })
  assert.deepEqual(nextBox(0, true), { box: 1, days: 2 })
  assert.deepEqual(nextBox(4, false), { box: 0, days: 1 })
  assert.deepEqual(nextBox(6, true), { box: 6, days: 64 })
  assert.equal(GAME_KINDS.length, 6)
})

test('the shared words are complete', () => {
  assert.equal(new Set(WORDS.map(w => w.key)).size, WORDS.length)
  assert.equal(new Set(WORDS.map(w => w.emoji)).size, WORDS.length)
  for (const w of WORDS) {
    assert.ok(Object.values(w.forms).every(Boolean), w.key)
    assert.ok(['der', 'die', 'das'].includes(w.notes.de!.article!) && w.notes.zh?.reading, w.key)
  }
})

test('a lesson with several exercises deals rounds from each, in order', () => {
  const add = { type: 'maths' as const, skill: 'add' as const, games: ['balance' as const], max: 20 }
  const times = { type: 'maths' as const, skill: 'multiply' as const, games: ['catch' as const], tables: [2] }
  assert.equal(specOf([]), null)
  assert.deepEqual(specOf([add]), add)
  assert.deepEqual(activitiesOf(specOf([add, times])), [add, times])
  const games = makeRounds({ id: 1, spec: specOf([add, times])! }, 6, seeded(9), null).map(r => r.game)
  assert.equal(games.length, 6)
  assert.deepEqual([...games].sort(), ['balance', 'balance', 'balance', 'catch', 'catch', 'catch'])
  assert.equal(games[0], 'balance')
})

const loc = (s: string) => ({ uz: s, ru: `${s} ru`, en: `${s} en` })
test('pairs and groups of any subject can be won, in any course', () => {
  const match = { type: 'match' as const, items: ['Toshkent', 'Parij', 'Rim', 'Berlin', 'Pekin'].map((c, i) => ({ left: loc(c), right: loc(['O‘zbekiston', 'Fransiya', 'Italiya', 'Germaniya', 'Xitoy'][i]!) })) }
  const groups = { type: 'groups' as const, groups: [{ name: loc('Tirik'), items: ['It', 'Gul', 'Baliq'].map(loc) }, { name: loc('Jonsiz'), items: ['Tosh', 'Suv', 'Qum'].map(loc) }] }
  const asks = new Set<string>()
  for (const lang of ['', 'ko']) {
    for (let seed = 1; seed <= 60; seed++) {
      const rounds = makeRounds({ id: 8, spec: { type: 'set', items: [match, groups] } }, 6, seeded(seed * 7919), { lang, own: 'ru', pool: [] })
      assert.equal(rounds.length, 5, 'five pairs fill two rounds')
      for (const q of rounds) {
        asks.add(q.ask)
        assert.ok(isRight(q, solve(q)), JSON.stringify(q))
        assert.ok(q.items.every(i => i === '' || i === 'l:8'))
        if (q.game === 'pairs') assert.ok(q.left.every(f => f.label.endsWith(' ru')))
        if (q.game === 'sort') assert.deepEqual([...q.bins].sort(), ['=Jonsiz ru', '=Tirik ru'])
      }
    }
  }
  assert.deepEqual([...asks].sort(), ['catchGroup', 'match', 'sort'])
})

test('a course can teach any of the languages', () => {
  const pool: Word[] = ['bir', 'ikki', 'uch', 'tort', 'besh'].map((uz, i) => ({ key: uz, emoji: ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'][i]!, category: i % 2 ? 'numbers' : 'time', forms: { uz, ru: `${uz}-ru`, en: `${uz}-en`, ko: ['하나', '둘셋', '셋넷', '넷다섯', '다섯'][i]!, ar: ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة'][i]!, fr: `mot${'abcde'[i]}` }, notes: { fr: { article: i % 2 ? 'le' : 'l’' } } }))
  for (const lang of ['ko', 'ar', 'fr', 'ru', 'uz', 'en']) {
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of makeRounds({ id: 2, spec: { type: 'words', words: pool.map(w => w.key), games: ['pairs', 'catch', 'build', 'sort'], sortBy: lang === 'fr' ? 'article' : 'category' } }, 6, seeded(seed * 104729), { lang, own: 'uz', pool }, { fresh: true })) {
        assert.ok(isRight(q, solve(q)), `${lang} ${JSON.stringify(q)}`)
        if (q.game === 'build' && q.mode === 'order') assert.notEqual(lang, 'ar', 'joined letters are not pulled apart')
      }
    }
  }
  // Two words with one picture, and a word the course's language does not have yet.
  const twins: Word[] = [...pool.map((w, i) => ({ ...w, emoji: i === 1 ? pool[0]!.emoji : w.emoji })), { ...pool[0]!, key: 'none', emoji: '❓', forms: { uz: 'yo‘q', ru: 'нет', en: 'none' } }]
  for (let seed = 1; seed <= 80; seed++) {
    for (const game of ['pairs', 'catch'] as const) {
      const q = wordRound(twins.slice(0, 5), game, { lang: 'ko', own: 'uz', pool: twins }, seeded(seed * 7919))
      const faces = q.game === 'pairs' ? [...q.left, ...q.right] : q.game === 'catch' ? q.drops : []
      assert.ok(faces.every(f => f.label || f.emoji), 'no empty card')
      if (q.game === 'pairs') assert.equal(new Set(q.left.map(f => f.emoji)).size, q.left.length, 'each picture is there once')
    }
  }
  assert.deepEqual([wordText(pool[0]!, 'fr'), wordText(pool[1]!, 'fr'), wordText(pool[0]!, 'ko'), wordText(pool[0]!, 'tr')], ['l’mota', 'le motb', '하나', ''])
})
