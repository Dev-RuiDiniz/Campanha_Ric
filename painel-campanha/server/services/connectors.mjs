const variantFrom = (value = '') => {
  const text = String(value).toLowerCase()
  if (text.includes('educatie') || text.includes('educacao') || text.includes('educação') || text.includes('marktwijs')) return 'educatie'
  if (text.includes('liberdade')) return 'liberdade'
  if (text.includes('bonus') || text.includes('bônus')) return 'bonus'
  return 'profissional'
}

async function googleJson(url, accessToken, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      authorization: `Bearer ${accessToken}`,
      'content-type': 'application/json',
      ...options.headers,
    },
  })
  if (!response.ok) throw new Error(`Google API respondeu ${response.status}`)
  return response.json()
}

export function createGoogleAdsConnector(config) {
  const configured = Boolean(config.oauthConfigured && config.getAccessToken && config.developerToken && config.customerId)
  return {
    configured,
    async fetchDaily(date) {
      const mediaQuery = `
        SELECT campaign.id, campaign.name, ad_group.id, ad_group.name,
          segments.date, segments.device, metrics.impressions, metrics.clicks,
          metrics.cost_micros
        FROM ad_group
        WHERE segments.date = '${date}'
          AND campaign.status != 'REMOVED'
          AND ad_group.status != 'REMOVED'
      `
      const termsQuery = `
        SELECT campaign.id, campaign.name, ad_group.id, ad_group.name,
          search_term_view.search_term, segments.date, segments.device,
          metrics.impressions, metrics.clicks, metrics.cost_micros
        FROM search_term_view
        WHERE segments.date = '${date}'
          AND campaign.status != 'REMOVED'
          AND ad_group.status != 'REMOVED'
      `
      const accessToken = await config.getAccessToken()
      const fetchReport = (query) => googleJson(
        `https://googleads.googleapis.com/v25/customers/${config.customerId}/googleAds:searchStream`,
        accessToken,
        {
          method: 'POST',
          headers: {
            'developer-token': config.developerToken,
            ...(config.loginCustomerId ? { 'login-customer-id': config.loginCustomerId } : {}),
          },
          body: JSON.stringify({ query }),
        },
      )
      const [mediaBody, termsBody] = await Promise.all([fetchReport(mediaQuery), fetchReport(termsQuery)])
      const mapBase = (item) => ({
        date: item.segments.date,
        campaignId: String(item.campaign.id),
        campaign: item.campaign.name,
        adGroupId: String(item.adGroup.id),
        adGroup: item.adGroup.name,
        variant: variantFrom(`${item.campaign.name} ${item.adGroup.name}`),
        device: String(item.segments.device || 'UNSPECIFIED').toLowerCase(),
        source: 'google',
        impressions: Number(item.metrics.impressions || 0),
        clicks: Number(item.metrics.clicks || 0),
        costOriginal: Number(item.metrics.costMicros || 0) / 1_000_000,
        originalCurrency: 'EUR',
        costEur: Number(item.metrics.costMicros || 0) / 1_000_000,
      })
      return {
        media: mediaBody.flatMap((batch) => batch.results || []).map(mapBase),
        searchTerms: termsBody.flatMap((batch) => batch.results || []).map((item) => ({
          ...mapBase(item),
          searchTerm: item.searchTermView.searchTerm,
        })),
      }
    },
  }
}

function gaValue(row, index) {
  return row.dimensionValues?.[index]?.value || ''
}
function gaMetric(row, index) {
  return Number(row.metricValues?.[index]?.value || 0)
}

export function createGa4Connector(config) {
  const configured = Boolean(config.oauthConfigured && config.getAccessToken && config.propertyId)
  const endpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${config.propertyId}:runReport`
  return {
    configured,
    async fetchDaily(date) {
      const dimensions = [
        { name: 'date' },
        { name: 'sessionSource' },
        { name: 'sessionMedium' },
        { name: 'sessionCampaignName' },
        { name: 'deviceCategory' },
        { name: 'landingPagePlusQueryString' },
      ]
      const traffic = await googleJson(endpoint, await config.getAccessToken(), {
        method: 'POST',
        body: JSON.stringify({
          dateRanges: [{ startDate: date, endDate: date }],
          dimensions,
          metrics: [{ name: 'sessions' }, { name: 'engagedSessions' }],
          limit: 10000,
        }),
      })
      const events = await googleJson(endpoint, await config.getAccessToken(), {
        method: 'POST',
        body: JSON.stringify({
          dateRanges: [{ startDate: date, endDate: date }],
          dimensions: [...dimensions, { name: 'eventName' }],
          metrics: [{ name: 'eventCount' }],
          dimensionFilter: {
            filter: {
              fieldName: 'eventName',
              inListFilter: { values: ['outbound_register', 'sign_up_start'] },
            },
          },
          limit: 10000,
        }),
      })
      const merged = new Map()
      const keyFor = (row) => [0, 1, 2, 3, 4, 5].map((index) => gaValue(row, index)).join('|')
      for (const row of traffic.rows || []) {
        merged.set(keyFor(row), {
          date: `${gaValue(row, 0).slice(0, 4)}-${gaValue(row, 0).slice(4, 6)}-${gaValue(row, 0).slice(6, 8)}`,
          source: gaValue(row, 1) || '(direct)',
          medium: gaValue(row, 2) || '(none)',
          campaign: gaValue(row, 3) || '(not set)',
          device: gaValue(row, 4) || 'unknown',
          landingPath: gaValue(row, 5) || '/',
          variant: variantFrom(gaValue(row, 5)),
          sessions: gaMetric(row, 0),
          engagedSessions: gaMetric(row, 1),
          outboundRegisters: 0,
          signUpStarts: 0,
        })
      }
      for (const row of events.rows || []) {
        const key = keyFor(row)
        const current = merged.get(key) || {
          date,
          source: gaValue(row, 1) || '(direct)',
          medium: gaValue(row, 2) || '(none)',
          campaign: gaValue(row, 3) || '(not set)',
          device: gaValue(row, 4) || 'unknown',
          landingPath: gaValue(row, 5) || '/',
          variant: variantFrom(gaValue(row, 5)),
          sessions: 0,
          engagedSessions: 0,
          outboundRegisters: 0,
          signUpStarts: 0,
        }
        const eventName = gaValue(row, 6)
        if (eventName === 'outbound_register') current.outboundRegisters += gaMetric(row, 0)
        if (eventName === 'sign_up_start') current.signUpStarts += gaMetric(row, 0)
        merged.set(key, current)
      }
      return [...merged.values()]
    },
  }
}

export function createSalesConnector(config) {
  const configured = Boolean(config.url && config.token)
  return {
    configured,
    async fetchDaily(date) {
      const url = new URL(config.url)
      url.searchParams.set('date', date)
      url.searchParams.set('aggregate', 'date,variant,source,medium,campaign,device')
      const response = await fetch(url, {
        headers: { authorization: `Bearer ${config.token}`, accept: 'application/json' },
      })
      if (!response.ok) throw new Error(`Sales API respondeu ${response.status}`)
      const body = await response.json()
      return body.rows || []
    },
  }
}
