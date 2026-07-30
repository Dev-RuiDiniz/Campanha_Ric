import assert from 'node:assert/strict'
import test from 'node:test'

import { releasePlan } from '../tools/package-campaign-release.mjs'

test('public campaign release publishes professional, freedom and educatie but blocks bonus', () => {
  assert.deepEqual(releasePlan(false).map(({ route, publish }) => ({ route, publish })), [
    { route: 'profissional', publish: true },
    { route: 'liberdade', publish: true },
    { route: 'bonus', publish: false },
    { route: 'educatie', publish: true },
  ])
})

test('bonus requires an explicit legal release flag', () => {
  assert.equal(releasePlan(true).find(({ route }) => route === 'bonus').publish, true)
})
