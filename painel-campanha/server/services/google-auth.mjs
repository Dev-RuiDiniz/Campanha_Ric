export function createGoogleTokenProvider(config, {
  fetcher = globalThis.fetch,
  clock = Date.now,
} = {}) {
  let cached = null
  const canRefresh = Boolean(config.clientId && config.clientSecret && config.refreshToken)

  return async function getAccessToken() {
    if (cached && cached.expiresAt > clock() + 60_000) return cached.value
    if (!canRefresh) {
      if (!config.accessToken) throw new Error('Credenciais OAuth do Google não configuradas')
      return config.accessToken
    }
    const body = new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: config.refreshToken,
      grant_type: 'refresh_token',
    })
    const response = await fetcher('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })
    if (!response.ok) throw new Error(`Renovação OAuth do Google respondeu ${response.status}`)
    const token = await response.json()
    if (!token.access_token) throw new Error('Renovação OAuth do Google não retornou access_token')
    cached = {
      value: token.access_token,
      expiresAt: clock() + Number(token.expires_in || 3600) * 1000,
    }
    return cached.value
  }
}
