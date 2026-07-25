import { useRef, useState } from 'react'
import Icon from './Icon.jsx'

export default function AdminPanel({ onSync, onImport, onSaveRules, onCreateUser, busy, message }) {
  const input = useRef()
  const [budget, setBudget] = useState('60')
  const [email, setEmail] = useState('')
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [role, setRole] = useState('viewer')
  return (
    <div className="admin-page">
      <div className="page-intro"><p className="section-kicker">Operação</p><h1>Administração do painel</h1><p>Gerencie a entrada de dados e os limites usados pelos alertas automáticos.</p></div>
      {message && <div className="notice"><Icon name="check"/>{message}</div>}
      <div className="admin-grid">
        <section className="panel action-panel"><div className="action-icon"><Icon name="refresh"/></div><div><h2>Sincronizar fontes</h2><p>Busca novamente Google Ads, GA4 e vendas sem duplicar dias já processados.</p></div><button className="button primary" disabled={busy} onClick={onSync}>Sincronizar agora</button></section>
        <section className="panel action-panel"><div className="action-icon"><Icon name="upload"/></div><div><h2>Importar vendas por CSV</h2><p>Contingência validada e transacional enquanto a API oficial não estiver disponível.</p></div><input ref={input} hidden type="file" accept=".csv,text/csv" onChange={(event) => event.target.files[0] && onImport(event.target.files[0])}/><button className="button secondary" disabled={busy} onClick={() => input.current.click()}>Escolher arquivo</button></section>
        <section className="panel rules-panel"><header><div><p className="section-kicker">Alertas</p><h2>Limites operacionais</h2></div></header><label>Orçamento diário em EUR<input type="number" min="1" value={budget} onChange={(event) => setBudget(event.target.value)}/></label><p className="muted">Um alerta crítico será enviado ao ultrapassar 120% deste valor.</p><button className="button secondary" disabled={busy} onClick={() => onSaveRules({ dailyBudget: Number(budget) })}>Salvar limite</button></section>
        <section className="panel rules-panel"><header><div><p className="section-kicker">Acessos</p><h2>Novo usuário</h2></div></header><label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)}/></label><label>Senha temporária<input type="password" minLength="12" value={temporaryPassword} onChange={(event) => setTemporaryPassword(event.target.value)}/></label><label>Papel<select value={role} onChange={(event) => setRole(event.target.value)}><option value="viewer">Viewer</option><option value="admin">Admin com 2FA</option></select></label><button className="button secondary" disabled={busy || !email || temporaryPassword.length < 12} onClick={() => onCreateUser({ email, temporaryPassword, role })}>Criar usuário</button></section>
        <section className="panel governance-panel"><header><div><p className="section-kicker">Governança</p><h2>Privacidade por desenho</h2></div></header><ul><li>Somente dados agregados</li><li>Sessões em cookie HttpOnly</li><li>2FA obrigatório para administradores</li><li>Registros de sincronização sanitizados</li></ul></section>
      </div>
    </div>
  )
}
