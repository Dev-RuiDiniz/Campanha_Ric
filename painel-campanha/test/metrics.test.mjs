import assert from 'node:assert/strict'
import test from 'node:test'

import { aggregateOverview, buildFunnel, normalizeMoney } from '../server/domain/metrics.mjs'

test('aggregateOverview derives campaign KPIs from independent source totals', () => {
  const result = aggregateOverview({
    ads: { impressions: 20000, clicks: 800, costEur: 1286 },
    analytics: { sessions: 650, engagedSessions: 455, outboundRegisters: 39 },
    sales: { registrations: 23, checkouts: 10, purchases: 4, refunds: 1, grossRevenueEur: 1960, refundRevenueEur: 490 },
  })

  assert.deepEqual(result, {
    impressions: 20000,
    clicks: 800,
    investment: 1286,
    ctr: 4,
    cpc: 1.6075,
    sessions: 650,
    engagementRate: 70,
    outboundRegisters: 39,
    registrations: 23,
    checkouts: 10,
    purchases: 4,
    refunds: 1,
    grossRevenue: 1960,
    netRevenue: 1470,
    landingConversionRate: 6,
    purchaseConversionRate: 0.6153846153846154,
    cac: 321.5,
    roas: 1.1430793157076204,
  })
})

test('aggregateOverview returns null for ratios that cannot be calculated', () => {
  const result = aggregateOverview({ ads: {}, analytics: {}, sales: {} })

  assert.equal(result.ctr, null)
  assert.equal(result.cpc, null)
  assert.equal(result.cac, null)
  assert.equal(result.roas, null)
})

test('buildFunnel never invents missing values and preserves stage order', () => {
  assert.deepEqual(buildFunnel({
    impressions: 1000,
    clicks: 100,
    sessions: 80,
    outboundRegisters: 20,
    registrations: 12,
    checkouts: 5,
    purchases: 2,
  }), [
    { key: 'impressions', label: 'Impressões', value: 1000, rate: 100 },
    { key: 'clicks', label: 'Cliques', value: 100, rate: 10 },
    { key: 'sessions', label: 'Sessões', value: 80, rate: 8 },
    { key: 'outboundRegisters', label: 'Saídas para cadastro', value: 20, rate: 2 },
    { key: 'registrations', label: 'Cadastros', value: 12, rate: 1.2 },
    { key: 'checkouts', label: 'Checkouts', value: 5, rate: 0.5 },
    { key: 'purchases', label: 'Compras', value: 2, rate: 0.2 },
  ])
})

test('normalizeMoney converts source currency while preserving original values', () => {
  assert.deepEqual(normalizeMoney(100, 'USD', { USD: 0.92, EUR: 1 }), {
    originalAmount: 100,
    originalCurrency: 'USD',
    amountEur: 92,
  })
  assert.throws(() => normalizeMoney(100, 'BRL', { USD: 0.92, EUR: 1 }), /BRL/)
})
