const SOURCES = ['ads', 'analytics', 'sales']
const WRITERS = {
  ads: 'upsertAdsDaily',
  analytics: 'upsertAnalyticsDaily',
  sales: 'upsertSalesDaily',
}

export function createSyncService({ repository, connectors, clock = Date.now }) {
  return {
    async run({ requestedBy, date }) {
      const startedAtMs = clock()
      const targetDate = date || new Date(startedAtMs - 86_400_000).toISOString().slice(0, 10)
      const sourceStatus = {}
      let failedSource = null

      for (const source of SOURCES) {
        const connector = connectors[source]
        if (!connector?.configured) {
          sourceStatus[source] = 'unconfigured'
          continue
        }
        try {
          const result = await connector.fetchDaily(targetDate)
          if (source === 'ads' && !Array.isArray(result)) {
            await repository.upsertAdsDaily(result.media || [])
            if (repository.upsertSearchTermsDaily) await repository.upsertSearchTermsDaily(result.searchTerms || [])
          } else {
            await repository[WRITERS[source]](result)
          }
          sourceStatus[source] = 'completed'
        } catch {
          sourceStatus[source] = 'failed'
          failedSource ||= source
        }
      }

      const run = {
        requestedBy,
        mode: requestedBy === 'scheduler' ? 'scheduled' : 'manual',
        targetDate,
        status: failedSource ? 'failed' : 'completed',
        sources: sourceStatus,
        startedAt: new Date(startedAtMs).toISOString(),
        durationMs: Math.max(0, clock() - startedAtMs),
        error: failedSource ? `Falha ao sincronizar ${failedSource}. Consulte os logs protegidos do servidor.` : null,
      }
      return repository.createSyncRun(run)
    },
  }
}
