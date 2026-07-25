import { aggregateOverview, buildFunnel } from '../domain/metrics.mjs'

const clone = (value) => structuredClone(value)

const timeseries = [
  { date: '2026-07-18', investment: 142, sessions: 76, registrations: 3, purchases: 0, netRevenue: 0 },
  { date: '2026-07-19', investment: 166, sessions: 81, registrations: 4, purchases: 1, netRevenue: 490 },
  { date: '2026-07-20', investment: 178, sessions: 88, registrations: 3, purchases: 1, netRevenue: 490 },
  { date: '2026-07-21', investment: 190, sessions: 94, registrations: 4, purchases: 1, netRevenue: 490 },
  { date: '2026-07-22', investment: 201, sessions: 102, registrations: 4, purchases: 2, netRevenue: 980 },
  { date: '2026-07-23', investment: 196, sessions: 99, registrations: 3, purchases: 1, netRevenue: 490 },
  { date: '2026-07-24', investment: 213, sessions: 110, registrations: 2, purchases: 2, netRevenue: 980 },
]

const breakdown = [
  { id: 'search-prof', campaign: 'NL Search — Profissional', adGroup: 'Platform duidelijkheid', variant: 'profissional', device: 'desktop', source: 'google', investment: 642, impressions: 11280, clicks: 438, sessions: 358, registrations: 14, purchases: 5, netRevenue: 2330 },
  { id: 'search-lib', campaign: 'NL Search — Liberdade', adGroup: 'Flexibel leren', variant: 'liberdade', device: 'mobile', source: 'google', investment: 454, impressions: 6420, clicks: 246, sessions: 214, registrations: 7, purchases: 3, netRevenue: 1590 },
  { id: 'search-bonus', campaign: 'NL Search — Bônus', adGroup: 'Bloqueado por conformidade', variant: 'bonus', device: 'mobile', source: 'google', investment: 0, impressions: 0, clicks: 0, sessions: 0, registrations: 0, purchases: 0, netRevenue: 0, status: 'blocked' },
  { id: 'organic-prof', campaign: 'Orgânico', adGroup: 'Direto / referência', variant: 'profissional', device: 'mobile', source: 'organic', investment: 0, impressions: 0, clicks: 0, sessions: 78, registrations: 2, purchases: 0, netRevenue: 0 },
]

const sourceTotals = {
  ads: { impressions: 17700, clicks: 684, costEur: 1286 },
  analytics: { sessions: 650, engagedSessions: 455, outboundRegisters: 39 },
  sales: { registrations: 23, checkouts: 10, purchases: 8, refunds: 1, grossRevenueEur: 4410, refundRevenueEur: 490 },
}

const searchTerms = [
  { id: 'term-platform', campaign: 'NL Search — Profissional', adGroup: 'Platform duidelijkheid', searchTerm: 'betrouwbaar daytrading platform', variant: 'profissional', device: 'desktop', source: 'google', investment: 238, impressions: 3860, clicks: 166 },
  { id: 'term-starten', campaign: 'NL Search — Profissional', adGroup: 'Platform duidelijkheid', searchTerm: 'beginnen met daytrading', variant: 'profissional', device: 'desktop', source: 'google', investment: 172, impressions: 3010, clicks: 118 },
  { id: 'term-leren', campaign: 'NL Search — Liberdade', adGroup: 'Flexibel leren', searchTerm: 'online leren traden', variant: 'liberdade', device: 'mobile', source: 'google', investment: 194, impressions: 2740, clicks: 102 },
]

function applyFilters(rows, filters) {
  return rows.filter((row) => (
    (!filters.variant || filters.variant === 'all' || row.variant === filters.variant)
    && (!filters.campaign || row.campaign === filters.campaign)
    && (!filters.adGroup || row.adGroup === filters.adGroup)
    && (!filters.device || filters.device === 'all' || row.device === filters.device)
    && (!filters.source || filters.source === 'all' || row.source === filters.source)
  ))
}

export function createMemoryRepository(seed = {}) {
  const users = new Map((seed.users || []).map((user) => [user.email.toLowerCase(), { loginAttempts: 0, ...clone(user) }]))
  const sessions = new Map()
  const challenges = new Map()
  const resetTokens = new Map()
  const imports = []
  const syncRuns = []
  const alertRules = {
    staleHours: 36,
    clicksWithoutOutbound: 25,
    budgetMultiplier: 1.2,
    dailyBudget: 60,
  }

  return {
    async findUserByEmail(email) {
      const user = users.get(String(email).toLowerCase())
      return user ? clone(user) : null
    },
    async findUserById(id) {
      const user = [...users.values()].find((item) => item.id === id)
      return user ? clone(user) : null
    },
    async recordLoginFailure(id, { maxAttempts, lockedUntil }) {
      const user = [...users.values()].find((item) => item.id === id)
      if (!user) return
      user.loginAttempts += 1
      if (user.loginAttempts >= maxAttempts) user.lockedUntil = lockedUntil
    },
    async clearLoginFailures(id) {
      const user = [...users.values()].find((item) => item.id === id)
      if (user) {
        user.loginAttempts = 0
        user.lockedUntil = null
      }
    },
    async saveChallenge(hash, value) {
      challenges.set(hash, clone(value))
    },
    async consumeChallenge(hash, now) {
      const value = challenges.get(hash)
      challenges.delete(hash)
      return value && value.expiresAt > now ? clone(value) : null
    },
    async saveSession(hash, value) {
      sessions.set(hash, clone(value))
    },
    async getSession(hash, now) {
      const session = sessions.get(hash)
      return session && session.expiresAt > now ? clone(session) : null
    },
    async deleteSession(hash) {
      sessions.delete(hash)
    },
    async getOverview(filters) {
      const rows = applyFilters(breakdown, filters)
      if (filters.variant && filters.variant !== 'all') {
        const totals = rows.reduce((acc, row) => ({
          ads: {
            impressions: acc.ads.impressions + row.impressions,
            clicks: acc.ads.clicks + row.clicks,
            costEur: acc.ads.costEur + row.investment,
          },
          analytics: {
            sessions: acc.analytics.sessions + row.sessions,
            engagedSessions: acc.analytics.engagedSessions + Math.round(row.sessions * 0.7),
            outboundRegisters: acc.analytics.outboundRegisters + Math.round(row.registrations * 1.7),
          },
          sales: {
            registrations: acc.sales.registrations + row.registrations,
            checkouts: acc.sales.checkouts + row.purchases + 1,
            purchases: acc.sales.purchases + row.purchases,
            refunds: acc.sales.refunds,
            grossRevenueEur: acc.sales.grossRevenueEur + row.netRevenue,
            refundRevenueEur: acc.sales.refundRevenueEur,
          },
        }), {
          ads: { impressions: 0, clicks: 0, costEur: 0 },
          analytics: { sessions: 0, engagedSessions: 0, outboundRegisters: 0 },
          sales: { registrations: 0, checkouts: 0, purchases: 0, refunds: 0, grossRevenueEur: 0, refundRevenueEur: 0 },
        })
        return aggregateOverview(totals)
      }
      return aggregateOverview(sourceTotals)
    },
    async getTimeseries() {
      return clone(timeseries)
    },
    async getFunnel(filters) {
      return buildFunnel(await this.getOverview(filters))
    },
    async getBreakdown(filters) {
      return clone(applyFilters(breakdown, filters).map((row) => ({
        ...row,
        ctr: row.impressions ? row.clicks / row.impressions * 100 : null,
        cpc: row.clicks ? row.investment / row.clicks : null,
        cac: row.purchases ? row.investment / row.purchases : null,
        roas: row.investment ? row.netRevenue / row.investment : null,
      })))
    },
    async getSearchTerms(filters) {
      return clone(applyFilters(searchTerms, filters).map((row) => ({
        ...row,
        ctr: row.impressions ? row.clicks / row.impressions * 100 : null,
        cpc: row.clicks ? row.investment / row.clicks : null,
      })))
    },
    async getDataHealth() {
      return [
        { source: 'Google Ads', status: 'healthy', lastSyncAt: '2026-07-24T06:15:00+02:00', message: 'Dados de mídia atualizados' },
        { source: 'GA4', status: 'healthy', lastSyncAt: '2026-07-24T06:16:00+02:00', message: 'Eventos recebidos' },
        { source: 'Vendas', status: 'warning', lastSyncAt: '2026-07-23T18:20:00+02:00', message: 'Usando importação CSV' },
        { source: 'Bônus', status: 'blocked', lastSyncAt: null, message: 'Bloqueado por conformidade' },
      ]
    },
    async createSyncRun(value) {
      const run = { id: `sync-${syncRuns.length + 1}`, status: 'completed', startedAt: new Date().toISOString(), durationMs: 48, ...value }
      syncRuns.unshift(run)
      return clone(run)
    },
    async saveImport(batch) {
      imports.unshift(clone(batch))
      return clone(batch)
    },
    async listImports() {
      return clone(imports)
    },
    async createUser(user) {
      users.set(user.email.toLowerCase(), clone(user))
      return clone(user)
    },
    async savePasswordReset(hash, value) {
      resetTokens.set(hash, clone(value))
    },
    async consumePasswordReset(hash, now) {
      const value = resetTokens.get(hash)
      resetTokens.delete(hash)
      return value && value.expiresAt > now ? clone(value) : null
    },
    async updatePassword(userId, passwordHash) {
      const user = [...users.values()].find((item) => item.id === userId)
      if (user) user.passwordHash = passwordHash
    },
    async getAlertRules() {
      return clone(alertRules)
    },
    async updateAlertRules(patch) {
      Object.assign(alertRules, patch)
      return clone(alertRules)
    },
  }
}
