import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

import { aggregateOverview, buildFunnel } from '../domain/metrics.mjs'

const { Pool } = pg
const num = (value) => Number(value || 0)
const userShape = (row) => row ? ({
  id: row.id,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
  status: row.status,
  totpSecret: row.totp_secret,
  loginAttempts: row.login_attempts,
  lockedUntil: row.locked_until ? new Date(row.locked_until).getTime() : null,
}) : null

function where(filters, { campaign = 'campaign', adGroup = null, variant = 'variant', device = 'device', source = 'source', date = 'metric_date' } = {}) {
  const clauses = []
  const values = []
  const add = (column, value) => {
    values.push(value)
    clauses.push(`${column} = $${values.length}`)
  }
  if (filters.from) { values.push(filters.from); clauses.push(`${date} >= $${values.length}`) }
  if (filters.to) { values.push(filters.to); clauses.push(`${date} <= $${values.length}`) }
  if (filters.variant && filters.variant !== 'all') add(variant, filters.variant)
  if (filters.campaign) add(campaign, filters.campaign)
  if (filters.adGroup && adGroup) add(adGroup, filters.adGroup)
  if (filters.device && filters.device !== 'all') add(device, filters.device)
  if (filters.source && filters.source !== 'all') add(source, filters.source)
  return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', values }
}

async function transaction(pool, operation) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await operation(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export function createPostgresRepository(databaseUrl) {
  const pool = new Pool({ connectionString: databaseUrl, max: 10, idleTimeoutMillis: 30_000 })

  return {
    async migrate() {
      const path = fileURLToPath(new URL('../db/001_initial.sql', import.meta.url))
      await pool.query(await readFile(path, 'utf8'))
    },
    async close() { await pool.end() },
    async findUserByEmail(email) {
      const result = await pool.query('SELECT * FROM users WHERE lower(email) = lower($1)', [email])
      return userShape(result.rows[0])
    },
    async findUserById(id) {
      const result = await pool.query('SELECT * FROM users WHERE id = $1', [id])
      return userShape(result.rows[0])
    },
    async recordLoginFailure(id, { maxAttempts, lockedUntil }) {
      await pool.query(`
        UPDATE users
        SET login_attempts = login_attempts + 1,
            locked_until = CASE WHEN login_attempts + 1 >= $2 THEN to_timestamp($3 / 1000.0) ELSE locked_until END,
            updated_at = now()
        WHERE id = $1
      `, [id, maxAttempts, lockedUntil])
    },
    async clearLoginFailures(id) {
      await pool.query('UPDATE users SET login_attempts = 0, locked_until = NULL, updated_at = now() WHERE id = $1', [id])
    },
    async saveChallenge(hash, value) {
      await pool.query(`
        INSERT INTO auth_challenges(token_hash, user_id, expires_at)
        VALUES ($1, $2, to_timestamp($3 / 1000.0))
        ON CONFLICT (token_hash) DO UPDATE SET user_id = EXCLUDED.user_id, expires_at = EXCLUDED.expires_at
      `, [hash, value.userId, value.expiresAt])
    },
    async consumeChallenge(hash, now) {
      const result = await pool.query(`
        DELETE FROM auth_challenges
        WHERE token_hash = $1 AND expires_at > to_timestamp($2 / 1000.0)
        RETURNING user_id, extract(epoch from expires_at) * 1000 AS expires_at
      `, [hash, now])
      return result.rows[0] ? { userId: result.rows[0].user_id, expiresAt: num(result.rows[0].expires_at) } : null
    },
    async saveSession(hash, value) {
      await pool.query(`
        INSERT INTO sessions(token_hash, user_id, role, expires_at)
        VALUES ($1, $2, $3, to_timestamp($4 / 1000.0))
      `, [hash, value.userId, value.role, value.expiresAt])
    },
    async getSession(hash, now) {
      const result = await pool.query(`
        SELECT user_id, role, extract(epoch from expires_at) * 1000 AS expires_at
        FROM sessions WHERE token_hash = $1 AND expires_at > to_timestamp($2 / 1000.0)
      `, [hash, now])
      return result.rows[0] ? { userId: result.rows[0].user_id, role: result.rows[0].role, expiresAt: num(result.rows[0].expires_at) } : null
    },
    async deleteSession(hash) { await pool.query('DELETE FROM sessions WHERE token_hash = $1', [hash]) },
    async savePasswordReset(hash, value) {
      await pool.query(`
        INSERT INTO password_resets(token_hash, user_id, expires_at)
        VALUES ($1, $2, to_timestamp($3 / 1000.0))
      `, [hash, value.userId, value.expiresAt])
    },
    async consumePasswordReset(hash, now) {
      const result = await pool.query(`
        DELETE FROM password_resets
        WHERE token_hash = $1 AND expires_at > to_timestamp($2 / 1000.0)
        RETURNING user_id, extract(epoch from expires_at) * 1000 AS expires_at
      `, [hash, now])
      return result.rows[0] ? { userId: result.rows[0].user_id, expiresAt: num(result.rows[0].expires_at) } : null
    },
    async updatePassword(userId, passwordHash) {
      await transaction(pool, async (client) => {
        await client.query('UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1', [userId, passwordHash])
        await client.query('DELETE FROM sessions WHERE user_id = $1', [userId])
      })
    },
    async createUser(user) {
      const result = await pool.query(`
        INSERT INTO users(id, email, password_hash, role, status, totp_secret)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [user.id, user.email, user.passwordHash, user.role, user.status, user.totpSecret || null])
      return userShape(result.rows[0])
    },
    async getOverview(filters) {
      const adsFilter = where(filters, { adGroup: 'ad_group' })
      const analyticsFilter = where(filters)
      const salesFilter = where(filters)
      const [ads, analytics, sales] = await Promise.all([
        pool.query(`SELECT coalesce(sum(impressions),0) impressions, coalesce(sum(clicks),0) clicks, coalesce(sum(cost_eur),0) cost_eur FROM ads_daily ${adsFilter.sql}`, adsFilter.values),
        pool.query(`SELECT coalesce(sum(sessions),0) sessions, coalesce(sum(engaged_sessions),0) engaged_sessions, coalesce(sum(outbound_registers),0) outbound_registers FROM analytics_daily ${analyticsFilter.sql}`, analyticsFilter.values),
        pool.query(`SELECT coalesce(sum(registrations),0) registrations, coalesce(sum(checkouts),0) checkouts, coalesce(sum(purchases),0) purchases, coalesce(sum(refunds),0) refunds, coalesce(sum(gross_revenue_eur),0) gross_revenue_eur, coalesce(sum(refund_revenue_eur),0) refund_revenue_eur FROM sales_daily ${salesFilter.sql}`, salesFilter.values),
      ])
      return aggregateOverview({
        ads: { impressions: num(ads.rows[0].impressions), clicks: num(ads.rows[0].clicks), costEur: num(ads.rows[0].cost_eur) },
        analytics: { sessions: num(analytics.rows[0].sessions), engagedSessions: num(analytics.rows[0].engaged_sessions), outboundRegisters: num(analytics.rows[0].outbound_registers) },
        sales: {
          registrations: num(sales.rows[0].registrations),
          checkouts: num(sales.rows[0].checkouts),
          purchases: num(sales.rows[0].purchases),
          refunds: num(sales.rows[0].refunds),
          grossRevenueEur: num(sales.rows[0].gross_revenue_eur),
          refundRevenueEur: num(sales.rows[0].refund_revenue_eur),
        },
      })
    },
    async getTimeseries(filters) {
      const queries = [
        ['ads', where(filters, { adGroup: 'ad_group' }), 'SELECT metric_date date, sum(cost_eur) investment, 0 sessions, 0 registrations, 0 purchases, 0 net_revenue FROM ads_daily'],
        ['analytics', where(filters), 'SELECT metric_date date, 0 investment, sum(sessions) sessions, 0 registrations, 0 purchases, 0 net_revenue FROM analytics_daily'],
        ['sales', where(filters), 'SELECT metric_date date, 0 investment, 0 sessions, sum(registrations) registrations, sum(purchases) purchases, sum(gross_revenue_eur-refund_revenue_eur) net_revenue FROM sales_daily'],
      ]
      const results = await Promise.all(queries.map(([, filter, select]) => pool.query(`${select} ${filter.sql} GROUP BY metric_date ORDER BY metric_date`, filter.values)))
      const points = new Map()
      for (const result of results) {
        for (const row of result.rows) {
          const key = new Date(row.date).toISOString().slice(0, 10)
          const point = points.get(key) || { date: key, investment: 0, sessions: 0, registrations: 0, purchases: 0, netRevenue: 0 }
          point.investment += num(row.investment)
          point.sessions += num(row.sessions)
          point.registrations += num(row.registrations)
          point.purchases += num(row.purchases)
          point.netRevenue += num(row.net_revenue)
          points.set(key, point)
        }
      }
      return [...points.values()].sort((a, b) => a.date.localeCompare(b.date))
    },
    async getFunnel(filters) { return buildFunnel(await this.getOverview(filters)) },
    async getBreakdown(filters) {
      const adsFilter = where(filters, { adGroup: 'ad_group' })
      const result = await pool.query(`
        SELECT campaign, ad_group, variant, device, source,
          sum(impressions) impressions, sum(clicks) clicks, sum(cost_eur) investment
        FROM ads_daily ${adsFilter.sql}
        GROUP BY campaign, ad_group, variant, device, source
        ORDER BY investment DESC
      `, adsFilter.values)
      return result.rows.map((row) => ({
        id: `${row.campaign}|${row.ad_group}|${row.variant}|${row.device}`,
        campaign: row.campaign,
        adGroup: row.ad_group,
        variant: row.variant,
        device: row.device,
        source: row.source,
        impressions: num(row.impressions),
        clicks: num(row.clicks),
        investment: num(row.investment),
        ctr: num(row.impressions) ? num(row.clicks) / num(row.impressions) * 100 : null,
        cpc: num(row.clicks) ? num(row.investment) / num(row.clicks) : null,
        sessions: 0,
        registrations: 0,
        purchases: 0,
        netRevenue: 0,
        cac: null,
        roas: null,
      }))
    },
    async getSearchTerms(filters) {
      const filter = where(filters, { adGroup: 'ad_group' })
      const result = await pool.query(`
        SELECT campaign, ad_group, search_term, variant, device, source,
          sum(impressions) impressions, sum(clicks) clicks, sum(cost_eur) investment
        FROM ads_search_terms_daily ${filter.sql}
        GROUP BY campaign, ad_group, search_term, variant, device, source
        ORDER BY investment DESC, clicks DESC
        LIMIT 250
      `, filter.values)
      return result.rows.map((row) => ({
        id: `${row.campaign}|${row.ad_group}|${row.search_term}|${row.device}`,
        campaign: row.campaign,
        adGroup: row.ad_group,
        searchTerm: row.search_term,
        variant: row.variant,
        device: row.device,
        source: row.source,
        impressions: num(row.impressions),
        clicks: num(row.clicks),
        investment: num(row.investment),
        ctr: num(row.impressions) ? num(row.clicks) / num(row.impressions) * 100 : null,
        cpc: num(row.clicks) ? num(row.investment) / num(row.clicks) : null,
      }))
    },
    async getDataHealth() {
      const result = await pool.query('SELECT sources, started_at, status, error FROM sync_runs ORDER BY started_at DESC LIMIT 1')
      const latest = result.rows[0]
      const labels = { ads: 'Google Ads', analytics: 'GA4', sales: 'Vendas' }
      if (!latest) return Object.values(labels).map((source) => ({ source, status: 'warning', lastSyncAt: null, message: 'Nenhuma sincronização executada' }))
      return Object.entries(labels).map(([key, source]) => ({
        source,
        status: latest.sources[key] === 'completed' ? 'healthy' : latest.sources[key] === 'unconfigured' ? 'warning' : 'error',
        lastSyncAt: latest.started_at,
        message: latest.sources[key] === 'completed' ? 'Atualizado' : latest.sources[key] === 'unconfigured' ? 'Integração não configurada' : 'Falha na última sincronização',
      }))
    },
    async createSyncRun(run) {
      const result = await pool.query(`
        INSERT INTO sync_runs(requested_by, mode, target_date, status, sources, started_at, duration_ms, error)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
      `, [run.requestedBy, run.mode, run.targetDate || null, run.status, JSON.stringify(run.sources || {}), run.startedAt, run.durationMs, run.error])
      return { ...run, id: result.rows[0].id }
    },
    async upsertAdsDaily(rows) {
      await transaction(pool, async (client) => {
        for (const row of rows) await client.query(`
          INSERT INTO ads_daily(metric_date,campaign_id,campaign,ad_group_id,ad_group,variant,device,source,impressions,clicks,cost_original,original_currency,cost_eur)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
          ON CONFLICT(metric_date,campaign_id,ad_group_id,device) DO UPDATE SET
            campaign=EXCLUDED.campaign,ad_group=EXCLUDED.ad_group,variant=EXCLUDED.variant,source=EXCLUDED.source,
            impressions=EXCLUDED.impressions,clicks=EXCLUDED.clicks,cost_original=EXCLUDED.cost_original,
            original_currency=EXCLUDED.original_currency,cost_eur=EXCLUDED.cost_eur,updated_at=now()
        `, [row.date,row.campaignId,row.campaign,row.adGroupId,row.adGroup,row.variant,row.device,row.source,row.impressions,row.clicks,row.costOriginal,row.originalCurrency,row.costEur])
      })
    },
    async upsertSearchTermsDaily(rows) {
      await transaction(pool, async (client) => {
        for (const row of rows) await client.query(`
          INSERT INTO ads_search_terms_daily(metric_date,campaign_id,campaign,ad_group_id,ad_group,search_term,variant,device,source,impressions,clicks,cost_original,original_currency,cost_eur)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
          ON CONFLICT(metric_date,campaign_id,ad_group_id,device,search_term) DO UPDATE SET
            campaign=EXCLUDED.campaign,ad_group=EXCLUDED.ad_group,variant=EXCLUDED.variant,source=EXCLUDED.source,
            impressions=EXCLUDED.impressions,clicks=EXCLUDED.clicks,cost_original=EXCLUDED.cost_original,
            original_currency=EXCLUDED.original_currency,cost_eur=EXCLUDED.cost_eur,updated_at=now()
        `, [row.date,row.campaignId,row.campaign,row.adGroupId,row.adGroup,row.searchTerm,row.variant,row.device,row.source,row.impressions,row.clicks,row.costOriginal,row.originalCurrency,row.costEur])
      })
    },
    async upsertAnalyticsDaily(rows) {
      await transaction(pool, async (client) => {
        for (const row of rows) await client.query(`
          INSERT INTO analytics_daily(metric_date,source,medium,campaign,device,landing_path,variant,sessions,engaged_sessions,outbound_registers,sign_up_starts)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
          ON CONFLICT(metric_date,source,medium,campaign,device,landing_path,variant) DO UPDATE SET
            sessions=EXCLUDED.sessions,engaged_sessions=EXCLUDED.engaged_sessions,
            outbound_registers=EXCLUDED.outbound_registers,sign_up_starts=EXCLUDED.sign_up_starts,updated_at=now()
        `, [row.date,row.source,row.medium,row.campaign,row.device,row.landingPath,row.variant,row.sessions,row.engagedSessions,row.outboundRegisters,row.signUpStarts])
      })
    },
    async upsertSalesDaily(rows) {
      await transaction(pool, async (client) => {
        for (const row of rows) await client.query(`
          INSERT INTO sales_daily(metric_date,source,medium,campaign,device,variant,registrations,checkouts,purchases,refunds,gross_revenue_original,refund_revenue_original,original_currency,gross_revenue_eur,refund_revenue_eur)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
          ON CONFLICT(metric_date,source,medium,campaign,device,variant) DO UPDATE SET
            registrations=EXCLUDED.registrations,checkouts=EXCLUDED.checkouts,purchases=EXCLUDED.purchases,refunds=EXCLUDED.refunds,
            gross_revenue_original=EXCLUDED.gross_revenue_original,refund_revenue_original=EXCLUDED.refund_revenue_original,
            original_currency=EXCLUDED.original_currency,gross_revenue_eur=EXCLUDED.gross_revenue_eur,
            refund_revenue_eur=EXCLUDED.refund_revenue_eur,updated_at=now()
        `, [row.date,row.source,row.medium,row.campaign,row.device || 'unknown',row.variant,row.registrations,row.checkouts,row.purchases,row.refunds,row.grossRevenue || row.grossRevenueEur,row.refundRevenue || row.refundRevenueEur,row.currency || 'EUR',row.grossRevenueEur,row.refundRevenueEur])
      })
    },
    async saveImport(batch) {
      return transaction(pool, async (client) => {
        await client.query('INSERT INTO import_batches(id,imported_by,imported_at,row_count,duplicates) VALUES($1,$2,$3,$4,$5)', [batch.id,batch.importedBy,batch.importedAt,batch.rowCount,batch.duplicates])
        let inserted = 0
        for (const row of batch.rows) {
          const result = await client.query(`
            INSERT INTO sales_transactions(transaction_id,batch_id,metric_date,variant,source,medium,campaign,registrations,checkouts,purchases,refunds,gross_revenue_original,refund_revenue_original,original_currency,gross_revenue_eur,refund_revenue_eur)
            VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
            ON CONFLICT(transaction_id) DO NOTHING RETURNING transaction_id
          `, [row.transactionId,batch.id,row.date,row.variant,row.source,row.medium,row.campaign,row.registrations,row.checkouts,row.purchases,row.refunds,row.grossRevenue,row.refundRevenue,row.currency,row.grossRevenueEur,row.refundRevenueEur])
          if (!result.rowCount) continue
          inserted += 1
          await client.query(`
            INSERT INTO sales_daily(metric_date,source,medium,campaign,device,variant,registrations,checkouts,purchases,refunds,gross_revenue_original,refund_revenue_original,original_currency,gross_revenue_eur,refund_revenue_eur)
            VALUES($1,$2,$3,$4,'unknown',$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
            ON CONFLICT(metric_date,source,medium,campaign,device,variant) DO UPDATE SET
              registrations=sales_daily.registrations+EXCLUDED.registrations,
              checkouts=sales_daily.checkouts+EXCLUDED.checkouts,purchases=sales_daily.purchases+EXCLUDED.purchases,
              refunds=sales_daily.refunds+EXCLUDED.refunds,gross_revenue_original=sales_daily.gross_revenue_original+EXCLUDED.gross_revenue_original,
              refund_revenue_original=sales_daily.refund_revenue_original+EXCLUDED.refund_revenue_original,
              gross_revenue_eur=sales_daily.gross_revenue_eur+EXCLUDED.gross_revenue_eur,
              refund_revenue_eur=sales_daily.refund_revenue_eur+EXCLUDED.refund_revenue_eur,updated_at=now()
          `, [row.date,row.source,row.medium,row.campaign,row.variant,row.registrations,row.checkouts,row.purchases,row.refunds,row.grossRevenue,row.refundRevenue,row.currency,row.grossRevenueEur,row.refundRevenueEur])
        }
        return { ...batch, inserted }
      })
    },
    async getAlertRules() {
      const result = await pool.query('SELECT * FROM alert_rules WHERE id=1')
      const row = result.rows[0]
      return { staleHours:num(row.stale_hours),clicksWithoutOutbound:num(row.clicks_without_outbound),budgetMultiplier:num(row.budget_multiplier),dailyBudget:num(row.daily_budget) }
    },
    async updateAlertRules(patch) {
      const current = await this.getAlertRules()
      const next = { ...current, ...patch }
      await pool.query('UPDATE alert_rules SET stale_hours=$1,clicks_without_outbound=$2,budget_multiplier=$3,daily_budget=$4,updated_at=now() WHERE id=1', [next.staleHours,next.clicksWithoutOutbound,next.budgetMultiplier,next.dailyBudget])
      return next
    },
  }
}
