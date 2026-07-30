import { normalizeMoney } from './metrics.mjs'

const REQUIRED_COLUMNS = [
  'transaction_id',
  'date',
  'variant',
  'source',
  'medium',
  'campaign',
  'registrations',
  'checkouts',
  'purchases',
  'refunds',
  'gross_revenue',
  'refund_revenue',
  'currency',
]
const VARIANTS = new Set(['educatie', 'profissional', 'liberdade', 'bonus'])

function parseLine(line) {
  const fields = []
  let field = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    if (char === '"' && line[index + 1] === '"') {
      field += '"'
      index += 1
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === ',' && !quoted) {
      fields.push(field.trim())
      field = ''
    } else {
      field += char
    }
  }
  fields.push(field.trim())
  return fields
}

function integer(value, name, lineNumber) {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error(`linha ${lineNumber}: ${name} deve ser inteiro não negativo`)
  }
  return parsed
}

function decimal(value, name, lineNumber) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`linha ${lineNumber}: ${name} deve ser número não negativo`)
  }
  return parsed
}

export function parseSalesCsv(csv, rates) {
  const lines = String(csv).replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim())
  if (lines.length < 2) throw new Error('O CSV precisa conter cabeçalho e pelo menos uma linha')
  const header = parseLine(lines[0])
  const missing = REQUIRED_COLUMNS.filter((column) => !header.includes(column))
  if (missing.length) throw new Error(`Colunas obrigatórias ausentes: ${missing.join(', ')}`)

  const unique = new Map()
  let duplicates = 0
  for (let index = 1; index < lines.length; index += 1) {
    const lineNumber = index + 1
    const values = parseLine(lines[index])
    const raw = Object.fromEntries(header.map((column, columnIndex) => [column, values[columnIndex] ?? '']))
    if (!raw.transaction_id) throw new Error(`linha ${lineNumber}: transaction_id é obrigatório`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.date) || Number.isNaN(Date.parse(`${raw.date}T00:00:00Z`))) {
      throw new Error(`linha ${lineNumber}: date deve usar YYYY-MM-DD`)
    }
    if (!VARIANTS.has(raw.variant)) throw new Error(`linha ${lineNumber}: variant inválida`)

    const gross = normalizeMoney(decimal(raw.gross_revenue, 'gross_revenue', lineNumber), raw.currency, rates)
    const refund = normalizeMoney(decimal(raw.refund_revenue, 'refund_revenue', lineNumber), raw.currency, rates)
    const row = {
      transactionId: raw.transaction_id,
      date: raw.date,
      variant: raw.variant,
      source: raw.source || '(direct)',
      medium: raw.medium || '(none)',
      campaign: raw.campaign || '(not set)',
      registrations: integer(raw.registrations, 'registrations', lineNumber),
      checkouts: integer(raw.checkouts, 'checkouts', lineNumber),
      purchases: integer(raw.purchases, 'purchases', lineNumber),
      refunds: integer(raw.refunds, 'refunds', lineNumber),
      grossRevenue: gross.originalAmount,
      refundRevenue: refund.originalAmount,
      currency: gross.originalCurrency,
      grossRevenueEur: gross.amountEur,
      refundRevenueEur: refund.amountEur,
    }
    if (unique.has(row.transactionId)) duplicates += 1
    else unique.set(row.transactionId, row)
  }

  return { rows: [...unique.values()], duplicates }
}
