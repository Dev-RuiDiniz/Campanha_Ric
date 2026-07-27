# Campanha Ric DayTrade — Deploy VPS 2

Deploy isolado das landings pages e painel de métricas da campanha Ric DayTrade na VPS `2.25.149.155`.

## Arquitetura

```
Internet → Caddy (80/443, TLS automático)
  ├── campanha.campaincryto.com  → landings estáticas (/srv/campanha)
  │     / → redirect /profissional/
  │     /bonus/ → redirect /profissional/ (bloqueada)
  │     /profissional/ → landing 01
  │     /liberdade/ → landing 02
  │
  └── painel.campaincryto.com  → reverse_proxy painel:8787

Docker network: campanha_net (isolada)
```

## Estrutura de diretórios

```
/opt/campanha/
├── docker-compose.yml       # Stack Caddy + Painel
├── Caddyfile                # Reverse proxy + TLS
├── .env                     # Config (senhas, domínio)
├── painel/                  # App Node.js
│   ├── Dockerfile
│   ├── server/              # API Express
│   ├── dist/                # Frontend buildado
│   └── package.json
└── site/                    # Landings estáticas
    ├── profissional/
    ├── liberdade/
    ├── index.html
    └── robots.txt
```

## Pré-requisito DNS

Apontar no registrador do `campaincryto.com`:

| Tipo | Nome | Valor |
|---|---|---|
| A | `campanha` | `2.25.149.155` |
| A | `painel` | `2.25.149.155` |

Sem DNS, o Caddy não obtém certificados TLS.

## Operação

### Iniciar / reiniciar

```bash
cd /opt/campanha
docker compose up -d
docker compose restart
```

### Verificar status

```bash
docker compose ps
docker compose logs -f caddy
docker compose logs -f painel
```

### Healthcheck

```bash
# Interno (dentro da rede Docker)
docker compose exec painel curl -s http://localhost:8787/api/health

# Externo (após DNS)
curl https://campanha.campaincryto.com/profissional/
curl https://painel.campaincryto.com/api/health
```

### Atualizar landings

1. No repositório local: `pnpm build && pnpm release:campanha`
2. Copiar `release/campanha/` para `/opt/campanha/site/` na VPS
3. `docker compose restart caddy`

### Atualizar painel

1. No repositório local: `pnpm --dir painel-campanha build`
2. Copiar `painel-campanha/{server,dist,package.json}` para `/opt/campanha/painel/`
3. Na VPS: `docker compose build painel && docker compose up -d painel`

## Modo demo vs produção

### Atual (demo)

- Sem `DATABASE_URL` — dados em memória (reiniciam a cada restart)
- Sem credenciais Google Ads / GA4 / SMTP
- Login: `admin@campaincryto.com` / senha do `.env`

### Para ativar produção

1. Adicionar `campanha-postgres` ao `docker-compose.yml`:

```yaml
campanha-postgres:
  image: postgres:16-alpine
  restart: unless-stopped
  environment:
    POSTGRES_USER: campanha
    POSTGRES_PASSWORD: ${PAINEL_DB_PASSWORD}
    POSTGRES_DB: campanha_metrics
  volumes:
    - campanha_pg:/var/lib/postgresql/data
  networks:
    - campanha_net
```

2. Descomentar `DATABASE_URL` no `.env` e definir `PAINEL_DB_PASSWORD`
3. Preencher credenciais Google Ads, GA4, SMTP no `.env`
4. `docker compose up -d`
5. O schema do banco é criado automaticamente (`server/db/001_initial.sql`)

## Desbloquear /bonus/ (urgência)

Só após aprovação jurídica explícita:

1. No build local: `INCLUDE_BONUS=true pnpm release:campanha`
2. Copiar `release/campanha/bonus/` para `/opt/campanha/site/`
3. Remover a linha `redir /bonus/ /profissional/ 302` do Caddyfile
4. `docker compose restart caddy`

## Backup

### Atual (demo)

Não há banco para backup. As landings são estáticas e podem ser re-geradas do repositório.

### Produção (quando ativada)

```bash
# Backup manual
docker compose exec campanha-postgres pg_dump -U campanha campanha_metrics > /var/backups/campanha/$(date +%Y%m%d_%H%M%S).sql

# Cron diário (adicionar ao crontab)
0 3 * * * docker exec campanha-campanha-postgres-1 pg_dump -U campanha campanha_metrics > /var/backups/campanha/$(date +\%Y\%m\%d).sql 2>/dev/null && find /var/backups/campanha -name "*.sql" -mtime +14 -delete
```

## Isolamento

- **Rede Docker**: `campanha_net` — não compartilha com supabase, ilex, n8n, nocodb
- **Diretório**: `/opt/campanha/` — separado de `/opt/ilex`, `/opt/supabase`, etc.
- **Portas**: 80/443 (Caddy) — únicas portas host expostas; painel é interno
- **Volumes**: `campanha_caddy_data`, `campanha_caddy_config` — dedicados
- **Sem acesso ao Docker socket** do host

## Recursos

| Componente | RAM | Disco |
|---|---|---|
| Caddy | ~30 MB | ~90 MB |
| Painel (demo) | ~80 MB | ~200 MB |
| Landings | ~0 | ~10 MB |
| **Total** | **~110 MB** | **~300 MB** |

## Troubleshooting

### Caddy não obtém TLS

- Verificar DNS: `dig campanha.campaincryto.com +short` deve retornar `2.25.149.155`
- Verificar logs: `docker compose logs caddy | grep -i error`
- Porta 80/443 liberada no firewall: `uff status` ou `iptables -L -n | grep -E '80|443'`

### Painel não responde

- `docker compose ps` — verificar se `painel` está `Up`
- `docker compose logs painel` — verificar erros de inicialização
- Testar interno: `docker compose exec caddy wget -qO- http://painel:8787/api/health`

### Atualizar Caddyfile

```bash
cd /opt/campanha
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```
