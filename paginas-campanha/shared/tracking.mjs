const ATTRIBUTION_KEYS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
  'msclkid',
])

export function campaignDestination({ destination, search = '', variant }) {
  const target = new URL(destination)
  const source = new URLSearchParams(search)
  for (const [key, value] of source) {
    if (ATTRIBUTION_KEYS.has(key) && value) target.searchParams.set(key, value)
  }
  target.searchParams.set('utm_content', variant)
  return target.toString()
}

export function campaignEvent(variant, position) {
  return {
    event: 'outbound_register',
    landing_variant: variant,
    cta_position: position,
  }
}

export function trackOutbound(variant, position, dataLayer = globalThis.window?.dataLayer) {
  const payload = campaignEvent(variant, position)
  if (Array.isArray(dataLayer)) dataLayer.push(payload)
  if (typeof globalThis.window?.gtag === 'function') {
    globalThis.window.gtag('event', 'conversion', {
      send_to: 'AW-18353331498/conversion',
    })
  }
  return payload
}
