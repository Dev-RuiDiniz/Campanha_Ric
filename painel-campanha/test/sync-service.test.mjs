import assert from 'node:assert/strict'
import test from 'node:test'

import { createSyncService } from '../server/services/sync-service.mjs'

test('sync service imports every configured source and records a completed run', async () => {
  const writes = []
  const runs = []
  const repository = {
    async upsertAdsDaily(rows) { writes.push(['ads', rows]) },
    async upsertAnalyticsDaily(rows) { writes.push(['analytics', rows]) },
    async upsertSalesDaily(rows) { writes.push(['sales', rows]) },
    async createSyncRun(run) { runs.push(run); return { id: 'run-1', ...run } },
  }
  const service = createSyncService({
    repository,
    connectors: {
      ads: { configured: true, fetchDaily: async () => [{ date: '2026-07-23', clicks: 10 }] },
      analytics: { configured: true, fetchDaily: async () => [{ date: '2026-07-23', sessions: 8 }] },
      sales: { configured: true, fetchDaily: async () => [{ date: '2026-07-23', purchases: 1 }] },
    },
    clock: () => Date.parse('2026-07-24T06:15:00Z'),
  })

  const result = await service.run({ requestedBy: 'admin-1', date: '2026-07-23' })

  assert.deepEqual(writes.map(([source]) => source), ['ads', 'analytics', 'sales'])
  assert.equal(result.status, 'completed')
  assert.equal(result.sources.ads, 'completed')
  assert.equal(runs[0].requestedBy, 'admin-1')
})

test('sync service records a sanitized failure without replacing previous data', async () => {
  let writeCalled = false
  let savedRun
  const repository = {
    async upsertAdsDaily() { writeCalled = true },
    async createSyncRun(run) { savedRun = run; return { id: 'run-2', ...run } },
  }
  const service = createSyncService({
    repository,
    connectors: {
      ads: { configured: true, fetchDaily: async () => { throw new Error('Bearer secret-token failed') } },
      analytics: { configured: false },
      sales: { configured: false },
    },
    clock: () => Date.parse('2026-07-24T06:15:00Z'),
  })

  const result = await service.run({ requestedBy: 'scheduler', date: '2026-07-23' })

  assert.equal(writeCalled, false)
  assert.equal(result.status, 'failed')
  assert.equal(result.error.includes('secret-token'), false)
  assert.equal(savedRun.sources.analytics, 'unconfigured')
})

test('sync service stores Google Ads totals and search terms in separate tables', async () => {
  const writes = []
  const repository = {
    async upsertAdsDaily(rows) { writes.push(['media', rows]) },
    async upsertSearchTermsDaily(rows) { writes.push(['terms', rows]) },
    async createSyncRun(run) { return run },
  }
  const service = createSyncService({
    repository,
    connectors: {
      ads: { configured: true, fetchDaily: async () => ({ media: [{ clicks: 10 }], searchTerms: [{ searchTerm: 'day trade' }] }) },
      analytics: { configured: false },
      sales: { configured: false },
    },
    clock: () => Date.parse('2026-07-24T06:15:00Z'),
  })

  await service.run({ requestedBy: 'admin-1', date: '2026-07-23' })
  assert.deepEqual(writes.map(([kind]) => kind), ['media', 'terms'])
})
