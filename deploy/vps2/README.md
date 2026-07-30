# Campanha Ric DayTrade - Deploy VPS 2

Deploy Docker isolado das landing pages e do painel de métricas na VPS `2.25.149.155`.

## Status

| Componente | Estado |
|---|---|
| Caddy | Up em `80/443`, TLS automático |
| Painel | Up em `painel:8787`, exposto por `https://painel.campaincryto.com/` |
| PostgreSQL | Up em `campanha-postgres-1`, DB `campanha_metrics` |
| `/profissional/` | Publicada |
| `/liberdade/` | Publicada |
| `/educatie/` | Publicada e usada como variante padrão do painel |
| `/bonus/` | Bloqueada por redirect para `/profissional/` |

## Arquitetura

```text
Caddy
|-- campanha.campaincryto.com -> /srv/campanha
|   |-- / -> /profissional/
|   |-- /profissional/
|   |-- /liberdade/
|   |-- /educatie/
|   `-- /bonus/ -> /profissional/
`-- painel.campaincryto.com -> painel:8787

Docker network: campanha_campanha_net
```

## Estrutura de diretórios

```text
/opt/campanha/
|-- docker-compose.yml
|-- Caddyfile
|-- .env
|-- .env.example
|-- painel/
|   |-- Dockerfile
|   |-- server/
|   |-- dist/
|   `-- package.json
`-- site/
    |-- profissional/
    |-- liberdade/
    |-- educatie/
    |-- index.html
    `-- robots.txt
```

## Operação

### Subir ou reiniciar

```bash
cd /opt/campanha
docker compose up -d
docker compose restart
```

### Verificar status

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

## Atualizar landings

No repositório local:

```bash
pnpm build
pnpm release:campanha
```

Copiar `release/campanha/*` para `/opt/campanha/site/`.

## Atualizar painel

No repositório local:

```bash
pnpm --dir painel-campanha test
pnpm --dir painel-campanha build
```

Copiar `painel-campanha/{server,dist,package.json}` para `/opt/campanha/painel/` e executar na VPS:

```bash
cd /opt/campanha
docker compose build painel
docker compose up -d painel
```

## Configuração externa pendente

O painel já está em produção com PostgreSQL, mas só recebe dados reais quando as integrações forem preenchidas no `.env`.

Variáveis principais:

- `GOOGLE_ADS_DEVELOPER_TOKEN`
- `GOOGLE_ADS_CUSTOMER_ID`
- `GOOGLE_ADS_LOGIN_CUSTOMER_ID`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REFRESH_TOKEN`
- `GA4_PROPERTY_ID`
- `SALES_API_URL`
- `SALES_API_TOKEN`
- `SMTP_HOST`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM`
- `ALERT_EMAIL`

Ver detalhes no arquivo raiz `PAINEL_CONFIGURACAO.md`.

## Verificar sync

```bash
cd /opt/campanha
docker compose exec -T postgres psql -U campanha -d campanha_metrics -c "select id, status, sources, started_at from sync_runs order by started_at desc limit 5;"
docker compose exec -T postgres psql -U campanha -d campanha_metrics -c "select count(*) from ads_daily;"
```

Se `sources` indicar `ads: unconfigured`, faltam credenciais Google Ads/OAuth.

## Backup

Criar backup manual do banco da campanha:

```bash
docker exec campanha-postgres-1 pg_dump -U campanha campanha_metrics > /var/backups/campanha/campanha_metrics_$(date +%Y%m%d_%H%M%S).sql
```

Cron recomendado:

```bash
0 3 * * * docker exec campanha-postgres-1 pg_dump -U campanha campanha_metrics > /var/backups/campanha/campanha_metrics_$(date +\%Y\%m\%d).sql 2>/dev/null && find /var/backups/campanha -name "campanha_metrics_*.sql" -mtime +14 -delete
```

## Desbloquear `/bonus/`

Somente após aprovação jurídica explícita:

1. Rodar `INCLUDE_BONUS=true pnpm release:campanha`.
2. Copiar `release/campanha/bonus/` para `/opt/campanha/site/bonus/`.
3. Remover `redir /bonus/ /profissional/ 302` do `Caddyfile`.
4. Recarregar Caddy.
