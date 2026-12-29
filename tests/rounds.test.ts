import assert from 'node:assert/strict'
import { test } from 'node:test'
import { askable, cardResults, GAME_KINDS, gamesNow, isRight, itemResults, activitiesOf, makeRounds, specOf, MATHS_SKILLS, nextBox, numberOf, SKILL_GAMES, starsFor, WORD_GAMES, wordRound, wordText, type GameKind, type Move, type Round, type Word, type WordContext } from '../shared/utils/rounds'
import { labelParts, markWords, solution } from '../shared/look'
import { WORDS } from './words'

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

/** Finds the right move the way a learner would; undefined when the round has none. */
function solve(q: Round): Move | undefined {
  switch (q.game) {
    case 'meet': return []
    case 'pairs': return q.left.map((_, i) => [i, q.right.findIndex(x => x.of === i)] as [number, number])
    case 'sort': return q.cards.map(c => c.bin)
    case 'choose': return q.right
    case 'truefalse': return Number(q.right)
    case 'select': return q.right
    case 'write': return q.answers[0]
    case 'order': {
      const used = new Set<number>()
      return q.answer.map((a) => {
        const i = q.tiles.findIndex((t, k) => t === a && !used.has(k))
        used.add(i)
        return i
      })
    }
  }
}
/** The value of "3 + 4", "3/4 × 12" or "7". */
const num = (s: string): number => {
  const m = /^(.+) ([+−×÷]) (\S+)$/.exec(s.trim())
  if (!m) return numberOf(s)!
  const [a, b] = [num(m[1]!), num(m[3]!)]
  return m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '×' ? a * b : a / b
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
const holds = (s: string) => {
  const [, a, sign, b] = /^(.+) ([=<>]) (.+)$/.exec(s)!
  const [x, y] = [num(a!), num(b!)]
  return sign === '=' ? near(x, y) : sign === '<' ? x < y - 1e-9 : x > y + 1e-9
}

test('every maths round has one right answer, and what it says is true', () => {
  for (const skill of MATHS_SKILLS) {
    for (const game of SKILL_GAMES[skill]) {
      for (const max of [10, 20, 100, 1000]) {
        for (let seed = 1; seed <= 60; seed++) {
          for (const q of makeRounds({ id: 5, spec: { type: 'maths', skill, games: [game], max } }, 4, seeded(seed * 7919), null)) {
            const where = `${skill} ${game} ${max} seed ${seed}: ${JSON.stringify(q)}`
            assert.equal(q.game, game, where)
            const move = solve(q)
            assert.ok(move !== undefined && isRight(q, move), where)
            assert.ok(solution(q, { yes: 'yes', no: 'no' }) || q.game === 'sort', where)
            if (q.note && !q.note.includes(',') && q.note.split(/[=<>]/).length === 2) assert.ok(holds(q.note), where)
            if (q.game === 'choose') {
              assert.equal(q.options.length, 4, where)
              assert.equal(new Set(q.options.map(o => o.label)).size, 4, where)
              const v = q.options.map(o => num(o.label))
              const right = v[q.right]!
              if (q.ask === 'biggest') assert.equal(right, Math.max(...v), where)
              else assert.equal(v.filter(x => near(x, right)).length, 1, where)
              if (q.ask === 'result') assert.ok(near(num(q.show!.label.replace(' = ?', '')), right), where)
              if (q.ask === 'equalFraction') assert.ok(near(num(q.show!.label), right), where)
              if (q.ask.startsWith('placeValue')) assert.equal(Number(q.vars!.h ?? 0) * 100 + Number(q.vars!.t) * 10 + Number(q.vars!.o), right, where)
            }
            if (q.game === 'truefalse') assert.equal(holds(q.show!.label), q.right, where)
            if (q.game === 'select') {
              assert.equal(q.options.length, 5, where)
              assert.ok(q.right.length >= 2 && q.right.length <= 3, where)
              const n = num(String(q.vars!.n))
              q.options.forEach((o, i) => assert.equal(q.right.includes(i), q.ask === 'selectMultiples' ? num(o.label) % n === 0 : near(num(o.label), n), where))
            }
            if (q.game === 'write' && q.ask === 'missing') assert.ok(holds(q.show!.label.replace('?', q.answers[0]!)), where)
            if (q.game === 'write') assert.ok(!isRight(q, String(Number(q.answers[0]) + 1)) && !isRight(q, ''), where)
            if (q.game === 'order') assert.ok(q.answer.every((a, i) => !i || num(q.answer[i - 1]!) < num(a)) && q.tiles.join() !== q.answer.join(), where)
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
      const level = { id: 9, spec: { type: 'words' as const, words: animals, games: WORD_GAMES, sortBy: (lang === 'de' ? 'article' : 'category') as 'article' | 'category' } }
      const rounds = makeRounds({ ...level, spec: { ...level.spec, games: [...level.spec.games] } }, 7, seeded(seed * 104729), x, { fresh: true })
      assert.equal(rounds[0]!.game, 'meet')
      assert.equal(rounds.length, 8)
      for (const q of rounds) {
        const move = solve(q)
        assert.ok(move !== undefined && isRight(q, move), `${lang} ${JSON.stringify(q)}`)
        assert.ok(q.items.every(i => i === '' || animals.includes(i.slice(2))), 'only the level’s own words are reviewed')
        if (q.game === 'choose') {
          assert.equal(q.options.length, 4, JSON.stringify(q))
          assert.equal(new Set(q.options.map(o => o.label)).size, 4, 'no answer is there twice')
        }
        // Heard on opening only where that does not give the answer away.
        if (q.say && !('audio' in q && q.audio) && q.game === 'choose') assert.ok(!q.options.some(o => o.label === q.say!.text))
        if (lang === 'zh') assert.notEqual(q.game, 'write', 'characters are not typed')
        const now = askable(q)
        assert.ok(!('quiet' in now), 'without a recording the quiet question is asked')
        assert.ok(!('audio' in now) && isRight(now, solve(now)))
      }
    }
  }
})

test('sentences are built with the language’s own spacing, then filled in and written down', () => {
  const x: WordContext = { lang: 'zh', own: 'ru', pool: WORDS }
  const [q] = makeRounds({ id: 1, spec: { type: 'sentences', items: [{ text: '我 喝 水', sub: 'wǒ hē shuǐ', meaning: { uz: 'Men suv ichaman.', ru: 'Я пью воду.' } }] } }, 3, seeded(3), x)
  assert.ok(q && q.game === 'order')
  assert.equal(q.show!.label, 'Я пью воду.')
  assert.equal(q.said!.text, '我喝水')
  assert.ok(isRight(q, solve(q)))
  const items = ['I drink cold water.', 'She reads a book.', 'We play football.'].map(text => ({ text, meaning: { uz: `${text} uz` } }))
  const rounds = makeRounds({ id: 1, spec: { type: 'sentences', items } }, 6, seeded(5), { lang: 'en', own: 'uz', pool: WORDS })
  assert.deepEqual(rounds.map(r => r.ask), ['sentence', 'gap', 'dictation', 'gap', 'dictation', 'sentence'])
  const gap = rounds[1]!
  assert.ok(gap.game === 'choose' && gap.show!.label.includes('____') && isRight(gap, gap.right))
  const heard = rounds[2]!
  assert.ok(heard.game === 'write' && isRight(heard, `  ${heard.answers[0]!.toUpperCase()}! `) && !isRight(heard, 'something else'))
})

test('a word’s own sentence is used for a gap', () => {
  const pool = WORDS.map(w => (w.key === 'cat' ? { ...w, example: { en: 'The cat sleeps.', uz: 'Mushuk uxlaydi.' } } : w.key === 'dog' ? { ...w, example: { en: 'Dogs bark.' } } : w))
  const x: WordContext = { lang: 'en', own: 'uz', pool }
  const q = wordRound([pool.find(w => w.key === 'cat')!], 'gap', x, seeded(3))
  assert.ok(q.game === 'choose' && q.show!.label === 'The ____ sleeps.' && q.show!.sub === 'Mushuk uxlaydi.')
  assert.notEqual(wordRound([pool.find(w => w.key === 'dog')!], 'gap', x, seeded(3)).ask, 'gap', 'part of a longer word is no gap')
})

test('a heard word is typed only where the teacher asks for typing', () => {
  const x: WordContext = { lang: 'en', own: 'uz', pool: WORDS }
  const kinds = (games: GameKind[]) => new Set(Array.from({ length: 60 }, (_, i) => makeRounds({ id: 1, spec: { type: 'words', words: ['cat', 'dog', 'bird', 'fish'], games } }, 4, seeded(i * 7919 + 1), x).map(q => q.game)).flat())
  assert.ok(!kinds(['listen']).has('write'))
  assert.ok(kinds(['listen', 'write']).has('write'))
})

test('kinds from before are read as those of today', () => {
  assert.deepEqual(gamesNow(['catch', 'balance'], SKILL_GAMES.add), ['choose', 'truefalse', 'select', 'write'])
  assert.deepEqual(gamesNow(['pairs', 'catch', 'build', 'sort'], WORD_GAMES), ['choose', 'pairs', 'listen', 'sort', 'gap', 'write'])
  assert.deepEqual(gamesNow(['place'], WORD_GAMES), ['truefalse', 'write'])
  assert.deepEqual(gamesNow(['nonsense'], SKILL_GAMES.numbers), SKILL_GAMES.numbers)
  assert.deepEqual(gamesNow(undefined, WORD_GAMES), WORD_GAMES)
})

test('a checkpoint takes rounds from its unit', () => {
  const sib = [{ id: 1, spec: { type: 'maths' as const, skill: 'add' as const, games: ['write' as const] } }, { id: 2, spec: { type: 'maths' as const, skill: 'multiply' as const, games: ['sort' as const] } }]
  const rounds = makeRounds({ id: 3, spec: { type: 'mix' } }, 6, seeded(4), null, { siblings: sib })
  assert.equal(rounds.length, 6)
  assert.deepEqual(new Set(rounds.flatMap(q => q.items)), new Set(['l:1', 'l:2']))
  assert.deepEqual(makeRounds({ id: 3, spec: { type: 'mix' } }, 6, seeded(4), null), [])
})

test('moves are checked strictly', () => {
  const order: Round = { game: 'order', ask: 'sentence', items: ['l:1'], tiles: ['I', 'am', 'am', 'here'], answer: ['I', 'am', 'here'], join: ' ' }
  assert.ok(isRight(order, [0, 2, 3]), 'either of two same words')
  for (const bad of [[0, 0, 3], [0, 1], [0, 1, 9], null, 'I am here', 0]) assert.ok(!isRight(order, bad as Move))
  const many: Round = { game: 'select', ask: 'selectEqual', items: [], options: ['a', 'b', 'c'].map(label => ({ label })), right: [0, 2] }
  assert.deepEqual([[2, 0], [0], [0, 1, 2], [0, 0]].map(m => isRight(many, m)), [true, false, false, false])
  const half: Round = { game: 'write', ask: 'missing', items: [], answers: ['1/2'], number: true }
  assert.deepEqual(['1/2', ' 2 / 4', '0,5', '0.5', '1/3', '1/0', 'half', '1e0', ''].map(m => isRight(half, m)), [true, true, true, true, false, false, false, false, false])
  assert.deepEqual([numberOf('1 1/2'), numberOf('−3'), numberOf('12')], [1.5, -3, 12])
  const word: Round = { game: 'write', ask: 'writeWord', items: [], answers: ['l’arbre', 'arbre'], lang: 'fr' }
  assert.deepEqual(['L\'arbre', 'arbre ', 'Arbre!', 'arbr'].map(m => isRight(word, m)), [true, true, true, false])
  const pairs: Round = { game: 'pairs', ask: 'pairs', items: ['w:a', 'w:b'], left: [{ label: 'a' }, { label: 'b' }], right: [{ label: 'B', of: 1 }, { label: 'A', of: 0 }] }
  assert.deepEqual(cardResults(pairs, [[0, 0], [0, 1], [1, 0]]), [false, true], 'the first try counts')
  assert.deepEqual(itemResults(pairs, [[0, 0], [0, 1], [1, 0]]), [{ item: 'w:a', right: false }, { item: 'w:b', right: true }])
  const claim: Round = { game: 'truefalse', ask: 'truefalse', items: [], show: { label: '3 > 2' }, right: true }
  assert.deepEqual([1, 0, null].map(m => isRight(claim, m)), [true, false, false])
})

test('stars and review waits', () => {
  assert.deepEqual([starsFor(7, 7), starsFor(5, 7), starsFor(1, 7), starsFor(0, 0)], [3, 2, 1, 3])
  assert.deepEqual(nextBox(null, true), { box: 0, days: 1 })
  assert.deepEqual(nextBox(0, true), { box: 1, days: 2 })
  assert.deepEqual(nextBox(4, false), { box: 0, days: 1 })
  assert.deepEqual(nextBox(6, true), { box: 6, days: 64 })
  assert.equal(GAME_KINDS.length, 9)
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
  const add = { type: 'maths' as const, skill: 'add' as const, games: ['write' as const], max: 20 }
  const times = { type: 'maths' as const, skill: 'multiply' as const, games: ['select' as const], tables: [2] }
  assert.equal(specOf([]), null)
  assert.deepEqual(specOf([add]), add)
  assert.deepEqual(activitiesOf(specOf([add, times])), [add, times])
  const games = makeRounds({ id: 1, spec: specOf([add, times])! }, 6, seeded(9), null).map(r => r.game)
  assert.equal(games.length, 6)
  assert.deepEqual([...games].sort(), ['select', 'select', 'select', 'write', 'write', 'write'])
  assert.equal(games[0], 'write')
})

const loc = (s: string) => ({ uz: s, ru: `${s} ru`, en: `${s} en` })
test('pairs and groups of any subject can be won, in any course', () => {
  const match = { type: 'match' as const, items: ['Toshkent', 'Parij', 'Rim', 'Berlin', 'Pekin'].map((c, i) => ({ left: loc(c), right: loc(['O‘zbekiston', 'Fransiya', 'Italiya', 'Germaniya', 'Xitoy'][i]!) })) }
  const groups = { type: 'groups' as const, groups: [{ name: loc('Tirik'), items: ['It', 'Gul', 'Baliq'].map(loc) }, { name: loc('Jonsiz'), items: ['Tosh', 'Suv', 'Qum'].map(loc) }] }
  const asks = new Set<string>()
  for (const lang of ['', 'ko']) {
    for (let seed = 1; seed <= 60; seed++) {
      const rounds = makeRounds({ id: 8, spec: { type: 'set', items: [match, groups] } }, 6, seeded(seed * 7919), { lang, own: 'ru', pool: [] })
      assert.equal(rounds.length, 6)
      for (const q of rounds) {
        asks.add(q.ask)
        assert.ok(isRight(q, solve(q)), JSON.stringify(q))
        assert.ok(q.items.every(i => i === '' || i === 'l:8'))
        if (q.game === 'pairs') assert.ok(q.left.every(f => f.label.endsWith(' ru')))
        if (q.game === 'sort') assert.deepEqual([...q.bins].sort(), ['=Jonsiz ru', '=Tirik ru'])
      }
    }
  }
  assert.deepEqual([...asks].sort(), ['chooseMatch', 'match', 'selectGroup', 'sort'])
})

test('a course can teach any of the languages', () => {
  const pool: Word[] = ['bir', 'ikki', 'uch', 'tort', 'besh'].map((uz, i) => ({ key: uz, emoji: ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'][i]!, category: i % 2 ? 'numbers' : 'time', forms: { uz, ru: `${uz}-ru`, en: `${uz}-en`, ko: ['하나', '둘셋', '셋넷', '넷다섯', '다섯'][i]!, ar: ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة'][i]!, fr: `mot${'abcde'[i]}` }, notes: { fr: { article: i % 2 ? 'le' : 'l’' } } }))
  for (const lang of ['ko', 'ar', 'fr', 'ru', 'uz', 'en']) {
    for (let seed = 1; seed <= 40; seed++) {
      for (const q of makeRounds({ id: 2, spec: { type: 'words', words: pool.map(w => w.key), games: WORD_GAMES, sortBy: lang === 'fr' ? 'article' : 'category' } }, 6, seeded(seed * 104729), { lang, own: 'uz', pool }, { fresh: true })) {
        assert.ok(isRight(q, solve(q)), `${lang} ${JSON.stringify(q)}`)
        if (q.game === 'write') assert.ok(!['ar', 'ko'].includes(lang), 'scripts without a keyboard here are not typed')
      }
    }
  }
  // Two words with one picture, and a word the course's language does not have yet.
  const twins: Word[] = [...pool.map((w, i) => ({ ...w, emoji: i === 1 ? pool[0]!.emoji : w.emoji })), { ...pool[0]!, key: 'none', emoji: '❓', forms: { uz: 'yo‘q', ru: 'нет', en: 'none' } }]
  for (let seed = 1; seed <= 80; seed++) {
    for (const game of ['pairs', 'choose', 'listen'] as const) {
      const q = wordRound(twins.slice(0, 5), game, { lang: 'ko', own: 'uz', pool: twins }, seeded(seed * 7919))
      const faces = q.game === 'pairs' ? [...q.left, ...q.right] : q.game === 'choose' ? q.options : []
      assert.ok(faces.length > 0 && faces.every(f => f.label), 'no empty card')
      if (q.game === 'pairs') assert.equal(new Set(q.left.map(f => f.label)).size, q.left.length, 'each meaning is there once')
    }
  }
  assert.deepEqual([wordText(pool[0]!, 'fr'), wordText(pool[1]!, 'fr'), wordText(pool[0]!, 'ko'), wordText(pool[0]!, 'tr')], ['l’mota', 'le motb', '하나', ''])
})

test('questions are drawn, and written sentences marked word by word', () => {
  assert.deepEqual(labelParts('3/4 × 12 = ?'), [{ over: '3', under: '4' }, { text: ' × 12 = ' }, { hole: true }])
  assert.deepEqual(labelParts('What is it?'), [{ text: 'What is it?' }])
  assert.deepEqual(labelParts('The ____ sleeps.'), [{ text: 'The ' }, { hole: true }, { text: ' sleeps.' }])
  const marks = (given: string) => markWords(given, 'I drink cold water').map(w => w.right)
  assert.deepEqual(marks('i drink COLD water!'), [true, true, true, true])
  assert.deepEqual(marks('I drank cold water'), [true, false, true, true])
  assert.equal(marks('cold I water').filter(Boolean).length, 2, 'only words in the right order')
  assert.deepEqual(marks('drink water'), [true, true])
  assert.deepEqual(marks(''), [])
})

test('a new word shows how to remember it in the language the learner knows', () => {
  const pool: Word[] = WORDS.map((w, i) => (i ? w : { ...w, notes: { ...w.notes, en: { hint: { uz: 'uz hint', ru: 'ru hint' } } } }))
  const spec = { type: 'words' as const, words: pool.slice(0, 2).map(w => w.key), games: ['choose' as const] }
  const hints = (own: 'uz' | 'ru', lang: 'en' | 'de' = 'en') => {
    const [meet] = makeRounds({ id: 1, spec }, 1, seeded(5), { lang, own, pool }, { fresh: true })
    assert.ok(meet?.game === 'meet')
    return meet.cards.map(c => c.hint)
  }
  assert.deepEqual(hints('uz'), ['uz hint', undefined])
  assert.deepEqual(hints('ru'), ['ru hint', undefined])
  assert.deepEqual(hints('uz', 'de'), [undefined, undefined], 'a hint is for one language only')
})
