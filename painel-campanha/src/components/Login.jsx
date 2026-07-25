import { useState } from 'react'
import Icon from './Icon.jsx'

export default function Login({ onLogin, onVerify, onForgot, onReset, onStep, step, busy, error, message }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (step === '2fa') onVerify(code)
    else if (step === 'forgot') onForgot(email)
    else if (step === 'reset') onReset(newPassword)
    else onLogin({ email, password })
  }

  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <div className="brand-mark"><span>DTD</span></div>
        <p className="eyebrow">DayTradeDeal Intelligence</p>
        <h1>Decisões de mídia com visão completa do funil.</h1>
        <p>Acompanhe investimento, comportamento e vendas em um único painel privado.</p>
        <div className="auth-signal"><Icon name="health" /><span>Dados consolidados diariamente em EUR</span></div>
      </section>
      <section className="auth-card">
        <div>
          <p className="eyebrow">Acesso restrito</p>
          <h2>{step === '2fa' ? 'Confirme sua identidade' : step === 'forgot' ? 'Recupere seu acesso' : step === 'reset' ? 'Crie uma nova senha' : 'Entre no painel'}</h2>
          <p className="muted">{step === '2fa' ? 'Digite o código de 6 dígitos do seu autenticador.' : step === 'forgot' ? 'Enviaremos um link válido por 30 minutos.' : step === 'reset' ? 'Use pelo menos 12 caracteres.' : 'Use o e-mail autorizado pela operação.'}</p>
        </div>
        <form onSubmit={submit}>
          {step === '2fa' ? (
            <label>Código de segurança
              <input autoFocus inputMode="numeric" pattern="[0-9]{6}" maxLength="6" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} placeholder="000000" />
            </label>
          ) : step === 'forgot' ? (
            <label>E-mail<input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@empresa.com" /></label>
          ) : step === 'reset' ? (
            <label>Nova senha<input autoComplete="new-password" type="password" minLength="12" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="Mínimo de 12 caracteres" /></label>
          ) : (
            <>
              <label>E-mail<input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@empresa.com" /></label>
              <label>Senha<input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" /></label>
            </>
          )}
          {message && <p className="form-success" role="status">{message}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary full" disabled={busy}>{busy ? 'Verificando…' : step === '2fa' ? 'Validar código' : step === 'forgot' ? 'Enviar link de recuperação' : step === 'reset' ? 'Salvar nova senha' : 'Entrar com segurança'}</button>
        </form>
        <button className="auth-help" onClick={() => onStep(step === 'login' ? 'forgot' : 'login')}>{step === 'login' ? 'Esqueci minha senha' : 'Voltar para o login'}</button>
      </section>
    </main>
  )
}
