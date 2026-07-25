import { useEffect, useState } from 'react'
import { api, buildDashboardQuery } from './lib/api.js'
import Login from './components/Login.jsx'
import Dashboard from './components/Dashboard.jsx'
import AdminPanel from './components/AdminPanel.jsx'
import Icon from './components/Icon.jsx'

const today = new Date().toISOString().slice(0, 10)
const prior = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)
const initialFilters = { from: prior, to: today, variant: 'all', device: 'all', source: 'all' }
const errorMessages = {
  invalid_credentials: 'E-mail ou senha inválidos.',
  account_temporarily_locked: 'Conta bloqueada temporariamente após tentativas inválidas.',
  invalid_two_factor_code: 'Código inválido ou expirado. Entre novamente.',
  session_expired: 'Sua sessão expirou. Entre novamente.',
}

export default function App() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authStep, setAuthStep] = useState(globalThis.location?.pathname === '/reset-password' ? 'reset' : 'login')
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [page, setPage] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [filters, setFilters] = useState(initialFilters)
  const [data, setData] = useState({ metrics: {}, points: [], stages: [], rows: [], terms: [], sources: [] })
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    api.get('/api/auth/me').then(({ user: value }) => setUser(value)).catch(() => {}).finally(() => setAuthReady(true))
  }, [])

  useEffect(() => {
    if (!user || page !== 'dashboard') return
    let active = true
    setLoading(true)
    const query = buildDashboardQuery(filters)
    const termQuery = `${query}${query ? '&' : '?'}dimension=searchTerm`
    Promise.all([
      api.get(`/api/dashboard/overview${query}`),
      api.get(`/api/dashboard/timeseries${query}`),
      api.get(`/api/dashboard/funnel${query}`),
      api.get(`/api/dashboard/breakdown${query}`),
      api.get(`/api/dashboard/breakdown${termQuery}`),
      api.get('/api/dashboard/data-health'),
    ]).then(([overview, timeseries, funnel, breakdown, terms, health]) => {
      if (active) setData({ metrics: overview.metrics, points: timeseries.points, stages: funnel.stages, rows: breakdown.rows, terms: terms.rows, sources: health.sources })
    }).catch((error) => {
      if (error.status === 401) setUser(null)
      else setNotice(error.message)
    }).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [user, filters, page])

  const login = async (credentials) => {
    setBusy(true); setAuthError('')
    try {
      const result = await api.post('/api/auth/login', credentials)
      if (result.requiresTwoFactor) setAuthStep('2fa')
      else setUser(result.user)
    } catch (error) {
      setAuthError(errorMessages[error.code] || error.message)
    } finally { setBusy(false) }
  }

  const verify = async (code) => {
    setBusy(true); setAuthError('')
    try {
      const result = await api.post('/api/auth/2fa/verify', { code })
      setUser(result.user)
    } catch (error) {
      setAuthStep('login')
      setAuthError(errorMessages[error.code] || error.message)
    } finally { setBusy(false) }
  }

  const forgot = async (email) => {
    setBusy(true); setAuthError(''); setAuthMessage('')
    try {
      await api.post('/api/auth/forgot-password', { email })
      setAuthMessage('Se o e-mail estiver autorizado, o link será enviado.')
    } catch (error) { setAuthError(error.message) } finally { setBusy(false) }
  }

  const resetPassword = async (password) => {
    setBusy(true); setAuthError(''); setAuthMessage('')
    try {
      const token = new URLSearchParams(globalThis.location?.search || '').get('token')
      await api.post('/api/auth/reset-password', { token, password })
      globalThis.history?.replaceState({}, '', '/')
      setAuthStep('login')
      setAuthMessage('Senha redefinida. Faça login para continuar.')
    } catch (error) { setAuthError(error.message) } finally { setBusy(false) }
  }

  const logout = async () => {
    try { await api.post('/api/auth/logout', {}) } finally {
      api.invalidate()
      setUser(null)
      setAuthStep('login')
      setPage('dashboard')
    }
  }

  const refresh = () => {
    api.invalidate('/api/dashboard')
    setFilters({ ...filters })
  }

  const sync = async () => {
    setBusy(true); setNotice('')
    try {
      await api.post('/api/admin/sync', {})
      setNotice('Sincronização iniciada. O último dado válido permanece disponível durante o processamento.')
      refresh()
    } catch (error) { setNotice(error.message) } finally { setBusy(false) }
  }

  const importCsv = async (file) => {
    setBusy(true); setNotice('')
    try {
      const csv = await file.text()
      const result = await api.post('/api/admin/imports/sales', csv, { raw: true, headers: { 'content-type': 'text/csv' } })
      setNotice(`${result.batch.rowCount} linhas importadas; ${result.batch.duplicates} duplicatas ignoradas.`)
      refresh()
    } catch (error) { setNotice(error.message) } finally { setBusy(false) }
  }

  const saveRules = async (rules) => {
    setBusy(true); setNotice('')
    try {
      await api.patch('/api/admin/alert-rules', rules)
      setNotice('Limites de alerta atualizados.')
    } catch (error) { setNotice(error.message) } finally { setBusy(false) }
  }

  const createUser = async (values) => {
    setBusy(true); setNotice('')
    try {
      const result = await api.post('/api/admin/users', values)
      setNotice(result.twoFactorSetup
        ? `Administrador criado. Cadastre este segredo no autenticador antes de sair desta tela: ${result.twoFactorSetup.secret}`
        : 'Usuário viewer criado com sucesso.')
    } catch (error) { setNotice(error.message) } finally { setBusy(false) }
  }

  if (!authReady) return <div className="boot-screen"><div className="brand-mark"><span>DTD</span></div><p>Preparando inteligência da campanha…</p></div>
  if (!user) return <Login onLogin={login} onVerify={verify} onForgot={forgot} onReset={resetPassword} onStep={(step) => { setAuthStep(step); setAuthError(''); setAuthMessage('') }} step={authStep} busy={busy} error={authError} message={authMessage}/>

  const navigate = (target) => { setPage(target); setMenuOpen(false); setNotice('') }

  return (
    <div className="app-shell">
      <aside className={menuOpen ? 'open' : ''}>
        <div className="sidebar-head"><div className="brand-mark compact"><span>DTD</span></div><button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><Icon name="close"/></button></div>
        <div className="campaign-name"><p>Painel de campanha</p><b>DayTradeDeal</b><span><i/> Operação ativa</span></div>
        <nav>
          <button className={page === 'dashboard' ? 'active' : ''} onClick={() => navigate('dashboard')}><Icon name="dashboard"/>Visão geral</button>
          <button onClick={() => navigate('dashboard')}><Icon name="funnel"/>Funil</button>
          <button onClick={() => navigate('dashboard')}><Icon name="chart"/>Campanhas</button>
          {user.role === 'admin' && <button className={page === 'admin' ? 'active' : ''} onClick={() => navigate('admin')}><Icon name="admin"/>Administração</button>}
        </nav>
        <div className="sidebar-foot"><div className="avatar">{user.email.slice(0, 2).toUpperCase()}</div><div><b>{user.role === 'admin' ? 'Administrador' : 'Cliente'}</b><small>{user.email}</small></div><button className="icon-button" onClick={logout} title="Sair"><Icon name="logout"/></button></div>
      </aside>
      {menuOpen && <button className="sidebar-scrim" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"/>}
      <main className="main-content">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Icon name="menu"/></button>
          <div><p className="eyebrow">{page === 'admin' ? 'Configuração privada' : 'Performance consolidada'}</p><h1>{page === 'admin' ? 'Administração' : 'Visão geral'}</h1></div>
          <div className="topbar-actions"><span className="sync-state"><i/> Últimos dados válidos disponíveis</span><button className="button secondary" onClick={refresh} disabled={loading}><Icon name="refresh" size={17}/>Atualizar</button></div>
        </header>
        <div className="content">
          {notice && page === 'dashboard' && <div className="notice warning"><Icon name="alert"/>{notice}</div>}
          {page === 'admin' ? <AdminPanel onSync={sync} onImport={importCsv} onSaveRules={saveRules} onCreateUser={createUser} busy={busy} message={notice}/> : <Dashboard data={data} filters={filters} setFilters={setFilters} loading={loading}/>}
        </div>
      </main>
    </div>
  )
}
