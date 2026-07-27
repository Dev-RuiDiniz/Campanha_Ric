# AGENTS.md — Regras de Operação

Regras para agentes de IA e humanos trabalhando no repositório `Campanha-Ric-DayTrade`.

---

## Stack e Ferramentas

| Camada | Tecnologia | Versão |
|---|---|---|
| Runtime | Node.js | ≥ 20 |
| Package manager | pnpm | 10 |
| Frontend landings | React + Vite | — |
| Frontend painel | React + Vite | — |
| Backend painel | Express (ESM, `.mjs`) | — |
| Banco de dados | PostgreSQL 16 (produção) / em memória (demo) | — |
| Reverse proxy | Caddy 2 (TLS automático) | — |
| Container | Docker + Docker Compose | — |
| VPS | Debian 13 em `2.25.149.155` | — |

---

## Estrutura do Monorepo

```
.
├── paginas-campanha/          # 3 landings React independentes
│   ├── 01-autoridade-profissional/   # base /profissional/
│   ├── 02-liberdade-financeira/      # base /liberdade/
│   └── 03-urgencia-bonus/            # base /bonus/ (bloqueada por padrão)
├── painel-campanha/           # Dashboard React + API Express
│   ├── server/               # Backend (app.mjs, config.mjs, index.mjs, db/, domain/, repositories/, services/)
│   ├── dist/                 # Build do frontend (gitignored)
│   └── package.json
├── deploy/
│   ├── vps2/                 # Deploy atual (Docker, Caddy, .env.example)
│   ├── nginx/                # Configs antigas (referência)
│   ├── systemd/              # Service antigo (referência)
│   └── scripts/              # Scripts de backup
├── tools/                    # Scripts utilitários (package-campaign-release.mjs)
├── documentacao/             # Docs técnicas e de planejamento
├── tests/                    # Testes automatizados
├── DEPLOY_VPS2.md            # Doc de deploy atual
├── roadmap_campanha.md       # Roadmap completo (feito vs pendente)
├── MEMORY.md                 # Registro vivo do projeto
└── CONTRIBUTING.md           # Guia de contribuição
```

---

## Comandos Essenciais

```bash
# Instalar dependências
pnpm install

# Build de tudo (landings + painel)
pnpm build

# Release das landings (gera release/campanha/ sem /bonus/)
pnpm release:campanha

# Release com /bonus/ (SÓ após aprovação jurídica)
INCLUDE_BONUS=true pnpm release:campanha

# Testes
pnpm test

# Dev servers
pnpm dev:autoridade       # landing 01 em /profissional/
pnpm dev:liberdade        # landing 02 em /liberdade/
pnpm dev:urgencia         # landing 03 em /bonus/
pnpm dev:painel           # dashboard React
pnpm dev:painel-api       # API Express
```

---

## Convenções de Commit

### Formato

```
<tipo>: <descrição em português, imperativa, ≤ 72 chars>

<corpo opcional com detalhes, cada linha ≤ 72 chars>
```

### Tipos

| Tipo | Uso |
|---|---|
| `feat` | Nova funcionalidade ou landing |
| `fix` | Correção de bug |
| `docs` | Apenas documentação |
| `refactor` | Refatoração sem mudança de comportamento |
| `chore` | Tarefas de manutenção (deps, configs) |
| `test` | Apenas testes |
| `deploy` | Mudanças relacionadas a deploy/infra |

### Regras

- Commits diretos em `main` são permitidos para este projeto (time pequeno).
- Um commit por mudança lógica. Não agrupar mudanças não relacionadas.
- Não versionar: `node_modules/`, `dist/`, `release/`, `.env`, `*.zip`, `*.tar.gz`, credenciais.
- Sempre fazer `git push` após commit quando solicitado.

---

## Regras de Branch e PR

1. Para mudanças pequenas (fix, docs, config), commit direto em `main`.
2. Para mudanças grandes (nova landing, refatoração de API), criar branch `feat/<escopo>` e abrir PR.
3. Critérios mínimos para merge (do `CONTRIBUTING.md`):
   - `pnpm build` sem erros
   - Sem erros no console
   - CTAs verificados
   - Layout testado em 375px e 1440px
   - Documentação atualizada se estrutura mudou

---

## Regras de Segurança

- **Nunca** versionar senhas, tokens, API keys, TOTP secrets ou qualquer credencial.
- `.env` está no `.gitignore` e deve permanecer assim.
- `.env.example` pode ter placeholders, nunca valores reais.
- Senhas demo no `.env` da VPS devem ser trocadas antes de produção.
- O `ADMIN_TOTP_SECRET` demo deve ser substituído por um segredo real.
- Acesso SSH à VPS usa senha root — considerar trocar para chave SSH no futuro.

---

## Regras de Deploy (VPS 2)

### Ambiente

- **VPS:** `2.25.149.155` (Debian 13, 2 vCPU, 7.8GB RAM)
- **Diretório:** `/opt/campanha/`
- **Stack:** Docker Compose (Caddy + Painel)
- **Rede:** `campanha_campanha_net` (isolada)
- **Domínios:** `campanha.campaincryto.com` (landings) + `painel.campaincryto.com` (painel)

### Fluxo de atualização de landings

1. Local: `pnpm build && pnpm release:campanha`
2. SCP: copiar `release/campanha/*` para `/opt/campanha/site/`
3. VPS: `docker compose restart caddy`

### Fluxo de atualização do painel

1. Local: `pnpm --dir painel-campanha build`
2. SCP: copiar `painel-campanha/{server,dist,package.json}` para `/opt/campanha/painel/`
3. VPS: `docker compose build painel && docker compose up -d painel`

### Modo demo vs produção

- **Demo (atual):** `NODE_ENV=development`, sem `DATABASE_URL`, dados em memória.
- **Produção:** adicionar PostgreSQL ao `docker-compose.yml`, preencher credenciais no `.env`, mudar `NODE_ENV=production`.

### /bonus/

- Bloqueada por padrão com redirect 302 → `/profissional/`.
- Para desbloquear: aprovação jurídica explícita + `INCLUDE_BONUS=true pnpm release:campanha` + remover redirect do Caddyfile.

---

## Regras de Documentação

- **`MEMORY.md`** deve ser atualizado a cada sessão de trabalho (registro vivo).
- **`roadmap_campanha.md`** deve ser atualizado quando itens mudam de status.
- **`DEPLOY_VPS2.md`** deve refletir a arquitetura atual de deploy.
- Documentação técnica em português. Interfaces das landings em holandês.
- Não criar arquivos `.md` redundantes. Reutilizar existentes quando possível.

---

## Regras de Landing Pages

- Textos das interfaces em **holandês** (nl).
- Documentação técnica em **português** (pt-BR).
- **Nunca** prometer retorno financeiro, aprovação ou funding.
- Avisos de risco devem estar presentes.
- A variante de urgência não usa cronômetro ou escassez fictícia.
- CTAs direcionam para o cadastro oficial.
- Assets dentro da pasta da própria página.
- `pnpm build` deve passar sem erros antes de qualquer deploy.

---

## Regras de Teste

- Rodar `pnpm test` antes de commits que alteram lógica do painel.
- Testes do painel: `pnpm --dir painel-campanha test`.
- Testes Python: `python -m unittest discover -s tests -v`.
- Testes Node: `node --test tests/*.test.mjs`.
- Não deletar ou enfraquecer testes sem direção explícita.

---

## Contato

- **Preparado por:** Arcane Tecnologia
- **Repositório:** `https://github.com/Arcane-Tecnologia/Campanha-Ric-DayTrade`
