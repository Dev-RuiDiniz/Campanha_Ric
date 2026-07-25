import assert from 'node:assert/strict'
import test from 'node:test'

import { createGoogleTokenProvider } from '../server/services/google-auth.mjs'

test('Google token provider refreshes OAuth credentials and caches the token', async () => {
  let calls = 0
  const provider = createGoogleTokenProvider({
    clientId: 'client',
    clientSecret: 'secret',
    refreshToken: 'refresh',
  }, {
    fetcher: async (_url, options) => {
      calls += 1
      assert.match(options.body, /grant_type=refresh_token/)
      return { ok: true, json: async () => ({ access_token: 'access', expires_in: 3600 }) }
    },
    clock: () => 1_000,
  })

  assert.equal(await provider(), 'access')
  assert.equal(await provider(), 'access')
  assert.equal(calls, 1)
})

test('Google token provider falls back to a supplied access token for local checks', async () => {
  const provider = createGoogleTokenProvider({ accessToken: 'temporary' })
  assert.equal(await provider(), 'temporary')
})
