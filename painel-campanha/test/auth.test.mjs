import assert from 'node:assert/strict'
import test from 'node:test'

import { hashPassword, verifyPassword, generateTotpSecret, totpCode, verifyTotp } from '../server/domain/auth.mjs'

test('password hashes are salted and verify the original password only', async () => {
  const first = await hashPassword('correct horse battery staple')
  const second = await hashPassword('correct horse battery staple')

  assert.notEqual(first, second)
  assert.equal(await verifyPassword('correct horse battery staple', first), true)
  assert.equal(await verifyPassword('wrong password', first), false)
})

test('TOTP validates the current time window and rejects a stale code', () => {
  const secret = generateTotpSecret(Buffer.alloc(20, 7))
  const now = Date.parse('2026-07-24T12:00:00Z')
  const code = totpCode(secret, now)

  assert.equal(verifyTotp(secret, code, now), true)
  assert.equal(verifyTotp(secret, code, now + 120_000), false)
})
