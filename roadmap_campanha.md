# Roadmap Campanha Ric DayTrade

**Última atualização:** 30 Jul 2026

Documento mestre que rastreia tudo que já foi feito e tudo que falta para a campanha Ric DayTrade entrar em produção completa.

---

## Legenda

- ✅ Concluído
- ⏳ Em andamento / Aguardando ação externa
- ❌ Pendente / Bloqueado
- 🔒 Bloqueado por decisão jurídica/comercial

---

## 1. Infraestrutura e Deploy

### ✅ Concluído

| Item | Detalhe |
|---|---|
| Build local das landings | `pnpm build` + `pnpm release:campanha` (profissional + liberdade + educatie, sem bonus) |
| Build local do painel | `pnpm --dir painel-campanha build` (frontend + backend) |
| Arquivos de deploy criados | `deploy/vps2/` com Dockerfile, docker-compose.yml, Caddyfile, .env.example, README.md, painel.dockerignore |
| Transferência para VPS 2 | SCP para `/opt/campanha/` em `2.25.149.155` |
| Stack Docker subida | `docker compose up -d` — Caddy + Painel na rede isolada `campanha_net` |
| Caddy operacional | Container Up, porta 80/443, redirects HTTP→HTTPS ativos |
| Painel operacional (produção) | Container Up, healthcheck `{"status":"ok"}`, PostgreSQL ativo |
| Landing /profissional/ | Servida como estático pelo Caddy |
| Landing /liberdade/ | Servida como estático pelo Caddy |
| Landing /educatie/ | Servida como estático pelo Caddy; variante padrão do painel |
| /bonus/ bloqueada | Redirect 302 → /profissional/ no Caddyfile |
| Isolamento de rede | `campanha_campanha_net` separada de Supabase, Ilex, n8n, NocoDB |
| Isolamento de diretório | `/opt/campanha/` separado de outras stacks |
| Diretórios de logs/backup | `/var/log/campanha/` e `/var/backups/campanha/` criados |
| Documentação de deploy | `DEPLOY_VPS2.md` na raiz + `README.md` em `/opt/campanha/` |
| Commit e push | Repositório GitHub atualizado com todos os arquivos de deploy |

### ✅ Concluído (DNS e TLS)

| Item | Detalhe |
|---|---|
| DNS — campanha.campaincryto.com | A record apontada e propagada para `2.25.149.155` |
| DNS — painel.campaincryto.com | A record apontada e propagada para `2.25.149.155` |
| TLS automático | Caddy obteve certificados Let's Encrypt/ZeroSSL — HTTPS ativo |

### ✅ Concluído (produção)

| Item | Detalhe |
|---|---|
| PostgreSQL no docker-compose | Container `campanha-postgres-1` (Postgres 16 Alpine), DB `campanha_metrics` |
| Migrar painel para production | `NODE_ENV=production` + `DATABASE_URL` configurada + migração automática |

### ❌ Pendente

| Item | Detalhe | Prioridade |
|---|---|---|
| Backup automático do banco | Cron diário com `pg_dump` → `/var/backups/campanha/` | Média |
| Logrotate | Configurar rotação para logs do Docker | Baixa |
| Monitoramento externo | Uptime check (ex: UptimeRobot) para os 2 subdomínios | Baixa |

---

## 2. Landing Pages

### ✅ Concluído

| Item | Detalhe |
|---|---|
| Landing 01 — Autoridade Profissional | React + Vite, base `/profissional/`, buildada e deployada |
| Landing 02 — Liberdade Financeira | React + Vite, base `/liberdade/`, buildada e deployada |
| Landing 03 — Urgência/Bônus | React + Vite, base `/bonus/`, buildada mas **bloqueada** no deploy |
| Landing 04 — Educação Premium | React + Vite, base `/educatie/`, buildada e deployada |
| Responsividade | Mobile-first, testada em build local |
| Avisos de risco | Presentes nas landings (sem promessa de retorno) |
| CTAs | Direcionam para cadastro oficial |
| robots.txt | Configurado |
| Redirect raiz → /profissional/ | Configurado no Caddy |

### ❌ Pendente

| Item | Detalhe | Prioridade |
|---|---|---|
| Revisão final holandês | Confirmar textos finais em holandês com cliente | Alta |
| Revisão inglês institucional | Validar textos em inglês | Média |
| Tracking pixels GA4 | Implementar tags GA4/GTM nas landings | Alta (após DNS) |
| Tracking pixels Google Ads | Implementar conversion tracking + gclid | Alta (após DNS) |
| Eventos de conversão | `outbound_register`, `sign_up_start` no GA4 | Alta |
| Consentimento/cookies | Banner de consentimento conforme GDPR/UE | Alta |
| Meta Pixel/CAPI | Se Meta Ads for aprovado | Média (condicional) |
| Teste de eventos | DebugView, Tag Assistant, Events Manager | Alta (após implementação) |

### 🔒 Bloqueado

| Item | Detalhe |
|---|---|
| Landing /bonus/ em produção | Bloqueada por padrão. Liberar só após aprovação jurídica explícita |

---

## 3. Painel de Métricas

### ✅ Concluído

| Item | Detalhe |
|---|---|
| Backend Express | API completa com autenticação, sessões e roles admin/viewer |
| Frontend React | Dashboard com visões de investimento, cliques, sessões, conversões |
| Repository em memória | Funciona sem `DATABASE_URL` (modo demo) |
| Repository PostgreSQL | Implementado com schema completo (`001_initial.sql`) |
| Sync service | Sincronização idempotente diária (Google Ads, GA4, Sales API) |
| Conector Google Ads | Busca campanhas, grupos, search terms, métricas por dia |
| Conector GA4 | Busca sessões, engaged sessions, eventos de conversão |
| Conector Sales API | Busca vendas agregadas por dia/variante/fonte |
| Alertas SMTP | Alertas críticos: fonte desatualizada, cliques sem saída, orçamento excedido, checkouts sem compra, sync falhou |
| Importação CSV | Importação manual de vendas com deduplicação |
| Scheduler | Sync diária automática às 06:15 Europe/Amsterdam |
| Healthcheck | Endpoint `/api/health` respondendo |
| Deploy em Docker | Container rodando na VPS 2 |
| Acesso externo ao painel | DNS propagado, TLS ativo, painel acessível em `https://painel.campaincryto.com/` |
| PostgreSQL em produção | Container `campanha-postgres-1` ativo, DB `campanha_metrics`, migração automática |
| NODE_ENV em production | Modo production ativo com validações de config |
| Senhas trocadas | Credenciais demo substituídas por senhas seguras |
| 2FA removido | Login apenas com email + senha (sem TOTP) |
| Variante `educatie` no painel | Filtro padrão, cards, importação CSV, conectores e constraints PostgreSQL atualizados |

### ❌ Pendente

| Item | Detalhe | Prioridade |
|---|---|---|
| **Credenciais Google OAuth** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Alta |
| **Google Ads Developer Token** | `GOOGLE_ADS_DEVELOPER_TOKEN` + `CUSTOMER_ID` + `LOGIN_CUSTOMER_ID` | Alta |
| **GA4 Property ID** | `GA4_PROPERTY_ID` + access token via OAuth | Alta |
| **SMTP configurado** | `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `ALERT_EMAIL` | Média |
| **Sales API** | `SALES_API_URL` + `SALES_API_TOKEN` (se aplicável) | Média |
| Testar sync real | Executar sync manual após credenciais configuradas | Alta |
| Testar alertas SMTP | Disparar alerta de teste após SMTP configurado | Média |

---

## 4. Contas e Plataformas

### ❌ Pendente

| Item | Detalhe | Prioridade |
|---|---|---|
| **Conta Google Ads** | Criar/aprovar conta para NL/BE, verificar elegibilidade do produto | Alta |
| **Google Ads — revisão** | Submeter campanha para revisão da plataforma | Alta |
| **GA4 Property** | Criar property para `campaincryto.com`, configurar data stream | Alta |
| **Google Tag Manager** | Criar container GTM (opcional, se usar GTM) | Média |
| **Meta Ads** | Verificar elegibilidade; se aprovado, criar conta e pixel | Condicional |
| **Domínio verificado** | Verificar `campaincryto.com` no Google Ads e GA4 | Alta |
| **Conta SMTP** | Configurar caixa postal para alertas (ex: `alerts@campaincryto.com`) | Média |

### 🔒 Bloqueado

| Item | Detalhe |
|---|---|
| Meta Ads | Condicionado à elegibilidade do produto (prop trading) na plataforma |

---

## 5. Campanha e Mídia

### ❌ Pendente

| Item | Detalhe | Prioridade |
|---|---|---|
| **Validação jurídica** | Confirmar entidade anunciante, países, produto, fluxo financeiro | Alta |
| **Oferta PRO** | Validar preço e regras da PRO Challenge de US$ 50.000 | Alta |
| **Termos/privacidade** | Conferir termos, privacidade, cookies, risco, KYC, reembolso | Alta |
| **UTMs definidos** | Aplicar convenção UTM do plano de campanha | Alta |
| **Estrutura de campanhas** | Criar campanhas, grupos, públicos, negativas, orçamento | Alta |
| **Criativos Google Search** | Anúncios do ângulo principal: comparação PRO Challenge | Alta |
| **Criativos Meta** | Se aprovado: criativos educativos sem alegações financeiras | Condicional |
| **Orçamento diário** | Definir orçamento inicial (piloto: € 2.000 total) | Alta |
| **Lista de negativas** | Preparar lista de termos negativos antes do lançamento | Alta |
| **Geo-targeting** | Limitar a Países Baixos (e Bélgica se aplicável) | Alta |
| **QA pré-lançamento** | Testar desktop/mobile, formulário, CTAs, eventos, conversões | Alta |
| **Lançamento controlado** | Ativar primeiro canal liberado com orçamento limitado | Alta (após tudo acima) |

---

## 6. Conformidade e Jurídico

### ❌ Pendente

| Item | Detalhe | Prioridade |
|---|---|---|
| **Checklist de conformidade** | Entidade, países, produto, fluxo financeiro, documentação | Alta |
| **Classificação de canais** | Cada canal: `verificado`, `pendente` ou `bloqueado` | Alta |
| **Aprovação de bônus** | Decisão jurídica sobre uso do ângulo de urgência/bônus | Média |
| **GDPR/consentimento** | Banner de cookies e consentimento nas landings | Alta |
| **Avisos de risco** | Validar que textos de risco estão conformes | Alta |

---

## 7. Documentação

### ✅ Concluído

| Item | Arquivo |
|---|---|
| Escopo do projeto | `documentacao/ESCOPO_PROJETO_DAYTRADEDEAL_LANDING.md` |
| Plano de campanha e métricas | `documentacao/PLANO_CAMPANHA_METRICAS.md` |
| Roadmap de execução | `documentacao/ROADMAP_EXECUCAO.md` |
| Visão técnica das páginas | `documentacao/PAGINAS_CAMPANHA_REACT.md` |
| Deploy Hostinger | `documentacao/DEPLOY_HOSTINGER_PAGINAS.md` |
| Deploy VPS painel (antigo) | `documentacao/DEPLOY_VPS_PAINEL.md` |
| Deploy VPS 2 (atual) | `DEPLOY_VPS2.md` |
| README do projeto | `README.md` |
| README de operação VPS | `deploy/vps2/README.md` |
| Configuração pendente do painel | `PAINEL_CONFIGURACAO.md` |
| Como contribuir | `CONTRIBUTING.md` |
| Roadmap da campanha | `roadmap_campanha.md` (este arquivo) |

### ❌ Pendente

| Item | Detalhe | Prioridade |
|---|---|---|
| Mapa de eventos final | Documentar eventos GA4 implementados com evidências | Alta (após instrumentação) |
| Runbook operacional | Procedimentos de incidente, rollback, atualização | Média |
| Documentação de credenciais | Inventário de secrets (sem valores, apenas localização) | Média |

---

## Resumo executivo

### O que funciona hoje

- **3 landings públicas** (profissional + liberdade + educatie) servidas via Caddy na VPS 2 com TLS ativo
- **Painel** em produção com PostgreSQL, acessível em `https://painel.campaincryto.com/`, filtrando `educatie` por padrão
- **/bonus/ bloqueada** com redirect
- **Stack Docker isolada** e documentada
- **Healthcheck** respondendo
- **Senhas seguras** em produção (demo trocada)
- **Login sem 2FA** — apenas email + senha

### O que bloqueia o acesso externo

~~1. **DNS** — apontar `campanha.campaincryto.com` e `painel.campaincryto.com` para `2.25.149.155`~~ ✅ Concluído

### O que bloqueia produção completa (em ordem)

1. ~~**DNS apontado** → libera TLS e acesso externo~~ ✅ Concluído
2. ~~**PostgreSQL** no docker-compose → libera persistência~~ ✅ Concluído
3. ~~**Trocar senhas/TOTP demo** → segurança~~ ✅ Concluído
4. ~~**Migrar NODE_ENV → production** → ativa validações de config~~ ✅ Concluído
5. **Credenciais Google** (OAuth + Ads + GA4) → libera sync de métricas reais
6. **SMTP** → libera alertas por email
7. **Tracking pixels + eventos** nas landings → libera mensuração de conversão
8. **Validação jurídica + contas Google Ads** → libera mídia paga
9. **Estrutura de campanhas + criativos** → libera lançamento
10. **QA pré-lançamento** → libera tráfego

### Estimativa

Após DNS apontado: TLS automático em ~5-15 min.

Após todas as credenciais e PostgreSQL configurados: painel em produção em ~1 hora.

Após aprovação jurídica e contas Google Ads: lançamento controlado em 5-10 dias úteis (conforme `ROADMAP_EXECUCAO.md`).

---

*Preparado por Arcane Tecnologia.*
