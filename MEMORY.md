# MEMORY.md — Registro Vivo do Projeto

**Campanha Ric DayTrade** — repositório de landing pages e painel de métricas para DayTradeDeal nos Países Baixos e Bélgica.

**Última atualização:** 30 Jul 2026

---

## Estado Atual

| Componente | Status | Detalhe |
|---|---|---|
| Landing /profissional/ | ✅ Deployada | Servida via Caddy na VPS 2 |
| Landing /liberdade/ | ✅ Deployada | Servida via Caddy na VPS 2 |
| Landing /educatie/ | ✅ Deployada | Campanha educacional Marktwijs acessível via Caddy |
| Landing /bonus/ | 🔒 Bloqueada | Redirect 302 → /profissional/ |
| Painel | ✅ Produção | Apontado por padrão para `educatie`; PostgreSQL aceita a variante |
| Caddy | ✅ Up | Portas 80/443, redirects HTTP→HTTPS ativos |
| TLS | ✅ Ativo | Certificados obtidos via Caddy — HTTPS funcional |
| PostgreSQL | ✅ Ativo | Container `campanha-postgres-1`, DB `campanha_metrics` |
| Google Ads / GA4 | ❌ Não configurado | Conectores implementados, sem credenciais |
| SMTP / Alertas | ❌ Não configurado | Mailer implementado, sem SMTP |
| Tracking pixels | ❌ Não implementado | Landings sem GA4/Google Ads tags |
| Campanha ativa | ❌ Não iniciada | Pendente validação jurídica + contas Google Ads |

---

## VPS 2 — Informações de Operação

| Item | Valor |
|---|---|
| IP | `2.25.149.155` |
| OS | Debian 13 |
| Recursos | 2 vCPU AMD EPYC, 7.8GB RAM, 59GB disco |
| Diretório | `/opt/campanha/` |
| Stack | Docker Compose (Caddy + Painel + PostgreSQL) |
| Rede Docker | `campanha_campanha_net` (isolada) |
| Containers | `campanha-caddy-1`, `campanha-painel-1`, `campanha-postgres-1` |
| Volumes | `campanha_caddy_data`, `campanha_caddy_config`, `campanha_postgres_data` |
| Domínio landings | `campanha.campaincryto.com` |
| Domínio painel | `painel.campaincryto.com` |
| Logs | `/var/log/campanha/` |
| Backups | `/var/backups/campanha/` |
| Acesso SSH | `root@2.25.149.155` (chave SSH em ~/.ssh/id_ed25519) |

---

## Decisões de Arquitetura

1. **Docker Compose isolado** — rede `campanha_net` separada de Supabase, Ilex, n8n, NocoDB na mesma VPS.
2. **Caddy como reverse proxy** — TLS automático via Let's Encrypt/ZeroSSL, sem certbot manual.
3. **Domínio próprio** — `campaincryto.com` com subdomínios `campanha.` e `painel.`.
4. **Painel em produção com PostgreSQL** — `NODE_ENV=production`, PostgreSQL 16 no docker-compose, persistência ativa, migração automática na inicialização.
5. **/bonus/ bloqueada por padrão** — redirect 302 no Caddyfile. Liberação só com aprovação jurídica.
6. **Build local + SCP** — landings e painel são buildados localmente, transferidos via SCP. Não há build na VPS.
7. **pnpm como package manager** — monorepo com workspace (`paginas-campanha/*` + `painel-campanha`).
8. **Textos em holandês, docs em português** — interfaces das landings em nl, documentação técnica em pt-BR.

---

## Próximas Prioridades

1. **Configurar credenciais Google** — OAuth + Ads Developer Token + GA4 Property ID (libera sync de métricas)
2. **Implementar tracking pixels** — GA4 + Google Ads conversion tracking nas landings (libera mensuração)
3. **Configurar SMTP** — credenciais de email para alertas críticos
4. **Validação jurídica + contas Google Ads** — libera mídia paga
5. **Backup automático do banco** — cron diário com pg_dump → /var/backups/campanha/

Ver detalhes completos em [`roadmap_campanha.md`](roadmap_campanha.md).

---

## Pontos de Atenção

- **DNS propagado e TLS ativo** — sites acessíveis via HTTPS.
- **Senhas seguras em produção** — credenciais demo trocadas.
- **/bonus/ bloqueada** — não liberar sem aprovação jurídica explícita.
- **Meta Ads** — condicionado à elegibilidade do produto (prop trading) na plataforma.
- **Sem backup automático** — PostgreSQL ativo mas sem cron de backup configurado.

---

## Log de Mudanças

### 30 Jul 2026 — Painel apontado para campanha `/educatie/`

- Verificado na VPS que `/educatie/` está publicado e acessível em HTTPS.
- Painel atualizado para abrir a visão geral com filtro padrão `variant=educatie`.
- Filtro e cards de variantes agora incluem `Educatie`.
- Conectores de Google Ads/GA4 classificam `/educatie/`, `educacao`, `educação` e `marktwijs` como variante `educatie`.
- Importação CSV de vendas passa a aceitar `variant=educatie`.
- Constraints do PostgreSQL atualizadas para aceitar `educatie` em `ads_daily`, `ads_search_terms_daily`, `analytics_daily`, `sales_daily` e `sales_transactions`.
- Deploy do painel realizado na VPS; `https://painel.campaincryto.com/api/health` responde `ok`.
- Testes do painel: `pnpm --dir painel-campanha test` com 29 testes passando.
- Verificado que Google Ads/GA4/Sales seguem `unconfigured` na VPS; `ads_daily` e `ads_search_terms_daily` estão sem linhas.
- Documentação atualizada com `PAINEL_CONFIGURACAO.md`, README raiz, README de deploy, roadmap e visão técnica das landings.

### 28 Jul 2026 — Painel em produção com PostgreSQL + 2FA removido

- Removido 2FA (TOTP) do painel: login agora apenas com email + senha.
- Removido endpoint `/api/auth/2fa/verify`, `verifyTotp` e `generateTotpSecret` do backend.
- Removido UI de código 2FA do frontend (Login.jsx, App.jsx).
- Adicionado PostgreSQL 16 ao `docker-compose.yml` (container `campanha-postgres-1`).
- Migração automática executada na inicialização (schema `001_initial.sql`).
- `NODE_ENV` trocado de `development` para `production`.
- Senhas demo trocadas por senhas seguras geradas com `crypto.randomBytes`.
- `ADMIN_TOTP_SECRET` removido das validações de produção em `config.mjs`.
- Chave SSH instalada na VPS — deploys automatizados sem senha.
- Containers: `campanha-caddy-1`, `campanha-painel-1`, `campanha-postgres-1` (todos Up).
- Testado: login admin via API retorna 200 com session, dashboard overview responde.
- Build e 29 testes passando antes do deploy.

### 27 Jul 2026 — DNS propagado e verificação completa

- DNS apontado e propagado para `campanha.campaincryto.com` e `painel.campaincryto.com`.
- Caddy obteve certificados TLS automaticamente (Let's Encrypt/ZeroSSL).
- Verificado via HTTPS externo:
  - `https://campanha.campaincryto.com/profissional/` — landing 01 carregando (HTML React, título "Day Trade Deal — Begin met overzicht")
  - `https://campanha.campaincryto.com/liberdade/` — landing 02 carregando (título "Day Trade Deal — Ruimte om vrijer te leven")
  - `https://campanha.campaincryto.com/bonus/` — redirect 302 → /profissional/ funcionando
  - `https://campanha.campaincryto.com/` — redirect → /profissional/ funcionando
  - `https://painel.campaincryto.com/api/health` — `{"status":"ok","service":"daytradedeal-campaign-dashboard"}`
  - `https://painel.campaincryto.com/` — frontend do painel carregando (título "Painel da campanha | Day Trade Deal")
- Documentação atualizada: DEPLOY_VPS2.md, roadmap_campanha.md, MEMORY.md.

### 27 Jul 2026 — Deploy inicial na VPS 2

- Avaliadas VPS 1 e VPS 2; VPS 2 escolhida (Debian 13, mais RAM, Docker limpo).
- Build local completo: `pnpm install`, `pnpm build`, `pnpm release:campanha` (profissional + liberdade, sem bonus).
- Criados arquivos de deploy em `deploy/vps2/`: Dockerfile, docker-compose.yml, Caddyfile, .env.example, README.md, painel.dockerignore.
- Corrigido `.dockerignore` do painel (excluía `dist/` indevidamente).
- Corrigido `docker-compose.yml`: `NODE_ENV=development` (demo) + `env_file` no Caddy para receber `DOMAIN` e `ACME_EMAIL`.
- Transferido tar.gz para VPS via SCP, extraído em `/opt/campanha/`.
- Stack subida: `docker compose up -d` — Caddy + Painel na rede isolada.
- Verificado: painel healthcheck `{"status":"ok"}`, Caddy processando requests (308 HTTP→HTTPS), landings acessíveis internamente.
- TLS não obtido: DNS `campaincryto.com` ainda não apontado (NXDOMAIN).
- Criados diretórios `/var/log/campanha/` e `/var/backups/campanha/` na VPS.
- Documentação: `DEPLOY_VPS2.md` na raiz, `README.md` em `/opt/campanha/`, `roadmap_campanha.md` na raiz.
- Commits: `8ea897e` (deploy files + DEPLOY_VPS2.md), `f5f52ce` (roadmap_campanha.md).
- Criados `AGENTS.md` e `MEMORY.md` (este arquivo).

---

*Preparado por Arcane Tecnologia.*
