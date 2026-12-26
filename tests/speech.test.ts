import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readWav, saidRight, tidyWav, writeWav } from '../server/utils/speech-kit'
import { FLAGS } from '../shared/flags'
import { courseEmoji, flagOf, isSubject, isTaughtLang, LANGUAGES, MORE_FLAGS } from '../shared/utils/languages'
import { EASYVOICE_VOICES, isVoiceRef, SPEECHIFY_VOICES, splitVoice, usualVoice } from '../shared/utils/voices'

test('a recording is trimmed, brought to one loudness and kept playable', () => {
  const rate = 48000
  const samples = new Float32Array(rate * 2)
  for (let i = 0; i < rate / 2; i++) samples[rate / 2 + i] = 0.1 * Math.sin(i * 0.06)
  const out = readWav(tidyWav(writeWav(samples, rate))!)!
  assert.equal(out.rate, 24000)
  const seconds = out.samples.length / out.rate
  assert.ok(seconds > 0.55 && seconds < 0.9, `${seconds} s`)
  assert.ok(Math.max(...out.samples) > 0.5, 'a quiet voice is made louder')
  assert.equal(readWav(new Uint8Array([1, 2, 3])), null)
  assert.equal(tidyWav(writeWav(new Float32Array(rate), rate)), null, 'silence is not a recording')
})

test('what was said is compared without marks and capitals', () => {
  assert.ok(saidRight('der Hund', 'Der Hund.'))
  assert.ok(saidRight('我喝水', '我喝水。'))
  assert.ok(!saidRight('ship', 'sheep'))
  assert.ok(!saidRight('ship', undefined))
})

test('each language gets a voice that speaks it, from what is set up', () => {
  const all = { easyvoice: true, speechify: true, openai: true }
  assert.match(usualVoice('en', all)!, /^easyvoice:/)
  assert.match(usualVoice('de', all)!, /^speechify:/)
  assert.match(usualVoice('zh', all)!, /^speechify:/)
  assert.match(usualVoice('uz', all)!, /^openai:/)
  assert.equal(usualVoice('de', { easyvoice: true, speechify: false, openai: false }), null)
  for (const lang of [...Object.keys(EASYVOICE_VOICES), ...Object.keys(SPEECHIFY_VOICES)]) assert.ok(isTaughtLang(lang), lang)
  assert.deepEqual(splitVoice('speechify:runa-agent'), { service: 'speechify', id: 'runa-agent' })
  assert.ok(!isVoiceRef('other:x') && !isVoiceRef('openai:../x'))
})

test('subjects: any listed language, maths or another school subject', () => {
  assert.ok(['ko', 'uz', 'maths', 'general'].every(isSubject))
  assert.ok(!isSubject('constructor') && !isSubject('biology') && !isSubject('exam'))
  assert.equal(courseEmoji({ subject: 'ko' }), '🇰🇷')
  assert.equal(courseEmoji({ subject: 'general', emoji: '🧬' }), '🧬')
})

test('every language has a drawn flag, and a flag emoji finds it', () => {
  for (const [code, { flag }] of Object.entries(LANGUAGES)) {
    assert.match(FLAGS[flag] ?? '', /^<svg .*<\/svg>$/, code)
    assert.equal(flagOf(courseEmoji({ subject: code })), flag)
  }
  for (const flag of MORE_FLAGS) assert.ok(FLAGS[flag], flag)
  assert.equal(flagOf('🇺🇸'), 'us')
  for (const other of ['🧮', '', 'gb', '🇬', '🇦🇶', '🇬🇧🇩🇪']) assert.equal(flagOf(other), null)
})
