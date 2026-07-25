const critical = (code, title, message) => ({ code, severity: 'critical', title, message })

export function evaluateAlerts(input) {
  const alerts = []
  const now = Number(input.now ?? Date.now())
  const lastSync = Date.parse(input.lastSyncAt)
  const staleHours = Number(input.staleHours || 36)
  const clickThreshold = Number(input.clicksWithoutOutbound || 25)
  const budgetMultiplier = Number(input.budgetMultiplier || 1.2)
  if (!Number.isFinite(lastSync) || now - lastSync > staleHours * 60 * 60 * 1000) {
    alerts.push(critical('source_stale', 'Fonte desatualizada', `Uma fonte está há mais de ${staleHours} horas sem sincronizar.`))
  }
  if (Number(input.clicks) >= clickThreshold && Number(input.outboundRegisters) === 0) {
    alerts.push(critical('clicks_without_outbound', 'Cliques sem saída para cadastro', `Há pelo menos ${clickThreshold} cliques pagos e nenhum evento de saída.`))
  }
  if (Number(input.dailyBudget) > 0 && Number(input.spendToday) > Number(input.dailyBudget) * budgetMultiplier) {
    alerts.push(critical('budget_exceeded', 'Orçamento diário excedido', `O gasto ultrapassou ${Math.round(budgetMultiplier * 100)}% do orçamento configurado.`))
  }
  if (Number(input.checkouts) > 0 && Number(input.purchases) === 0) {
    alerts.push(critical('checkouts_without_purchase', 'Checkouts sem compra', 'Há checkouts registrados e nenhuma compra aprovada.'))
  }
  if (input.syncFailed) {
    alerts.push(critical('sync_failed', 'Sincronização falhou', 'A última tentativa de sincronização terminou com erro.'))
  }
  return alerts
}
