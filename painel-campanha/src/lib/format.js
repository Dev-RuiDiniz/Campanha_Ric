const locale = 'nl-NL'

export function formatMetric(value, type = 'number') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  const number = Number(value)
  if (type === 'currency') return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(number)
  if (type === 'currencyDecimal') return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(number)
  if (type === 'percentage') return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(number)}%`
  if (type === 'ratio') return `${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(number)}x`
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(number)
}

export function shortDate(value) {
  return new Intl.DateTimeFormat('nl-NL', { day: '2-digit', month: '2-digit' }).format(new Date(`${value}T12:00:00Z`))
}

export function relativeSync(value) {
  if (!value) return 'Nog niet gesynchroniseerd'
  return new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}
