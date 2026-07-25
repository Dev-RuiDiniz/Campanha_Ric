import assert from 'node:assert/strict'
import test from 'node:test'

import { campaignDestination, campaignEvent } from '../paginas-campanha/shared/tracking.mjs'

test('campaignDestination preserves approved UTMs and click ids while adding the landing variant', () => {
  const destination = campaignDestination({
    destination: 'https://www.daytradedeal.com/register',
    search: '?utm_source=google&utm_campaign=nl_search&gclid=abc123&email=private@example.com',
    variant: 'profissional',
  })

  assert.equal(destination, 'https://www.daytradedeal.com/register?utm_source=google&utm_campaign=nl_search&gclid=abc123&utm_content=profissional')
})

test('campaignEvent creates the GA4 outbound event without personal data', () => {
  assert.deepEqual(campaignEvent('profissional', 'hero'), {
    event: 'outbound_register',
    landing_variant: 'profissional',
    cta_position: 'hero',
  })
})
