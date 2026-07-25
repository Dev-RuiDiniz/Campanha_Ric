import { existsSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { createApp } from './app.mjs'
import { loadConfig } from './config.mjs'
import { hashPassword } from './domain/auth.mjs'
import { evaluateAlerts } from './domain/alerts.mjs'
import { createMemoryRepository } from './repositories/memory.mjs'
import { createPostgresRepository } from './repositories/postgres.mjs'
import { createGoogleAdsConnector, createGa4Connector, createSalesConnector } from './services/connectors.mjs'
import { createMailer } from './services/mailer.mjs'
import { createSyncService } from './services/sync-service.mjs'
import { createGoogleTokenProvider } from './services/google-auth.mjs'
import { attachFrontend, frontendDistPath } from './frontend.mjs'

const config = loadConfig()

async function buildRepository() {
  if (!config.databaseUrl) {
    const [adminPasswordHash, viewerPasswordHash] = await Promise.all([
      hashPassword(config.adminPassword),
      hashPassword(config.viewerPassword),
    ])
    return createMemoryRepository({
      users: [
        { id: 'admin-demo', email: config.adminEmail, passwordHash: adminPasswordHash, role: 'admin', status: 'active', totpSecret: config.adminTotpSecret },
        { id: 'viewer-demo', email: config.viewerEmail, passwordHash: viewerPasswordHash, role: 'viewer', status: 'active' },
      ],
    })
  }

  const repository = createPostgresRepository(config.databaseUrl)
  await repository.migrate()
  const existing = await repository.findUserByEmail(config.adminEmail)
  if (!existing) {
    await repository.createUser({
      id: randomUUID(),
      email: config.adminEmail,
      passwordHash: await hashPassword(config.adminPassword),
      role: 'admin',
      status: 'active',
      totpSecret: config.adminTotpSecret,
    })
  }
  return repository
}

const repository = await buildRepository()
const mailer = createMailer(config.smtp)
const getAccessToken = createGoogleTokenProvider(config.googleOAuth)
const oauthConfigured = Boolean(config.googleOAuth.accessToken || (
  config.googleOAuth.clientId && config.googleOAuth.clientSecret && config.googleOAuth.refreshToken
))
const syncService = createSyncService({
  repository,
  connectors: {
    ads: createGoogleAdsConnector({ ...config.googleAds, getAccessToken, oauthConfigured }),
    analytics: createGa4Connector({ ...config.ga4, getAccessToken, oauthConfigured }),
    sales: createSalesConnector(config.sales),
  },
})
const app = createApp({ repository, config, mailer, syncService })

const distPath = frontendDistPath(import.meta.url)
if (existsSync(distPath)) {
  attachFrontend(app, distPath, { production: config.nodeEnv === 'production' })
}

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`DayTradeDeal campaign dashboard listening on :${config.port}`)
})

let lastScheduledDate = ''
const scheduler = setInterval(async () => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Amsterdam',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date()).filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]))
  const today = `${parts.year}-${parts.month}-${parts.day}`
  if (parts.hour !== '06' || Number(parts.minute) < 15 || lastScheduledDate === today) return
  lastScheduledDate = today
  const yesterday = new Date(`${today}T12:00:00Z`)
  yesterday.setUTCDate(yesterday.getUTCDate() - 1)
  const targetDate = yesterday.toISOString().slice(0, 10)
  const run = await syncService.run({ requestedBy: 'scheduler', date: targetDate })
  const [overview, rules, health] = await Promise.all([
    repository.getOverview({ from: targetDate, to: targetDate, variant: 'all', device: 'all', source: 'all' }),
    repository.getAlertRules(),
    repository.getDataHealth(),
  ])
  const lastSyncAt = health.find((item) => item.source === 'Google Ads')?.lastSyncAt
  const alerts = evaluateAlerts({
    lastSyncAt,
    clicks: overview.clicks,
    outboundRegisters: overview.outboundRegisters,
    spendToday: overview.investment,
    dailyBudget: rules.dailyBudget,
    staleHours: rules.staleHours,
    clicksWithoutOutbound: rules.clicksWithoutOutbound,
    budgetMultiplier: rules.budgetMultiplier,
    checkouts: overview.checkouts,
    purchases: overview.purchases,
    syncFailed: run.status === 'failed',
  })
  if (mailer && config.alertEmail) {
    for (const alert of alerts) await mailer.sendCriticalAlert({ to: config.alertEmail, title: alert.title, message: alert.message })
  }
}, 60_000)
scheduler.unref()

const shutdown = async () => {
  clearInterval(scheduler)
  server.close()
  await repository.close?.()
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
