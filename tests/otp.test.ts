import assert from 'node:assert/strict'
import { test } from 'node:test'
import { botText, CODE_TRIES, CODE_TTL_MS, hashCode, prettyPhone } from '../server/utils/otp'
import { normalizePhone } from '../shared/utils/bank'

test('codes are kept as a keyed hash tied to the number', () => {
  const h = hashCode('+998901234567', '123456')
  assert.match(h, /^[0-9a-f]{64}$/)
  assert.equal(h, hashCode('+998901234567', '123456'))
  assert.notEqual(h, hashCode('+998901234568', '123456'))
  assert.notEqual(h, hashCode('+998901234567', '123457'))
  assert.ok(!h.includes('123456'))
})

test('codes are short-lived with few tries', () => {
  assert.equal(CODE_TTL_MS, 5 * 60_000)
  assert.equal(CODE_TRIES, 5)
})

test('numbers are written the Uzbek way', () => {
  assert.equal(prettyPhone('+998901234567'), '+998 90 123 45 67')
  assert.equal(prettyPhone('+12025550123'), '+12025550123')
  assert.equal(normalizePhone('90 123 45 67'), '+998901234567')
  assert.equal(normalizePhone('+998 (90) 123-45-67'), '+998901234567')
})

test('the bot speaks the student\'s language, Uzbek by default', () => {
  assert.equal(botText('ru').button, '📱 Отправить номер')
  assert.equal(botText('en').button, '📱 Send my number')
  assert.equal(botText('xx'), botText('uz'))
  for (const l of ['uz', 'ru', 'en']) {
    const msg = botText(l).code('042137', '+998 90 123 45 67')
    assert.ok(msg.includes('<b>042137</b>') && msg.includes('+998 90 123 45 67'), l)
  }
})
