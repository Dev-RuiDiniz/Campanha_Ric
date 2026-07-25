export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development'
  const config = {
    nodeEnv,
    port: Number(env.PORT || 8787),
    databaseUrl: env.DATABASE_URL || '',
    sessionCookie: env.SESSION_COOKIE || 'dtd_session',
    sessionTtlHours: Number(env.SESSION_TTL_HOURS || 8),
    loginMaxAttempts: Number(env.LOGIN_MAX_ATTEMPTS || 5),
    loginLockMinutes: Number(env.LOGIN_LOCK_MINUTES || 15),
    loginRateLimit: Number(env.LOGIN_RATE_LIMIT || 20),
    loginRateWindowMinutes: Number(env.LOGIN_RATE_WINDOW_MINUTES || 15),
    adminEmail: env.ADMIN_EMAIL || 'admin@daytradedeal.local',
    adminPassword: env.ADMIN_PASSWORD || 'DayTradeDeal demo 2026',
    adminTotpSecret: env.ADMIN_TOTP_SECRET || 'A4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYH',
    viewerEmail: env.VIEWER_EMAIL || 'cliente@daytradedeal.local',
    viewerPassword: env.VIEWER_PASSWORD || 'DayTradeDeal viewer 2026',
    alertEmail: env.ALERT_EMAIL || '',
    publicUrl: env.PUBLIC_URL || 'http://localhost:8787',
    googleAds: {
      developerToken: env.GOOGLE_ADS_DEVELOPER_TOKEN || '',
      customerId: String(env.GOOGLE_ADS_CUSTOMER_ID || '').replaceAll('-', ''),
      loginCustomerId: String(env.GOOGLE_ADS_LOGIN_CUSTOMER_ID || '').replaceAll('-', ''),
    },
    ga4: {
      propertyId: env.GA4_PROPERTY_ID || '',
    },
    googleOAuth: {
      accessToken: env.GOOGLE_ACCESS_TOKEN || '',
      clientId: env.GOOGLE_CLIENT_ID || '',
      clientSecret: env.GOOGLE_CLIENT_SECRET || '',
      refreshToken: env.GOOGLE_REFRESH_TOKEN || '',
    },
    sales: {
      url: env.SALES_API_URL || '',
      token: env.SALES_API_TOKEN || '',
    },
    smtp: {
      host: env.SMTP_HOST || '',
      port: Number(env.SMTP_PORT || 465),
      user: env.SMTP_USER || '',
      password: env.SMTP_PASSWORD || '',
      from: env.SMTP_FROM || '',
      publicUrl: env.PUBLIC_URL || 'http://localhost:8787',
    },
  }
  if (nodeEnv === 'production') {
    const required = [
      ['DATABASE_URL', config.databaseUrl],
      ['ADMIN_EMAIL', env.ADMIN_EMAIL],
      ['ADMIN_PASSWORD', env.ADMIN_PASSWORD],
      ['ADMIN_TOTP_SECRET', env.ADMIN_TOTP_SECRET],
      ['PUBLIC_URL', env.PUBLIC_URL],
    ]
    const missing = required.filter(([, value]) => !value).map(([name]) => name)
    if (missing.length) throw new Error(`Variáveis obrigatórias ausentes: ${missing.join(', ')}`)
  }
  return config
}
