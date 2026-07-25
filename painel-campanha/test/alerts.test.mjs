import assert from 'node:assert/strict'
import test from 'node:test'

import { evaluateAlerts } from '../server/domain/alerts.mjs'

test('evaluateAlerts emits only critical actionable conditions', () => {
  const alerts = evaluateAlerts({
    now: Date.parse('2026-07-24T18:00:00Z'),
    lastSyncAt: '2026-07-22T05:00:00Z',
    clicks: 30,
    outboundRegisters: 0,
    spendToday: 90,
    dailyBudget: 60,
    checkouts: 4,
    purchases: 0,
  })

  assert.deepEqual(alerts.map((alert) => alert.code), [
    'source_stale',
    'clicks_without_outbound',
    'budget_exceeded',
    'checkouts_without_purchase',
  ])
  assert.equal(alerts.every((alert) => alert.severity === 'critical'), true)
})

test('evaluateAlerts returns no alert for a healthy campaign', () => {
  assert.deepEqual(evaluateAlerts({
    now: Date.parse('2026-07-24T18:00:00Z'),
    lastSyncAt: '2026-07-24T06:15:00Z',
    clicks: 24,
    outboundRegisters: 3,
    spendToday: 60,
    dailyBudget: 60,
    checkouts: 2,
    purchases: 1,
  }), [])
})

test('evaluateAlerts honors administrator thresholds', () => {
  const alerts = evaluateAlerts({
    now: Date.parse('2026-07-24T12:00:00Z'),
    lastSyncAt: '2026-07-24T06:00:00Z',
    staleHours: 4,
    clicks: 12,
    clicksWithoutOutbound: 10,
    outboundRegisters: 0,
    spendToday: 111,
    dailyBudget: 100,
    budgetMultiplier: 1.1,
  })
  assert.deepEqual(alerts.map((alert) => alert.code), [
    'source_stale',
    'clicks_without_outbound',
    'budget_exceeded',
  ])
})
