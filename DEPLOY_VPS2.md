# Deploy Campanha Ric DayTrade — VPS 2

**Status: Operacional (modo demo)**

Deploy isolado das landing pages e painel de métricas da campanha Ric DayTrade na VPS `2.25.149.155`.

---

## Componentes e Status

| Componente | Status | Detalhe |
|---|---|---|
| **Caddy** (80/443) | ✅ Up | Reverse proxy com redirects HTTP→HTTPS |
| **Painel** (8787) | ✅ Up | `{"status":"ok"}` — modo demo (dados em memória) |
| **Landing /profissional/** | ✅ Servida | Arquivos estáticos no Caddy |
| **Landing /liberdade/** | ✅ Servida | Arquivos estáticos no Caddy |
| **/bonus/** | ✅ Bloqueada | Redirect 302 → /profissional/ |
| **TLS** | ⏳ Aguardando DNS | Caddy tentando obter certificados automaticamente |

---

## O que foi feito

1. **Build local** — `pnpm install`, `pnpm build`, `pnpm release:campanha` (profissional + liberdade, sem bonus)
2. **5 arquivos de deploy criados** em `deploy/vps2/`:
   - `Dockerfile` — imagem Node 20 slim do painel
   - `docker-compose.yml` — Caddy + Painel na rede isolada `campanha_net`
   - `Caddyfile` — reverse proxy + security headers + redirects
   - `.env.example` — config demo com domínio `campaincryto.com`
   - `README.md` — documentação completa de operação
3. **Transferido** via SCP para `/opt/campanha/` na VPS
4. **Stack subida** — `docker compose up -d` (2 containers, rede isolada)
5. **Verificado** — painel responde healthcheck, Caddy processa requests corretamente
6. **Documentado** — `README.md` em `/opt/campanha/` com arquitetura, comandos e troubleshooting

---

## Arquitetura

```
Internet → Caddy (80/443, TLS automático)
  ├── campanha.campaincryto.com
  │     root * /srv/campanha  (estático)
  │     / → redirect 302 → /profissional/
  │     /bonus/ → redirect 302 → /profissional/ (bloqueada)
  │     /profissional/ → file_server (landing 01)
  │     /liberdade/ → file_server (landing 02)
  │
  └── painel.campaincryto.com
        → reverse_proxy painel:8787

Docker network: campanha_campanha_net (isolada)
  ├── campanha-caddy-1  (80/443)
  └── campanha-painel-1 (8787, interno)
```

---

## Estrutura na VPS

```
/opt/campanha/
├── docker-compose.yml       # Stack Caddy + Painel
├── Caddyfile                # Reverse proxy + TLS + redirects
├── .env                     # Config (senhas, domínio)
├── .env.example             # Template de config
├── README.md                # Doc de operação
├── painel/                  # App Node.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── server/              # API Express
│   │   ├── app.mjs
│   │   ├── config.mjs
│   │   ├── frontend.mjs
│   │   ├── index.mjs
│   │   ├── db/001_initial.sql
│   │   ├── domain/
│   │   ├── repositories/
│   │   └── services/
│   └── dist/                # Frontend buildado
│       ├── index.html
│       └── assets/
└── site/                    # Landings estáticas
    ├── index.html           # Redirect → /profissional/
    ├── robots.txt
    ├── .htaccess
    ├── profissional/
    │   ├── index.html
    │   └── assets/
    └── liberdade/
        ├── index.html
        └── assets/

/var/log/campanha/           # Logs (preparado)
/var/backups/campanha/       # Backups (preparado)
```

---

## Isolamento garantido

- **Rede Docker**: `campanha_campanha_net` — não compartilha com Supabase, Ilex, n8n, NocoDB
- **Diretório**: `/opt/campanha/` — separado de `/opt/ilex`, `/opt/supabase`, etc.
- **Portas host**: apenas 80/443 (Caddy); painel é interno na rede Docker
- **Volumes**: `campanha_caddy_data`, `campanha_caddy_config` — dedicados
- **Sem acesso ao Docker socket** do host

---

## Pré-requisito: DNS

Apontar no registrador de `campaincryto.com`:

| Tipo | Nome | Valor |
|---|---|---|
| A | `campanha` | `2.25.149.155` |
| A | `painel` | `2.25.149.155` |

Assim que o DNS propagar, o Caddy obterá certificados TLS automaticamente e os sites estarão acessíveis em:

- `https://campanha.campaincryto.com/profissional/`
- `https://campanha.campaincryto.com/liberdade/`
- `https://painel.campaincryto.com/` (login: `admin@campaincryto.com` / `CampanhaRic2026Admin`)

---

## Recursos estimados

| Componente | RAM | Disco |
|---|---|---|
| Caddy | ~30 MB | ~90 MB |
| Painel (demo) | ~80 MB | ~200 MB |
| Landings | ~0 | ~10 MB |
| **Total** | **~110 MB** | **~300 MB** |

---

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
docker exec campanha-caddy-1 wget -qO- http://painel:8787/api/health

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

---

## Para ativar produção no painel (futuro)

1. Adicionar `campanha-postgres` ao `docker-compose.yml` (schema em `server/db/001_initial.sql`):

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

2. Preencher credenciais Google Ads / GA4 / SMTP no `.env`
3. Mudar `NODE_ENV` para `production` no `docker-compose.yml`
4. `docker compose up -d`

### Backup (produção)

```bash
# Backup manual
docker exec campanha-campanha-postgres-1 pg_dump -U campanha campanha_metrics > /var/backups/campanha/$(date +%Y%m%d_%H%M%S).sql

# Cron diário
0 3 * * * docker exec campanha-campanha-postgres-1 pg_dump -U campanha campanha_metrics > /var/backups/campanha/$(date +\%Y\%m\%d).sql 2>/dev/null && find /var/backups/campanha -name "*.sql" -mtime +14 -delete
```

---

## Desbloquear /bonus/ (urgência)

Só após aprovação jurídica explícita:

1. No build local: `INCLUDE_BONUS=true pnpm release:campanha`
2. Copiar `release/campanha/bonus/` para `/opt/campanha/site/`
3. Remover a linha `redir /bonus/ /profissional/ 302` do Caddyfile
4. `docker compose restart caddy`

---

## Troubleshooting

### Caddy não obtém TLS

- Verificar DNS: `dig campanha.campaincryto.com +short` deve retornar `2.25.149.155`
- Verificar logs: `docker compose logs caddy | grep -i error`
- Porta 80/443 liberada no firewall: `ufw status` ou `iptables -L -n | grep -E '80|443'`

### Painel não responde

- `docker compose ps` — verificar se `painel` está `Up`
- `docker compose logs painel` — verificar erros de inicialização
- Testar interno: `docker exec campanha-caddy-1 wget -qO- http://painel:8787/api/health`

### Atualizar Caddyfile

```bash
cd /opt/campanha
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```
