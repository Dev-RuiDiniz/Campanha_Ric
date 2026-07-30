import { useMemo, useState } from 'react'
import Icon from './Icon.jsx'
import { formatMetric, shortDate, relativeSync } from '../lib/format.js'
import { breakdownCsv, downloadCsv } from '../lib/export.js'

const kpis = [
  ['investment', 'Investimento', 'currency'],
  ['clicks', 'Cliques', 'number'],
  ['ctr', 'CTR', 'percentage'],
  ['purchases', 'Compras', 'number'],
  ['cac', 'CAC', 'currency'],
  ['roas', 'ROAS', 'ratio'],
]

function Filters({ value, onChange, rows }) {
  const field = (name, label, options) => (
    <label className="filter-field"><span>{label}</span>
      <select value={value[name]} onChange={(event) => onChange({ ...value, [name]: event.target.value })}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  )
  return (
    <div className="filters" aria-label="Filtros do relatório">
      <label className="filter-field period"><span>Período</span><div><Icon name="calendar" size={16}/><input type="date" value={value.from} onChange={(event) => onChange({ ...value, from: event.target.value })}/><b>—</b><input type="date" value={value.to} onChange={(event) => onChange({ ...value, to: event.target.value })}/></div></label>
      {field('variant', 'Variante', [['all', 'Todas'], ['educatie', 'Educatie'], ['profissional', 'Profissional'], ['liberdade', 'Liberdade'], ['bonus', 'Bônus (bloqueada)']])}
      {field('campaign', 'Campanha', [['', 'Todas'], ...[...new Set(rows.map((row) => row.campaign))].map((item) => [item, item])])}
      {field('adGroup', 'Grupo de anúncios', [['', 'Todos'], ...[...new Set(rows.map((row) => row.adGroup))].map((item) => [item, item])])}
      {field('device', 'Dispositivo', [['all', 'Todos'], ['desktop', 'Desktop'], ['mobile', 'Mobile'], ['tablet', 'Tablet']])}
      {field('source', 'Origem', [['all', 'Todas'], ['google', 'Google Ads'], ['organic', 'Orgânico']])}
    </div>
  )
}

function TrendChart({ points }) {
  const width = 720
  const height = 250
  const pad = 28
  const max = Math.max(...points.flatMap((point) => [point.investment, point.netRevenue]), 1)
  const x = (index) => pad + (index * (width - pad * 2)) / Math.max(points.length - 1, 1)
  const y = (value) => height - pad - value / max * (height - pad * 2)
  const line = (key) => points.map((point, index) => `${x(index)},${y(point[key])}`).join(' ')
  return (
    <section className="panel trend-panel">
      <header><div><p className="section-kicker">Evolução diária</p><h2>Investimento e receita líquida</h2></div><div className="legend"><span className="orange">Investimento</span><span className="blue">Receita líquida</span></div></header>
      {points.length ? (
        <div className="chart-wrap">
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Gráfico diário de investimento e receita">
            {[0.25, .5, .75, 1].map((ratio) => <line key={ratio} x1={pad} x2={width-pad} y1={y(max*ratio)} y2={y(max*ratio)} className="grid-line"/>)}
            <polyline points={line('netRevenue')} className="chart-line revenue"/>
            <polyline points={line('investment')} className="chart-line investment"/>
            {points.map((point, index) => <circle key={point.date} cx={x(index)} cy={y(point.netRevenue)} r="4" className="point revenue"/>)}
          </svg>
          <div className="chart-labels">{points.map((point) => <span key={point.date}>{shortDate(point.date)}</span>)}</div>
        </div>
      ) : <Empty text="Nenhum dado no período selecionado." />}
    </section>
  )
}

function Funnel({ stages }) {
  const max = Math.max(...stages.map((stage) => stage.value), 1)
  return (
    <section className="panel funnel-panel">
      <header><div><p className="section-kicker">Jornada completa</p><h2>Funil de conversão</h2></div></header>
      <div className="funnel-list">
        {stages.map((stage, index) => (
          <div className="funnel-row" key={stage.key}>
            <span className="stage-index">{String(index + 1).padStart(2, '0')}</span>
            <div className="funnel-info"><div><b>{stage.label}</b><strong>{formatMetric(stage.value)}</strong></div><div className="funnel-track"><i style={{ width: `${Math.max(stage.value/max*100, stage.value ? 3 : 0)}%` }}/></div></div>
            <small>{stage.rate == null ? '—' : formatMetric(stage.rate, 'percentage')}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

function Variants({ rows }) {
  const variants = useMemo(() => ['educatie', 'profissional', 'liberdade', 'bonus'].map((variant) => {
    const selected = rows.filter((row) => row.variant === variant)
    return selected.reduce((acc, row) => ({ ...acc, investment: acc.investment + row.investment, purchases: acc.purchases + row.purchases, revenue: acc.revenue + row.netRevenue, blocked: acc.blocked || row.status === 'blocked' }), { variant, investment: 0, purchases: 0, revenue: 0, blocked: false })
  }), [rows])
  return (
    <section className="panel variants-panel">
      <header><div><p className="section-kicker">Teste de mensagem</p><h2>Desempenho por variante</h2></div></header>
      <div className="variant-list">
        {variants.map((item) => <div className={`variant-row ${item.blocked ? 'blocked' : ''}`} key={item.variant}>
          <div><span className="variant-code">{item.variant.slice(0, 2).toUpperCase()}</span><span><b>/{item.variant}/</b><small>{item.blocked ? 'Aguardando liberação jurídica' : `${formatMetric(item.purchases)} compras atribuídas`}</small></span></div>
          <span><small>Investimento</small><b>{formatMetric(item.investment, 'currency')}</b></span>
          <span><small>Receita</small><b>{formatMetric(item.revenue, 'currency')}</b></span>
          <strong>{item.blocked ? 'Bloqueada' : item.investment ? formatMetric(item.revenue/item.investment, 'ratio') : '—'}</strong>
        </div>)}
      </div>
    </section>
  )
}

function PerformanceTable({ rows }) {
  return (
    <section className="panel table-panel">
      <header><div><p className="section-kicker">Detalhamento</p><h2>Campanhas e grupos de anúncios</h2></div><button className="text-button" onClick={() => downloadCsv('daytradedeal-campanhas.csv', breakdownCsv(rows))}>Exportar CSV</button></header>
      <div className="table-scroll">
        <table><thead><tr><th>Campanha / grupo</th><th>Variante</th><th>Invest.</th><th>Cliques</th><th>CTR</th><th>Compras</th><th>CAC</th><th>ROAS</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}><td><b>{row.campaign}</b><small>{row.adGroup}</small></td><td><span className={`pill ${row.status || ''}`}>{row.variant}</span></td><td>{formatMetric(row.investment, 'currency')}</td><td>{formatMetric(row.clicks)}</td><td>{formatMetric(row.ctr, 'percentage')}</td><td>{formatMetric(row.purchases)}</td><td>{formatMetric(row.cac, 'currency')}</td><td><b>{formatMetric(row.roas, 'ratio')}</b></td></tr>)}</tbody>
        </table>
      </div>
    </section>
  )
}

function BusinessMetrics({ metrics }) {
  const items = [
    ['impressions', 'Impressões', 'number'],
    ['cpc', 'CPC', 'currencyDecimal'],
    ['sessions', 'Sessões', 'number'],
    ['engagementRate', 'Engajamento', 'percentage'],
    ['outboundRegisters', 'Saídas p/ cadastro', 'number'],
    ['registrations', 'Cadastros', 'number'],
    ['checkouts', 'Checkouts', 'number'],
    ['refunds', 'Reembolsos', 'number'],
    ['landingConversionRate', 'Sessão → saída', 'percentage'],
    ['purchaseConversionRate', 'Sessão → compra', 'percentage'],
    ['grossRevenue', 'Receita bruta', 'currency'],
    ['netRevenue', 'Receita líquida', 'currency'],
  ]
  return (
    <section className="panel business-panel">
      <header><div><p className="section-kicker">Leitura completa</p><h2>Indicadores de mídia, comportamento e vendas</h2></div></header>
      <div className="business-grid">{items.map(([key, label, type]) => <div key={key}><span>{label}</span><strong>{formatMetric(metrics[key], type)}</strong></div>)}</div>
    </section>
  )
}

function SearchTermsTable({ rows }) {
  return (
    <section className="panel table-panel">
      <header><div><p className="section-kicker">Intenção de busca</p><h2>Termos de busca do Google Ads</h2></div></header>
      {rows.length ? <div className="table-scroll"><table><thead><tr><th>Termo de busca</th><th>Campanha / grupo</th><th>Variante</th><th>Invest.</th><th>Impressões</th><th>Cliques</th><th>CTR</th><th>CPC</th></tr></thead><tbody>
        {rows.map((row) => <tr key={row.id}><td><b>{row.searchTerm}</b></td><td><b>{row.campaign}</b><small>{row.adGroup}</small></td><td><span className="pill">{row.variant}</span></td><td>{formatMetric(row.investment, 'currency')}</td><td>{formatMetric(row.impressions)}</td><td>{formatMetric(row.clicks)}</td><td>{formatMetric(row.ctr, 'percentage')}</td><td>{formatMetric(row.cpc, 'currencyDecimal')}</td></tr>)}
      </tbody></table></div> : <Empty text="Termos disponíveis após a primeira sincronização do Google Ads."/>}
    </section>
  )
}

function Health({ sources }) {
  return (
    <section className="panel health-panel">
      <header><div><p className="section-kicker">Confiabilidade</p><h2>Saúde dos dados</h2></div></header>
      <div className="health-grid">{sources.map((source) => <article key={source.source}><span className={`status-dot ${source.status}`}/><div><b>{source.source}</b><p>{source.message}</p><small>{relativeSync(source.lastSyncAt)}</small></div></article>)}</div>
    </section>
  )
}

const Empty = ({ text }) => <div className="empty"><Icon name="chart"/><p>{text}</p></div>

export default function Dashboard({ data, filters, setFilters, loading }) {
  return (
    <>
      <Filters value={filters} onChange={setFilters} rows={data.rows || []}/>
      <section className="kpi-strip" aria-label="Indicadores principais">
        {kpis.map(([key, label, type]) => <article key={key}><span>{label}</span><strong>{loading ? '···' : formatMetric(data.metrics?.[key], type)}</strong><small>{key === 'roas' ? 'Receita líquida / mídia' : key === 'cac' ? 'Por compra atribuída' : 'Período selecionado'}</small></article>)}
      </section>
      <div className="dashboard-grid">
        <TrendChart points={data.points || []}/>
        <Funnel stages={data.stages || []}/>
        <Variants rows={data.rows || []}/>
      </div>
      <BusinessMetrics metrics={data.metrics || {}}/>
      <PerformanceTable rows={data.rows || []}/>
      <SearchTermsTable rows={data.terms || []}/>
      <Health sources={data.sources || []}/>
    </>
  )
}
