const number = (value) => Number.isFinite(Number(value)) ? Number(value) : 0
const ratio = (numerator, denominator, multiplier = 1) => {
  const divisor = number(denominator)
  return divisor > 0 ? (number(numerator) / divisor) * multiplier : null
}

export function aggregateOverview({ ads = {}, analytics = {}, sales = {} }) {
  const impressions = number(ads.impressions)
  const clicks = number(ads.clicks)
  const investment = number(ads.costEur)
  const sessions = number(analytics.sessions)
  const engagedSessions = number(analytics.engagedSessions)
  const outboundRegisters = number(analytics.outboundRegisters)
  const registrations = number(sales.registrations)
  const checkouts = number(sales.checkouts)
  const purchases = number(sales.purchases)
  const refunds = number(sales.refunds)
  const grossRevenue = number(sales.grossRevenueEur)
  const netRevenue = grossRevenue - number(sales.refundRevenueEur)

  return {
    impressions,
    clicks,
    investment,
    ctr: ratio(clicks, impressions, 100),
    cpc: ratio(investment, clicks),
    sessions,
    engagementRate: ratio(engagedSessions, sessions, 100),
    outboundRegisters,
    registrations,
    checkouts,
    purchases,
    refunds,
    grossRevenue,
    netRevenue,
    landingConversionRate: ratio(outboundRegisters, sessions, 100),
    purchaseConversionRate: ratio(purchases, sessions, 100),
    cac: ratio(investment, purchases),
    roas: ratio(netRevenue, investment),
  }
}

const FUNNEL_STAGES = [
  ['impressions', 'Impressões'],
  ['clicks', 'Cliques'],
  ['sessions', 'Sessões'],
  ['outboundRegisters', 'Saídas para cadastro'],
  ['registrations', 'Cadastros'],
  ['checkouts', 'Checkouts'],
  ['purchases', 'Compras'],
]

export function buildFunnel(values) {
  const first = number(values.impressions)
  return FUNNEL_STAGES.map(([key, label]) => ({
    key,
    label,
    value: number(values[key]),
    rate: ratio(values[key], first, 100),
  }))
}

export function normalizeMoney(amount, currency, rates) {
  const normalizedCurrency = String(currency || '').toUpperCase()
  const exchangeRate = rates[normalizedCurrency]
  if (!Number.isFinite(exchangeRate)) {
    throw new Error(`Taxa de câmbio não configurada para ${normalizedCurrency || 'moeda vazia'}`)
  }
  return {
    originalAmount: number(amount),
    originalCurrency: normalizedCurrency,
    amountEur: number(amount) * exchangeRate,
  }
}
