export const ATTRIBUTION_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
  'wbraid',
  'gbraid',
  'fbclid',
]

export function decorateRegistrationUrl(destination, search = '') {
  const url = new URL(destination)
  const incoming = new URLSearchParams(search)
  for (const key of ATTRIBUTION_KEYS) {
    const value = incoming.get(key)
    if (value) url.searchParams.set(key, value.slice(0, 500))
  }
  return url.toString()
}

export function pickAttribution(touches = []) {
  const paid = touches
    .filter((touch) => touch && ['cpc', 'paid_social', 'retargeting'].includes(String(touch.medium).toLowerCase()))
    .sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt))
  if (paid.length) return paid[0]

  return touches
    .filter((touch) => touch && String(touch.source).toLowerCase() !== '(direct)')
    .sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt))[0] || null
}
