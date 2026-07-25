import { createHash, randomBytes, randomUUID } from 'node:crypto'
import express from 'express'
import helmet from 'helmet'

import { generateTotpSecret, hashPassword, verifyPassword, verifyTotp } from './domain/auth.mjs'
import { parseSalesCsv } from './domain/sales-import.mjs'

const token = () => randomBytes(32).toString('base64url')
const digest = (value) => createHash('sha256').update(value).digest('hex')
const addHours = (time, hours) => time + hours * 60 * 60 * 1000

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map((part) => {
    const [name, ...rest] = part.trim().split('=')
    return [name, decodeURIComponent(rest.join('='))]
  }).filter(([name]) => name))
}

function filtersFrom(query) {
  return {
    from: query.from || '',
    to: query.to || '',
    variant: query.variant || 'all',
    campaign: query.campaign || '',
    adGroup: query.adGroup || '',
    device: query.device || 'all',
    source: query.source || 'all',
  }
}

function nowFrom(request, config) {
  if (config.nodeEnv === 'test' && request.headers['x-test-now']) return Number(request.headers['x-test-now'])
  return Date.now()
}

export function createApp({ repository, config, mailer = null, syncService = null }) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 'loopback')
  app.use(helmet({ contentSecurityPolicy: false }))
  app.use(express.json({ limit: '1mb' }))
  app.use(express.text({ type: ['text/csv', 'application/csv'], limit: '2mb' }))

  const secureCookie = config.nodeEnv === 'production' ? '; Secure' : ''
  const loginBuckets = new Map()
  const setCookie = (response, name, value, maxAgeSeconds) => {
    response.setHeader('set-cookie', `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secureCookie}`)
  }
  const clearCookie = (response, name) => setCookie(response, name, '', 0)

  async function createSession(response, user, now) {
    const raw = token()
    await repository.saveSession(digest(raw), {
      userId: user.id,
      role: user.role,
      expiresAt: addHours(now, config.sessionTtlHours),
    })
    setCookie(response, config.sessionCookie, raw, config.sessionTtlHours * 3600)
  }

  async function auth(request, response, next) {
    const raw = parseCookies(request.headers.cookie)[config.sessionCookie]
    if (!raw) return response.status(401).json({ error: 'authentication_required' })
    const session = await repository.getSession(digest(raw), nowFrom(request, config))
    if (!session) return response.status(401).json({ error: 'session_expired' })
    const user = await repository.findUserById(session.userId)
    if (!user || user.status !== 'active') return response.status(401).json({ error: 'account_inactive' })
    request.user = { id: user.id, email: user.email, role: user.role }
    request.sessionHash = digest(raw)
    next()
  }

  const admin = (request, response, next) => {
    if (request.user.role !== 'admin') return response.status(403).json({ error: 'admin_required' })
    next()
  }

  app.get('/api/health', (_request, response) => response.json({ status: 'ok', service: 'daytradedeal-campaign-dashboard' }))

  app.post('/api/auth/login', async (request, response) => {
    const now = nowFrom(request, config)
    const rateKey = request.ip || request.socket.remoteAddress || 'unknown'
    const rateWindowMs = Number(config.loginRateWindowMinutes || 15) * 60 * 1000
    const rateLimit = Number(config.loginRateLimit || 20)
    const bucket = loginBuckets.get(rateKey)
    if (bucket && bucket.expiresAt > now && bucket.count >= rateLimit) {
      response.setHeader('retry-after', Math.ceil((bucket.expiresAt - now) / 1000))
      return response.status(429).json({ error: 'rate_limit_exceeded' })
    }
    if (!bucket || bucket.expiresAt <= now) loginBuckets.set(rateKey, { count: 1, expiresAt: now + rateWindowMs })
    else bucket.count += 1
    const email = String(request.body?.email || '').trim().toLowerCase()
    const user = await repository.findUserByEmail(email)
    if (!user) return response.status(401).json({ error: 'invalid_credentials' })
    if (user.lockedUntil && user.lockedUntil > now) return response.status(429).json({ error: 'account_temporarily_locked' })

    const valid = await verifyPassword(String(request.body?.password || ''), user.passwordHash)
    if (!valid) {
      await repository.recordLoginFailure(user.id, {
        maxAttempts: config.loginMaxAttempts,
        lockedUntil: now + config.loginLockMinutes * 60 * 1000,
      })
      return response.status(401).json({ error: 'invalid_credentials' })
    }
    await repository.clearLoginFailures(user.id)

    if (user.role === 'admin') {
      if (!user.totpSecret) return response.status(409).json({ error: 'two_factor_setup_required' })
      const rawChallenge = token()
      await repository.saveChallenge(digest(rawChallenge), { userId: user.id, expiresAt: now + 5 * 60 * 1000 })
      setCookie(response, 'dtd_2fa_challenge', rawChallenge, 300)
      return response.status(202).json({ requiresTwoFactor: true })
    }

    await createSession(response, user, now)
    return response.json({ user: { email: user.email, role: user.role } })
  })

  app.post('/api/auth/2fa/verify', async (request, response) => {
    const now = nowFrom(request, config)
    const raw = parseCookies(request.headers.cookie).dtd_2fa_challenge
    if (!raw) return response.status(401).json({ error: 'two_factor_challenge_required' })
    const challenge = await repository.consumeChallenge(digest(raw), now)
    if (!challenge) return response.status(401).json({ error: 'two_factor_challenge_expired' })
    const user = await repository.findUserById(challenge.userId)
    if (!user || !verifyTotp(user.totpSecret, request.body?.code, now)) {
      return response.status(401).json({ error: 'invalid_two_factor_code' })
    }
    clearCookie(response, 'dtd_2fa_challenge')
    await createSession(response, user, now)
    return response.json({ user: { email: user.email, role: user.role } })
  })

  app.post('/api/auth/logout', auth, async (request, response) => {
    await repository.deleteSession(request.sessionHash)
    clearCookie(response, config.sessionCookie)
    response.status(204).end()
  })

  app.get('/api/auth/me', auth, (request, response) => response.json({ user: request.user }))

  app.post('/api/auth/forgot-password', async (request, response) => {
    const user = await repository.findUserByEmail(request.body?.email)
    if (user) {
      const raw = token()
      await repository.savePasswordReset(digest(raw), { userId: user.id, expiresAt: Date.now() + 30 * 60 * 1000 })
      await mailer?.sendPasswordReset({ to: user.email, token: raw })
    }
    response.status(202).json({ accepted: true })
  })

  app.post('/api/auth/reset-password', async (request, response) => {
    if (String(request.body?.password || '').length < 12) return response.status(400).json({ error: 'password_too_short' })
    const reset = await repository.consumePasswordReset(digest(String(request.body?.token || '')), Date.now())
    if (!reset) return response.status(400).json({ error: 'invalid_or_expired_reset_token' })
    await repository.updatePassword(reset.userId, await hashPassword(String(request.body?.password || '')))
    response.status(204).end()
  })

  app.get('/api/dashboard/overview', auth, async (request, response) => {
    const filters = filtersFrom(request.query)
    response.json({ filters, metrics: await repository.getOverview(filters) })
  })
  app.get('/api/dashboard/timeseries', auth, async (request, response) => {
    const filters = filtersFrom(request.query)
    response.json({ filters, points: await repository.getTimeseries(filters) })
  })
  app.get('/api/dashboard/funnel', auth, async (request, response) => {
    const filters = filtersFrom(request.query)
    response.json({ filters, stages: await repository.getFunnel(filters) })
  })
  app.get('/api/dashboard/breakdown', auth, async (request, response) => {
    const filters = filtersFrom(request.query)
    const rows = request.query.dimension === 'searchTerm' && repository.getSearchTerms
      ? await repository.getSearchTerms(filters)
      : await repository.getBreakdown(filters)
    response.json({ filters, dimension: request.query.dimension || 'campaign', rows })
  })
  app.get('/api/dashboard/data-health', auth, async (_request, response) => {
    response.json({ sources: await repository.getDataHealth() })
  })

  app.post('/api/admin/sync', auth, admin, async (request, response) => {
    const run = syncService
      ? await syncService.run({ requestedBy: request.user.id })
      : await repository.createSyncRun({ requestedBy: request.user.id, mode: 'manual', note: 'Conectores ainda não configurados' })
    response.status(202).json({ run })
  })

  app.post('/api/admin/imports/sales', auth, admin, async (request, response) => {
    try {
      const rates = request.query.usdRate ? { EUR: 1, USD: Number(request.query.usdRate) } : { EUR: 1 }
      const parsed = parseSalesCsv(request.body, rates)
      const batch = await repository.saveImport({
        id: randomUUID(),
        importedBy: request.user.id,
        importedAt: new Date().toISOString(),
        rowCount: parsed.rows.length,
        duplicates: parsed.duplicates,
        rows: parsed.rows,
      })
      response.status(201).json({ batch })
    } catch (error) {
      response.status(400).json({ error: 'invalid_sales_csv', message: error.message })
    }
  })

  app.post('/api/admin/users', auth, admin, async (request, response) => {
    const email = String(request.body?.email || '').trim().toLowerCase()
    const role = request.body?.role === 'admin' ? 'admin' : 'viewer'
    if (!email.includes('@')) return response.status(400).json({ error: 'invalid_email' })
    if (String(request.body?.temporaryPassword || '').length < 12) return response.status(400).json({ error: 'password_too_short' })
    const totpSecret = role === 'admin' ? generateTotpSecret() : null
    const user = await repository.createUser({
      id: randomUUID(),
      email,
      role,
      status: 'active',
      passwordHash: await hashPassword(String(request.body?.temporaryPassword || '')),
      totpSecret,
    })
    response.status(201).json({
      user: { id: user.id, email: user.email, role: user.role },
      ...(totpSecret ? {
        twoFactorSetup: {
          secret: totpSecret,
          uri: `otpauth://totp/${encodeURIComponent(`DayTradeDeal:${email}`)}?secret=${totpSecret}&issuer=DayTradeDeal`,
        },
      } : {}),
    })
  })

  app.patch('/api/admin/alert-rules', auth, admin, async (request, response) => {
    const allowed = ['staleHours', 'clicksWithoutOutbound', 'budgetMultiplier', 'dailyBudget']
    const patch = Object.fromEntries(allowed.filter((key) => Number.isFinite(Number(request.body?.[key]))).map((key) => [key, Number(request.body[key])]))
    response.json({ rules: await repository.updateAlertRules(patch) })
  })

  app.use((error, _request, response, _next) => {
    console.error('[dashboard-api]', error.message)
    response.status(500).json({ error: 'internal_error' })
  })

  return app
}
