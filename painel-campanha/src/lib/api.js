export function buildDashboardQuery(filters = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value && value !== 'all') params.set(key, value)
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function createApiClient({
  fetcher = globalThis.fetch?.bind(globalThis),
  ttlMs = 30_000,
  clock = Date.now,
} = {}) {
  const cache = new Map()

  async function request(url, options = {}) {
    const response = await fetcher(url, {
      credentials: 'include',
      ...options,
      headers: {
        ...(options.body && typeof options.body === 'string' ? { 'content-type': 'application/json' } : {}),
        ...options.headers,
      },
    })
    if (response.status === 204) return null
    const data = await response.json()
    if (!response.ok) {
      const error = new Error(data.message || data.error || 'Falha na solicitação')
      error.status = response.status
      error.code = data.error
      throw error
    }
    return data
  }

  return {
    async get(url) {
      const cached = cache.get(url)
      if (cached && cached.expiresAt > clock()) return cached.value
      const value = await request(url)
      cache.set(url, { value, expiresAt: clock() + ttlMs })
      return value
    },
    post(url, body, options = {}) {
      return request(url, {
        method: 'POST',
        body: options.raw ? body : JSON.stringify(body),
        headers: options.headers,
      })
    },
    patch(url, body) {
      return request(url, { method: 'PATCH', body: JSON.stringify(body) })
    },
    invalidate(prefix = '') {
      for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key)
    },
  }
}

export const api = createApiClient()
