const escapeCell = (value) => {
  const text = String(value ?? '')
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function breakdownCsv(rows) {
  const columns = [
    ['campaign', 'campanha'],
    ['adGroup', 'grupo_de_anuncios'],
    ['variant', 'variante'],
    ['investment', 'investimento_eur'],
    ['clicks', 'cliques'],
    ['purchases', 'compras'],
    ['netRevenue', 'receita_liquida_eur'],
  ]
  return [
    columns.map(([, label]) => label).join(','),
    ...rows.map((row) => columns.map(([key]) => escapeCell(row[key])).join(',')),
  ].join('\n')
}

export function downloadCsv(filename, csv) {
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
