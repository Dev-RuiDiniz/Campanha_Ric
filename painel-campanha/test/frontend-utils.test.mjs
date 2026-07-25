import assert from 'node:assert/strict'
import test from 'node:test'

import { buildDashboardQuery, createApiClient } from '../src/lib/api.js'
import { formatMetric } from '../src/lib/format.js'

test('buildDashboardQuery omits empty and all-value filters', () => {
  assert.equal(buildDashboardQuery({
    from: '2026-07-01',
    to: '2026-07-24',
    variant: 'all',
    campaign: '',
    device: 'mobile',
    source: 'google',
  }), '?from=2026-07-01&to=2026-07-24&device=mobile&source=google')
})

test('api client caches GET responses for the configured TTL', async () => {
  let calls = 0
  const client = createApiClient({
    ttlMs: 1000,
    fetcher: async () => {
      calls += 1
      return { ok: true, json: async () => ({ calls }) }
    },
    clock: () => 100,
  })

  assert.deepEqual(await client.get('/api/dashboard/overview'), { calls: 1 })
  assert.deepEqual(await client.get('/api/dashboard/overview'), { calls: 1 })
  assert.equal(calls, 1)
})

test('formatMetric uses Dutch campaign locale and safe empty labels', () => {
  assert.equal(formatMetric(1286, 'currency'), '€ 1.286')
  assert.equal(formatMetric(3.052, 'ratio'), '3,05x')
  assert.equal(formatMetric(null, 'percentage'), '—')
})
