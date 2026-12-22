import assert from 'node:assert/strict'
import { test } from 'node:test'
import { botText, codeMessage, CODE_TRIES, CODE_TTL_MS, hashCode, prettyPhone } from '../server/utils/otp'
import { forwardedIp, trustedProxies } from '../server/utils/client-ip'
import { groupPhone, normalizePhone } from '../shared/utils/phone'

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
    assert.ok(msg.includes('<code>042137</code>') && msg.includes('+998 90 123 45 67'), l)
  }
})

test('a code comes with a button that copies just the code', () => {
  for (const lang of ['uz', 'ru', 'en']) {
    const m = codeMessage(lang, '012345', '+998901234567')
    assert.match(m.text, /<code>012345<\/code>/)
    assert.deepEqual(m.reply_markup.inline_keyboard, [[{ text: botText(lang).copy, copy_text: { text: '012345' } }]])
  }
})

test('a number is grouped as it is typed, and one that begins with 99 8 is not taken for +998', () => {
  assert.equal(groupPhone('9'), '9')
  assert.equal(groupPhone('901'), '90 1')
  assert.equal(groupPhone('9012345'), '90 123 45')
  assert.equal(groupPhone('+998 90 123 45 67'), '90 123 45 67')
  assert.equal(groupPhone('998901234567'), '90 123 45 67')
  assert.equal(groupPhone('90 123 45 678'), '90 123 45 67')
  assert.equal(groupPhone('99 812 34 56'), '99 812 34 56')
  assert.equal(normalizePhone('99 812 34 56'), '+998998123456')
})

test('the caller cannot choose the address that limits count', () => {
  // The caller wrote 1.1.1.1; our proxy added where the call really came from.
  assert.equal(forwardedIp('1.1.1.1, 203.0.113.7', 1), '203.0.113.7')
  assert.equal(forwardedIp('203.0.113.7', 1), '203.0.113.7')
  assert.equal(forwardedIp('1.1.1.1, 203.0.113.7, 10.0.0.2', 2), '203.0.113.7')
  assert.equal(forwardedIp('203.0.113.7', 2), '203.0.113.7')
  assert.equal(forwardedIp('1.1.1.1', 0), null)
  assert.equal(forwardedIp(undefined, 1), null)
  assert.equal(trustedProxies(undefined), 1)
  assert.equal(trustedProxies(''), 1)
  assert.equal(trustedProxies('0'), 0)
  assert.equal(trustedProxies('two'), 1)
})
