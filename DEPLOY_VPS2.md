# Deploy Campanha Ric DayTrade - VPS 2

**Status atual:** operacional em produção, com painel em PostgreSQL e variante padrão `educatie`.

Deploy isolado das landing pages e painel de métricas da campanha Ric DayTrade na VPS `2.25.149.155`.

---

## Componentes e Status

| Componente | Status | Detalhe |
|---|---|---|
| Caddy | Up | Reverse proxy em `80/443`, TLS automático e headers de segurança |
| Painel | Up | `https://painel.campaincryto.com/`, healthcheck `/api/health` |
| PostgreSQL | Up | Container `campanha-postgres-1`, DB `campanha_metrics` |
| Landing `/profissional/` | Servida | Arquivos estáticos no Caddy |
| Landing `/liberdade/` | Servida | Arquivos estáticos no Caddy |
| Landing `/educatie/` | Servida | Campanha educacional Marktwijs, variante padrão do painel |
| Landing `/bonus/` | Bloqueada | Redirect 302 para `/profissional/` |
| Google Ads / GA4 | Pendente | Variáveis OAuth/API ainda não configuradas na VPS |
| Sales API / SMTP | Pendente | Variáveis ainda não configuradas na VPS |

---

## Arquitetura

```text
Internet -> Caddy (80/443, TLS automático)
  |-- campanha.campaincryto.com
  |     root * /srv/campanha
  |     /              -> redirect 302 -> /profissional/
  |     /profissional/ -> landing 01
  |     /liberdade/    -> landing 02
  |     /educatie/     -> landing 04
  |     /bonus/        -> redirect 302 -> /profissional/
  |
  `-- painel.campaincryto.com
        -> reverse_proxy painel:8787

Docker network: campanha_campanha_net
  |-- campanha-caddy-1
  |-- campanha-painel-1
  `-- campanha-postgres-1
```

---

## Estrutura na VPS

```text
/opt/campanha/
|-- docker-compose.yml
|-- Caddyfile
|-- .env
|-- .env.example
|-- README.md
|-- painel/
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- package.json
|   |-- server/
|   `-- dist/
`-- site/
    |-- index.html
    |-- robots.txt
    |-- .htaccess
    |-- profissional/
    |-- liberdade/
    `-- educatie/
```

Secrets reais ficam fora do repositório, em `~/Desktop/campanha-secrets.md` no ambiente local e em `/opt/campanha/.env` na VPS.

---

## URLs

- Campanha padrão: `https://campanha.campaincryto.com/profissional/`
- Variante liberdade: `https://campanha.campaincryto.com/liberdade/`
- Variante educacional: `https://campanha.campaincryto.com/educatie/`
- Painel: `https://painel.campaincryto.com/`
- Healthcheck: `https://painel.campaincryto.com/api/health`

---

## Operação

### Ver status

```bash
cd /opt/campanha
docker compose ps
docker compose logs --tail=120 painel
docker compose logs --tail=120 caddy
```

### Healthcheck

```bash
curl -s https://painel.campaincryto.com/api/health
docker compose exec -T postgres pg_isready -U campanha -d campanha_metrics
```

### Atualizar landings

```bash
pnpm build
pnpm release:campanha
```

Depois copiar `release/campanha/*` para `/opt/campanha/site/` e reiniciar/recarregar o Caddy se necessário.

### Atualizar painel

```bash
pnpm --dir painel-campanha test
pnpm --dir painel-campanha build
```

Depois copiar `painel-campanha/{server,dist,package.json}` para `/opt/campanha/painel/` e executar na VPS:

```bash
cd /opt/campanha
docker compose build painel
docker compose up -d painel
```

Ao iniciar, o painel executa a migração `server/db/001_initial.sql` automaticamente.

---

## Estado do Banco

O banco `campanha_metrics` aceita as variantes:

- `educatie`
- `profissional`
- `liberdade`
- `bonus`

Tabelas principais:

- `ads_daily`
- `ads_search_terms_daily`
- `analytics_daily`
- `sales_daily`
- `sales_transactions`
- `sync_runs`
- `users`
- `sessions`

Em 30 Jul 2026, as sincronizações automáticas estavam registrando `ads`, `analytics` e `sales` como `unconfigured`, porque as credenciais externas ainda não foram preenchidas.

---

## Configuração Pendente

Consulte [PAINEL_CONFIGURACAO.md](PAINEL_CONFIGURACAO.md) para a lista completa de variáveis necessárias.

Resumo:

- Google Ads API: developer token, customer ID, login customer ID e OAuth.
- GA4: property ID e OAuth.
- Sales API: URL e token, se houver fonte externa de vendas.
- SMTP: host, usuário, senha, remetente e email de alerta.

Após configurar o `.env`, reiniciar o painel:

```bash
cd /opt/campanha
docker compose up -d painel
```

---

## Backup

O cron atualmente visto na VPS faz backup do `supabase-db`, não do banco da campanha. Para cobrir a campanha, adicionar um cron específico:

```bash
0 3 * * * docker exec campanha-postgres-1 pg_dump -U campanha campanha_metrics > /var/backups/campanha/campanha_metrics_$(date +\%Y\%m\%d).sql 2>/dev/null && find /var/backups/campanha -name "campanha_metrics_*.sql" -mtime +14 -delete
```

Backup manual:

```bash
docker exec campanha-postgres-1 pg_dump -U campanha campanha_metrics > /var/backups/campanha/campanha_metrics_$(date +%Y%m%d_%H%M%S).sql
```

---

## Desbloquear `/bonus/`

Somente após aprovação jurídica explícita:

1. Build local com `INCLUDE_BONUS=true pnpm release:campanha`.
2. Copiar `release/campanha/bonus/` para `/opt/campanha/site/bonus/`.
3. Remover do `Caddyfile` a regra `redir /bonus/ /profissional/ 302`.
4. Recarregar/reiniciar Caddy.

---

## Troubleshooting

### Painel não responde

```bash
cd /opt/campanha
docker compose ps
docker compose logs --tail=120 painel
curl -s http://localhost:8787/api/health
```

### Google Ads sem dados

Verificar:

```bash
cd /opt/campanha
grep -E '^(GOOGLE_ADS_|GOOGLE_|GA4_)' .env
docker compose exec -T postgres psql -U campanha -d campanha_metrics -c "select * from sync_runs order by started_at desc limit 5;"
```

Se `sources` mostrar `ads: unconfigured`, faltam variáveis Google no `.env`.
