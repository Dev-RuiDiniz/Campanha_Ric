import assert from 'node:assert/strict'
import test from 'node:test'

import { decorateRegistrationUrl, pickAttribution } from '../server/domain/attribution.mjs'

test('decorateRegistrationUrl keeps only approved campaign and click identifiers', () => {
  const result = decorateRegistrationUrl(
    'https://www.daytradedeal.com/register',
    '?utm_source=google&utm_medium=cpc&utm_campaign=nl_pilot&utm_content=profissional_a&utm_term=prop%20firm&gclid=abc123&email=secret%40example.com&debug=true',
  )

  assert.equal(
    result,
    'https://www.daytradedeal.com/register?utm_source=google&utm_medium=cpc&utm_campaign=nl_pilot&utm_content=profissional_a&utm_term=prop+firm&gclid=abc123',
  )
})

test('pickAttribution prefers the last paid non-direct touch', () => {
  assert.deepEqual(pickAttribution([
    { occurredAt: '2026-07-20T10:00:00Z', source: 'google', medium: 'cpc', campaign: 'pilot', content: 'profissional' },
    { occurredAt: '2026-07-21T10:00:00Z', source: '(direct)', medium: '(none)' },
    { occurredAt: '2026-07-22T10:00:00Z', source: 'newsletter', medium: 'email', campaign: 'followup' },
  ]), {
    occurredAt: '2026-07-20T10:00:00Z',
    source: 'google',
    medium: 'cpc',
    campaign: 'pilot',
    content: 'profissional',
  })
})
