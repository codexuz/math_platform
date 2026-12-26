import assert from 'node:assert/strict'
import { test } from 'node:test'
import { passwordProblem } from '../shared/utils/password'

test('short passwords and the first guesses are refused', () => {
  const phone = '+998901234567'
  for (const p of ['', '1234567', 'a'.repeat(101)]) assert.equal(passwordProblem(p, phone), 'short')
  for (const p of ['12345678', '87654321', '11111111', 'abababab', 'Password', 'qwerty123', '901234567', '998901234567', '+998 90 123 45 67']) assert.equal(passwordProblem(p, phone), 'weak', p)
  for (const p of ['olma-anor-7', 'Samarqand2015', '83920174', 'мой пароль']) assert.equal(passwordProblem(p, phone), null, p)
  assert.equal(passwordProblem('931112233'), null) // someone else's number is not known to be weak
})
