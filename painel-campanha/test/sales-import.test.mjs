import assert from 'node:assert/strict'
import test from 'node:test'

import { parseSalesCsv } from '../server/domain/sales-import.mjs'

test('parseSalesCsv validates, normalizes and deduplicates transaction rows', () => {
  const csv = [
    'transaction_id,date,variant,source,medium,campaign,registrations,checkouts,purchases,refunds,gross_revenue,refund_revenue,currency',
    'tx-1,2026-07-20,profissional,google,cpc,nl_pilot,1,1,1,0,490,0,EUR',
    'tx-1,2026-07-20,profissional,google,cpc,nl_pilot,1,1,1,0,490,0,EUR',
    'tx-2,2026-07-21,liberdade,google,cpc,nl_pilot,1,1,1,1,500,500,USD',
    'tx-3,2026-07-22,educatie,google,cpc,nl_educatie,1,0,0,0,0,0,EUR',
  ].join('\n')

  const result = parseSalesCsv(csv, { EUR: 1, USD: 0.92 })

  assert.equal(result.rows.length, 3)
  assert.equal(result.duplicates, 1)
  assert.equal(result.rows[1].grossRevenueEur, 460)
  assert.equal(result.rows[1].refundRevenueEur, 460)
  assert.equal(result.rows[2].variant, 'educatie')
})

test('parseSalesCsv rejects a batch atomically when a required value is invalid', () => {
  const csv = [
    'transaction_id,date,variant,source,medium,campaign,registrations,checkouts,purchases,refunds,gross_revenue,refund_revenue,currency',
    'tx-1,not-a-date,profissional,google,cpc,nl_pilot,1,1,1,0,490,0,EUR',
  ].join('\n')

  assert.throws(() => parseSalesCsv(csv, { EUR: 1 }), /linha 2.*date/i)
})
