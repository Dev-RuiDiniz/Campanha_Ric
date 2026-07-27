import assert from 'node:assert/strict'
import test from 'node:test'

import { createApp } from '../server/app.mjs'
import { hashPassword } from '../server/domain/auth.mjs'
import { createMemoryRepository } from '../server/repositories/memory.mjs'

async function startTestServer() {
  const passwordHash = await hashPassword('uma senha segura 123')
  const repository = createMemoryRepository({
    users: [
      { id: 'viewer-1', email: 'cliente@example.com', passwordHash, role: 'viewer', status: 'active' },
      { id: 'admin-1', email: 'admin@example.com', passwordHash, role: 'admin', status: 'active' },
    ],
  })
  const app = createApp({
    repository,
    config: {
      nodeEnv: 'test',
      sessionCookie: 'dtd_session',
      sessionTtlHours: 8,
      loginMaxAttempts: 5,
      loginLockMinutes: 15,
      loginRateLimit: 20,
      loginRateWindowMinutes: 15,
    },
  })
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance))
  })
  const address = server.address()
  return {
    repository,
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

function cookieFrom(response) {
  return response.headers.get('set-cookie')?.split(';')[0] || ''
}

test('dashboard endpoints require an authenticated session', async (context) => {
  const server = await startTestServer()
  context.after(server.close)

  const response = await fetch(`${server.baseUrl}/api/dashboard/overview`)

  assert.equal(response.status, 401)
  assert.deepEqual(await response.json(), { error: 'authentication_required' })
})

test('viewer can read dashboard but cannot run admin sync', async (context) => {
  const server = await startTestServer()
  context.after(server.close)

  const login = await fetch(`${server.baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'cliente@example.com', password: 'uma senha segura 123' }),
  })
  const cookie = cookieFrom(login)
  assert.equal(login.status, 200)
  assert.match(cookie, /^dtd_session=/)

  const overview = await fetch(`${server.baseUrl}/api/dashboard/overview?variant=profissional`, {
    headers: { cookie },
  })
  assert.equal(overview.status, 200)
  assert.equal((await overview.json()).filters.variant, 'profissional')

  const sync = await fetch(`${server.baseUrl}/api/admin/sync`, {
    method: 'POST',
    headers: { cookie },
  })
  assert.equal(sync.status, 403)
})

test('admin login creates a session directly without two-factor challenge', async (context) => {
  const server = await startTestServer()
  context.after(server.close)

  const login = await fetch(`${server.baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.com', password: 'uma senha segura 123' }),
  })
  const cookie = cookieFrom(login)
  assert.equal(login.status, 200)
  assert.match(cookie, /^dtd_session=/)
  assert.equal((await login.json()).user.role, 'admin')
})

test('repeated invalid logins lock the account temporarily', async (context) => {
  const server = await startTestServer()
  context.after(server.close)

  for (let attempt = 0; attempt < 5; attempt += 1) {
    await fetch(`${server.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'cliente@example.com', password: 'senha incorreta' }),
    })
  }
  const locked = await fetch(`${server.baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'cliente@example.com', password: 'uma senha segura 123' }),
  })

  assert.equal(locked.status, 429)
  assert.equal((await locked.json()).error, 'account_temporarily_locked')
})

test('login endpoint rate limits repeated requests independently of account existence', async (context) => {
  const server = await startTestServer()
  context.after(server.close)
  let response
  for (let attempt = 0; attempt < 21; attempt += 1) {
    response = await fetch(`${server.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: `missing-${attempt}@example.com`, password: 'senha inexistente' }),
    })
  }
  assert.equal(response.status, 429)
  assert.equal((await response.json()).error, 'rate_limit_exceeded')
})
