import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import express from 'express'

import { attachFrontend, frontendDistPath } from '../server/frontend.mjs'

test('frontend distribution path is resolved from the server module, not the process directory', () => {
  const path = frontendDistPath(new URL('../server/index.mjs', import.meta.url))
  assert.match(path.replaceAll('\\', '/'), /painel-campanha\/dist\/?$/)
})

test('frontend fallback serves index.html at the root and client-side routes', async (context) => {
  const dist = join(tmpdir(), `.dtd-frontend-${Date.now()}`, 'dist')
  await mkdir(dist, { recursive: true })
  await writeFile(join(dist, 'index.html'), '<h1>DayTradeDeal painel</h1>')
  const app = express()
  attachFrontend(app, dist)
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance))
  })
  context.after(() => new Promise((resolve) => server.close(resolve)))

  const root = await fetch(`http://127.0.0.1:${server.address().port}/`)
  const route = await fetch(`http://127.0.0.1:${server.address().port}/configuracoes`)
  assert.equal(root.status, 200)
  assert.match(await root.text(), /DayTradeDeal painel/)
  assert.equal(route.status, 200)
})
